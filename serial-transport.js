/**
 * WebModbus Tester v1.1.1 — Unified Serial Transport
 * Modes:
 *   - 'com'    : Desktop PC serial / COM (Web Serial API)
 *   - 'webusb' : Android USB OTG (WebUSB API: FTDI, CH340/CH341, CP210x, PL2303, CDC-ACM)
 *   - 'bt-spp' : Bluetooth Classic SPP / RFCOMM (Web Serial API, e.g. HC-05 / HC-06; no BLE)
 * Zero dependencies.
 */
(function (global) {
  'use strict';

  const BT_SPP_UUID = '00001101-0000-1000-8000-00805f9b34fb';

  const USB_FILTERS = [
    { vendorId: 0x0403 }, // FTDI (FT232R, FT2232, FT4232, FT232H, FT-X)
    { vendorId: 0x1A86 }, // WCH (CH340, CH341, CH342, CH343, CH9102)
    { vendorId: 0x10C4 }, // Silicon Labs (CP210x)
    { vendorId: 0x067B }, // Prolific (PL2303 family)
    { classCode: 0x02 }   // Generic CDC-ACM
  ];

  function makeCodedError(code, detail) {
    const err = new Error(detail || code);
    err.code = code;
    err.detail = detail;
    return err;
  }

  function hex4(val) {
    return (Number(val) & 0xFFFF).toString(16).toUpperCase().padStart(4, '0');
  }

  function detectPlatform() {
    const uaData = navigator.userAgentData;
    if (uaData && typeof uaData.platform === 'string' && uaData.platform.length > 0) {
      if (/android/i.test(uaData.platform)) return 'android';
      if (/win|mac|linux|cros/i.test(uaData.platform)) return 'desktop';
    }
    const ua = navigator.userAgent || '';
    if (/android/i.test(ua)) return 'android';
    return 'desktop';
  }

  function getDefaultMode() {
    return detectPlatform() === 'android' ? 'webusb' : 'com';
  }

  function isModeSupported(mode) {
    if (mode === 'webusb') return 'usb' in navigator && Boolean(navigator.usb);
    return 'serial' in navigator && Boolean(navigator.serial);
  }

  function parityCode(parity) {
    if (parity === 'odd') return 1;
    if (parity === 'even') return 2;
    return 0;
  }

  function stopBitsCode(stopBits) {
    return Number(stopBits) === 2 ? 2 : 0;
  }

  function buildCdcLineCoding(baudRate, parity, stopBits, dataBits = 8) {
    const buf = new ArrayBuffer(7);
    const view = new DataView(buf);
    view.setUint32(0, Math.max(300, Math.round(baudRate)), true);
    view.setUint8(4, stopBitsCode(stopBits));
    view.setUint8(5, parityCode(parity));
    view.setUint8(6, dataBits);
    return new Uint8Array(buf);
  }

  function calcFtdiDivisor(baudRate) {
    const baud = Math.max(300, Number(baudRate) || 9600);
    const fracCode = [0, 3, 2, 4, 1, 5, 6, 7];
    const baseEighths = 3000000 * 8; // 3 MHz base clock (BM/R/2232/4232/232H/FT-X)
    const best = Math.max(1, Math.round(baseEighths / baud));
    let encoded = (best >> 3) | (fracCode[best & 0x07] << 14);
    if (encoded === 1) encoded = 0;
    else if (encoded === 0x4001) encoded = 1;
    return encoded;
  }

  function stripFtdiHeaders(rawBytes, packetSize) {
    const size = packetSize > 2 ? packetSize : 64;
    if (rawBytes.length <= 2) return null;
    if (rawBytes.length <= size) {
      return rawBytes.slice(2);
    }
    const parts = [];
    let total = 0;
    for (let offset = 0; offset < rawBytes.length; offset += size) {
      const end = Math.min(offset + size, rawBytes.length);
      if (end - offset > 2) {
        const sub = rawBytes.subarray(offset + 2, end);
        parts.push(sub);
        total += sub.length;
      }
    }
    if (total === 0) return null;
    const out = new Uint8Array(total);
    let pos = 0;
    for (const p of parts) {
      out.set(p, pos);
      pos += p.length;
    }
    return out;
  }

  function calcCh340Baud(baudRate) {
    const baud = Math.max(50, Math.round(Number(baudRate) || 9600));
    let factor = Math.floor(1532620800 / baud);
    let divisor = 3;
    while (factor > 0xFFF0 && divisor > 0) {
      factor >>= 3;
      divisor--;
    }
    if (factor > 0xFFF0) {
      throw makeCodedError('USB_BAUD_UNSUPPORTED', String(baud));
    }
    factor = 0x10000 - factor;
    return {
      a: (factor & 0xFF00) | divisor | 0x80,
      b: factor & 0xFF
    };
  }

  function inspectUsbInterfaces(config) {
    let cdcCtrlIface = null;
    let cdcDataIface = null;
    let firstBulkIface = null;
    const summary = [];

    for (const iface of config.interfaces || []) {
      for (const alt of iface.alternates || []) {
        const epIn = (alt.endpoints || []).find((e) => e.direction === 'in' && e.type === 'bulk');
        const epOut = (alt.endpoints || []).find((e) => e.direction === 'out' && e.type === 'bulk');
        const clsHex = `0x${alt.interfaceClass.toString(16).toUpperCase().padStart(2, '0')}`;
        summary.push(
          `if${iface.interfaceNumber}/${alt.alternateSetting}:cls=${clsHex}` +
          (epIn ? `,IN#${epIn.endpointNumber}(${epIn.packetSize})` : '') +
          (epOut ? `,OUT#${epOut.endpointNumber}(${epOut.packetSize})` : '')
        );

        if (alt.interfaceClass === 0x02 && cdcCtrlIface === null) {
          cdcCtrlIface = {
            ifaceNum: iface.interfaceNumber,
            altSetting: alt.alternateSetting
          };
        }
        if (alt.interfaceClass === 0x0A && epIn && epOut && cdcDataIface === null) {
          cdcDataIface = {
            ifaceNum: iface.interfaceNumber,
            altSetting: alt.alternateSetting,
            epIn: epIn.endpointNumber,
            epInPacketSize: epIn.packetSize || 64,
            epOut: epOut.endpointNumber
          };
        }
        if (epIn && epOut && firstBulkIface === null) {
          firstBulkIface = {
            ifaceNum: iface.interfaceNumber,
            altSetting: alt.alternateSetting,
            epIn: epIn.endpointNumber,
            epInPacketSize: epIn.packetSize || 64,
            epOut: epOut.endpointNumber
          };
        }
      }
    }

    return { cdcCtrlIface, cdcDataIface, firstBulkIface, summary };
  }

  function detectUsbDriver(device, layout) {
    const vid = device.vendorId;
    if (vid === 0x0403) return 'ftdi';
    if (vid === 0x10C4) return 'cp210x';
    if (vid === 0x067B) return 'pl2303';
    if (vid === 0x1A86) {
      // Newer CH343/CH9102/CH342 expose CDC-ACM interfaces
      if (layout.cdcCtrlIface && layout.cdcDataIface) return 'cdc-acm';
      return 'ch340';
    }
    if (layout.cdcCtrlIface && layout.cdcDataIface) return 'cdc-acm';
    return 'unknown';
  }

  const MAX_RX_ERRORS = 10;
  const RX_RETRY_MS = 50;
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // ---- Web Serial (PC COM & BT SPP) ----

  async function openWebSerial(opts) {
    if (!isModeSupported(opts.mode)) {
      throw makeCodedError('API_NO_SERIAL');
    }

    const requestOpts = opts.mode === 'bt-spp'
      ? {
          allowedBluetoothServiceClassIds: [BT_SPP_UUID],
          filters: [{ bluetoothServiceClassId: BT_SPP_UUID }]
        }
      : undefined;

    const port = requestOpts
      ? await navigator.serial.requestPort(requestOpts)
      : await navigator.serial.requestPort();

    const openOpts = opts.mode === 'bt-spp'
      ? { baudRate: Number(opts.baudRate) || 9600 }
      : {
          baudRate: Number(opts.baudRate) || 9600,
          dataBits: 8,
          parity: opts.parity || 'none',
          stopBits: Number(opts.stopBits) === 2 ? 2 : 1,
          flowControl: 'none'
        };

    await port.open(openOpts);

    let active = true;
    let reader = null;
    let closed = false;

    const onPortDisconnect = () => {
      if (!closed && active) {
        active = false;
        closed = true;
        if (typeof opts.onDisconnect === 'function') opts.onDisconnect();
      }
    };

    if (typeof port.addEventListener === 'function') {
      port.addEventListener('disconnect', onPortDisconnect);
    }

    async function setSignals(sig) {
      if (!active || opts.mode === 'bt-spp' || typeof port.setSignals !== 'function') return;
      try {
        await port.setSignals({
          requestToSend: Boolean(sig.rts),
          dataTerminalReady: Boolean(sig.dtr)
        });
      } catch (_) {}
    }

    if (opts.mode === 'com') {
      await setSignals({ rts: opts.rts, dtr: opts.dtr });
    }

    // Background read loop. Parity/framing/overrun errors are recoverable:
    // the port then exposes a new `readable` stream, so keep reading.
    (async () => {
      let errors = 0;
      while (active && port.readable && errors < MAX_RX_ERRORS) {
        reader = port.readable.getReader();
        let failed = false;
        try {
          while (active) {
            const { value, done } = await reader.read();
            if (done) break;
            errors = 0;
            if (value && value.length > 0 && typeof opts.onChunk === 'function') {
              opts.onChunk(value);
            }
          }
        } catch (err) {
          failed = true;
          errors++;
          if (active && typeof opts.onError === 'function') {
            opts.onError(err);
          }
        } finally {
          try { reader.releaseLock(); } catch (_) {}
          reader = null;
        }
        if (failed && active) await delay(RX_RETRY_MS);
      }
      if (!active) return;
      // Reading cannot continue - do not leave the UI in "connected" state
      if (typeof opts.onError === 'function') opts.onError(makeCodedError('RX_STOPPED'));
      active = false;
      closed = true;
      try { await port.close(); } catch (_) {}
      if (typeof opts.onDisconnect === 'function') opts.onDisconnect();
    })();

    const portInfo = typeof port.getInfo === 'function' ? port.getInfo() : {};
    let desc = opts.mode === 'bt-spp'
      ? 'BT SPP (RFCOMM)'
      : `${openOpts.baudRate} 8${openOpts.parity[0].toUpperCase()}${openOpts.stopBits}`;
    if (portInfo.usbVendorId !== undefined) {
      desc += ` VID:${hex4(portInfo.usbVendorId)} PID:${hex4(portInfo.usbProductId || 0)}`;
    }

    return {
      mode: opts.mode,
      description: desc,
      async write(bytes) {
        if (!active || !port.writable) throw makeCodedError('PORT_NOT_OPEN');
        const writer = port.writable.getWriter();
        try {
          await writer.write(bytes);
        } finally {
          writer.releaseLock();
        }
      },
      setSignals,
      async close() {
        if (closed) return;
        closed = true;
        active = false;
        if (typeof port.removeEventListener === 'function') {
          port.removeEventListener('disconnect', onPortDisconnect);
        }
        try {
          if (reader) await reader.cancel();
        } catch (_) {}
        try {
          await port.close();
        } catch (_) {}
      }
    };
  }

  // ---- WebUSB Serial (Android OTG) ----

  async function openWebUsb(opts) {
    if (!isModeSupported('webusb')) {
      throw makeCodedError('API_NO_WEBUSB');
    }

    const device = await navigator.usb.requestDevice({
      filters: opts.showAllUsb ? [] : USB_FILTERS
    });

    const vidPid = `VID:${hex4(device.vendorId)} PID:${hex4(device.productId)}`;
    await device.open();

    if (!device.configuration) {
      const cfgVal = device.configurations && device.configurations.length > 0
        ? device.configurations[0].configurationValue
        : 1;
      await device.selectConfiguration(cfgVal);
    }

    const layout = inspectUsbInterfaces(device.configuration);
    const driver = detectUsbDriver(device, layout);

    if (typeof opts.onInfo === 'function') {
      const prod = [device.manufacturerName, device.productName].filter(Boolean).join(' ');
      opts.onInfo(`USB ${vidPid}${prod ? ` (${prod})` : ''} | drv=${driver} | [${layout.summary.join('; ')}]`);
    }

    if (driver === 'unknown') {
      try { await device.close(); } catch (_) {}
      throw makeCodedError('USB_UNSUPPORTED_DEVICE', vidPid);
    }

    const dataTarget = driver === 'cdc-acm' ? layout.cdcDataIface : layout.firstBulkIface;
    if (!dataTarget) {
      try { await device.close(); } catch (_) {}
      throw makeCodedError('USB_NO_ENDPOINTS', vidPid);
    }

    const ctrlIfaceNum = driver === 'cdc-acm' && layout.cdcCtrlIface
      ? layout.cdcCtrlIface.ifaceNum
      : dataTarget.ifaceNum;

    if (driver === 'cdc-acm' && layout.cdcCtrlIface && ctrlIfaceNum !== dataTarget.ifaceNum) {
      try {
        await device.claimInterface(ctrlIfaceNum);
        if (layout.cdcCtrlIface.altSetting !== 0) {
          await device.selectAlternateInterface(ctrlIfaceNum, layout.cdcCtrlIface.altSetting);
        }
      } catch (_) {
        // Some Android builds allow class control requests without claiming separate ctrl interface
      }
    }

    await device.claimInterface(dataTarget.ifaceNum);
    if (dataTarget.altSetting !== 0) {
      await device.selectAlternateInterface(dataTarget.ifaceNum, dataTarget.altSetting);
    }

    const baudRate = Number(opts.baudRate) || 9600;
    const parity = opts.parity || 'none';
    const stopBits = Number(opts.stopBits) === 2 ? 2 : 1;
    const ftdiIndex = dataTarget.ifaceNum + 1;

    async function setSignals(sig) {
      const dtr = Boolean(sig.dtr);
      const rts = Boolean(sig.rts);
      try {
        if (driver === 'ftdi') {
          const val = 0x0300 | (dtr ? 0x01 : 0) | (rts ? 0x02 : 0);
          await device.controlTransferOut({
            requestType: 'vendor',
            recipient: 'device',
            request: 0x01, // FTDI_SIO_MODEM_CTRL
            value: val,
            index: ftdiIndex
          });
        } else if (driver === 'ch340') {
          const bits = (dtr ? 0x20 : 0) | (rts ? 0x40 : 0);
          await device.controlTransferOut({
            requestType: 'vendor',
            recipient: 'device',
            request: 0xA4,
            value: (~bits) & 0xFF,
            index: 0
          });
        } else if (driver === 'cp210x') {
          const val = 0x0300 | (dtr ? 0x01 : 0) | (rts ? 0x02 : 0);
          await device.controlTransferOut({
            requestType: 'vendor',
            recipient: 'interface',
            request: 0x07, // CP210X_SET_MHS
            value: val,
            index: dataTarget.ifaceNum
          });
        } else if (driver === 'pl2303' || driver === 'cdc-acm') {
          const val = (dtr ? 0x01 : 0) | (rts ? 0x02 : 0);
          await device.controlTransferOut({
            requestType: 'class',
            recipient: 'interface',
            request: 0x22, // SET_CONTROL_LINE_STATE
            value: val,
            index: ctrlIfaceNum
          });
        }
      } catch (_) {}
    }

    async function configureDriver() {
      if (driver === 'ftdi') {
        // Reset + purge RX/TX
        await device.controlTransferOut({ requestType: 'vendor', recipient: 'device', request: 0x00, value: 0x0000, index: ftdiIndex });
        await device.controlTransferOut({ requestType: 'vendor', recipient: 'device', request: 0x00, value: 0x0001, index: ftdiIndex });
        await device.controlTransferOut({ requestType: 'vendor', recipient: 'device', request: 0x00, value: 0x0002, index: ftdiIndex });

        // Flow control: none
        await device.controlTransferOut({ requestType: 'vendor', recipient: 'device', request: 0x02, value: 0x0000, index: ftdiIndex });

        // Baud rate
        const encoded = calcFtdiDivisor(baudRate);
        const baudVal = encoded & 0xFFFF;
        const baudIdx = ((encoded >> 8) & 0xFF00) | ftdiIndex;
        await device.controlTransferOut({
          requestType: 'vendor',
          recipient: 'device',
          request: 0x03, // FTDI_SIO_SET_BAUD_RATE
          value: baudVal,
          index: baudIdx
        });

        // Line format: 8 data bits + parity + stop bits
        const pBits = parity === 'odd' ? (1 << 8) : (parity === 'even' ? (2 << 8) : 0);
        const sBits = stopBits === 2 ? (2 << 11) : 0;
        await device.controlTransferOut({
          requestType: 'vendor',
          recipient: 'device',
          request: 0x04, // FTDI_SIO_SET_DATA
          value: 8 | pBits | sBits,
          index: ftdiIndex
        });

        // Lower latency timer for snappier Modbus frames on Android
        try {
          await device.controlTransferOut({
            requestType: 'vendor',
            recipient: 'device',
            request: 0x09, // FTDI_SIO_SET_LATENCY_TIMER
            value: 2,
            index: ftdiIndex
          });
        } catch (_) {}
      } else if (driver === 'ch340') {
        const { a, b } = calcCh340Baud(baudRate);
        await device.controlTransferOut({ requestType: 'vendor', recipient: 'device', request: 0xA1, value: 0x0000, index: 0x0000 });
        await device.controlTransferOut({ requestType: 'vendor', recipient: 'device', request: 0x9A, value: 0x1312, index: a });
        await device.controlTransferOut({ requestType: 'vendor', recipient: 'device', request: 0x9A, value: 0x0F2C, index: b });

        let lcr = 0xC3; // RX_EN | TX_EN | CS8
        if (stopBits === 2) lcr |= 0x04;
        if (parity === 'odd') lcr |= 0x08;
        else if (parity === 'even') lcr |= 0x18;
        await device.controlTransferOut({ requestType: 'vendor', recipient: 'device', request: 0x9A, value: 0x2518, index: lcr });
      } else if (driver === 'cp210x') {
        await device.controlTransferOut({ requestType: 'vendor', recipient: 'interface', request: 0x00, value: 0x0001, index: dataTarget.ifaceNum });
        const baudBuf = new ArrayBuffer(4);
        new DataView(baudBuf).setUint32(0, Math.max(300, Math.round(baudRate)), true);
        await device.controlTransferOut(
          { requestType: 'vendor', recipient: 'interface', request: 0x1E, value: 0, index: dataTarget.ifaceNum },
          new Uint8Array(baudBuf)
        );
        const pVal = parity === 'odd' ? 0x10 : (parity === 'even' ? 0x20 : 0x00);
        const sVal = stopBits === 2 ? 0x02 : 0x00;
        await device.controlTransferOut({
          requestType: 'vendor',
          recipient: 'interface',
          request: 0x03,
          value: 0x0800 | pVal | sVal,
          index: dataTarget.ifaceNum
        });
        try {
          await device.controlTransferOut(
            { requestType: 'vendor', recipient: 'interface', request: 0x13, value: 0, index: dataTarget.ifaceNum },
            new Uint8Array(16)
          );
        } catch (_) {}
      } else if (driver === 'pl2303') {
        const isHxn = device.productId >= 0x23A0 && device.productId <= 0x23FF;
        if (isHxn) {
          try {
            await device.controlTransferOut({ requestType: 'vendor', recipient: 'device', request: 0x80, value: 0x07, index: 0x03 });
          } catch (_) {}
        } else {
          const vRead = (val) => device.controlTransferIn({ requestType: 'vendor', recipient: 'device', request: 0x01, value: val, index: 0 }, 1);
          const vWrite = (val, idx) => device.controlTransferOut({ requestType: 'vendor', recipient: 'device', request: 0x01, value: val, index: idx });
          try {
            await vRead(0x8484);
            await vWrite(0x0404, 0);
            await vRead(0x8484);
            await vRead(0x8383);
            await vRead(0x8484);
            await vWrite(0x0404, 1);
            await vRead(0x8484);
            await vRead(0x8383);
            await vWrite(0, 1);
            await vWrite(1, 0);
            await vWrite(2, 0x44);
          } catch (_) {
            // Proceed to standard CDC line coding even on atypical PL2303 clones
          }
        }
        await device.controlTransferOut(
          { requestType: 'class', recipient: 'interface', request: 0x20, value: 0, index: ctrlIfaceNum },
          buildCdcLineCoding(baudRate, parity, stopBits, 8)
        );
      } else if (driver === 'cdc-acm') {
        await device.controlTransferOut(
          { requestType: 'class', recipient: 'interface', request: 0x20, value: 0, index: ctrlIfaceNum },
          buildCdcLineCoding(baudRate, parity, stopBits, 8)
        );
      }
      await setSignals({ rts: opts.rts, dtr: opts.dtr });
    }

    try {
      await configureDriver();
    } catch (err) {
      try { await device.close(); } catch (_) {}
      throw err;
    }

    let active = true;
    let closed = false;

    const onUsbDisconnect = (ev) => {
      if (ev.device === device && !closed && active) {
        active = false;
        closed = true;
        if (typeof opts.onDisconnect === 'function') opts.onDisconnect();
      }
    };

    navigator.usb.addEventListener('disconnect', onUsbDisconnect);

    // Background USB bulk IN read loop
    const readSize = dataTarget.epInPacketSize || 64;
    (async () => {
      let errors = 0;
      while (active && device.opened && errors < MAX_RX_ERRORS) {
        try {
          const res = await device.transferIn(dataTarget.epIn, readSize);
          if (!active) break;
          if (res.status === 'stall') {
            errors++;
            try { await device.clearHalt('in', dataTarget.epIn); } catch (_) {}
            continue;
          }
          errors = 0;
          if (res.status === 'ok' && res.data && res.data.byteLength > 0) {
            const raw = new Uint8Array(res.data.buffer, res.data.byteOffset, res.data.byteLength);
            const payload = driver === 'ftdi'
              ? stripFtdiHeaders(raw, dataTarget.epInPacketSize)
              : raw.slice();
            if (payload && payload.length > 0 && typeof opts.onChunk === 'function') {
              opts.onChunk(payload);
            }
          }
        } catch (err) {
          if (!active) break;
          errors++;
          if (typeof opts.onError === 'function') opts.onError(err);
          await delay(RX_RETRY_MS);
        }
      }
      if (!active) return;
      if (typeof opts.onError === 'function') opts.onError(makeCodedError('RX_STOPPED'));
      active = false;
      closed = true;
      navigator.usb.removeEventListener('disconnect', onUsbDisconnect);
      try { await device.close(); } catch (_) {}
      if (typeof opts.onDisconnect === 'function') opts.onDisconnect();
    })();

    return {
      mode: 'webusb',
      driver,
      description: `WebUSB/${driver.toUpperCase()} ${vidPid} (${baudRate} 8${parity[0].toUpperCase()}${stopBits})`,
      async write(bytes) {
        if (!active || !device.opened) throw makeCodedError('PORT_NOT_OPEN');
        const res = await device.transferOut(dataTarget.epOut, bytes);
        if (res.status === 'stall') {
          await device.clearHalt('out', dataTarget.epOut);
          throw makeCodedError('USB_WRITE_STALL');
        }
        if (res.status !== 'ok') {
          throw makeCodedError('USB_WRITE_ERR', res.status);
        }
      },
      setSignals,
      async close() {
        if (closed) return;
        closed = true;
        active = false;
        navigator.usb.removeEventListener('disconnect', onUsbDisconnect);
        try {
          if (driver === 'cp210x') {
            await device.controlTransferOut({ requestType: 'vendor', recipient: 'interface', request: 0x00, value: 0x0000, index: dataTarget.ifaceNum });
          }
        } catch (_) {}
        try { await device.releaseInterface(dataTarget.ifaceNum); } catch (_) {}
        if (driver === 'cdc-acm' && layout.cdcCtrlIface && ctrlIfaceNum !== dataTarget.ifaceNum) {
          try { await device.releaseInterface(ctrlIfaceNum); } catch (_) {}
        }
        try { await device.close(); } catch (_) {}
      }
    };
  }

  async function open(opts) {
    if (opts.mode === 'webusb') return openWebUsb(opts);
    return openWebSerial(opts);
  }

  global.SerialTransport = {
    BT_SPP_UUID,
    USB_FILTERS,
    detectPlatform,
    getDefaultMode,
    isModeSupported,
    open
  };
})(window);

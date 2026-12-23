/**
 * WebModbus Tester v1.0.1 — RTU core protocol utilities
 * Zero dependencies.
 */
(function (global) {
  'use strict';

  const EXCEPTION_CODES = {
    0x01: 'Illegal Function',
    0x02: 'Illegal Data Address',
    0x03: 'Illegal Data Value',
    0x04: 'Server Device Failure',
    0x05: 'Acknowledge',
    0x06: 'Server Device Busy',
    0x08: 'Memory Parity Error',
    0x0A: 'Gateway Path Unavailable',
    0x0B: 'Gateway Target Device Failed to Respond'
  };

  function makeCodedError(code, detail) {
    const err = new Error(detail || code);
    err.code = code;
    err.detail = detail;
    return err;
  }

  function hex4(val) {
    return (val & 0xFFFF).toString(16).toUpperCase().padStart(4, '0');
  }

  function crc16(bytes, length = bytes.length) {
    let crc = 0xFFFF;
    for (let i = 0; i < length; i++) {
      crc ^= bytes[i];
      for (let b = 0; b < 8; b++) {
        if (crc & 0x0001) {
          crc = (crc >> 1) ^ 0xA001;
        } else {
          crc >>= 1;
        }
      }
    }
    return crc & 0xFFFF;
  }

  function appendCrc(payload) {
    const out = new Uint8Array(payload.length + 2);
    out.set(payload, 0);
    const crc = crc16(payload);
    out[payload.length] = crc & 0xFF;
    out[payload.length + 1] = (crc >> 8) & 0xFF;
    return out;
  }

  function verifyCrc(frame) {
    if (!frame || frame.length < 4) return false;
    const expected = crc16(frame, frame.length - 2);
    const received = frame[frame.length - 2] | (frame[frame.length - 1] << 8);
    return expected === received;
  }

  function bytesToHex(bytes) {
    return Array.from(bytes)
      .map((b) => b.toString(16).toUpperCase().padStart(2, '0'))
      .join(' ');
  }

  function hexToBytes(hexStr) {
    const cleaned = String(hexStr || '').replace(/0x/gi, '').replace(/[^0-9a-fA-F]/g, '');
    if (cleaned.length === 0) return new Uint8Array(0);
    if (cleaned.length % 2 !== 0) {
      throw makeCodedError('HEX_ODD');
    }
    const out = new Uint8Array(cleaned.length / 2);
    for (let i = 0; i < out.length; i++) {
      out[i] = parseInt(cleaned.substr(i * 2, 2), 16);
    }
    return out;
  }

  function isWriteFunction(fc) {
    return fc === 5 || fc === 6 || fc === 15 || fc === 16;
  }

  /**
   * Recommended frame silence timeout with fixed 25 ms Windows/USB-RS485 buffer.
   * Uses 11-bit character time for t3.5 (capped at 1.75 ms above 19200 bps).
   */
  function calcRecommendedFrameGapMs(baudRate) {
    const baud = Math.max(300, Number(baudRate) || 9600);
    const t35 = baud > 19200 ? 1.75 : (38500 / baud);
    return Math.ceil(25 + t35);
  }

  /**
   * Resolve user-entered address according to addressing mode ('0', '1', 'modicon').
   */
  function resolveAddress(rawAddr, mode, fc) {
    const addr = Number(rawAddr);
    const m = String(mode);

    if (!Number.isInteger(addr)) {
      return { ok: false, errorKey: 'errAddrNotInt' };
    }

    if (m === '0') {
      if (addr < 0 || addr > 65535) {
        return { ok: false, errorKey: 'errAddr0Range' };
      }
      return { ok: true, wireAddr: addr, warningKey: null };
    }

    if (m === '1') {
      if (addr < 1 || addr > 65536) {
        return { ok: false, errorKey: 'errAddr1Range' };
      }
      return { ok: true, wireAddr: addr - 1, warningKey: null };
    }

    // Modicon auto-detection (5-digit & 6-digit)
    if (addr < 1) {
      return { ok: false, errorKey: 'errModiconInvalid' };
    }

    let info = null;
    if (addr >= 400001 && addr <= 465536) {
      info = { pdu: addr - 400001, expectedFcs: [3, 6, 16], expectedLabel: 'FC03/06/16' };
    } else if (addr >= 40001 && addr <= 49999) {
      info = { pdu: addr - 40001, expectedFcs: [3, 6, 16], expectedLabel: 'FC03/06/16' };
    } else if (addr >= 300001 && addr <= 365536) {
      info = { pdu: addr - 300001, expectedFcs: [4], expectedLabel: 'FC04' };
    } else if (addr >= 30001 && addr <= 39999) {
      info = { pdu: addr - 30001, expectedFcs: [4], expectedLabel: 'FC04' };
    } else if (addr >= 100001 && addr <= 165536) {
      info = { pdu: addr - 100001, expectedFcs: [2], expectedLabel: 'FC02' };
    } else if (addr >= 10001 && addr <= 19999) {
      info = { pdu: addr - 10001, expectedFcs: [2], expectedLabel: 'FC02' };
    } else if (addr >= 1 && addr <= 9999) {
      info = { pdu: addr - 1, expectedFcs: [1, 5, 15], expectedLabel: 'FC01/05/15' };
    } else if (addr <= 65536 && (fc === 1 || fc === 5 || fc === 15)) {
      info = { pdu: addr - 1, expectedFcs: [1, 5, 15], expectedLabel: 'FC01/05/15' };
    } else {
      return { ok: false, errorKey: 'errModiconInvalid' };
    }

    if (info.pdu < 0 || info.pdu > 65535) {
      return { ok: false, errorKey: 'errModiconInvalid' };
    }

    if (!info.expectedFcs.includes(Number(fc))) {
      return {
        ok: true,
        wireAddr: info.pdu,
        warningKey: 'warnModiconMismatch',
        warningParams: {
          addr,
          fc: String(fc).padStart(2, '0'),
          pdu: info.pdu,
          pduHex: hex4(info.pdu),
          expected: info.expectedLabel
        }
      };
    }

    return { ok: true, wireAddr: info.pdu, warningKey: null };
  }

  function formatDisplayAddress(wireAddr, fc, mode) {
    const m = String(mode);
    if (m === '0') return String(wireAddr);
    if (m === '1') return String(wireAddr + 1);

    // Modicon display
    if (fc === 3 || fc === 6 || fc === 16) {
      return String((wireAddr >= 9999 ? 400001 : 40001) + wireAddr);
    }
    if (fc === 4) {
      return String((wireAddr >= 9999 ? 300001 : 30001) + wireAddr);
    }
    if (fc === 2) {
      return String((wireAddr >= 9999 ? 100001 : 10001) + wireAddr);
    }
    return wireAddr < 9999 ? String(1 + wireAddr).padStart(5, '0') : String(1 + wireAddr);
  }

  function parseNumberToken(token) {
    const t = token.trim();
    if (!t) return NaN;
    if (/^0x[0-9a-f]+$/i.test(t)) return parseInt(t, 16);
    if (/^0b[01]+$/i.test(t)) return parseInt(t.slice(2), 2);
    if (/^-?\d+$/.test(t)) return Number(t);
    return NaN;
  }

  function buildRequestFrame({ slaveId, fc, address, qty, writeValue }) {
    const addr = address & 0xFFFF;

    if (fc === 1 || fc === 2 || fc === 3 || fc === 4) {
      const maxQty = (fc === 1 || fc === 2) ? 2000 : 125;
      if (!Number.isInteger(qty) || qty < 1 || qty > maxQty) {
        throw makeCodedError('INVALID_QTY', `1–${maxQty}`);
      }
      const pdu = new Uint8Array([
        slaveId & 0xFF,
        fc & 0xFF,
        (addr >> 8) & 0xFF,
        addr & 0xFF,
        (qty >> 8) & 0xFF,
        qty & 0xFF
      ]);
      return appendCrc(pdu);
    }

    if (fc === 5) {
      const raw = String(writeValue ?? '').trim().toLowerCase();
      let val;
      if (raw === '1' || raw === 'true' || raw === 'on' || raw === 'ff00' || raw === '0xff00') {
        val = 0xFF00;
      } else if (raw === '0' || raw === 'false' || raw === 'off' || raw === '0000' || raw === '0x0000') {
        val = 0x0000;
      } else {
        throw makeCodedError('INVALID_FC5');
      }
      const pdu = new Uint8Array([
        slaveId & 0xFF,
        0x05,
        (addr >> 8) & 0xFF,
        addr & 0xFF,
        (val >> 8) & 0xFF,
        val & 0xFF
      ]);
      return appendCrc(pdu);
    }

    if (fc === 6) {
      const val = parseNumberToken(String(writeValue ?? ''));
      if (!Number.isInteger(val) || val < -32768 || val > 65535) {
        throw makeCodedError('INVALID_FC6');
      }
      const u16 = val & 0xFFFF;
      const pdu = new Uint8Array([
        slaveId & 0xFF,
        0x06,
        (addr >> 8) & 0xFF,
        addr & 0xFF,
        (u16 >> 8) & 0xFF,
        u16 & 0xFF
      ]);
      return appendCrc(pdu);
    }

    if (fc === 15) {
      const tokens = String(writeValue ?? '')
        .split(/[\s,;]+/)
        .map((t) => t.trim())
        .filter(Boolean);
      if (tokens.length === 0) throw makeCodedError('EMPTY_BITS');
      const bits = tokens.map((t) => {
        const s = t.toLowerCase();
        if (s === '1' || s === 'true' || s === 'on') return 1;
        if (s === '0' || s === 'false' || s === 'off') return 0;
        throw makeCodedError('INVALID_BIT_TOKEN', t);
      });
      const count = bits.length;
      const byteCount = Math.ceil(count / 8);
      const data = new Uint8Array(byteCount);
      for (let i = 0; i < count; i++) {
        if (bits[i]) data[i >> 3] |= (1 << (i & 7));
      }
      const pdu = new Uint8Array(7 + byteCount);
      pdu[0] = slaveId & 0xFF;
      pdu[1] = 0x0F;
      pdu[2] = (addr >> 8) & 0xFF;
      pdu[3] = addr & 0xFF;
      pdu[4] = (count >> 8) & 0xFF;
      pdu[5] = count & 0xFF;
      pdu[6] = byteCount;
      pdu.set(data, 7);
      return appendCrc(pdu);
    }

    if (fc === 16) {
      const tokens = String(writeValue ?? '')
        .split(/[\s,;]+/)
        .map((t) => t.trim())
        .filter(Boolean);
      if (tokens.length === 0) throw makeCodedError('EMPTY_REGS');
      const regs = tokens.map((t) => {
        const n = parseNumberToken(t);
        if (!Number.isInteger(n) || n < -32768 || n > 65535) {
          throw makeCodedError('INVALID_REG_TOKEN', t);
        }
        return n & 0xFFFF;
      });
      const count = regs.length;
      const byteCount = count * 2;
      const pdu = new Uint8Array(7 + byteCount);
      pdu[0] = slaveId & 0xFF;
      pdu[1] = 0x10;
      pdu[2] = (addr >> 8) & 0xFF;
      pdu[3] = addr & 0xFF;
      pdu[4] = (count >> 8) & 0xFF;
      pdu[5] = count & 0xFF;
      pdu[6] = byteCount;
      for (let i = 0; i < count; i++) {
        pdu[7 + i * 2] = (regs[i] >> 8) & 0xFF;
        pdu[8 + i * 2] = regs[i] & 0xFF;
      }
      return appendCrc(pdu);
    }

    throw makeCodedError('UNSUPPORTED_FC', String(fc));
  }

  function expectedResponseLength(buffer) {
    if (buffer.length < 2) return null;
    const fc = buffer[1];
    if (fc & 0x80) return 5;
    if (fc === 1 || fc === 2 || fc === 3 || fc === 4) {
      if (buffer.length < 3) return null;
      return 3 + buffer[2] + 2;
    }
    if (fc === 5 || fc === 6 || fc === 15 || fc === 16) {
      return 8;
    }
    return null;
  }

  function parseResponse(frame, requestMeta) {
    if (!frame || frame.length < 4) {
      return { ok: false, errorType: 'short' };
    }
    if (!verifyCrc(frame)) {
      return { ok: false, errorType: 'crc' };
    }
    const slaveId = frame[0];
    const fc = frame[1];

    if (fc & 0x80) {
      const code = frame[2];
      const text = EXCEPTION_CODES[code] || 'Unknown Exception';
      return {
        ok: false,
        errorType: 'exception',
        slaveId,
        fc: fc & 0x7F,
        exceptionCode: code,
        message: `Exception 0x${code.toString(16).toUpperCase().padStart(2, '0')}: ${text}`
      };
    }

    if (fc === 1 || fc === 2) {
      const byteCount = frame[2];
      const data = frame.slice(3, 3 + byteCount);
      const count = requestMeta && requestMeta.qty ? requestMeta.qty : byteCount * 8;
      const bits = [];
      for (let i = 0; i < count; i++) {
        const b = data[i >> 3] ?? 0;
        bits.push((b >> (i & 7)) & 1);
      }
      return { ok: true, type: 'bits', slaveId, fc, bits, raw: frame };
    }

    if (fc === 3 || fc === 4) {
      const byteCount = frame[2];
      const data = frame.slice(3, 3 + byteCount);
      const regs = [];
      for (let i = 0; i + 1 < data.length; i += 2) {
        regs.push((data[i] << 8) | data[i + 1]);
      }
      return { ok: true, type: 'regs', slaveId, fc, regs, raw: frame };
    }

    if (fc === 5 || fc === 6 || fc === 15 || fc === 16) {
      return { ok: true, type: 'write_ack', slaveId, fc, raw: frame };
    }

    return { ok: true, type: 'raw', slaveId, fc, raw: frame };
  }

  function decode32(regHigh, regLow, order) {
    const A = (regHigh >> 8) & 0xFF;
    const B = regHigh & 0xFF;
    const C = (regLow >> 8) & 0xFF;
    const D = regLow & 0xFF;
    let bytes;
    switch (order) {
      case 'CDAB': bytes = [C, D, A, B]; break;
      case 'BADC': bytes = [B, A, D, C]; break;
      case 'DCBA': bytes = [D, C, B, A]; break;
      case 'ABCD':
      default:     bytes = [A, B, C, D]; break;
    }
    const buf = new ArrayBuffer(4);
    const view = new DataView(buf);
    for (let i = 0; i < 4; i++) view.setUint8(i, bytes[i]);
    const u32 = view.getUint32(0, false);
    return {
      u32,
      i32: view.getInt32(0, false),
      f32: view.getFloat32(0, false),
      hex: '0x' + u32.toString(16).toUpperCase().padStart(8, '0')
    };
  }

  global.ModbusRTU = {
    EXCEPTION_CODES,
    hex4,
    crc16,
    appendCrc,
    verifyCrc,
    bytesToHex,
    hexToBytes,
    isWriteFunction,
    calcRecommendedFrameGapMs,
    resolveAddress,
    formatDisplayAddress,
    buildRequestFrame,
    expectedResponseLength,
    parseResponse,
    decode32
  };
})(window);

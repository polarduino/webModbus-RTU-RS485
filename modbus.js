/**
 * WebModbus RTU core protocol utilities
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
    out[payload.length] = crc & 0xFF;         // Low byte first
    out[payload.length + 1] = (crc >> 8) & 0xFF; // High byte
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
    const cleaned = hexStr.replace(/0x/gi, '').replace(/[^0-9a-fA-F]/g, '');
    if (cleaned.length === 0) return new Uint8Array(0);
    if (cleaned.length % 2 !== 0) {
      throw new Error('Nieparzysta liczba znaków HEX / Odd number of HEX characters');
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

  function parseNumberToken(token) {
    const t = token.trim();
    if (!t) return NaN;
    if (/^0x[0-9a-f]+$/i.test(t)) return parseInt(t, 16);
    if (/^0b[01]+$/i.test(t)) return parseInt(t.slice(2), 2);
    return Number(t);
  }

  function buildRequestFrame({ slaveId, fc, address, qty, writeValue }) {
    const addr = address & 0xFFFF;

    if (fc === 1 || fc === 2 || fc === 3 || fc === 4) {
      const count = qty & 0xFFFF;
      const pdu = new Uint8Array([
        slaveId & 0xFF,
        fc & 0xFF,
        (addr >> 8) & 0xFF,
        addr & 0xFF,
        (count >> 8) & 0xFF,
        count & 0xFF
      ]);
      return appendCrc(pdu);
    }

    if (fc === 5) {
      const raw = String(writeValue ?? '').trim().toLowerCase();
      const on = raw === '1' || raw === 'true' || raw === 'on' || raw === 'ff00' || raw === '0xff00';
      const val = on ? 0xFF00 : 0x0000;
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
      if (!Number.isFinite(val)) throw new Error('Invalid FC06 value');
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
      if (tokens.length === 0) throw new Error('No coil values provided');
      const bits = tokens.map((t) => {
        const s = t.toLowerCase();
        return s === '1' || s === 'true' || s === 'on' ? 1 : 0;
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
      if (tokens.length === 0) throw new Error('No register values provided');
      const regs = tokens.map((t) => {
        const n = parseNumberToken(t);
        if (!Number.isFinite(n)) throw new Error(`Invalid register value: ${t}`);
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

    throw new Error(`Unsupported FC: ${fc}`);
  }

  /**
   * Estimate expected RTU response length if buffer already has enough header bytes.
   * Returns null if still indeterminate.
   */
  function expectedResponseLength(buffer) {
    if (buffer.length < 2) return null;
    const fc = buffer[1];
    // Exception frame: ID + (FC|0x80) + ExcCode + CRC(2) = 5 bytes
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
      return { ok: false, errorType: 'short', message: 'Frame too short' };
    }
    if (!verifyCrc(frame)) {
      return { ok: false, errorType: 'crc', message: 'CRC mismatch' };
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
    return {
      u32: view.getUint32(0, false),
      i32: view.getInt32(0, false),
      f32: view.getFloat32(0, false)
    };
  }

  global.ModbusRTU = {
    EXCEPTION_CODES,
    crc16,
    appendCrc,
    verifyCrc,
    bytesToHex,
    hexToBytes,
    isWriteFunction,
    buildRequestFrame,
    expectedResponseLength,
    parseResponse,
    decode32
  };
})(window);

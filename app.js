/**
 * WebModbus Tester v1.0.0 — UI & Web Serial controller
 */
(function () {
  'use strict';

  const APP_VERSION = 'v1.0.0';
  const PRESETS_KEY = 'webmodbus_presets_v1';
  const PREFS_KEY = 'webmodbus_prefs_v1';

  const I18N = {
    pl: {
      appTitle: 'WebModbus Tester',
      themeLight: 'Jasny',
      themeAuto: 'Auto',
      themeDark: 'Ciemny',
      secConnection: 'Połączenie (Web Serial)',
      statusDisconnected: 'Rozłączono',
      statusConnected: 'Połączono',
      lblBaud: 'Prędkość (Baud)',
      optCustom: 'Własna...',
      lblCustomBaud: 'Własny baud',
      lblParity: 'Parzystość',
      lblStopBits: 'Bity stopu',
      lblTimeout: 'Timeout (ms)',
      lblFrameGap: 'Przerwa ramki (ms)',
      btnConnect: 'Połącz port',
      btnDisconnect: 'Rozłącz',
      warnNoWebSerial: 'Ta przeglądarka nie obsługuje Web Serial API. Użyj Chrome lub Edge (HTTPS lub localhost).',
      tabQuery: 'Zapytanie RTU',
      tabRaw: 'Tryb RAW (HEX)',
      tabScan: 'Skaner Slave ID',
      tabPresets: 'Presety',
      lblSlaveId: 'Slave ID (0 = broadcast)',
      lblFunction: 'Funkcja (FC)',
      lblAddrMode: 'Adresowanie',
      optAddr0: '0-based (PDU)',
      optAddr1: '1-based (+1)',
      lblStartAddr: 'Adres początkowy',
      lblQty: 'Ilość',
      lblWriteValue: 'Wartość do zapisu',
      noteBroadcast: 'Adres 0 (Broadcast): dozwolony tylko dla funkcji zapisu (FC05, FC06, FC15, FC16). Urządzenia nie odsyłają odpowiedzi.',
      lblPolling: 'Polling co',
      btnSavePreset: 'Zapisz preset',
      btnSend: 'Wyślij',
      btnStop: 'Stop',
      lblRawHex: 'Ramka HEX (bajty oddzielone spacją)',
      lblAutoCrc: 'Automatycznie dopisz CRC-16/Modbus',
      lblNoReply: 'Nie oczekuj odpowiedzi (broadcast)',
      btnSendRaw: 'Wyślij RAW',
      lblScanFrom: 'Od ID',
      lblScanTo: 'Do ID',
      lblScanFc: 'Funkcja testowa',
      lblScanAddr: 'Adres rejestru',
      lblScanTimeout: 'Timeout / ID (ms)',
      btnScanStart: 'Skanuj',
      thStatus: 'Status',
      thResponse: 'Odpowiedź (HEX)',
      thAction: 'Akcja',
      emptyScan: 'Brak wyników skanowania',
      presetsHint: 'Presety zapisywane lokalnie w przeglądarce (localStorage).',
      btnExportJson: 'Eksport JSON',
      btnImportJson: 'Import JSON',
      thName: 'Nazwa',
      thAddr: 'Adres',
      thQtyVal: 'Ilość / Dane',
      emptyPresets: 'Brak zapisanych presetów',
      secResults: 'Wyniki odczytu',
      lblByteOrder: 'Kolejność 32-bit',
      emptyResults: 'Brak danych',
      secStats: 'Statystyki',
      btnReset: 'Zeruj',
      secLog: 'Log ramek TX / RX',
      btnClear: 'Wyczyść',
      hintFc5: 'Wpisz 1/0, true/false lub on/off',
      hintFc6: 'Pojedyncza liczba (np. 1234 lub 0x04D2)',
      hintFc15: 'Lista bitów oddzielona przecinkiem lub spacją (np. 1,0,1,1)',
      hintFc16: 'Lista rejestrów 16-bit oddzielona przecinkiem lub spacją (np. 100, 0x00FF, 512)',
      promptPresetName: 'Nazwa presetu:',
      msgUse: 'Użyj',
      msgDel: 'Usuń',
      msgBroadcastErr: 'Adres 0 (Broadcast) jest dozwolony tylko dla FC05, FC06, FC15, FC16.',
      msgPortOpened: 'Port szeregowy otwarty',
      msgPortClosed: 'Port szeregowy zamknięty',
      msgScanDone: 'Skanowanie zakończone. Znaleziono:',
      msgScanStopped: 'Skanowanie zatrzymane.',
      msgScanBusy: 'Zatrzymaj polling przed skanowaniem.'
    },
    en: {
      appTitle: 'WebModbus Tester',
      themeLight: 'Light',
      themeAuto: 'Auto',
      themeDark: 'Dark',
      secConnection: 'Connection (Web Serial)',
      statusDisconnected: 'Disconnected',
      statusConnected: 'Connected',
      lblBaud: 'Baud Rate',
      optCustom: 'Custom...',
      lblCustomBaud: 'Custom baud',
      lblParity: 'Parity',
      lblStopBits: 'Stop Bits',
      lblTimeout: 'Timeout (ms)',
      lblFrameGap: 'Frame Gap (ms)',
      btnConnect: 'Connect Port',
      btnDisconnect: 'Disconnect',
      warnNoWebSerial: 'This browser does not support Web Serial API. Use Chrome or Edge (HTTPS or localhost).',
      tabQuery: 'RTU Query',
      tabRaw: 'RAW Mode (HEX)',
      tabScan: 'Slave ID Scanner',
      tabPresets: 'Presets',
      lblSlaveId: 'Slave ID (0 = broadcast)',
      lblFunction: 'Function (FC)',
      lblAddrMode: 'Addressing',
      optAddr0: '0-based (PDU)',
      optAddr1: '1-based (+1)',
      lblStartAddr: 'Start Address',
      lblQty: 'Quantity',
      lblWriteValue: 'Write Value',
      noteBroadcast: 'Address 0 (Broadcast): allowed only for write functions (FC05, FC06, FC15, FC16). Devices do not reply.',
      lblPolling: 'Poll every',
      btnSavePreset: 'Save Preset',
      btnSend: 'Send',
      btnStop: 'Stop',
      lblRawHex: 'HEX Frame (space-separated bytes)',
      lblAutoCrc: 'Auto-append CRC-16/Modbus',
      lblNoReply: 'Do not expect reply (broadcast)',
      btnSendRaw: 'Send RAW',
      lblScanFrom: 'From ID',
      lblScanTo: 'To ID',
      lblScanFc: 'Probe Function',
      lblScanAddr: 'Register Address',
      lblScanTimeout: 'Timeout / ID (ms)',
      btnScanStart: 'Scan',
      thStatus: 'Status',
      thResponse: 'Response (HEX)',
      thAction: 'Action',
      emptyScan: 'No scan results yet',
      presetsHint: 'Presets are stored locally in browser (localStorage).',
      btnExportJson: 'Export JSON',
      btnImportJson: 'Import JSON',
      thName: 'Name',
      thAddr: 'Address',
      thQtyVal: 'Qty / Data',
      emptyPresets: 'No saved presets',
      secResults: 'Read Results',
      lblByteOrder: '32-bit Byte Order',
      emptyResults: 'No data',
      secStats: 'Statistics',
      btnReset: 'Reset',
      secLog: 'TX / RX Frame Log',
      btnClear: 'Clear',
      hintFc5: 'Enter 1/0, true/false or on/off',
      hintFc6: 'Single value (e.g. 1234 or 0x04D2)',
      hintFc15: 'Comma or space-separated bits (e.g. 1,0,1,1)',
      hintFc16: 'Comma or space-separated 16-bit regs (e.g. 100, 0x00FF, 512)',
      promptPresetName: 'Preset name:',
      msgUse: 'Load',
      msgDel: 'Delete',
      msgBroadcastErr: 'Address 0 (Broadcast) is only allowed for FC05, FC06, FC15, FC16.',
      msgPortOpened: 'Serial port opened',
      msgPortClosed: 'Serial port closed',
      msgScanDone: 'Scan complete. Found:',
      msgScanStopped: 'Scan stopped.',
      msgScanBusy: 'Stop polling before scanning.'
    }
  };

  const state = {
    lang: 'pl',
    theme: 'auto',
    port: null,
    reader: null,
    readLoopActive: false,
    rxChunks: [],
    rxWaiter: null,
    busy: false,
    pollTimer: null,
    scanActive: false,
    lastParsed: null,
    lastStartAddr: 0,
    stats: { tx: 0, rx: 0, crc: 0, timeout: 0, exc: 0, bcast: 0 },
    logs: [],
    presets: []
  };

  const $ = (id) => document.getElementById(id);

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || key;
  }

  function applyI18n() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-lang]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === state.lang);
    });
    updateFcUI();
    renderPresets();
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-theme-set]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themeSet === theme);
    });
    savePrefs();
  }

  function loadPrefs() {
    try {
      const p = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
      if (p.lang === 'pl' || p.lang === 'en') state.lang = p.lang;
      if (p.theme === 'light' || p.theme === 'dark' || p.theme === 'auto') state.theme = p.theme;
    } catch (_) {}
  }

  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ lang: state.lang, theme: state.theme }));
    } catch (_) {}
  }

  function nowTs() {
    const d = new Date();
    return (
      String(d.getHours()).padStart(2, '0') + ':' +
      String(d.getMinutes()).padStart(2, '0') + ':' +
      String(d.getSeconds()).padStart(2, '0') + '.' +
      String(d.getMilliseconds()).padStart(3, '0')
    );
  }

  function addLog(dir, text, cls) {
    const ts = nowTs();
    state.logs.push({ ts, dir, text, cls });
    if (state.logs.length > 2000) state.logs.shift();

    const row = document.createElement('div');
    row.className = `log-entry ${cls || ''}`;
    row.innerHTML = `<span class="log-ts">${ts}</span><span class="log-dir">${dir}</span><span>${escapeHtml(text)}</span>`;
    const view = $('logView');
    view.appendChild(row);
    while (view.children.length > 500) view.removeChild(view.firstChild);
    view.scrollTop = view.scrollHeight;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&')
      .replace(/</g, '<')
      .replace(/>/g, '>');
  }

  function updateStatsUI() {
    $('statTx').textContent = state.stats.tx;
    $('statRx').textContent = state.stats.rx;
    $('statCrc').textContent = state.stats.crc;
    $('statTimeout').textContent = state.stats.timeout;
    $('statExc').textContent = state.stats.exc;
    $('statBcast').textContent = state.stats.bcast;
  }

  function setConnectedUI(connected) {
    const pill = $('connStatus');
    pill.classList.toggle('connected', connected);
    pill.classList.toggle('disconnected', !connected);
    pill.textContent = t(connected ? 'statusConnected' : 'statusDisconnected');

    $('btnConnect').disabled = connected;
    $('btnDisconnect').disabled = !connected;
    $('btnSend').disabled = !connected;
    $('btnSendRaw').disabled = !connected;
    $('btnScanStart').disabled = !connected;
    if (!connected) {
      stopPolling();
      state.scanActive = false;
      $('btnScanStop').disabled = true;
    }
  }

  function updateFcUI() {
    const fc = Number($('funcCode').value);
    const slaveId = Number($('slaveId').value);
    const isWrite = ModbusRTU.isWriteFunction(fc);
    const isMulti = fc === 15 || fc === 16;

    $('writeWrap').classList.toggle('hidden', !isWrite);
    $('qtyWrap').classList.toggle('hidden', isWrite);

    if (fc === 5) $('writeHint').textContent = t('hintFc5');
    else if (fc === 6) $('writeHint').textContent = t('hintFc6');
    else if (fc === 15) $('writeHint').textContent = t('hintFc15');
    else if (fc === 16) $('writeHint').textContent = t('hintFc16');
    else $('writeHint').textContent = '';

    $('qty').max = (fc === 1 || fc === 2) ? '2000' : '125';
    $('broadcastNote').classList.toggle('hidden', slaveId !== 0);
    if (slaveId === 0 && !isWrite) {
      $('broadcastNote').textContent = t('msgBroadcastErr');
    } else if (slaveId === 0) {
      $('broadcastNote').textContent = t('noteBroadcast');
    }
    if (isMulti) {
      $('lblWriteData').textContent = t('lblWriteValue') + (fc === 15 ? ' (bits)' : ' (regs)');
    } else {
      $('lblWriteData').textContent = t('lblWriteValue');
    }
  }

  function getBaudRate() {
    const v = $('baudRate').value;
    if (v === 'custom') return Math.max(300, Number($('customBaud').value) || 9600);
    return Number(v);
  }

  function getTimeoutMs() {
    return Math.min(5000, Math.max(50, Number($('timeoutMs').value) || 300));
  }

  function getFrameGapMs() {
    return Math.min(500, Math.max(2, Number($('frameGapMs').value) || 15));
  }

  async function applySignals() {
    if (!state.port || typeof state.port.setSignals !== 'function') return;
    try {
      await state.port.setSignals({
        requestToSend: $('chkRts').checked,
        dataTerminalReady: $('chkDtr').checked
      });
    } catch (_) {}
  }

  async function connectPort() {
    if (!('serial' in navigator)) return;
    try {
      const port = await navigator.serial.requestPort();
      await port.open({
        baudRate: getBaudRate(),
        dataBits: 8,
        parity: $('parity').value,
        stopBits: Number($('stopBits').value),
        flowControl: 'none'
      });
      state.port = port;
      await applySignals();
      setConnectedUI(true);
      addLog('INFO', `${t('msgPortOpened')} (${getBaudRate()} 8${$('parity').value[0].toUpperCase()}${$('stopBits').value})`, 'info');
      startReadLoop();
    } catch (err) {
      addLog('ERR', String(err.message || err), 'err');
    }
  }

  async function disconnectPort() {
    stopPolling();
    state.scanActive = false;
    state.readLoopActive = false;
    if (state.rxWaiter) {
      const w = state.rxWaiter;
      state.rxWaiter = null;
      w.resolve(new Uint8Array(0));
    }
    try {
      if (state.reader) {
        await state.reader.cancel();
        state.reader.releaseLock();
        state.reader = null;
      }
    } catch (_) {}
    try {
      if (state.port) {
        await state.port.close();
        state.port = null;
      }
    } catch (_) {}
    setConnectedUI(false);
    addLog('INFO', t('msgPortClosed'), 'info');
  }

  async function startReadLoop() {
    if (!state.port || !state.port.readable) return;
    state.readLoopActive = true;
    while (state.port && state.port.readable && state.readLoopActive) {
      const reader = state.port.readable.getReader();
      state.reader = reader;
      try {
        while (state.readLoopActive) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value && value.length > 0 && state.rxWaiter) {
            state.rxWaiter.onChunk(value);
          }
        }
      } catch (err) {
        if (state.readLoopActive) {
          addLog('ERR', `RX read error: ${err.message || err}`, 'err');
        }
      } finally {
        try { reader.releaseLock(); } catch (_) {}
        state.reader = null;
      }
    }
  }

  function concatBytes(chunks) {
    let total = 0;
    for (const c of chunks) total += c.length;
    const out = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) {
      out.set(c, offset);
      offset += c.length;
    }
    return out;
  }

  async function transceive(frame, timeoutMs, gapMs, expectReply) {
    if (!state.port || !state.port.writable) throw new Error('Port not connected');

    const writer = state.port.writable.getWriter();
    let rxPromise = null;

    if (expectReply) {
      rxPromise = new Promise((resolve) => {
        const chunks = [];
        let overallTimer = null;
        let gapTimer = null;
        let settled = false;

        const finish = (data) => {
          if (settled) return;
          settled = true;
          clearTimeout(overallTimer);
          clearTimeout(gapTimer);
          if (state.rxWaiter) state.rxWaiter = null;
          resolve(data);
        };

        overallTimer = setTimeout(() => finish(concatBytes(chunks)), timeoutMs);

        state.rxWaiter = {
          resolve: finish,
          onChunk: (chunk) => {
            chunks.push(chunk);
            const buf = concatBytes(chunks);
            const expected = ModbusRTU.expectedResponseLength(buf);
            if (expected !== null && buf.length >= expected) {
              finish(buf.slice(0, expected));
              return;
            }
            clearTimeout(gapTimer);
            gapTimer = setTimeout(() => finish(concatBytes(chunks)), gapMs);
          }
        };
      });
    }

    try {
      await writer.write(frame);
    } finally {
      writer.releaseLock();
    }

    if (!expectReply) return null;
    return await rxPromise;
  }

  function getWireAddress(userAddr) {
    const mode = Number($('addrMode').value);
    if (mode === 1) return Math.max(0, userAddr - 1);
    return Math.max(0, userAddr);
  }

  async function sendQueryOnce() {
    if (!state.port || state.busy) return;
    const slaveId = Number($('slaveId').value);
    const fc = Number($('funcCode').value);
    const userAddr = Number($('startAddr').value);
    const address = getWireAddress(userAddr);
    const qty = Number($('qty').value);
    const writeValue = $('writeData').value;

    if (slaveId < 0 || slaveId > 247) {
      addLog('ERR', 'Slave ID must be 0–247', 'err');
      return;
    }
    if (slaveId === 0 && !ModbusRTU.isWriteFunction(fc)) {
      addLog('WARN', t('msgBroadcastErr'), 'warn');
      return;
    }

    let frame;
    try {
      frame = ModbusRTU.buildRequestFrame({ slaveId, fc, address, qty, writeValue });
    } catch (err) {
      addLog('ERR', String(err.message || err), 'err');
      return;
    }

    const isBroadcast = slaveId === 0;
    state.busy = true;
    state.stats.tx++;
    if (isBroadcast) state.stats.bcast++;
    updateStatsUI();

    addLog('TX', `${ModbusRTU.bytesToHex(frame)}${isBroadcast ? ' [BROADCAST]' : ''}`, 'tx');

    try {
      const rx = await transceive(frame, getTimeoutMs(), getFrameGapMs(), !isBroadcast);
      if (isBroadcast) return;

      if (!rx || rx.length === 0) {
        state.stats.timeout++;
        updateStatsUI();
        addLog('ERR', 'TIMEOUT', 'err');
        return;
      }

      const parsed = ModbusRTU.parseResponse(rx, { fc, qty, address });
      if (!parsed.ok) {
        if (parsed.errorType === 'crc') {
          state.stats.crc++;
          addLog('ERR', `${ModbusRTU.bytesToHex(rx)}  [CRC ERR]`, 'warn');
        } else if (parsed.errorType === 'exception') {
          state.stats.exc++;
          addLog('EXC', `${ModbusRTU.bytesToHex(rx)}  [${parsed.message}]`, 'exc');
        } else {
          state.stats.crc++;
          addLog('ERR', `${ModbusRTU.bytesToHex(rx)}  [${parsed.message}]`, 'err');
        }
        updateStatsUI();
        return;
      }

      state.stats.rx++;
      updateStatsUI();
      addLog('RX', ModbusRTU.bytesToHex(rx), 'rx');

      if (parsed.type === 'regs' || parsed.type === 'bits') {
        state.lastParsed = parsed;
        state.lastStartAddr = userAddr;
        renderResults();
      }
    } catch (err) {
      addLog('ERR', String(err.message || err), 'err');
    } finally {
      state.busy = false;
    }
  }

  async function sendRawFrame() {
    if (!state.port || state.busy) return;
    let bytes;
    try {
      bytes = ModbusRTU.hexToBytes($('rawHex').value);
    } catch (err) {
      addLog('ERR', String(err.message || err), 'err');
      return;
    }
    if (bytes.length < 2) {
      addLog('ERR', 'RAW frame too short', 'err');
      return;
    }
    const frame = $('rawAutoCrc').checked ? ModbusRTU.appendCrc(bytes) : bytes;
    const noReply = $('rawNoReply').checked || frame[0] === 0;

    state.busy = true;
    state.stats.tx++;
    if (noReply) state.stats.bcast++;
    updateStatsUI();
    addLog('TX', `${ModbusRTU.bytesToHex(frame)} [RAW${noReply ? ' / NO REPLY' : ''}]`, 'tx');

    try {
      const rx = await transceive(frame, getTimeoutMs(), getFrameGapMs(), !noReply);
      if (noReply) return;
      if (!rx || rx.length === 0) {
        state.stats.timeout++;
        updateStatsUI();
        addLog('ERR', 'TIMEOUT', 'err');
        return;
      }
      const crcOk = ModbusRTU.verifyCrc(rx);
      if (!crcOk) {
        state.stats.crc++;
        updateStatsUI();
        addLog('ERR', `${ModbusRTU.bytesToHex(rx)}  [CRC ERR]`, 'warn');
        return;
      }
      state.stats.rx++;
      updateStatsUI();
      addLog('RX', `${ModbusRTU.bytesToHex(rx)}  [CRC OK]`, 'rx');
    } catch (err) {
      addLog('ERR', String(err.message || err), 'err');
    } finally {
      state.busy = false;
    }
  }

  function renderResults() {
    const head = $('resultsHead');
    const body = $('resultsBody');
    const parsed = state.lastParsed;
    if (!parsed) {
      body.innerHTML = `<tr><td colspan="8" class="empty-row">${t('emptyResults')}</td></tr>`;
      return;
    }

    if (parsed.type === 'bits') {
      head.innerHTML = `<tr><th>${t('thAddr')}</th><th>BIT</th><th>STATE</th></tr>`;
      body.innerHTML = parsed.bits.map((b, i) => `
        <tr>
          <td>${state.lastStartAddr + i}</td>
          <td>${b}</td>
          <td>${b ? 'ON (1)' : 'OFF (0)'}</td>
        </tr>
      `).join('');
      return;
    }

    const order = $('byteOrder').value;
    head.innerHTML = `
      <tr>
        <th>${t('thAddr')}</th>
        <th>UINT16</th>
        <th>INT16</th>
        <th>HEX</th>
        <th>BIN</th>
        <th>UINT32 (${order})</th>
        <th>INT32 (${order})</th>
        <th>FLOAT32 (${order})</th>
      </tr>
    `;

    const regs = parsed.regs;
    body.innerHTML = regs.map((u16, i) => {
      const i16 = u16 & 0x8000 ? u16 - 0x10000 : u16;
      const hex = '0x' + u16.toString(16).toUpperCase().padStart(4, '0');
      const bin = u16.toString(2).padStart(16, '0').replace(/(.{4})/g, '$1 ').trim();
      let u32 = '—', i32 = '—', f32 = '—';
      if (i + 1 < regs.length) {
        const d = ModbusRTU.decode32(u16, regs[i + 1], order);
        u32 = d.u32;
        i32 = d.i32;
        f32 = Number.isFinite(d.f32) ? d.f32.toPrecision(6) : String(d.f32);
      }
      return `
        <tr>
          <td>${state.lastStartAddr + i}</td>
          <td>${u16}</td>
          <td>${i16}</td>
          <td>${hex}</td>
          <td>${bin}</td>
          <td>${u32}</td>
          <td>${i32}</td>
          <td>${f32}</td>
        </tr>
      `;
    }).join('');
  }

  function startPolling() {
    stopPolling();
    const interval = Math.max(50, Number($('pollInterval').value) || 1000);
    $('btnStopPoll').classList.remove('hidden');
    $('btnSend').classList.add('hidden');

    const tick = async () => {
      if (!state.pollTimer) return;
      await sendQueryOnce();
    };
    state.pollTimer = setInterval(tick, interval);
    tick();
  }

  function stopPolling() {
    if (state.pollTimer) {
      clearInterval(state.pollTimer);
      state.pollTimer = null;
    }
    $('btnStopPoll').classList.add('hidden');
    $('btnSend').classList.remove('hidden');
  }

  async function runScanner() {
    if (!state.port) return;
    if (state.pollTimer) {
      addLog('WARN', t('msgScanBusy'), 'warn');
      return;
    }
    const fromId = Math.max(1, Math.min(247, Number($('scanFrom').value) || 1));
    const toId = Math.max(fromId, Math.min(247, Number($('scanTo').value) || 32));
    const fc = Number($('scanFc').value);
    const address = Math.max(0, Number($('scanAddr').value) || 0);
    const scanTimeout = Math.max(50, Math.min(2000, Number($('scanTimeout').value) || 120));
    const gapMs = getFrameGapMs();

    state.scanActive = true;
    $('btnScanStart').disabled = true;
    $('btnScanStop').disabled = false;
    $('scanResults').innerHTML = '';

    const total = toId - fromId + 1;
    let found = 0;

    for (let id = fromId; id <= toId; id++) {
      if (!state.scanActive || !state.port) break;
      const doneCount = id - fromId + 1;
      $('scanProgress').value = Math.round((doneCount / total) * 100);
      $('scanStatusText').textContent = `ID ${id} / ${toId}`;

      const frame = ModbusRTU.buildRequestFrame({ slaveId: id, fc, address, qty: 1 });
      state.busy = true;
      state.stats.tx++;
      updateStatsUI();

      try {
        const rx = await transceive(frame, scanTimeout, gapMs, true);
        if (rx && rx.length > 0) {
          const parsed = ModbusRTU.parseResponse(rx, { fc, qty: 1, address });
          if (parsed.ok || parsed.errorType === 'exception') {
            found++;
            if (parsed.ok) state.stats.rx++;
            else state.stats.exc++;
            updateStatsUI();

            const status = parsed.ok ? 'OK' : parsed.message;
            const tr = document.createElement('tr');
            tr.innerHTML = `
              <td>${id}</td>
              <td>${escapeHtml(status)}</td>
              <td>${ModbusRTU.bytesToHex(rx)}</td>
              <td><button type="button" class="btn btn-sm" data-use-id="${id}">${t('msgUse')}</button></td>
            `;
            tr.querySelector('button').addEventListener('click', () => {
              $('slaveId').value = String(id);
              $('funcCode').value = String(fc);
              $('startAddr').value = String(address);
              updateFcUI();
              switchTab('tabQuery');
            });
            $('scanResults').appendChild(tr);
            addLog('RX', `[SCAN ID ${id}] ${ModbusRTU.bytesToHex(rx)} (${status})`, parsed.ok ? 'rx' : 'exc');
          }
        }
      } catch (_) {
      } finally {
        state.busy = false;
      }
    }

    const stopped = !state.scanActive;
    state.scanActive = false;
    $('btnScanStart').disabled = !state.port;
    $('btnScanStop').disabled = true;
    $('scanStatusText').textContent = stopped ? t('msgScanStopped') : `${t('msgScanDone')} ${found}`;
    if (found === 0) {
      $('scanResults').innerHTML = `<tr><td colspan="4" class="empty-row">${t('emptyScan')}</td></tr>`;
    }
  }

  function loadPresets() {
    try {
      const raw = localStorage.getItem(PRESETS_KEY);
      state.presets = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(state.presets)) state.presets = [];
    } catch (_) {
      state.presets = [];
    }
  }

  function savePresets() {
    try {
      localStorage.setItem(PRESETS_KEY, JSON.stringify(state.presets));
    } catch (_) {}
  }

  function renderPresets() {
    const body = $('presetsBody');
    if (state.presets.length === 0) {
      body.innerHTML = `<tr><td colspan="6" class="empty-row">${t('emptyPresets')}</td></tr>`;
      return;
    }
    body.innerHTML = state.presets.map((p, idx) => `
      <tr>
        <td>${escapeHtml(p.name)}</td>
        <td>${p.slaveId}</td>
        <td>FC${String(p.fc).padStart(2, '0')}</td>
        <td>${p.startAddr}</td>
        <td>${ModbusRTU.isWriteFunction(p.fc) ? escapeHtml(p.writeValue || '') : p.qty}</td>
        <td>
          <div class="btn-group">
            <button type="button" class="btn btn-sm" data-preset-load="${idx}">${t('msgUse')}</button>
            <button type="button" class="btn btn-sm" data-preset-del="${idx}">${t('msgDel')}</button>
          </div>
        </td>
      </tr>
    `).join('');

    body.querySelectorAll('[data-preset-load]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = state.presets[Number(btn.dataset.presetLoad)];
        if (!p) return;
        $('slaveId').value = p.slaveId;
        $('funcCode').value = p.fc;
        $('addrMode').value = p.addrMode ?? 0;
        $('startAddr').value = p.startAddr;
        $('qty').value = p.qty ?? 1;
        $('writeData').value = p.writeValue ?? '';
        updateFcUI();
        switchTab('tabQuery');
      });
    });

    body.querySelectorAll('[data-preset-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.presetDel);
        state.presets.splice(idx, 1);
        savePresets();
        renderPresets();
      });
    });
  }

  function addCurrentPreset() {
    const name = prompt(t('promptPresetName'), `ID${$('slaveId').value} FC${$('funcCode').value}`);
    if (!name) return;
    state.presets.push({
      name: name.trim(),
      slaveId: Number($('slaveId').value),
      fc: Number($('funcCode').value),
      addrMode: Number($('addrMode').value),
      startAddr: Number($('startAddr').value),
      qty: Number($('qty').value),
      writeValue: $('writeData').value
    });
    savePresets();
    renderPresets();
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function switchTab(tabId) {
    document.querySelectorAll('.tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tabId);
    });
    document.querySelectorAll('.tab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === tabId);
    });
  }

  function bindEvents() {
    $('appVersion').textContent = APP_VERSION;

    if (!('serial' in navigator)) {
      $('webSerialWarn').classList.remove('hidden');
      $('btnConnect').disabled = true;
    }

    document.querySelectorAll('[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lang = btn.dataset.lang;
        savePrefs();
        applyI18n();
      });
    });

    document.querySelectorAll('[data-theme-set]').forEach((btn) => {
      btn.addEventListener('click', () => applyTheme(btn.dataset.themeSet));
    });

    document.querySelectorAll('.tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    $('baudRate').addEventListener('change', () => {
      $('customBaudWrap').classList.toggle('hidden', $('baudRate').value !== 'custom');
    });

    $('chkRts').addEventListener('change', applySignals);
    $('chkDtr').addEventListener('change', applySignals);
    $('btnConnect').addEventListener('click', connectPort);
    $('btnDisconnect').addEventListener('click', disconnectPort);

    $('funcCode').addEventListener('change', updateFcUI);
    $('slaveId').addEventListener('input', updateFcUI);
    $('byteOrder').addEventListener('change', renderResults);

    $('btnSend').addEventListener('click', () => {
      if ($('chkPoll').checked) startPolling();
      else sendQueryOnce();
    });
    $('btnStopPoll').addEventListener('click', stopPolling);
    $('btnSendRaw').addEventListener('click', sendRawFrame);

    $('btnScanStart').addEventListener('click', runScanner);
    $('btnScanStop').addEventListener('click', () => { state.scanActive = false; });

    $('btnSavePreset').addEventListener('click', addCurrentPreset);
    $('btnExportPresets').addEventListener('click', () => {
      downloadFile('webmodbus-presets.json', JSON.stringify(state.presets, null, 2), 'application/json');
    });
    $('btnImportPresets').addEventListener('click', () => $('importPresetsFile').click());
    $('importPresetsFile').addEventListener('change', (ev) => {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (Array.isArray(parsed)) {
            state.presets = parsed;
            savePresets();
            renderPresets();
          }
        } catch (err) {
          addLog('ERR', `Import JSON error: ${err.message}`, 'err');
        }
      };
      reader.readAsText(file);
      ev.target.value = '';
    });

    $('btnResetStats').addEventListener('click', () => {
      state.stats = { tx: 0, rx: 0, crc: 0, timeout: 0, exc: 0, bcast: 0 };
      updateStatsUI();
    });

    $('btnClearLog').addEventListener('click', () => {
      state.logs = [];
      $('logView').innerHTML = '';
    });

    $('btnExportTxt').addEventListener('click', () => {
      const content = state.logs.map((l) => `${l.ts} [${l.dir}] ${l.text}`).join('\n');
      downloadFile('webmodbus-log.txt', content, 'text/plain;charset=utf-8');
    });

    $('btnExportCsv').addEventListener('click', () => {
      const header = 'timestamp,direction,message\n';
      const rows = state.logs
        .map((l) => `"${l.ts}","${l.dir}","${String(l.text).replace(/"/g, '""')}"`)
        .join('\n');
      downloadFile('webmodbus-log.csv', header + rows, 'text/csv;charset=utf-8');
    });
  }

  loadPrefs();
  loadPresets();
  bindEvents();
  applyTheme(state.theme);
  applyI18n();
})();

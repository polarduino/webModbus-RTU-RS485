/**
 * WebModbus Tester v1.0.1 — UI & Web Serial controller
 */
(function () {
  'use strict';

  const APP_VERSION = 'v1.0.1';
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
      titleFrameGap: 'Czas ciszy końca ramki: 25 ms stały bufor Windows/USB + t3.5',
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
      optAddr0: '0-based (PDU: 0–65535)',
      optAddr1: '1-based (1–65536 → PDU-1)',
      optAddrModicon: 'Modicon (auto: 40001…)',
      lblStartAddr: 'Adres początkowy',
      lblQty: 'Ilość',
      lblWriteValue: 'Wartość do zapisu',
      phWriteData: 'np. 1234 lub 0x04D2 (dla FC16: po przecinku)',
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
      thRange: 'Zakres',
      thState: 'Stan',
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
      needTwoRegs: 'Za mało rejestrów do złożenia wartości 32-bit (wymagane min. 2)',
      incompletePair: 'Niepełna para (brak drugiego rejestru)',
      secStats: 'Statystyki',
      btnReset: 'Zeruj',
      secLog: 'Log ramek TX / RX',
      btnClear: 'Wyczyść',
      hintFc5: 'Wpisz 1/0, true/false lub on/off',
      hintFc6: 'Pojedyncza liczba całkowita (np. 1234, -10 lub 0x04D2)',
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
      msgScanBusy: 'Zatrzymaj polling przed skanowaniem.',
      msgScanTimeoutWarn: 'Uwaga: Timeout/ID skanera jest <= przerwy ramki (frameGap). Zwiększ Timeout/ID.',
      errSlaveId: 'Slave ID musi być w zakresie 0–247.',
      errScanRange: 'Zakres skanera musi być w przedziale 1–247 (Od ID <= Do ID).',
      errRawShort: 'Ramka RAW jest za krótka (min. 2 bajty).',
      errFrameShort: 'Ramka za krótka',
      errHexOdd: 'Nieparzysta liczba znaków HEX.',
      errInvalidQty: 'Nieprawidłowa ilość (dozwolony zakres: {detail}).',
      errInvalidFc5: 'Nieprawidłowa wartość FC05 (użyj 1/0, true/false, on/off).',
      errInvalidFc6: 'Nieprawidłowa wartość FC06 (-32768..65535 lub HEX/BIN).',
      errEmptyBits: 'Brak wartości bitów dla FC15.',
      errInvalidBitToken: 'Nieprawidłowy bit dla FC15: {detail}',
      errEmptyRegs: 'Brak wartości rejestrów dla FC16.',
      errInvalidRegToken: 'Nieprawidłowa wartość rejestru FC16: {detail}',
      errUnsupportedFc: 'Nieobsługiwana funkcja: FC{detail}',
      errAddrNotInt: 'Adres musi być liczbą całkowitą.',
      errAddr0Range: '0-based: dozwolony zakres 0–65535.',
      errAddr1Range: '1-based: dozwolony zakres 1–65536 (brak adresu 0).',
      errModiconInvalid: 'Modicon: nieprawidłowy adres (użyj 40001–49999 / 30001–39999 / 10001–19999 / 1–65536).',
      warnModiconMismatch: 'Prefiks {addr} nie pasuje do FC{fc} (oczekiwano {expected}) → wysłano PDU {pdu} (0x{pduHex}).',
      errImportJson: 'Błąd importu JSON: {detail}'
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
      titleFrameGap: 'End-of-frame silence: 25 ms fixed Windows/USB buffer + t3.5',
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
      optAddr0: '0-based (PDU: 0–65535)',
      optAddr1: '1-based (1–65536 → PDU-1)',
      optAddrModicon: 'Modicon (auto: 40001…)',
      lblStartAddr: 'Start Address',
      lblQty: 'Quantity',
      lblWriteValue: 'Write Value',
      phWriteData: 'e.g. 1234 or 0x04D2 (FC16: comma-separated)',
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
      thRange: 'Range',
      thState: 'State',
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
      needTwoRegs: 'Not enough registers for a 32-bit value (minimum 2 required)',
      incompletePair: 'Incomplete pair (missing second register)',
      secStats: 'Statistics',
      btnReset: 'Reset',
      secLog: 'TX / RX Frame Log',
      btnClear: 'Clear',
      hintFc5: 'Enter 1/0, true/false or on/off',
      hintFc6: 'Single integer (e.g. 1234, -10 or 0x04D2)',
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
      msgScanBusy: 'Stop polling before scanning.',
      msgScanTimeoutWarn: 'Warning: Scanner Timeout/ID is <= frame gap. Consider increasing Timeout/ID.',
      errSlaveId: 'Slave ID must be between 0 and 247.',
      errScanRange: 'Scanner ID range must be within 1–247 (From ID <= To ID).',
      errRawShort: 'RAW frame is too short (min. 2 bytes).',
      errFrameShort: 'Frame too short',
      errHexOdd: 'Odd number of HEX characters.',
      errInvalidQty: 'Invalid quantity (allowed range: {detail}).',
      errInvalidFc5: 'Invalid FC05 value (use 1/0, true/false, on/off).',
      errInvalidFc6: 'Invalid FC06 value (-32768..65535 or HEX/BIN).',
      errEmptyBits: 'No bit values provided for FC15.',
      errInvalidBitToken: 'Invalid FC15 bit value: {detail}',
      errEmptyRegs: 'No register values provided for FC16.',
      errInvalidRegToken: 'Invalid FC16 register value: {detail}',
      errUnsupportedFc: 'Unsupported function: FC{detail}',
      errAddrNotInt: 'Address must be an integer.',
      errAddr0Range: '0-based: allowed range is 0–65535.',
      errAddr1Range: '1-based: allowed range is 1–65536 (address 0 is invalid).',
      errModiconInvalid: 'Modicon: invalid address (use 40001–49999 / 30001–39999 / 10001–19999 / 1–65536).',
      warnModiconMismatch: 'Prefix {addr} does not match FC{fc} (expected {expected}) → sending PDU {pdu} (0x{pduHex}).',
      errImportJson: 'JSON import error: {detail}'
    }
  };

  const state = {
    lang: 'pl',
    theme: 'auto',
    resultView: '16',
    port: null,
    reader: null,
    readLoopActive: false,
    rxWaiter: null,
    busy: false,
    pollTimer: null,
    scanActive: false,
    scanState: { status: 'idle', found: 0 },
    lastParsed: null,
    lastWireAddr: 0,
    lastFc: 3,
    stats: { tx: 0, rx: 0, crc: 0, timeout: 0, exc: 0, bcast: 0 },
    logs: [],
    presets: []
  };

  const $ = (id) => document.getElementById(id);

  function t(key, params) {
    let text = (I18N[state.lang] && I18N[state.lang][key]) || key;
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        text = text.replace(`{${k}}`, String(v));
      }
    }
    return text;
  }

  function localizeError(err) {
    if (!err) return 'Unknown error';
    const map = {
      HEX_ODD: 'errHexOdd',
      INVALID_QTY: 'errInvalidQty',
      INVALID_FC5: 'errInvalidFc5',
      INVALID_FC6: 'errInvalidFc6',
      EMPTY_BITS: 'errEmptyBits',
      INVALID_BIT_TOKEN: 'errInvalidBitToken',
      EMPTY_REGS: 'errEmptyRegs',
      INVALID_REG_TOKEN: 'errInvalidRegToken',
      UNSUPPORTED_FC: 'errUnsupportedFc'
    };
    if (err.code && map[err.code]) {
      return t(map[err.code], { detail: err.detail ?? '' });
    }
    return String(err.message || err);
  }

  function applyI18n() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.title = t(el.dataset.i18nTitle);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    document.querySelectorAll('[data-lang]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === state.lang);
    });

    const pill = $('connStatus');
    pill.textContent = t(state.port ? 'statusConnected' : 'statusDisconnected');

    if (state.scanState.status === 'done') {
      $('scanStatusText').textContent = `${t('msgScanDone')} ${state.scanState.found}`;
    } else if (state.scanState.status === 'stopped') {
      $('scanStatusText').textContent = t('msgScanStopped');
    }

    $('scanResults').querySelectorAll('[data-use-id]').forEach((btn) => {
      btn.textContent = t('msgUse');
    });

    updateFcUI();
    updateAddressPreviews();
    renderResults();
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

  function applyResultView(view) {
    state.resultView = view === '32' ? '32' : '16';
    document.querySelectorAll('[data-view-set]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.viewSet === state.resultView);
    });
    renderResults();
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

  function updateAddrInputBounds() {
    const mode = $('addrMode').value;
    let min = '0';
    let max = '65535';
    if (mode === '1') {
      min = '1';
      max = '65536';
    } else if (mode === 'modicon') {
      min = '1';
      max = '465536';
    }
    $('startAddr').min = min;
    $('startAddr').max = max;
    $('scanAddr').min = min;
    $('scanAddr').max = max;
  }

  function renderSingleAddrPreview(el, rawVal, mode, fc) {
    const res = ModbusRTU.resolveAddress(rawVal, mode, fc);
    el.classList.remove('ok', 'warn', 'err');
    if (!res.ok) {
      el.classList.add('err');
      el.textContent = t(res.errorKey);
    } else if (res.warningKey) {
      el.classList.add('warn');
      el.textContent = `PDU: ${res.wireAddr} (0x${ModbusRTU.hex4(res.wireAddr)}) ⚠`;
      el.title = t(res.warningKey, res.warningParams);
    } else {
      el.classList.add('ok');
      el.textContent = `PDU: ${res.wireAddr} (0x${ModbusRTU.hex4(res.wireAddr)})`;
      el.title = '';
    }
  }

  function updateAddressPreviews() {
    updateAddrInputBounds();
    const mode = $('addrMode').value;
    renderSingleAddrPreview($('addrPreview'), $('startAddr').value, mode, Number($('funcCode').value));
    renderSingleAddrPreview($('scanAddrPreview'), $('scanAddr').value, mode, Number($('scanFc').value));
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

  function updateRecommendedFrameGap(applyToInput) {
    const rec = ModbusRTU.calcRecommendedFrameGapMs(getBaudRate());
    $('frameGapAutoHint').textContent = `auto: ${rec} ms`;
    if (applyToInput) {
      $('frameGapMs').value = String(rec);
    }
  }

  function getTimeoutMs() {
    return Math.min(5000, Math.max(50, Number($('timeoutMs').value) || 300));
  }

  function getFrameGapMs() {
    const fallback = ModbusRTU.calcRecommendedFrameGapMs(getBaudRate());
    const val = Number($('frameGapMs').value);
    if (!Number.isFinite(val) || val < 2) return fallback;
    return Math.min(500, Math.round(val));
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
      addLog('INFO', `${t('msgPortOpened')} (${getBaudRate()} 8${$('parity').value[0].toUpperCase()}${$('stopBits').value}, gap ${getFrameGapMs()} ms)`, 'info');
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

  async function sendQueryOnce() {
    if (!state.port || state.busy) return;
    const slaveId = Number($('slaveId').value);
    const fc = Number($('funcCode').value);
    const addrMode = $('addrMode').value;
    const userAddr = $('startAddr').value;
    const qty = Number($('qty').value);
    const writeValue = $('writeData').value;

    if (!Number.isInteger(slaveId) || slaveId < 0 || slaveId > 247) {
      addLog('ERR', t('errSlaveId'), 'err');
      return;
    }
    if (slaveId === 0 && !ModbusRTU.isWriteFunction(fc)) {
      addLog('WARN', t('msgBroadcastErr'), 'warn');
      return;
    }

    const addrRes = ModbusRTU.resolveAddress(userAddr, addrMode, fc);
    if (!addrRes.ok) {
      addLog('ERR', t(addrRes.errorKey), 'err');
      return;
    }
    if (addrRes.warningKey) {
      addLog('WARN', t(addrRes.warningKey, addrRes.warningParams), 'warn');
    }

    const address = addrRes.wireAddr;
    let frame;
    try {
      frame = ModbusRTU.buildRequestFrame({ slaveId, fc, address, qty, writeValue });
    } catch (err) {
      addLog('ERR', localizeError(err), 'err');
      return;
    }

    const isBroadcast = slaveId === 0;
    state.busy = true;
    state.stats.tx++;
    if (isBroadcast) state.stats.bcast++;
    updateStatsUI();

    const pduTag = `[PDU 0x${ModbusRTU.hex4(address)}]`;
    addLog('TX', `${ModbusRTU.bytesToHex(frame)}  ${pduTag}${isBroadcast ? ' [BROADCAST]' : ''}`, 'tx');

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
          addLog('ERR', `${ModbusRTU.bytesToHex(rx)}  [${t('errFrameShort')}]`, 'err');
        }
        updateStatsUI();
        return;
      }

      state.stats.rx++;
      updateStatsUI();
      addLog('RX', ModbusRTU.bytesToHex(rx), 'rx');

      if (parsed.type === 'regs' || parsed.type === 'bits') {
        state.lastParsed = parsed;
        state.lastWireAddr = address;
        state.lastFc = fc;
        renderResults();
      }
    } catch (err) {
      addLog('ERR', localizeError(err), 'err');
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
      addLog('ERR', localizeError(err), 'err');
      return;
    }
    if (bytes.length < 2) {
      addLog('ERR', t('errRawShort'), 'err');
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
      if (!ModbusRTU.verifyCrc(rx)) {
        state.stats.crc++;
        updateStatsUI();
        addLog('ERR', `${ModbusRTU.bytesToHex(rx)}  [CRC ERR]`, 'warn');
        return;
      }
      state.stats.rx++;
      updateStatsUI();
      addLog('RX', `${ModbusRTU.bytesToHex(rx)}  [CRC OK]`, 'rx');
    } catch (err) {
      addLog('ERR', localizeError(err), 'err');
    } finally {
      state.busy = false;
    }
  }

  function renderResults() {
    const head = $('resultsHead');
    const body = $('resultsBody');
    const viewSwitch = $('viewSwitch');
    const byteOrderWrap = $('byteOrderWrap');
    const parsed = state.lastParsed;
    const mode = $('addrMode').value;

    if (!parsed) {
      viewSwitch.classList.remove('hidden');
      byteOrderWrap.classList.toggle('hidden', state.resultView !== '32');
      if (state.resultView === '32') {
        const order = $('byteOrder').value;
        head.innerHTML = `<tr><th>${t('thRange')}</th><th>HEX (32-bit)</th><th>UINT32 (${order})</th><th>INT32 (${order})</th><th>FLOAT32 (${order})</th></tr>`;
      } else {
        head.innerHTML = `<tr><th>${t('thAddr')}</th><th>UINT16</th><th>INT16</th><th>HEX</th><th>BIN</th></tr>`;
      }
      body.innerHTML = `<tr><td colspan="5" class="empty-row">${t('emptyResults')}</td></tr>`;
      return;
    }

    if (parsed.type === 'bits') {
      viewSwitch.classList.add('hidden');
      byteOrderWrap.classList.add('hidden');
      head.innerHTML = `<tr><th>${t('thAddr')}</th><th>BIT</th><th>${t('thState')}</th></tr>`;
      body.innerHTML = parsed.bits.map((b, i) => {
        const wAddr = state.lastWireAddr + i;
        const label = ModbusRTU.formatDisplayAddress(wAddr, state.lastFc, mode);
        const pdu = `0x${ModbusRTU.hex4(wAddr)}`;
        return `
          <tr>
            <td title="PDU ${pdu}">${label} <span class="muted">(${pdu})</span></td>
            <td>${b}</td>
            <td>${b ? 'ON (1)' : 'OFF (0)'}</td>
          </tr>
        `;
      }).join('');
      return;
    }

    viewSwitch.classList.remove('hidden');
    const regs = parsed.regs;

    if (state.resultView === '16') {
      byteOrderWrap.classList.add('hidden');
      head.innerHTML = `
        <tr>
          <th>${t('thAddr')}</th>
          <th>UINT16</th>
          <th>INT16</th>
          <th>HEX</th>
          <th>BIN</th>
        </tr>
      `;
      body.innerHTML = regs.map((u16, i) => {
        const wAddr = state.lastWireAddr + i;
        const label = ModbusRTU.formatDisplayAddress(wAddr, state.lastFc, mode);
        const pdu = `0x${ModbusRTU.hex4(wAddr)}`;
        const i16 = u16 & 0x8000 ? u16 - 0x10000 : u16;
        const hex = '0x' + ModbusRTU.hex4(u16);
        const bin = u16.toString(2).padStart(16, '0').replace(/(.{4})/g, '$1 ').trim();
        return `
          <tr>
            <td title="PDU ${pdu}">${label} <span class="muted">(${pdu})</span></td>
            <td>${u16}</td>
            <td>${i16}</td>
            <td>${hex}</td>
            <td>${bin}</td>
          </tr>
        `;
      }).join('');
      return;
    }

    // 32-bit view: disjoint pairs (R0, R1), (R2, R3), ...
    byteOrderWrap.classList.remove('hidden');
    const order = $('byteOrder').value;
    head.innerHTML = `
      <tr>
        <th>${t('thRange')}</th>
        <th>HEX (32-bit)</th>
        <th>UINT32 (${order})</th>
        <th>INT32 (${order})</th>
        <th>FLOAT32 (${order})</th>
      </tr>
    `;

    if (regs.length < 2) {
      body.innerHTML = `<tr><td colspan="5" class="empty-row">${t('needTwoRegs')}</td></tr>`;
      return;
    }

    const rows = [];
    for (let i = 0; i + 1 < regs.length; i += 2) {
      const w0 = state.lastWireAddr + i;
      const w1 = state.lastWireAddr + i + 1;
      const l0 = ModbusRTU.formatDisplayAddress(w0, state.lastFc, mode);
      const l1 = ModbusRTU.formatDisplayAddress(w1, state.lastFc, mode);
      const pduRange = `0x${ModbusRTU.hex4(w0)}–0x${ModbusRTU.hex4(w1)}`;
      const d = ModbusRTU.decode32(regs[i], regs[i + 1], order);
      const f32 = Number.isFinite(d.f32)
        ? (Object.is(d.f32, -0) ? '-0' : d.f32.toPrecision(6))
        : String(d.f32);
      rows.push(`
        <tr>
          <td title="PDU ${pduRange}">${l0}–${l1}</td>
          <td>${d.hex}</td>
          <td>${d.u32}</td>
          <td>${d.i32}</td>
          <td>${f32}</td>
        </tr>
      `);
    }

    if (regs.length % 2 === 1) {
      const lastWire = state.lastWireAddr + regs.length - 1;
      const lastLabel = ModbusRTU.formatDisplayAddress(lastWire, state.lastFc, mode);
      rows.push(`
        <tr class="incomplete-pair">
          <td title="PDU 0x${ModbusRTU.hex4(lastWire)}">${lastLabel}</td>
          <td colspan="4">${t('incompletePair')}</td>
        </tr>
      `);
    }

    body.innerHTML = rows.join('');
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
    const fromId = Number($('scanFrom').value);
    const toId = Number($('scanTo').value);
    if (!Number.isInteger(fromId) || !Number.isInteger(toId) || fromId < 1 || toId > 247 || fromId > toId) {
      addLog('ERR', t('errScanRange'), 'err');
      return;
    }

    const fc = Number($('scanFc').value);
    const scanMode = $('addrMode').value;
    const scanUserAddr = $('scanAddr').value;
    const addrRes = ModbusRTU.resolveAddress(scanUserAddr, scanMode, fc);
    if (!addrRes.ok) {
      addLog('ERR', t(addrRes.errorKey), 'err');
      return;
    }
    if (addrRes.warningKey) {
      addLog('WARN', t(addrRes.warningKey, addrRes.warningParams), 'warn');
    }

    const address = addrRes.wireAddr;
    const scanTimeout = Math.max(50, Math.min(2000, Number($('scanTimeout').value) || 120));
    const gapMs = getFrameGapMs();

    if (scanTimeout <= gapMs) {
      addLog('WARN', t('msgScanTimeoutWarn'), 'warn');
    }

    state.scanActive = true;
    state.scanState = { status: 'running', found: 0 };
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
              $('addrMode').value = scanMode;
              $('startAddr').value = String(scanUserAddr);
              updateFcUI();
              updateAddressPreviews();
              switchTab('tabQuery');
            });
            $('scanResults').appendChild(tr);
            addLog('RX', `[SCAN ID ${id} PDU 0x${ModbusRTU.hex4(address)}] ${ModbusRTU.bytesToHex(rx)} (${status})`, parsed.ok ? 'rx' : 'exc');
          } else {
            state.stats.crc++;
            updateStatsUI();
            addLog('ERR', `[SCAN ID ${id}] ${ModbusRTU.bytesToHex(rx)} [CRC ERR]`, 'warn');
          }
        }
      } catch (_) {
      } finally {
        state.busy = false;
      }
    }

    const stopped = !state.scanActive;
    state.scanActive = false;
    state.scanState = { status: stopped ? 'stopped' : 'done', found };
    $('btnScanStart').disabled = !state.port;
    $('btnScanStop').disabled = true;
    $('scanStatusText').textContent = stopped ? t('msgScanStopped') : `${t('msgScanDone')} ${found}`;
    if (found === 0) {
      $('scanResults').innerHTML = `<tr><td colspan="4" class="empty-row" data-i18n="emptyScan">${t('emptyScan')}</td></tr>`;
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
        $('addrMode').value = String(p.addrMode ?? '0');
        $('startAddr').value = p.startAddr;
        $('qty').value = p.qty ?? 1;
        $('writeData').value = p.writeValue ?? '';
        updateFcUI();
        updateAddressPreviews();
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
      addrMode: $('addrMode').value,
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

    document.querySelectorAll('[data-view-set]').forEach((btn) => {
      btn.addEventListener('click', () => applyResultView(btn.dataset.viewSet));
    });

    document.querySelectorAll('.tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    $('baudRate').addEventListener('change', () => {
      $('customBaudWrap').classList.toggle('hidden', $('baudRate').value !== 'custom');
      updateRecommendedFrameGap(true);
    });
    $('customBaud').addEventListener('input', () => updateRecommendedFrameGap(true));

    $('chkRts').addEventListener('change', applySignals);
    $('chkDtr').addEventListener('change', applySignals);
    $('btnConnect').addEventListener('click', connectPort);
    $('btnDisconnect').addEventListener('click', disconnectPort);

    $('funcCode').addEventListener('change', () => {
      updateFcUI();
      updateAddressPreviews();
    });
    $('slaveId').addEventListener('input', updateFcUI);
    $('addrMode').addEventListener('change', () => {
      updateAddressPreviews();
      renderResults();
    });
    $('startAddr').addEventListener('input', updateAddressPreviews);
    $('scanAddr').addEventListener('input', updateAddressPreviews);
    $('scanFc').addEventListener('change', updateAddressPreviews);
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
          addLog('ERR', t('errImportJson', { detail: err.message }), 'err');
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

    window.addEventListener('beforeunload', () => {
      stopPolling();
      state.scanActive = false;
    });
  }

  loadPrefs();
  loadPresets();
  bindEvents();
  updateRecommendedFrameGap(true);
  applyTheme(state.theme);
  applyI18n();
})();

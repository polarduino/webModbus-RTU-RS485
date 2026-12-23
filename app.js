/**
 * WebModbus Tester v1.1.1 — UI & Transport controller
 */
(function () {
  'use strict';

  const APP_VERSION = 'v1.1.1';
  const PRESETS_KEY = 'webmodbus_presets_v1';
  const PREFS_KEY = 'webmodbus_prefs_v1';

  const I18N = {
    pl: {
      appTitle: 'WebModbus Tester',
      themeLight: 'Jasny',
      themeAuto: 'Auto',
      themeDark: 'Ciemny',
      secConnection: 'Połączenie',
      detectedAndroid: 'Wykryto: Android',
      detectedDesktop: 'Wykryto: PC',
      modeCom: 'Windows / PC (COM)',
      modeWebUsb: 'Android (USB OTG)',
      modeBtSpp: 'BT SPP (Bluetooth)',
      hintModeCom: 'Kiedy użyć: kabel USB–RS485 lub port COM na komputerze (Windows / Linux / macOS) w Chrome lub Edge.',
      hintModeWebUsb: 'Kiedy użyć: kabel USB–RS485 podpięty przez OTG do telefonu/tabletu Android (FTDI, CH340/CH341, CP210x, PL2303, CDC-ACM).',
      hintModeBtSpp: 'Kiedy użyć: sparowany moduł Bluetooth Classic (np. HC-05, HC-06, mostek BT–RS485; profil SPP). Brak obsługi BLE (HM-10, ESP32 BLE). Prędkość RS485 ustawiasz po stronie modułu BT.',
      warnComOnAndroid: 'Wykryto Android: dla kabla USB–RS485 przełącz na „2. Android (USB OTG)”, a dla Bluetooth na „3. BT SPP”.',
      warnUsbOnDesktop: 'Wykryto komputer: systemowy sterownik portu COM zwykle blokuje WebUSB — zalecany jest tryb „1. Windows / PC (COM)”.',
      warnBtAndroidVer: 'Na Androidzie profil BT SPP wymaga zwykle Chrome 138+ lub nowszej przeglądarki Chromium. W razie pustej listy po włączeniu BT uruchom przeglądarkę ponownie.',
      warnNoSerialApi: 'Ta przeglądarka nie obsługuje Web Serial API dla wybranego trybu. Użyj Chrome lub Edge.',
      warnNoWebUsbApi: 'Ta przeglądarka nie obsługuje WebUSB API. Użyj Chrome lub Edge.',
      warnInsecureContext: 'Połączenie wymaga bezpiecznego kontekstu (HTTPS lub localhost) — otwarcie z pliku lokalnego lub http://IP blokuje dostęp do portów.',
      lblShowAllUsb: 'Pokaż wszystkie urządzenia USB (diagnostyka VID:PID)',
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
      msgPortOpened: 'Połączono',
      msgPortClosed: 'Rozłączono port',
      msgPortLost: 'Urządzenie zostało odłączone.',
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
      errImportJson: 'Błąd importu JSON: {detail}',
      errApiNoSerial: 'Brak wsparcia Web Serial API w tej przeglądarce.',
      errApiNoWebUsb: 'Brak wsparcia WebUSB API w tej przeglądarce.',
      errUsbUnsupported: 'Nieobsługiwany chipset USB ({detail}). Sprawdź wpis interfejsów w logu.',
      errUsbNoEndpoints: 'Brak endpointów bulk IN/OUT w wybranym urządzeniu USB ({detail}).',
      errUsbBaudUnsupported: 'Nieobsługiwany baudrate dla CH340/CH341: {detail}',
      errUsbWriteStall: 'Błąd zapisu USB (STALL) — spróbuj ponownie.',
      errUsbWrite: 'Błąd zapisu USB ({detail}).',
      errPortNotOpen: 'Port nie jest otwarty.',
      errHexChar: 'Nieprawidłowy znak w HEX: {detail}',
      errAddrOverflow: 'Zakres wykracza poza adres 65535 ({detail}).',
      errRxStopped: 'Odczyt z portu przerwany po błędach.',
      errMismatch: 'Odpowiedź niezgodna z zapytaniem: {detail}',
      msgForeignFrame: 'Pominięto ramkę od innego urządzenia',
      msgBusy: 'Port zajęty - poczekaj na koniec transmisji lub zatrzymaj skaner.',
      errPresetInvalid: 'Uzupełnij poprawnie Slave ID, adres i ilość.',
      errPresetsSkipped: 'Pominięto nieprawidłowe presety: {detail}',
      errNotArray: 'oczekiwano tablicy presetów'
    },
    en: {
      appTitle: 'WebModbus Tester',
      themeLight: 'Light',
      themeAuto: 'Auto',
      themeDark: 'Dark',
      secConnection: 'Connection',
      detectedAndroid: 'Detected: Android',
      detectedDesktop: 'Detected: PC',
      modeCom: 'Windows / PC (COM)',
      modeWebUsb: 'Android (USB OTG)',
      modeBtSpp: 'BT SPP (Bluetooth)',
      hintModeCom: 'When to use: USB–RS485 cable or COM port on desktop (Windows / Linux / macOS) in Chrome or Edge.',
      hintModeWebUsb: 'When to use: USB–RS485 cable via OTG on an Android phone/tablet (FTDI, CH340/CH341, CP210x, PL2303, CDC-ACM).',
      hintModeBtSpp: 'When to use: paired Bluetooth Classic module (e.g. HC-05, HC-06, BT–RS485 bridge; SPP profile). No BLE support (HM-10, ESP32 BLE). RS485 baud rate is configured on the BT module itself.',
      warnComOnAndroid: 'Android detected: switch to "2. Android (USB OTG)" for a USB cable, or "3. BT SPP" for Bluetooth.',
      warnUsbOnDesktop: 'Desktop detected: the OS COM driver typically locks USB devices — "1. Windows / PC (COM)" is recommended.',
      warnBtAndroidVer: 'On Android, BT SPP typically requires Chrome 138+ or a newer Chromium browser. If the list is empty after enabling BT, restart the browser.',
      warnNoSerialApi: 'This browser does not support Web Serial API for the selected mode. Use Chrome or Edge.',
      warnNoWebUsbApi: 'This browser does not support WebUSB API. Use Chrome or Edge.',
      warnInsecureContext: 'Ports require a secure context (HTTPS or localhost) — opening via local file or http://IP blocks access.',
      lblShowAllUsb: 'Show all USB devices (VID:PID diagnostics)',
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
      msgPortOpened: 'Connected',
      msgPortClosed: 'Port disconnected',
      msgPortLost: 'Device was disconnected.',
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
      errImportJson: 'JSON import error: {detail}',
      errApiNoSerial: 'Web Serial API is not supported in this browser.',
      errApiNoWebUsb: 'WebUSB API is not supported in this browser.',
      errUsbUnsupported: 'Unsupported USB chipset ({detail}). Check interface details in the log.',
      errUsbNoEndpoints: 'No bulk IN/OUT endpoints found on USB device ({detail}).',
      errUsbBaudUnsupported: 'Unsupported CH340/CH341 baud rate: {detail}',
      errUsbWriteStall: 'USB write error (STALL) — please retry.',
      errUsbWrite: 'USB write error ({detail}).',
      errPortNotOpen: 'Port is not open.',
      errHexChar: 'Invalid HEX character: {detail}',
      errAddrOverflow: 'Range exceeds address 65535 ({detail}).',
      errRxStopped: 'Port reading stopped after errors.',
      errMismatch: 'Response does not match request: {detail}',
      msgForeignFrame: 'Skipped a frame from another device',
      msgBusy: 'Port busy - wait for the transfer to finish or stop the scanner.',
      errPresetInvalid: 'Enter a valid Slave ID, address and quantity.',
      errPresetsSkipped: 'Skipped invalid presets: {detail}',
      errNotArray: 'expected an array of presets'
    }
  };

  const VALID_TRANSPORTS = ['com', 'webusb', 'bt-spp'];

  const state = {
    lang: 'pl',
    theme: 'auto',
    platform: SerialTransport.detectPlatform(),
    transportMode: SerialTransport.getDefaultMode(),
    resultView: '16',
    transport: null,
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
      HEX_CHAR: 'errHexChar',
      ADDR_OVERFLOW: 'errAddrOverflow',
      RX_STOPPED: 'errRxStopped',
      INVALID_QTY: 'errInvalidQty',
      INVALID_FC5: 'errInvalidFc5',
      INVALID_FC6: 'errInvalidFc6',
      EMPTY_BITS: 'errEmptyBits',
      INVALID_BIT_TOKEN: 'errInvalidBitToken',
      EMPTY_REGS: 'errEmptyRegs',
      INVALID_REG_TOKEN: 'errInvalidRegToken',
      UNSUPPORTED_FC: 'errUnsupportedFc',
      API_NO_SERIAL: 'errApiNoSerial',
      API_NO_WEBUSB: 'errApiNoWebUsb',
      USB_UNSUPPORTED_DEVICE: 'errUsbUnsupported',
      USB_NO_ENDPOINTS: 'errUsbNoEndpoints',
      USB_BAUD_UNSUPPORTED: 'errUsbBaudUnsupported',
      USB_WRITE_STALL: 'errUsbWriteStall',
      USB_WRITE_ERR: 'errUsbWrite',
      PORT_NOT_OPEN: 'errPortNotOpen'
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

    $('detectedPlatform').textContent = t(state.platform === 'android' ? 'detectedAndroid' : 'detectedDesktop');

    const pill = $('connStatus');
    pill.textContent = t(state.transport ? 'statusConnected' : 'statusDisconnected');

    if (state.scanState.status === 'done') {
      $('scanStatusText').textContent = `${t('msgScanDone')} ${state.scanState.found}`;
    } else if (state.scanState.status === 'stopped') {
      $('scanStatusText').textContent = t('msgScanStopped');
    }

    $('scanResults').querySelectorAll('[data-use-id]').forEach((btn) => {
      btn.textContent = t('msgUse');
    });

    updateTransportUI();
    updateFcUI();
    updateAddressPreviews();
    renderResults();
    renderPresets();
  }

  function updateTransportUI() {
    const mode = state.transportMode;
    const isConnected = Boolean(state.transport);
    const isBt = mode === 'bt-spp';
    const isUsb = mode === 'webusb';
    const supported = SerialTransport.isModeSupported(mode);

    document.querySelectorAll('[data-transport]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.transport === mode);
      btn.disabled = isConnected;
    });

    // Dynamic "When to use" hint
    const hintKey = isUsb ? 'hintModeWebUsb' : (isBt ? 'hintModeBtSpp' : 'hintModeCom');
    $('transportHint').textContent = t(hintKey);

    // Mismatch / environment note
    let warnText = '';
    if (mode === 'com' && state.platform === 'android') {
      warnText = t('warnComOnAndroid');
    } else if (mode === 'webusb' && state.platform === 'desktop') {
      warnText = t('warnUsbOnDesktop');
    } else if (mode === 'bt-spp' && state.platform === 'android') {
      warnText = t('warnBtAndroidVer');
    }
    const warnEl = $('transportMismatchWarn');
    warnEl.textContent = warnText;
    warnEl.classList.toggle('hidden', !warnText);

    // Mode-specific controls
    $('chkShowAllUsbWrap').classList.toggle('hidden', !isUsb);

    const disableSerialParams = isBt || isConnected;
    $('baudRate').disabled = disableSerialParams;
    $('customBaud').disabled = disableSerialParams;
    $('parity').disabled = disableSerialParams;
    $('stopBits').disabled = disableSerialParams;
    $('chkRts').disabled = isBt;
    $('chkDtr').disabled = isBt;

    $('lblBaudWrap').classList.toggle('is-disabled', isBt);
    $('lblParityWrap').classList.toggle('is-disabled', isBt);
    $('lblStopWrap').classList.toggle('is-disabled', isBt);
    $('chkRtsWrap').classList.toggle('hidden', isBt);
    $('chkDtrWrap').classList.toggle('hidden', isBt);

    // API support & secure context check
    const apiWarn = $('apiWarn');
    if (!window.isSecureContext) {
      apiWarn.textContent = t('warnInsecureContext');
      apiWarn.classList.remove('hidden');
      $('btnConnect').disabled = true;
    } else if (!supported) {
      apiWarn.textContent = t(isUsb ? 'warnNoWebUsbApi' : 'warnNoSerialApi');
      apiWarn.classList.remove('hidden');
      $('btnConnect').disabled = true;
    } else {
      apiWarn.classList.add('hidden');
      $('btnConnect').disabled = isConnected;
    }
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
      if (VALID_TRANSPORTS.includes(p.transport)) {
        state.transportMode = p.transport;
      } else {
        state.transportMode = SerialTransport.getDefaultMode();
      }
    } catch (_) {
      state.transportMode = SerialTransport.getDefaultMode();
    }
  }

  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({
        lang: state.lang,
        theme: state.theme,
        transport: state.transportMode
      }));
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

  // \u0026 = ampersand; keeps the entities intact if the file is copied through HTML tools
  const HTML_ESCAPES = {
    '&': '\u0026amp;',
    '<': '\u0026lt;',
    '>': '\u0026gt;',
    '"': '\u0026quot;',
    "'": '\u0026#39;'
  };

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);
  }

  /** Empty field must not become 0 (= broadcast). */
  function readInt(value) {
    const text = String(value ?? '').trim();
    return text === '' ? NaN : Number(text);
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

    $('btnDisconnect').disabled = !connected;
    $('btnSend').disabled = !connected;
    $('btnSendRaw').disabled = !connected;
    $('btnScanStart').disabled = !connected;
    if (!connected) {
      stopPolling();
      state.scanActive = false;
      $('btnScanStop').disabled = true;
    }
    updateTransportUI();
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
    el.title = '';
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
    const slaveId = readInt($('slaveId').value);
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
    if (!state.transport) return;
    try {
      await state.transport.setSignals({
        rts: $('chkRts').checked,
        dtr: $('chkDtr').checked
      });
    } catch (_) {}
  }

  function settlePendingRx() {
    if (state.rxWaiter) {
      const w = state.rxWaiter;
      state.rxWaiter = null;
      w.resolve(new Uint8Array(0));
    }
  }

  function handleTransportDisconnect() {
    state.transport = null;
    settlePendingRx();
    setConnectedUI(false);
    addLog('WARN', t('msgPortLost'), 'warn');
  }

  async function connectPort() {
    if (state.transport) return;
    try {
      const session = await SerialTransport.open({
        mode: state.transportMode,
        baudRate: getBaudRate(),
        parity: $('parity').value,
        stopBits: Number($('stopBits').value),
        rts: $('chkRts').checked,
        dtr: $('chkDtr').checked,
        showAllUsb: $('chkShowAllUsb').checked,
        onInfo: (msg) => addLog('INFO', msg, 'info'),
        onChunk: (chunk) => {
          if (state.rxWaiter) state.rxWaiter.onChunk(chunk);
        },
        onError: (err) => {
          addLog('ERR', `RX error: ${localizeError(err)}`, 'err');
        },
        onDisconnect: handleTransportDisconnect
      });

      state.transport = session;
      setConnectedUI(true);
      addLog('INFO', `${t('msgPortOpened')}: ${session.description}, gap ${getFrameGapMs()} ms`, 'info');
    } catch (err) {
      if (err && err.name === 'NotFoundError') return; // User canceled picker
      addLog('ERR', localizeError(err), 'err');
    }
  }

  async function disconnectPort() {
    stopPolling();
    state.scanActive = false;
    settlePendingRx();
    const tSession = state.transport;
    state.transport = null;
    if (tSession) {
      try { await tSession.close(); } catch (_) {}
    }
    setConnectedUI(false);
    addLog('INFO', t('msgPortClosed'), 'info');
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

  /**
   * Send a frame and collect the reply.
   * timeoutMs limits the wait for the first byte; once data flows, the end of
   * frame is detected by expected length or gap. expectedSlave (optional) makes
   * late frames from other devices to be skipped.
   */
  async function transceive(frame, timeoutMs, gapMs, expectReply, expectedSlave) {
    const session = state.transport;
    if (!session) throw Object.assign(new Error('Port not open'), { code: 'PORT_NOT_OPEN' });

    if (!expectReply) {
      await session.write(frame);
      return null;
    }

    const byteMs = 11000 / getBaudRate();
    const maxRxMs = Math.ceil(256 * byteMs) + 1000;
    let chunks = [];
    let firstByteTimer = null;
    let gapTimer = null;
    let hardTimer = null;
    let deadline = 0;
    let settled = false;
    let done;
    const rxPromise = new Promise((resolve) => { done = resolve; });

    const clearTimers = () => {
      clearTimeout(firstByteTimer);
      clearTimeout(gapTimer);
      clearTimeout(hardTimer);
      hardTimer = null;
    };

    const waiter = {
      resolve: (data) => {
        if (settled) return;
        settled = true;
        clearTimers();
        if (state.rxWaiter === waiter) state.rxWaiter = null;
        done(data);
      },
      onChunk: (chunk) => {
        chunks.push(chunk);
        let buf = concatBytes(chunks);
        clearTimers();

        let expected = ModbusRTU.expectedResponseLength(buf);
        while (expected !== null && buf.length >= expected) {
          const candidate = buf.slice(0, expected);
          const foreign = expectedSlave !== undefined &&
            candidate[0] !== expectedSlave && ModbusRTU.verifyCrc(candidate);
          if (!foreign) {
            waiter.resolve(candidate);
            return;
          }
          addLog('WARN', `${t('msgForeignFrame')}: ${ModbusRTU.bytesToHex(candidate)}`, 'warn');
          buf = buf.slice(expected);
          expected = ModbusRTU.expectedResponseLength(buf);
        }

        chunks = buf.length ? [buf] : [];
        if (!buf.length) {
          armFirstByteTimer(Math.max(0, deadline - Date.now()));
          return;
        }
        gapTimer = setTimeout(() => waiter.resolve(concatBytes(chunks)), gapMs);
        hardTimer = setTimeout(() => waiter.resolve(concatBytes(chunks)), maxRxMs);
      }
    };

    function armFirstByteTimer(ms) {
      clearTimeout(firstByteTimer);
      firstByteTimer = setTimeout(() => waiter.resolve(concatBytes(chunks)), ms);
    }

    state.rxWaiter = waiter;
    const firstByteMs = timeoutMs + Math.ceil(frame.length * byteMs);
    deadline = Date.now() + firstByteMs;

    try {
      await session.write(frame);
    } catch (err) {
      waiter.resolve(new Uint8Array(0));
      throw err;
    }

    if (!settled && chunks.length === 0) {
      deadline = Date.now() + firstByteMs;
      armFirstByteTimer(firstByteMs);
    }
    return await rxPromise;
  }

  async function sendQueryOnce(fromPoll) {
    const session = state.transport;
    if (!session) return;
    if (state.busy) {
      if (fromPoll !== true) addLog('WARN', t('msgBusy'), 'warn');
      return;
    }
    const slaveId = readInt($('slaveId').value);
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
      const rx = await transceive(frame, getTimeoutMs(), getFrameGapMs(), !isBroadcast, slaveId);
      if (isBroadcast || state.transport !== session) return;

      if (!rx || rx.length === 0) {
        state.stats.timeout++;
        updateStatsUI();
        addLog('ERR', 'TIMEOUT', 'err');
        return;
      }

      const parsed = ModbusRTU.parseResponse(rx, { slaveId, fc, qty, address, request: frame });
      if (!parsed.ok) {
        if (parsed.errorType === 'crc') {
          state.stats.crc++;
          addLog('ERR', `${ModbusRTU.bytesToHex(rx)}  [CRC ERR]`, 'warn');
        } else if (parsed.errorType === 'exception') {
          state.stats.exc++;
          addLog('EXC', `${ModbusRTU.bytesToHex(rx)}  [${parsed.message}]`, 'exc');
        } else if (parsed.errorType === 'mismatch') {
          addLog('ERR', `${ModbusRTU.bytesToHex(rx)}  [${t('errMismatch', { detail: parsed.detail })}]`, 'err');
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
    const session = state.transport;
    if (!session) return;
    if (state.busy) {
      addLog('WARN', t('msgBusy'), 'warn');
      return;
    }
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
      if (noReply || state.transport !== session) return;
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
    if (state.scanActive) {
      addLog('WARN', t('msgBusy'), 'warn');
      return;
    }
    const interval = Math.max(50, Number($('pollInterval').value) || 1000);
    $('btnStopPoll').classList.remove('hidden');
    $('btnSend').classList.add('hidden');

    const tick = async () => {
      if (!state.pollTimer) return;
      await sendQueryOnce(true);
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
    if (!state.transport) return;
    if (state.pollTimer) {
      addLog('WARN', t('msgScanBusy'), 'warn');
      return;
    }
    if (state.busy) {
      addLog('WARN', t('msgBusy'), 'warn');
      return;
    }
    const fromId = readInt($('scanFrom').value);
    const toId = readInt($('scanTo').value);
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

    try {
      ModbusRTU.buildRequestFrame({ slaveId: fromId, fc, address, qty: 1 });
    } catch (err) {
      addLog('ERR', localizeError(err), 'err');
      return;
    }

    state.scanActive = true;
    state.busy = true;
    state.scanState = { status: 'running', found: 0 };
    $('btnScanStart').disabled = true;
    $('btnScanStop').disabled = false;
    $('scanResults').innerHTML = '';

    const total = toId - fromId + 1;
    let found = 0;

    for (let id = fromId; id <= toId; id++) {
      if (!state.scanActive || !state.transport) break;
      const doneCount = id - fromId + 1;
      $('scanProgress').value = Math.round((doneCount / total) * 100);
      $('scanStatusText').textContent = `ID ${id} / ${toId}`;

      const frame = ModbusRTU.buildRequestFrame({ slaveId: id, fc, address, qty: 1 });
      state.stats.tx++;
      updateStatsUI();

      try {
        const rx = await transceive(frame, scanTimeout, gapMs, true, id);
        if (rx && rx.length > 0) {
          const parsed = ModbusRTU.parseResponse(rx, { slaveId: id, fc, qty: 1, address, request: frame });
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
          } else if (parsed.errorType === 'mismatch') {
            addLog('ERR', `[SCAN ID ${id}] ${ModbusRTU.bytesToHex(rx)} [${t('errMismatch', { detail: parsed.detail })}]`, 'err');
          } else {
            state.stats.crc++;
            updateStatsUI();
            addLog('ERR', `[SCAN ID ${id}] ${ModbusRTU.bytesToHex(rx)} [CRC ERR]`, 'warn');
          }
        }
      } catch (err) {
        addLog('ERR', `[SCAN ID ${id}] ${localizeError(err)}`, 'err');
        state.scanActive = false;
      }
    }
    state.busy = false;

    const stopped = !state.scanActive;
    state.scanActive = false;
    state.scanState = { status: stopped ? 'stopped' : 'done', found };
    $('btnScanStart').disabled = !state.transport;
    $('btnScanStop').disabled = true;
    $('scanStatusText').textContent = stopped ? t('msgScanStopped') : `${t('msgScanDone')} ${found}`;
    if (found === 0) {
      $('scanResults').innerHTML = `<tr><td colspan="4" class="empty-row" data-i18n="emptyScan">${t('emptyScan')}</td></tr>`;
    }
  }

  function sanitizePreset(p) {
    if (!p || typeof p !== 'object') return null;
    const slaveId = readInt(p.slaveId);
    const fc = readInt(p.fc);
    const addrMode = String(p.addrMode ?? '0');
    const startAddr = String(p.startAddr ?? '').trim();
    const qty = readInt(p.qty ?? 1);
    if (!Number.isInteger(slaveId) || slaveId < 0 || slaveId > 247) return null;
    if (![1, 2, 3, 4, 5, 6, 15, 16].includes(fc)) return null;
    if (!['0', '1', 'modicon'].includes(addrMode)) return null;
    if (!/^\d{1,6}$/.test(startAddr) || !ModbusRTU.resolveAddress(startAddr, addrMode, fc).ok) return null;
    const isWrite = ModbusRTU.isWriteFunction(fc);
    const maxQty = (fc === 1 || fc === 2) ? 2000 : 125;
    if (!isWrite && (!Number.isInteger(qty) || qty < 1 || qty > maxQty)) return null;
    return {
      name: String(p.name ?? '').trim() || `ID${slaveId} FC${fc}`,
      slaveId,
      fc,
      addrMode,
      startAddr,
      qty: Number.isInteger(qty) ? qty : 1,
      writeValue: String(p.writeValue ?? '')
    };
  }

  function loadPresets() {
    try {
      const raw = localStorage.getItem(PRESETS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      state.presets = Array.isArray(list) ? list.map(sanitizePreset).filter(Boolean) : [];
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
        <td>${escapeHtml(p.slaveId)}</td>
        <td>FC${escapeHtml(String(p.fc).padStart(2, '0'))}</td>
        <td>${escapeHtml(p.startAddr)}</td>
        <td>${escapeHtml(ModbusRTU.isWriteFunction(p.fc) ? (p.writeValue || '') : p.qty)}</td>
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
    const preset = sanitizePreset({
      name,
      slaveId: $('slaveId').value,
      fc: $('funcCode').value,
      addrMode: $('addrMode').value,
      startAddr: $('startAddr').value,
      qty: $('qty').value,
      writeValue: $('writeData').value
    });
    if (!preset) {
      addLog('ERR', t('errPresetInvalid'), 'err');
      return;
    }
    state.presets.push(preset);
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

    document.querySelectorAll('[data-transport]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.transport) return;
        const next = btn.dataset.transport;
        if (VALID_TRANSPORTS.includes(next)) {
          state.transportMode = next;
          savePrefs();
          updateTransportUI();
        }
      });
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
          if (!Array.isArray(parsed)) throw new Error(t('errNotArray'));
          const valid = parsed.map(sanitizePreset).filter(Boolean);
          const skipped = parsed.length - valid.length;
          if (skipped) addLog('WARN', t('errPresetsSkipped', { detail: skipped }), 'warn');
          if (parsed.length && !valid.length) return;
          state.presets = valid;
          savePresets();
          renderPresets();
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
      if (state.transport) {
        state.transport.close().catch(() => {});
      }
    });
  }

  loadPrefs();
  loadPresets();
  bindEvents();
  updateRecommendedFrameGap(true);
  applyTheme(state.theme);
  applyI18n();
})();

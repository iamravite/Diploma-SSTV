const CONFIG = {
  templateId: 'PEGA_AQUI_ID_PLANTILLA_SLIDES',
  diplomaFolderId: 'PEGA_AQUI_ID_CARPETA_DIPLOMAS_PDF',
  formFolderId: 'PEGA_AQUI_ID_CARPETA_IMAGENES_RECIBIDAS',
  registroSheetId: 'PEGA_AQUI_ID_HOJA_GOOGLE_SHEETS',
  diplomaSheetName: 'Diplomas',
  adminEmail: 'tu-correo-admin@gmail.com',
};

const CLEANUP_CONFIG = {
  backupFolderId: 'PEGA_AQUI_ID_CARPETA_BACKUP_ANUAL',
  imageRetentionMonths: 1,
  dataRetentionYears: 1,
};

const BRAND = {
  diplomaName: 'Diploma SSTV',
  clubName: 'Tu Radio Club / Organización',
  clubSubtitle: 'Sistema Automatizado de Recepción y Diplomas SSTV',
  footerLegalLine: 'Todos los derechos reservados',
  primaryColor: '#1a73e8',
  primaryDarkColor: '#0d47a1',
  emailSenderName: 'Equipo de Diplomas SSTV',
  senderAliasEmail: '',
  headerIconUrl: '',
  footerLogoUrl: '',
  showSstvGuide: true,
  enableAutoTranslate: true,
  exampleName: 'Ej: Carlos Mendoza Ruiz',
  exampleCallsign: 'Ej: EA4ABC (Radioescuchas: SWL)',
  exampleEmail: 'Ej: operador@correo.com',
  exampleGrid: 'Ej: IN80DJ',
  githubRepoUrl: 'https://github.com/iamravite/diploma-sstv',
};

function safeJsonForHtmlScript(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function createFormChallenge() {
  const num1 = Math.floor(Math.random() * 9) + 1;
  const num2 = Math.floor(Math.random() * 9) + 1;
  const operator = Math.random() > 0.5 ? '+' : '*';
  const question = operator === '+' ? (num1 + ' + ' + num2) : (num1 + ' × ' + num2);
  const answer = operator === '+' ? (num1 + num2) : (num1 * num2);
  const token = Utilities.getUuid();

  CacheService.getScriptCache().put(
    'ch_' + token,
    JSON.stringify({ answer: answer, issuedAt: Date.now() }),
    7200
  );

  return { token: token, question: question };
}

function refreshFormChallenge() {
  return createFormChallenge();
}

function getInitialFormState() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.registroSheetId);
    const sheet = ss.getSheets()[0];
    const row1 = sheet.getRange('1:1').getValues()[0];

    const isOpen = String(row1[1] || '').trim().toUpperCase() === 'ABIERTO';
    const events = [];

    if (isOpen && row1.length > 3) {
      for (let i = 3; i < row1.length; i++) {
        const val = row1[i];
        if (val !== null && val !== undefined && String(val).trim() !== '') {
          events.push(String(val).trim().toUpperCase());
        }
      }
    }

    return {
      isOpen: isOpen,
      events: events,
      challenge: isOpen ? createFormChallenge() : null
    };
  } catch (error) {
    console.error('Error en getInitialFormState:', error);
    return { isOpen: false, events: [], challenge: null };
  }
}

function doGet() {
  const template = HtmlService.createTemplateFromFile('index');
  template.brandJson = safeJsonForHtmlScript(BRAND);
  template.initialStateJson = safeJsonForHtmlScript(getInitialFormState());
  template.pageTitle = BRAND.diplomaName + ' - ' + BRAND.clubName;

  return template
    .evaluate()
    .setTitle(BRAND.diplomaName + ' - ' + BRAND.clubName)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function initializeDatabaseSheet() {
  const ss = SpreadsheetApp.openById(CONFIG.registroSheetId);
  const mainSheet = ss.getSheets()[0];

  if (!String(mainSheet.getRange('B1').getValue() || '').trim()) {
    mainSheet.getRange('A1:D1').setValues([['Estado:', 'ABIERTO', 'Eventos:', 'EVENTO SSTV 2026']]);
    mainSheet.getRange('A1:D1').setFontWeight('bold');
  }

  const row2Values = mainSheet.getRange('A2:N2').getValues()[0];
  const hasHeaders = row2Values.some(function (cell) { return String(cell || '').trim() !== ''; });
  if (!hasHeaders) {
    mainSheet.getRange('A2:N2').setValues([[
      'Fecha de envío', 'Evento', 'Nombre', 'Indicativo', 'Correo',
      'Grid', 'País', 'Fecha Recepción', 'Hora UTC', 'Imagen SSTV',
      'Aprobación', 'Estado / Razón', 'Hash Imagen', 'Alertas Antifraude'
    ]]);
    mainSheet.getRange('A2:N2').setFontWeight('bold').setBackground('#f1f5f9');
    mainSheet.setFrozenRows(2);
  }

  let diplomaSheet = ss.getSheetByName(CONFIG.diplomaSheetName);
  if (!diplomaSheet) {
    diplomaSheet = ss.insertSheet(CONFIG.diplomaSheetName);
  }
  const dHeaders = diplomaSheet.getRange('A1:H1').getValues()[0];
  const hasDHeaders = dHeaders.some(function (cell) { return String(cell || '').trim() !== ''; });
  if (!hasDHeaders) {
    diplomaSheet.getRange('A1:H1').setValues([[
      'Fecha Emisión', 'Evento', 'Nombre', 'Indicativo',
      'Grid', 'País', 'Número Diploma', 'Enlace PDF'
    ]]);
    diplomaSheet.getRange('A1:H1').setFontWeight('bold').setBackground('#f1f5f9');
    diplomaSheet.setFrozenRows(1);
  }

  return 'Estructura del Google Sheet verificada e inicializada correctamente.';
}

function testConfiguration() {
  const checks = [];

  try {
    const ss = SpreadsheetApp.openById(CONFIG.registroSheetId);
    const mainSheet = ss.getSheets()[0];
    const b1 = String(mainSheet.getRange('B1').getValue() || '').trim();
    const diplomaSheet = ss.getSheetByName(CONFIG.diplomaSheetName);

    checks.push('OK - Hoja de cálculo: ' + ss.getName() + ' (Pestaña 1: ' + mainSheet.getName() + ')');
    checks.push(b1 ? 'OK - Celda B1 configurada como: ' + b1 : 'AVISO - Celda B1 vacía (ejecuta initializeDatabaseSheet o escribe ABIERTO en B1).');
    checks.push(diplomaSheet
      ? 'OK - Pestaña "' + CONFIG.diplomaSheetName + '" encontrada.'
      : 'ERROR - Falta la pestaña "' + CONFIG.diplomaSheetName + '" (ejecuta initializeDatabaseSheet).');
  } catch (e) {
    checks.push('ERROR - registroSheetId inválido o sin permiso: ' + e.message);
  }

  try {
    const tpl = DriveApp.getFileById(CONFIG.templateId);
    checks.push('OK - Plantilla Google Slides: ' + tpl.getName());
  } catch (e) {
    checks.push('ERROR - templateId inválido o sin permiso: ' + e.message);
  }

  [
    ['formFolderId', CONFIG.formFolderId],
    ['diplomaFolderId', CONFIG.diplomaFolderId],
    ['backupFolderId', CLEANUP_CONFIG.backupFolderId],
  ].forEach(function (pair) {
    try {
      const folder = DriveApp.getFolderById(pair[1]);
      checks.push('OK - Carpeta ' + pair[0] + ': ' + folder.getName());
    } catch (e) {
      checks.push('ERROR - ' + pair[0] + ' inválido o sin permiso: ' + e.message);
    }
  });

  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(CONFIG.adminEmail) && CONFIG.adminEmail !== 'tu-correo-admin@gmail.com') {
    checks.push('OK - adminEmail configurado: ' + CONFIG.adminEmail);
  } else {
    checks.push('AVISO - Reemplaza CONFIG.adminEmail por tu correo real.');
  }

  try {
    checks.push('INFO - Cuota diaria restante de envío de correos: ' + MailApp.getRemainingDailyQuota());
  } catch (e) {}

  checks.forEach(function (line) { Logger.log(line); });
  return checks.join('\n');
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getAvailableEvents() {
  return getInitialFormState().events;
}

function isFormOpen() {
  return getInitialFormState().isOpen;
}

function formatUTCTime(utcTime) {
  const str = String(utcTime || '').trim();
  const cleaned = str.replace(/\D/g, '');
  if (cleaned.length === 4) {
    return cleaned.substring(0, 2) + ':' + cleaned.substring(2) + ' UTC';
  }
  return str.includes('UTC') ? str : str + ' UTC';
}

function isValidCallsign(indicativo) {
  if (!indicativo) return false;
  const cleanCall = indicativo.toString().trim().toUpperCase();

  if (cleanCall === 'SWL') return true;
  if (cleanCall.includes('SWL')) return false;

  const callsignRegex = /^(?=.{3,7}$)(?:[A-Z]{1,2}\d[A-Z]{1,3}|\d[A-Z]{1,3}\d?[A-Z]?|[A-Z]{1,3}\d{1,4}[A-Z]*)$/;
  return callsignRegex.test(cleanCall);
}

function cleanFormData(formData) {
  if (formData.indicativo) {
    formData.indicativo = formData.indicativo.toString().trim().replace(/\s+/g, '').toUpperCase();
    if (!isValidCallsign(formData.indicativo)) {
      throw new Error('Formato de indicativo no válido. Use su indicativo de radioaficionado o SWL para radioescuchas.');
    }
  }

  if (formData.nombre) {
    formData.nombre = formData.nombre.toString().trim().replace(/\s+/g, ' ').toUpperCase();
  }
  if (formData.email) {
    formData.email = formData.email.toString().trim().toLowerCase();
  }
  if (formData.grid) {
    formData.grid = formData.grid.toString().trim().replace(/\s+/g, '').toUpperCase();
  }
  if (formData.pais) {
    formData.pais = formData.pais.toString().trim().toUpperCase();
  }
  if (formData.evento) {
    formData.evento = formData.evento.toString().trim().toUpperCase();
  }
  if (formData.hora) {
    formData.hora = formData.hora.toString().trim();
  }

  return formData;
}

const DISPOSABLE_EMAIL_DOMAINS = {
  '10minutemail.com': true, '10minutemail.net': true, 'guerrillamail.com': true,
  'guerrillamail.info': true, 'guerrillamail.biz': true, 'guerrillamailblock.com': true,
  'sharklasers.com': true, 'grr.la': true, 'mailinator.com': true,
  'yopmail.com': true, 'yopmail.fr': true, 'tempmail.com': true,
  'temp-mail.org': true, 'temp-mail.io': true, 'throwawaymail.com': true,
  'trashmail.com': true, 'trash-mail.com': true, 'fakeinbox.com': true,
  'getnada.com': true, 'dispostable.com': true, 'maildrop.cc': true,
  'mohmal.com': true, 'mintemail.com': true, 'emailondeck.com': true,
  'burnermail.io': true, 'mailnesia.com': true, 'byom.de': true,
  'mailtemp.info': true, 'tempail.com': true, 'crazymailing.com': true
};

function normalizeEmailForDuplicate(email) {
  const clean = String(email || '').trim().toLowerCase();
  const atIdx = clean.indexOf('@');
  if (atIdx === -1) return clean;
  let local = clean.slice(0, atIdx);
  let domain = clean.slice(atIdx + 1);
  if (domain === 'googlemail.com') domain = 'gmail.com';
  const plusIdx = local.indexOf('+');
  if (plusIdx !== -1) local = local.slice(0, plusIdx);
  if (domain === 'gmail.com') local = local.replace(/\./g, '');
  return local + '@' + domain;
}

function isDisposableEmailDomain(email) {
  const clean = String(email || '').trim().toLowerCase();
  const atIdx = clean.indexOf('@');
  if (atIdx === -1) return false;
  const domain = clean.slice(atIdx + 1);
  return Boolean(DISPOSABLE_EMAIL_DOMAINS[domain]);
}

function normalizePersonName(name) {
  return String(name || '')
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

function computeBytesSha256(bytes) {
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes);
  let hex = '';
  for (let i = 0; i < digest.length; i++) {
    const byteHex = (digest[i] & 0xff).toString(16);
    hex += byteHex.length === 1 ? '0' + byteHex : byteHex;
  }
  return hex;
}

function checkDuplicateInRows(rows, startIndex, email, indicativo, evento) {
  if (!rows || rows.length <= startIndex) return { isDuplicate: false, message: '' };

  const indicativoUpper = indicativo.toUpperCase().trim();
  const eventoUpper = evento.toUpperCase().trim();
  const emailNorm = normalizeEmailForDuplicate(email);
  const isSWL = indicativoUpper === 'SWL';

  for (let i = startIndex; i < rows.length; i++) {
    const row = rows[i];
    const rowEvent = String(row[0] || '').toUpperCase().trim();
    if (!rowEvent || rowEvent !== eventoUpper) continue;

    const rowCall = String(row[2] || '').toUpperCase().trim();
    const rowEmailNorm = normalizeEmailForDuplicate(row[3]);

    if (rowEmailNorm === emailNorm) {
      return { isDuplicate: true, message: 'Usted ya está registrado en este evento.' };
    }
    if (!isSWL && rowCall === indicativoUpper) {
      return { isDuplicate: true, message: 'Usted ya está registrado en este evento.' };
    }
  }
  return { isDuplicate: false, message: '' };
}

function inspectSubmissionFraudChecks(rows, startIndex, params) {
  const alerts = [];
  if (!rows || rows.length <= startIndex) {
    return { isDuplicate: false, message: '', alerts: alerts };
  }

  const indicativoUpper = params.indicativo.toUpperCase().trim();
  const eventoUpper = params.evento.toUpperCase().trim();
  const emailNorm = normalizeEmailForDuplicate(params.email);
  const nameNorm = normalizePersonName(params.nombre);
  const gridUpper = params.grid.toUpperCase().trim();
  const isSWL = indicativoUpper === 'SWL';

  for (let i = startIndex; i < rows.length; i++) {
    const row = rows[i];
    const rowHash = row.length > 11 ? String(row[11] || '').trim().toLowerCase() : '';
    if (params.imageHash && rowHash && rowHash === params.imageHash) {
      return {
        isDuplicate: true,
        message: 'Esta imagen SSTV ya fue enviada anteriormente en otro registro.',
        alerts: alerts
      };
    }

    const rowEvent = String(row[0] || '').toUpperCase().trim();
    if (!rowEvent || rowEvent !== eventoUpper) continue;

    const rowNameNorm = normalizePersonName(row[1]);
    const rowCall = String(row[2] || '').toUpperCase().trim();
    const rowEmailNorm = normalizeEmailForDuplicate(row[3]);

    if (rowEmailNorm === emailNorm) {
      return { isDuplicate: true, message: 'Usted ya está registrado en este evento.', alerts: alerts };
    }
    if (!isSWL && rowCall === indicativoUpper) {
      return { isDuplicate: true, message: 'Usted ya está registrado en este evento.', alerts: alerts };
    }
    if (isSWL && rowCall === 'SWL' && nameNorm && gridUpper && rowNameNorm === nameNorm && String(row[4] || '').toUpperCase().trim() === gridUpper) {
      return {
        isDuplicate: true,
        message: 'Ya existe un registro SWL con el mismo nombre y Grid Locator en este evento.',
        alerts: alerts
      };
    }

    const rowGrid = String(row[4] || '').toUpperCase().trim();
    const rowDateStr = row[6] instanceof Date
      ? Utilities.formatDate(row[6], params.tz, 'dd/MM/yyyy')
      : String(row[6] || '').trim();
    const rowUtc = String(row[7] || '').trim().toUpperCase();

    if (gridUpper && params.fechaRxStr && params.horaUtcStr && rowGrid === gridUpper && rowDateStr === params.fechaRxStr && rowUtc === params.horaUtcStr) {
      alerts.push('Mismo Grid (' + gridUpper + '), fecha y hora UTC que fila ' + (i + 1));
    }
    if (nameNorm && rowNameNorm === nameNorm) {
      alerts.push('Nombre idéntico en este evento (fila ' + (i + 1) + ')');
    }
  }

  return { isDuplicate: false, message: '', alerts: alerts };
}

function checkDuplicateOnSheet(sheet, email, indicativo, evento) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 3) return { isDuplicate: false, message: '' };
  const data = sheet.getRange(3, 2, lastRow - 2, 4).getValues();
  return checkDuplicateInRows(data, 0, email, indicativo, evento);
}

function checkDuplicate(email, indicativo, evento) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.registroSheetId).getSheets()[0];
    return checkDuplicateOnSheet(sheet, email, indicativo, evento);
  } catch (error) {
    console.error('Error en checkDuplicate:', error);
    return { isDuplicate: false, message: '' };
  }
}

function processForm(formData) {
  let lock = null;
  try {
    if (!formData || typeof formData !== 'object') {
      return { success: false, message: 'Solicitud inválida.' };
    }

    if (formData.honeypot && String(formData.honeypot).trim() !== '') {
      return { success: false, message: 'Envío rechazado por verificación de seguridad.' };
    }

    const captchaToken = String(formData.captchaToken || '').trim();
    const captchaAnswerRaw = String(formData.captchaAnswer || '').trim();
    if (!captchaToken || !/^\d+$/.test(captchaAnswerRaw)) {
      return { success: false, refreshCaptcha: true, message: 'Por favor resuelva el CAPTCHA antes de enviar.' };
    }

    const challengeCache = CacheService.getScriptCache();
    const challengeKey = 'ch_' + captchaToken;
    const challengeRaw = challengeCache.get(challengeKey);
    if (!challengeRaw) {
      return { success: false, refreshCaptcha: true, message: 'La verificación CAPTCHA expiró. Intente nuevamente.' };
    }

    let challengeData = null;
    try {
      challengeData = JSON.parse(challengeRaw);
    } catch (e) {}

    if (!challengeData || typeof challengeData.answer !== 'number') {
      challengeCache.remove(challengeKey);
      return { success: false, refreshCaptcha: true, message: 'Verificación CAPTCHA inválida. Intente nuevamente.' };
    }

    if (Date.now() - (challengeData.issuedAt || 0) < 3000) {
      return { success: false, message: 'Por favor complete el formulario manualmente antes de enviarlo.' };
    }

    if (Number(captchaAnswerRaw) !== challengeData.answer) {
      challengeCache.remove(challengeKey);
      return { success: false, refreshCaptcha: true, message: 'Respuesta de CAPTCHA incorrecta. Se generó una nueva verificación.' };
    }

    formData = cleanFormData(formData);

    const requiredFields = ['evento', 'nombre', 'indicativo', 'email', 'grid', 'fecha', 'hora', 'pais'];
    for (let i = 0; i < requiredFields.length; i++) {
      const field = requiredFields[i];
      if (!formData[field]) {
        throw new Error('Falta el campo requerido: ' + field);
      }
    }

    if (isDisposableEmailDomain(formData.email)) {
      throw new Error('No se permiten correos temporales o desechables. Use su correo electrónico habitual.');
    }

    if (!formData.imagen || formData.imagen === 'null') {
      throw new Error('Debe subir una imagen SSTV del evento.');
    }

    const base64Data = formData.imagen.includes(',')
      ? formData.imagen.split(',')[1]
      : formData.imagen;

    const approximateFileSize = (base64Data.length * 3) / 4;
    if (approximateFileSize > 1048576) {
      throw new Error('La imagen excede el tamaño máximo permitido de 1MB.');
    }

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/bmp',
      'image/x-ms-bmp',
      'image/x-bmp',
      'image/webp'
    ];
    if (formData.imagenType && !allowedTypes.includes(formData.imagenType)) {
      throw new Error('Formato de imagen no válido. Solo se aceptan JPG, PNG, BMP o WebP.');
    }

    if (!/^\d{4}$/.test(formData.hora)) {
      throw new Error('La hora debe tener exactamente 4 dígitos numéricos (HHMM).');
    }

    const horas = parseInt(formData.hora.substring(0, 2), 10);
    const minutos = parseInt(formData.hora.substring(2), 10);
    if (horas > 23 || minutos > 59) {
      throw new Error('Hora inválida. Las horas deben ser 00-23 y los minutos 00-59.');
    }

    const fechaRecepcion = new Date(formData.fecha + 'T12:00:00');
    if (isNaN(fechaRecepcion.getTime())) {
      throw new Error('Fecha de recepción no válida.');
    }

    const decodedBytes = Utilities.base64Decode(base64Data);
    const imageHash = computeBytesSha256(decodedBytes);
    const tz = Session.getScriptTimeZone();
    const fechaRxStr = Utilities.formatDate(fechaRecepcion, tz, 'dd/MM/yyyy');
    const horaUtcStr = formatUTCTime(formData.hora).toUpperCase();

    lock = LockService.getScriptLock();
    lock.waitLock(20000);

    const ss = SpreadsheetApp.openById(CONFIG.registroSheetId);
    const registroSheet = ss.getSheets()[0];
    const lastRow = registroSheet.getLastRow();
    const maxCols = registroSheet.getMaxColumns();
    const readWidth = Math.min(Math.max(maxCols - 1, 4), 12);
    const sheetValues = lastRow >= 1 ? registroSheet.getRange(1, 2, lastRow, readWidth).getValues() : [['']];

    const statusCell = String(sheetValues[0][0] || '').trim().toUpperCase();
    if (statusCell !== 'ABIERTO') {
      return { success: false, message: 'El formulario ya no acepta más respuestas.' };
    }

    const fraudCheck = inspectSubmissionFraudChecks(sheetValues, 2, {
      email: formData.email,
      indicativo: formData.indicativo,
      evento: formData.evento,
      nombre: formData.nombre,
      grid: formData.grid,
      fechaRxStr: fechaRxStr,
      horaUtcStr: horaUtcStr,
      imageHash: imageHash,
      tz: tz
    });
    if (fraudCheck.isDuplicate) {
      return { success: false, message: fraudCheck.message };
    }

    const extensionMap = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/bmp': 'bmp',
      'image/x-ms-bmp': 'bmp',
      'image/x-bmp': 'bmp',
      'image/webp': 'webp',
    };
    const ext = extensionMap[formData.imagenType] || 'jpg';

    const now = new Date();
    const formattedDate = Utilities.formatDate(now, tz, 'dd.MM.yyyy');
    const cleanEventName = formData.evento.replace(/\s+/g, ' ').replace(/[^\w\s\-().]/g, '');
    const imageName = formattedDate + ' - ' + cleanEventName + ' - ' + formData.indicativo + ' - ' + formData.grid + '.' + ext;

    const imageBlob = Utilities.newBlob(
      decodedBytes,
      formData.imagenType || 'image/jpeg',
      imageName
    );

    let imageUrl = DriveApp.getFolderById(CONFIG.formFolderId)
      .createFile(imageBlob)
      .getUrl();
    imageUrl = imageUrl.replace(/(\/file\/d\/[a-zA-Z0-9-_]+)(\/[a-z]+)?(\?.*)?$/, '$1/view');

    const alertsText = fraudCheck.alerts.length > 0 ? fraudCheck.alerts.join(' | ') : '';

    registroSheet.appendRow([
      Utilities.formatDate(now, tz, 'dd/MM/yyyy hh:mm a'),
      formData.evento,
      formData.nombre,
      formData.indicativo,
      formData.email,
      formData.grid,
      formData.pais,
      fechaRxStr,
      formatUTCTime(formData.hora),
      imageUrl,
      '',
      '',
      imageHash,
      alertsText
    ]);

    if (alertsText) {
      const appendedRow = registroSheet.getLastRow();
      registroSheet.getRange(appendedRow, 11)
        .setBackground('#fff8e1')
        .setNote('ALERTA ANTIFRAUDE:\n' + fraudCheck.alerts.join('\n'));
    }

    challengeCache.remove(challengeKey);
    ensureApprovalCheckTrigger();

    return {
      success: true,
      message: 'Formulario recibido. Su diploma será generado y enviado por correo una vez sea aprobado.'
    };
  } catch (error) {
    console.error('Error en processForm:', error);
    return { success: false, message: error.message || 'Error al procesar el formulario' };
  } finally {
    if (lock) {
      try { lock.releaseLock(); } catch (e) {}
    }
  }
}

function ensureApprovalCheckTrigger() {
  const cache = CacheService.getScriptCache();
  if (cache.get('approvalTriggerOk') === '1') return;

  const exists = ScriptApp.getProjectTriggers()
    .some(function (t) { return t.getHandlerFunction() === 'checkPendingApprovals'; });
  if (!exists) {
    setupApprovalCheckTrigger();
  } else {
    cache.put('approvalTriggerOk', '1', 21600);
  }
}

function setupApprovalCheckTrigger() {
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'checkPendingApprovals'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });

  ScriptApp.newTrigger('checkPendingApprovals')
    .timeBased()
    .everyMinutes(10)
    .create();

  CacheService.getScriptCache().put('approvalTriggerOk', '1', 21600);
}

function buildIssuedDiplomaKeysSet(diplomaSheet) {
  const set = {};
  if (!diplomaSheet) return set;
  const lastRow = diplomaSheet.getLastRow();
  if (lastRow < 2) return set;

  const data = diplomaSheet.getRange(2, 2, lastRow - 1, 3).getValues();
  for (let i = 0; i < data.length; i++) {
    const ev = String(data[i][0] || '').trim().toUpperCase();
    const nm = String(data[i][1] || '').trim().toUpperCase();
    const call = String(data[i][2] || '').trim().toUpperCase();
    if (!ev || !call) continue;
    const key = call === 'SWL' ? (ev + '|SWL|' + nm) : (ev + '|' + call);
    set[key] = true;
  }
  return set;
}

function checkPendingApprovals() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return;

  const startedAt = Date.now();
  try {
    const ss = SpreadsheetApp.openById(CONFIG.registroSheetId);
    const registroSheet = ss.getSheets()[0];
    const lastRow = registroSheet.getLastRow();
    if (lastRow < 3) return;

    const data = registroSheet.getRange(3, 1, lastRow - 2, 12).getValues();
    const diplomaSheet = ss.getSheetByName(CONFIG.diplomaSheetName);
    if (!diplomaSheet) {
      throw new Error('No se encontró la hoja "' + CONFIG.diplomaSheetName + '".');
    }

    const issuedKeys = buildIssuedDiplomaKeysSet(diplomaSheet);
    let batchContext = null;

    for (let i = 0; i < data.length; i++) {
      if (Date.now() - startedAt > 260000) break;

      const row = data[i];
      const approvalStatus = String(row[10] || '').trim().toUpperCase();
      const currentStatus = String(row[11] || '').trim();

      if (approvalStatus === 'OK' && !currentStatus) {
        const evento = String(row[1] || '').trim().toUpperCase();
        const nombre = String(row[2] || '').trim().toUpperCase();
        const indicativo = String(row[3] || '').trim().toUpperCase();
        const key = indicativo === 'SWL' ? (evento + '|SWL|' + nombre) : (evento + '|' + indicativo);

        const sheetRowNumber = i + 3;
        if (issuedKeys[key]) {
          registroSheet.getRange(sheetRowNumber, 12).setValue('Ya emitido previamente');
          continue;
        }

        if (!batchContext) {
          if (MailApp.getRemainingDailyQuota() <= 1) break;
          batchContext = {
            skipLock: true,
            diplomaSheet: diplomaSheet,
            templateFile: DriveApp.getFileById(CONFIG.templateId),
            diplomaFolder: DriveApp.getFolderById(CONFIG.diplomaFolderId),
            scriptProps: PropertiesService.getScriptProperties(),
            tz: Session.getScriptTimeZone()
          };
        }

        const result = generateDiplomaForRow(sheetRowNumber, ss, row, batchContext);
        if (result.success) {
          issuedKeys[key] = true;
          registroSheet.getRange(sheetRowNumber, 12).setValue('Generado y enviado');
        }
      }
    }
  } catch (error) {
    console.error('Error en checkPendingApprovals:', error);
    MailApp.sendEmail({
      to: CONFIG.adminEmail,
      subject: 'Error en verificación de aprobaciones - ' + BRAND.diplomaName,
      body: 'Error al verificar aprobaciones:\n\n' + error.message + '\n\n' + error.stack
    });
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

function generateDiplomaForRow(rowNumber, existingSS, preloadedRow, batchContext) {
  let tempFile = null;
  const useOwnLock = !(batchContext && batchContext.skipLock);
  const lock = useOwnLock ? LockService.getScriptLock() : null;

  try {
    if (lock) lock.waitLock(30000);

    const ss = existingSS || SpreadsheetApp.openById(CONFIG.registroSheetId);
    const registroSheet = ss.getSheets()[0];
    const rowData = preloadedRow
      ? preloadedRow.slice(1, 7)
      : registroSheet.getRange(rowNumber, 2, 1, 6).getValues()[0];

    const evento = String(rowData[0] || '').trim().toUpperCase();
    const nombre = String(rowData[1] || '').trim().toUpperCase();
    const indicativo = String(rowData[2] || '').trim().toUpperCase();
    const email = String(rowData[3] || '').trim().toLowerCase();
    const grid = String(rowData[4] || '').trim().toUpperCase();
    const pais = String(rowData[5] || '').trim().toUpperCase();

    if (!evento || !nombre || !indicativo || !email) {
      throw new Error('Datos incompletos en la fila ' + rowNumber + '.');
    }

    const fechaActual = new Date();
    const tz = (batchContext && batchContext.tz) || Session.getScriptTimeZone();
    const fechaFormateada = Utilities.formatDate(fechaActual, tz, 'dd/MM/yyyy');

    const scriptProps = (batchContext && batchContext.scriptProps) || PropertiesService.getScriptProperties();
    const consecutiveNum = parseInt(scriptProps.getProperty('consecutiveNum'), 10) || 1;
    const diplomaNum = fechaActual.getFullYear() + '-' + consecutiveNum.toString().padStart(3, '0');

    const templateFile = (batchContext && batchContext.templateFile) || DriveApp.getFileById(CONFIG.templateId);
    const tempFileName = 'Temp_Diploma_' + indicativo + '_' + fechaActual.getTime();
    tempFile = templateFile.makeCopy(tempFileName);
    const presentation = SlidesApp.openById(tempFile.getId());

    const replacements = {
      '{{NOMBRE}}': nombre,
      '{{INDICATIVO}}': indicativo,
      '{{GRID}}': grid,
      '{{EVENTO}}': evento,
      '{{NUMERO}}': diplomaNum,
      '{{FECHA}}': fechaFormateada
    };

    presentation.getSlides().forEach(function (slide) {
      Object.keys(replacements).forEach(function (marker) {
        slide.replaceAllText(marker, replacements[marker]);
      });
    });

    presentation.saveAndClose();

    const pdfFileName = 'Diploma Nº' + diplomaNum + '.pdf';
    const pdfBlob = tempFile.getAs('application/pdf').setName(pdfFileName);
    const diplomaFolder = (batchContext && batchContext.diplomaFolder) || DriveApp.getFolderById(CONFIG.diplomaFolderId);
    const pdfFile = diplomaFolder.createFile(pdfBlob);
    const pdfUrl = pdfFile.getUrl().replace(/(\/file\/d\/[a-zA-Z0-9-_]+)(\/[a-z]+)?(\?.*)?$/, '$1/view');

    const diplomaSheet = (batchContext && batchContext.diplomaSheet) || ss.getSheetByName(CONFIG.diplomaSheetName);
    if (!diplomaSheet) {
      throw new Error('No se encontró la hoja "' + CONFIG.diplomaSheetName + '".');
    }

    diplomaSheet.appendRow([
      Utilities.formatDate(fechaActual, tz, 'dd/MM/yyyy hh:mm a'),
      evento,
      nombre,
      indicativo,
      grid,
      pais,
      diplomaNum,
      pdfUrl,
    ]);

    scriptProps.setProperty('consecutiveNum', (consecutiveNum + 1).toString());

    sendEmail(email, nombre, indicativo, evento, diplomaNum, fechaFormateada, pdfUrl, pdfBlob);

    return { success: true, pdfUrl: pdfUrl };
  } catch (error) {
    console.error('Error en generateDiplomaForRow:', error);
    MailApp.sendEmail({
      to: CONFIG.adminEmail,
      subject: 'Error en generación de diploma - ' + BRAND.diplomaName,
      body: 'Error al generar diploma para fila ' + rowNumber + ':\n\n' + error.message + '\n\n' + error.stack
    });
    return { success: false, message: error.message };
  } finally {
    if (tempFile) {
      try { tempFile.setTrashed(true); } catch (e) {}
    }
    if (lock) {
      try { lock.releaseLock(); } catch (e) {}
    }
  }
}

function checkDiplomaExists(indicativo, evento, nombre) {
  const diplomaSheet = SpreadsheetApp.openById(CONFIG.registroSheetId)
    .getSheetByName(CONFIG.diplomaSheetName);
  const set = buildIssuedDiplomaKeysSet(diplomaSheet);
  const targetCall = String(indicativo || '').trim().toUpperCase();
  const targetEvent = String(evento || '').trim().toUpperCase();
  const targetName = String(nombre || '').trim().toUpperCase();
  const key = targetCall === 'SWL' ? (targetEvent + '|SWL|' + targetName) : (targetEvent + '|' + targetCall);
  return Boolean(set[key]);
}

function buildEmailHeaderHtml(titleText) {
  const iconHtml = BRAND.headerIconUrl
    ? '<img src="' + escapeHtml(BRAND.headerIconUrl) + '" width="22" height="22" style="vertical-align: middle; margin-right: 8px;" alt="Logo" />'
    : '';
  return (
    '<tr>' +
      '<td style="background: ' + escapeHtml(BRAND.primaryDarkColor) + '; padding: 28px 20px; text-align: center;">' +
        '<table width="100%" cellpadding="0" cellspacing="0" border="0">' +
          '<tr><td style="text-align: center;">' +
            iconHtml +
            '<span style="color: white; font-family: Arial, sans-serif; font-weight: 700; margin: 0; font-size: 22px; letter-spacing: 0.4px; vertical-align: middle;">' + escapeHtml(titleText) + '</span>' +
          '</td></tr>' +
        '</table>' +
      '</td>' +
    '</tr>'
  );
}

function buildEmailFooterHtml() {
  const logoHtml = BRAND.footerLogoUrl
    ? '<img src="' + escapeHtml(BRAND.footerLogoUrl) + '" alt="Logo" style="max-width: 56px; margin-bottom: 12px;" />'
    : '';
  return (
    '<tr>' +
      '<td style="background: #f8f9fa; padding: 20px; text-align: center; font-size: 12px; color: #666; border-top: 1px solid #eaeaea;">' +
        logoHtml +
        '<p style="margin: 5px 0;">' + escapeHtml(BRAND.clubName) + '</p>' +
        '<p style="margin: 5px 0;">© ' + new Date().getFullYear() + ' - ' + escapeHtml(BRAND.footerLegalLine) + '</p>' +
      '</td>' +
    '</tr>'
  );
}

function sendEmail(email, nombre, indicativo, evento, diplomaNum, fechaFormateada, pdfUrl, preloadedPdfBlob) {
  const safeNombre = escapeHtml(String(nombre || '').toUpperCase());
  const safeIndicativo = escapeHtml(String(indicativo || '').toUpperCase());
  const safeEvento = escapeHtml(String(evento || '').toUpperCase());
  const safeDiplomaNum = escapeHtml(diplomaNum);
  const safeClub = escapeHtml(BRAND.clubName);
  const accent = escapeHtml(BRAND.primaryDarkColor);

  const subject = 'Diploma ' + diplomaNum + ' para ' + String(indicativo || '').toUpperCase();
  let attachmentBlob = preloadedPdfBlob;
  if (!attachmentBlob) {
    const matchId = pdfUrl.match(/[-\w]{25,}/);
    const fileId = matchId ? matchId[0] : null;
    if (!fileId) throw new Error('URL del PDF no válida');
    attachmentBlob = DriveApp.getFileById(fileId).getAs(MimeType.PDF);
  }

  const partesFecha = fechaFormateada.split('/');
  const fechaEmision = new Date(
    parseInt(partesFecha[2], 10),
    parseInt(partesFecha[1], 10) - 1,
    parseInt(partesFecha[0], 10)
  );
  fechaEmision.setFullYear(fechaEmision.getFullYear() + CLEANUP_CONFIG.dataRetentionYears);

  const fechaCaducidad =
    String(fechaEmision.getDate()).padStart(2, '0') + '/' +
    String(fechaEmision.getMonth() + 1).padStart(2, '0') + '/' +
    fechaEmision.getFullYear();

  const htmlBody =
    '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>' +
    '<body style="margin:0;padding:0;font-family:Arial,sans-serif;color:#333;background-color:#f5f7fa;">' +
    '<table align="center" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;margin:0 auto;background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.08);">' +
      buildEmailHeaderHtml(BRAND.diplomaName) +
      '<tr><td style="padding:30px;">' +
        '<p style="font-size:16px;line-height:1.6;margin-bottom:20px;">Estimado/a <strong style="color:' + accent + ';">' + safeNombre + ' (' + safeIndicativo + ')</strong>,</p>' +
        '<p style="font-size:15px;line-height:1.6;margin-bottom:20px;">Nos complace informarle que su diploma ha sido generado exitosamente como reconocimiento a su participación en este evento SSTV.</p>' +
        '<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f8fafc;border-left:4px solid ' + accent + ';padding:20px;margin:25px 0;border-radius:0 4px 4px 0;"><tr><td>' +
          '<p style="margin:0 0 10px 0;font-size:15px;"><strong style="color:' + accent + ';">Evento:</strong> ' + safeEvento + '</p>' +
          '<p style="margin:0 0 10px 0;font-size:15px;"><strong style="color:' + accent + ';">Número de diploma:</strong> ' + safeDiplomaNum + '</p>' +
          '<p style="margin:0;font-size:15px;"><strong style="color:' + accent + ';">Fecha de emisión:</strong> ' + fechaFormateada + '</p>' +
        '</td></tr></table>' +
        '<table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:30px 0;text-align:center;"><tr><td>' +
          '<a href="' + pdfUrl + '" style="display:inline-block;background:' + accent + ';color:white;padding:14px 28px;text-decoration:none;border-radius:4px;font-weight:600;font-size:16px;" target="_blank">DESCARGAR DIPLOMA</a>' +
        '</td></tr></table>' +
        '<p style="font-size:12px;color:#666;text-align:center;margin-bottom:20px;">Enlace disponible hasta el ' + fechaCaducidad + '</p>' +
        '<p style="font-size:15px;line-height:1.6;margin-bottom:20px;">Agradecemos su participación y compromiso con la comunidad de radioaficionados.</p>' +
        '<p style="margin-top:25px;font-style:italic;color:#555;font-size:15px;">Atentamente,<br>' + safeClub + '</p>' +
      '</td></tr>' +
      buildEmailFooterHtml() +
    '</table></body></html>';

  const mailOptions = {
    htmlBody: htmlBody,
    name: BRAND.emailSenderName,
    attachments: [attachmentBlob],
    noReply: false
  };
  if (BRAND.senderAliasEmail && BRAND.senderAliasEmail.trim() !== '') {
    mailOptions.from = BRAND.senderAliasEmail.trim();
  }

  GmailApp.sendEmail(email, subject, '', mailOptions);
}

function notifyRejectedRegistrations() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return;

  const startedAt = Date.now();
  try {
    const ss = SpreadsheetApp.openById(CONFIG.registroSheetId);
    const sheet = ss.getSheets()[0];
    const lastRow = sheet.getLastRow();
    if (lastRow < 3) return;

    const numRows = lastRow - 2;
    const data = sheet.getRange(3, 1, numRows, 12).getValues();
    const backgrounds = sheet.getRange(3, 1, numRows, 1).getBackgrounds();

    for (let i = 0; i < data.length; i++) {
      if (Date.now() - startedAt > 260000) break;

      const row = data[i];
      const aprobacion = String(row[10] || '').trim().toUpperCase();
      const razon = row[11];
      const email = row[4];
      const alreadyNotified = String(backgrounds[i][0] || '').toLowerCase() === '#f4cccc';

      if (aprobacion === 'NO' && razon && email && !alreadyNotified) {
        if (MailApp.getRemainingDailyQuota() <= 1) break;
        sendRejectionEmail(email, row[2], row[3], row[1], razon);
        sheet.getRange(i + 3, 1, 1, 12).setBackground('#f4cccc');
      }
    }
  } catch (error) {
    console.error('Error en notifyRejectedRegistrations:', error);
    MailApp.sendEmail({
      to: CONFIG.adminEmail,
      subject: 'Error en notificación de rechazos - ' + BRAND.diplomaName,
      body: 'Error al notificar registros rechazados:\n\n' + error.message + '\n\n' + error.stack
    });
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

function sendRejectionEmail(email, nombre, indicativo, evento, razon) {
  const safeNombre = escapeHtml(String(nombre || '').toUpperCase());
  const safeIndicativo = escapeHtml(String(indicativo || '').toUpperCase());
  const safeEvento = escapeHtml(String(evento || '').toUpperCase());
  const safeRazon = escapeHtml(razon);
  const safeClub = escapeHtml(BRAND.clubName);
  const accent = escapeHtml(BRAND.primaryDarkColor);

  const htmlBody =
    '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>' +
    '<body style="margin:0;padding:0;font-family:Arial,sans-serif;color:#333;background-color:#f5f7fa;">' +
    '<table align="center" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;margin:0 auto;background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.08);">' +
      buildEmailHeaderHtml(BRAND.diplomaName) +
      '<tr><td style="padding:30px;">' +
        '<p style="font-size:16px;line-height:1.6;margin-bottom:20px;">Estimado/a <strong style="color:' + accent + ';">' + safeNombre + ' (' + safeIndicativo + ')</strong>,</p>' +
        '<p style="font-size:15px;line-height:1.6;margin-bottom:20px;">Lamentamos informarle que su registro para el evento <strong>' + safeEvento + '</strong> no ha sido aprobado.</p>' +
        '<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#fff8f8;border-left:4px solid #d93025;padding:20px;margin:25px 0;border-radius:0 4px 4px 0;"><tr><td>' +
          '<p style="margin:0;font-size:15px;color:#d93025;"><strong>Razón:</strong> ' + safeRazon + '</p>' +
        '</td></tr></table>' +
        '<p style="font-size:15px;line-height:1.6;margin-bottom:20px;">Agradecemos su participación y le invitamos a intentarlo nuevamente en próximos eventos cumpliendo con los requisitos establecidos.</p>' +
        '<p style="font-size:15px;line-height:1.6;margin-bottom:20px;">Si considera que esto es un error o necesita más información, responda a este correo.</p>' +
        '<p style="margin-top:25px;font-style:italic;color:#555;font-size:15px;">Atentamente,<br>' + safeClub + '</p>' +
      '</td></tr>' +
      buildEmailFooterHtml() +
    '</table></body></html>';

  const mailOptions = {
    htmlBody: htmlBody,
    name: BRAND.emailSenderName,
    noReply: false
  };
  if (BRAND.senderAliasEmail && BRAND.senderAliasEmail.trim() !== '') {
    mailOptions.from = BRAND.senderAliasEmail.trim();
  }

  GmailApp.sendEmail(email, 'Registro no aprobado en ' + String(evento || '').toUpperCase(), '', mailOptions);
}

function setupRejectionNotificationTrigger() {
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'notifyRejectedRegistrations'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });

  ScriptApp.newTrigger('notifyRejectedRegistrations')
    .timeBased()
    .everyHours(6)
    .create();
}

function setupMonthlyCleanupTrigger() {
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'executeMonthlyCleanup'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });

  ScriptApp.newTrigger('executeMonthlyCleanup')
    .timeBased()
    .onMonthDay(1)
    .atHour(0)
    .create();
}

function executeMonthlyCleanup() {
  const startTime = new Date();
  const currentDate = new Date();
  const isJanuary = currentDate.getMonth() === 0;
  const reportData = {
    imagesDeleted: 0,
    formRowsDeleted: 0,
    diplomaRowsDeleted: 0,
    diplomaFilesDeleted: 0,
    backupCreated: false,
    counterReset: false,
    errors: []
  };

  try {
    const ss = SpreadsheetApp.openById(CONFIG.registroSheetId);

    if (isJanuary) {
      const backupResult = createAnnualBackup(ss);
      reportData.backupCreated = backupResult.success;
      if (!backupResult.success && backupResult.error) {
        reportData.errors.push('Backup anual: ' + backupResult.error);
      }
      PropertiesService.getScriptProperties().setProperty('consecutiveNum', '1');
      reportData.counterReset = true;
    }

    const imageCutoff = new Date();
    imageCutoff.setMonth(imageCutoff.getMonth() - CLEANUP_CONFIG.imageRetentionMonths);
    reportData.imagesDeleted = cleanOldFilesInFolder(CONFIG.formFolderId, imageCutoff);

    const dataCutoff = new Date();
    dataCutoff.setFullYear(dataCutoff.getFullYear() - CLEANUP_CONFIG.dataRetentionYears);

    reportData.formRowsDeleted = cleanSheetDataOnSheet(ss.getSheets()[0], 3, dataCutoff);

    const diplomaSheet = ss.getSheetByName(CONFIG.diplomaSheetName);
    if (diplomaSheet) {
      reportData.diplomaRowsDeleted = cleanSheetDataOnSheet(diplomaSheet, 2, dataCutoff);
    }

    reportData.diplomaFilesDeleted = cleanOldFilesInFolder(CONFIG.diplomaFolderId, dataCutoff);

    const duration = (new Date() - startTime) / 1000;
    sendCleanupReport(reportData, duration, isJanuary);

    return { success: reportData.errors.length === 0, message: 'Limpieza mensual completada', details: reportData };
  } catch (error) {
    console.error('Error en executeMonthlyCleanup:', error);
    reportData.errors.push(error.message);
    const duration = (new Date() - startTime) / 1000;
    sendCleanupReport(reportData, duration, isJanuary);
    return { success: false, message: 'Error durante la limpieza', details: reportData };
  }
}

function cleanOldFilesInFolder(folderId, cutoffDate) {
  let filesDeleted = 0;
  const startedAt = Date.now();
  const folder = DriveApp.getFolderById(folderId);
  const isoCutoff = Utilities.formatDate(cutoffDate, 'UTC', "yyyy-MM-dd'T'HH:mm:ss");

  try {
    const files = folder.searchFiles("createdDate < '" + isoCutoff + "' and trashed = false");
    while (files.hasNext()) {
      if (Date.now() - startedAt > 260000) break;
      files.next().setTrashed(true);
      filesDeleted++;
    }
    return filesDeleted;
  } catch (e) {
    const files = folder.getFiles();
    while (files.hasNext()) {
      if (Date.now() - startedAt > 260000) break;
      const file = files.next();
      if (file.getDateCreated() < cutoffDate) {
        file.setTrashed(true);
        filesDeleted++;
      }
    }
    return filesDeleted;
  }
}

function cleanSheetDataOnSheet(sheet, startRow, cutoffDate) {
  if (!sheet) return 0;
  const lastRow = sheet.getLastRow();
  if (lastRow < startRow) return 0;

  const dates = sheet.getRange(startRow, 1, lastRow - startRow + 1, 1).getValues();
  const rowsToDelete = [];

  for (let i = 0; i < dates.length; i++) {
    try {
      const rowDate = parseSheetDate(dates[i][0]);
      if (rowDate && rowDate < cutoffDate) {
        rowsToDelete.push(startRow + i);
      }
    } catch (e) {
      console.error('Error al procesar fila ' + (startRow + i) + ':', e);
    }
  }

  if (rowsToDelete.length === 0) return 0;

  rowsToDelete.sort(function (a, b) { return b - a; });
  let blockStart = rowsToDelete[0];
  let blockCount = 1;

  for (let i = 1; i < rowsToDelete.length; i++) {
    if (rowsToDelete[i] === blockStart - 1) {
      blockStart = rowsToDelete[i];
      blockCount++;
    } else {
      sheet.deleteRows(blockStart, blockCount);
      blockStart = rowsToDelete[i];
      blockCount = 1;
    }
  }
  sheet.deleteRows(blockStart, blockCount);

  return rowsToDelete.length;
}

function cleanSheetData(sheetId, sheetIndex, startRow, cutoffDate) {
  const ss = SpreadsheetApp.openById(sheetId);
  const sheet = ss.getSheets()[sheetIndex];
  return cleanSheetDataOnSheet(sheet, startRow, cutoffDate);
}

function parseSheetDate(dateValue) {
  if (!dateValue) return null;
  if (dateValue instanceof Date) {
    return isNaN(dateValue.getTime()) ? null : dateValue;
  }

  const dateStr = String(dateValue).trim().replace(/\s+/g, ' ');
  const dmyRegex = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*(AM|PM|A\.?\s*M\.?|P\.?\s*M\.?))?)?$/i;
  const match = dateStr.match(dmyRegex);
  if (match) {
    const day = parseInt(match[1], 10);
    const month = parseInt(match[2], 10) - 1;
    const year = parseInt(match[3], 10);
    let hours = match[4] ? parseInt(match[4], 10) : 0;
    const minutes = match[5] ? parseInt(match[5], 10) : 0;
    const seconds = match[6] ? parseInt(match[6], 10) : 0;
    const periodRaw = match[7] ? match[7].replace(/[\s.]/g, '').toUpperCase() : '';

    if (periodRaw === 'PM' && hours < 12) hours += 12;
    if (periodRaw === 'AM' && hours === 12) hours = 0;

    return new Date(year, month, day, hours, minutes, seconds);
  }

  if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) {
    const isoDate = new Date(dateStr);
    return isNaN(isoDate.getTime()) ? null : isoDate;
  }

  return null;
}

function formatBackupSheetForPdf(sheet, numRows, numCols) {
  if (!sheet || numRows < 1 || numCols < 1) return;

  const fullRange = sheet.getRange(1, 1, numRows, numCols);
  fullRange
    .setFontFamily('Arial')
    .setFontSize(9)
    .setVerticalAlignment('middle');

  const headerRange = sheet.getRange(1, 1, 1, numCols);
  headerRange
    .setFontWeight('bold')
    .setBackground('#1e293b')
    .setFontColor('#ffffff')
    .setHorizontalAlignment('center');
  sheet.setFrozenRows(1);

  if (numRows > 1) {
    const backgrounds = [];
    for (let r = 2; r <= numRows; r++) {
      const bg = r % 2 === 0 ? '#f8fafc' : '#ffffff';
      const rowBgs = [];
      for (let c = 0; c < numCols; c++) {
        rowBgs.push(bg);
      }
      backgrounds.push(rowBgs);
    }
    sheet.getRange(2, 1, numRows - 1, numCols).setBackgrounds(backgrounds);
  }

  sheet.autoResizeColumns(1, numCols);
  for (let c = 1; c <= numCols; c++) {
    const measured = sheet.getColumnWidth(c);
    const adjusted = Math.min(Math.max(measured + 18, 65), 360);
    sheet.setColumnWidth(c, adjusted);
  }

  fullRange.setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);
  SpreadsheetApp.flush();
  sheet.autoResizeRows(1, numRows);
}

function createAnnualBackup(existingSS) {
  let tempSSId = null;

  try {
    const ss = existingSS || SpreadsheetApp.openById(CONFIG.registroSheetId);
    const backupFolder = DriveApp.getFolderById(CLEANUP_CONFIG.backupFolderId);
    const year = new Date().getFullYear() - 1;

    const formSheet = ss.getSheets()[0];
    const formLastRow = formSheet.getLastRow();
    let formData = [];
    if (formLastRow >= 2) {
      const formCols = Math.min(Math.max(formSheet.getLastColumn(), 12), formSheet.getMaxColumns());
      const rawForm = formSheet.getRange(2, 1, formLastRow - 1, Math.min(formCols, 12)).getDisplayValues();
      formData = rawForm.map(function (row) {
        const padded = Array.from({ length: 12 }, function (_, idx) { return row[idx] !== undefined ? row[idx] : ''; });
        return padded.slice(0, 9).concat([padded[10], padded[11]]);
      });
    }

    const diplomaSheet = ss.getSheetByName(CONFIG.diplomaSheetName);
    let diplomaData = [];
    if (diplomaSheet && diplomaSheet.getLastRow() > 0) {
      diplomaData = diplomaSheet.getRange(1, 1, diplomaSheet.getLastRow(), 7).getDisplayValues();
    }

    const tempSS = SpreadsheetApp.create('Backup SSTV ' + year);
    tempSSId = tempSS.getId();

    const tempFormSheet = tempSS.getSheets()[0];
    tempFormSheet.setName('Registros');
    if (formData.length > 0 && formData[0].length > 0) {
      tempFormSheet.getRange(1, 1, formData.length, formData[0].length).setValues(formData);
      formatBackupSheetForPdf(tempFormSheet, formData.length, formData[0].length);
    }

    const tempDiplomaSheet = tempSS.insertSheet('Diplomas');
    if (diplomaData.length > 0 && diplomaData[0].length > 0) {
      tempDiplomaSheet.getRange(1, 1, diplomaData.length, diplomaData[0].length).setValues(diplomaData);
      formatBackupSheetForPdf(tempDiplomaSheet, diplomaData.length, diplomaData[0].length);
    }

    SpreadsheetApp.flush();

    let pdfBlob;
    try {
      const exportUrl =
        'https://docs.google.com/spreadsheets/d/' + tempSSId + '/export' +
        '?format=pdf&size=A4&portrait=false&fitw=true' +
        '&top_margin=0.4&bottom_margin=0.4&left_margin=0.35&right_margin=0.35' +
        '&sheetnames=true&printtitle=true&pagenum=CENTER&gridlines=true&fzr=true';
      const response = UrlFetchApp.fetch(exportUrl, {
        headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
        muteHttpExceptions: true
      });
      if (response.getResponseCode() === 200) {
        pdfBlob = response.getBlob().setName('Backup SSTV ' + year + '.pdf');
      }
    } catch (exportErr) {
      console.warn('Exportación horizontal con ajuste falló, usando respaldo estándar:', exportErr);
    }

    if (!pdfBlob) {
      pdfBlob = DriveApp.getFileById(tempSSId)
        .getAs('application/pdf')
        .setName('Backup SSTV ' + year + '.pdf');
    }

    backupFolder.createFile(pdfBlob);

    return { success: true };
  } catch (error) {
    console.error('Error en createAnnualBackup:', error);
    return { success: false, error: error.message || String(error) };
  } finally {
    if (tempSSId) {
      try { DriveApp.getFileById(tempSSId).setTrashed(true); } catch (e) {}
    }
  }
}

function sendCleanupReport(reportData, duration, isJanuary) {
  const fechaActual = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy');
  const accent = escapeHtml(BRAND.primaryDarkColor);

  const errorsHtml = reportData.errors.length > 0
    ? '<table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#ffeeee;border-left:4px solid #ff0000;margin:20px 0;"><tr><td style="padding:15px;">' +
      '<h3 style="color:#d32f2f;margin-top:0;font-size:18px;">Errores encontrados</h3><ul style="margin-bottom:0;padding-left:20px;">' +
      reportData.errors.map(function (err) { return '<li>' + escapeHtml(err) + '</li>'; }).join('') +
      '</ul></td></tr></table>'
    : '';

  const annualHtml = isJanuary
    ? '<table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#e8f5e9;border-left:4px solid #2e7d32;margin:20px 0;"><tr><td style="padding:15px;">' +
      '<h3 style="color:#2e7d32;margin-top:0;font-size:18px;">Proceso Anual Adicional</h3><ul style="margin-bottom:0;padding-left:20px;">' +
      '<li>Copia de seguridad creada: ' + (reportData.backupCreated ? 'Sí' : 'No') + '</li>' +
      '<li>Contador reiniciado: ' + (reportData.counterReset ? 'Sí' : 'No') + '</li>' +
      '</ul></td></tr></table>'
    : '';

  const htmlTemplate =
    '<!DOCTYPE html><html><head><meta charset="UTF-8"></head>' +
    '<body style="margin:0;padding:0;font-family:Arial,sans-serif;color:#333;background-color:#f5f5f5;">' +
    '<table align="center" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;margin:0 auto;">' +
      '<tr><td style="padding:30px 20px;text-align:center;color:white;background:' + accent + ';border-radius:8px 8px 0 0;">' +
        '<h2 style="margin:0;font-size:24px;font-weight:normal;">Limpieza ' + (isJanuary ? 'Anual' : 'Mensual') + '</h2>' +
        '<p style="margin:10px 0 0;font-size:16px;">' + escapeHtml(BRAND.diplomaName) + ' - ' + fechaActual + '</p>' +
      '</td></tr>' +
      '<tr><td style="padding:25px;background:#ffffff;">' +
        '<table cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#f8f9fa;border-radius:8px;margin-bottom:20px;"><tr><td style="padding:20px;">' +
          '<p style="margin:6px 0;">Registros eliminados: <strong>' + (reportData.formRowsDeleted || 0) + '</strong></p>' +
          '<p style="margin:6px 0;">Diplomas eliminados: <strong>' + (reportData.diplomaRowsDeleted || 0) + '</strong></p>' +
          '<p style="margin:6px 0;">Imágenes eliminadas: <strong>' + (reportData.imagesDeleted || 0) + '</strong></p>' +
          '<p style="margin:6px 0;">Archivos PDF eliminados: <strong>' + (reportData.diplomaFilesDeleted || 0) + '</strong></p>' +
          '<p style="margin:6px 0;">Tiempo de ejecución: <strong>' + duration.toFixed(2) + 's</strong></p>' +
        '</td></tr></table>' +
        annualHtml +
        errorsHtml +
        '<p style="font-size:13px;color:#5f6368;margin-bottom:0;">Este reporte se generó automáticamente el ' + fechaActual + '.</p>' +
      '</td></tr>' +
      buildEmailFooterHtml() +
    '</table></body></html>';

  GmailApp.sendEmail(
    CONFIG.adminEmail,
    'Reporte de Limpieza ' + (isJanuary ? 'Anual' : 'Mensual') + ' - ' + fechaActual,
    '',
    {
      htmlBody: htmlTemplate,
      name: 'SYS / ' + BRAND.emailSenderName,
      noReply: false
    }
  );
}

function setupCleanupSystem() {
  setupMonthlyCleanupTrigger();
  return 'Sistema de limpieza configurado correctamente';
}

function setup() {
  try {
    initializeDatabaseSheet();
  } catch (e) {
    console.warn('No se pudo autoinicializar el Sheet en setup():', e.message);
  }
  setupApprovalCheckTrigger();
  setupMonthlyCleanupTrigger();
  setupRejectionNotificationTrigger();
  return 'Sistema configurado correctamente (estructura y 3 disparadores activos)';
}

function reiniciarcontador() {
  PropertiesService.getScriptProperties().setProperty('consecutiveNum', '1');
  return 'Contador de diplomas reiniciado';
}

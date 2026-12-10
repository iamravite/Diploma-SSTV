export interface WhiteLabelConfig {
  // Identidad y Marca (100% configurable para distribución libre y adaptación por terceros)
  diplomaName: string;
  clubName: string;
  clubSubtitle: string;
  footerLegalLine: string;
  primaryColor: string;
  primaryDarkColor: string;

  // Correos y logos
  adminEmail: string;
  emailSenderName: string;
  senderAliasEmail: string;
  headerIconUrl: string;
  footerLogoUrl: string;

  // IDs de Google Workspace (marcadores genéricos para que el implementador ponga los suyos)
  templateId: string;
  diplomaFolderId: string;
  formFolderId: string;
  registroSheetId: string;
  backupFolderId: string;
  diplomaSheetName: string;

  // Opciones del formulario y retención
  imageRetentionMonths: number;
  dataRetentionYears: number;
  showSstvGuide: boolean;
  enableAutoTranslate: boolean;
  exampleName: string;
  exampleCallsign: string;
  exampleEmail: string;
  exampleGrid: string;

  // Configuración del iframe
  execUrlPlaceholder: string;
  iframeMinHeight: number;
  iframeMaxWidth: number;
  iframeBorderRadius: number;

  // Atribución código abierto (About discreto en el formulario)
  githubRepoUrl: string;
}

export const DEFAULT_OPEN_SOURCE_CONFIG: WhiteLabelConfig = {
  diplomaName: 'Diploma SSTV',
  clubName: 'Tu Radio Club / Organización',
  clubSubtitle: 'Sistema Automatizado de Recepción y Diplomas SSTV',
  footerLegalLine: 'Todos los derechos reservados',
  primaryColor: '#1a73e8',
  primaryDarkColor: '#0d47a1',

  adminEmail: 'tu-correo-admin@gmail.com',
  emailSenderName: 'Equipo de Diplomas SSTV',
  senderAliasEmail: '',
  headerIconUrl: '',
  footerLogoUrl: '',

  templateId: 'PEGA_AQUI_ID_PLANTILLA_SLIDES',
  diplomaFolderId: 'PEGA_AQUI_ID_CARPETA_DIPLOMAS_PDF',
  formFolderId: 'PEGA_AQUI_ID_CARPETA_IMAGENES_RECIBIDAS',
  registroSheetId: 'PEGA_AQUI_ID_HOJA_GOOGLE_SHEETS',
  backupFolderId: 'PEGA_AQUI_ID_CARPETA_BACKUP_ANUAL',
  diplomaSheetName: 'Diplomas',

  imageRetentionMonths: 1,
  dataRetentionYears: 1,
  showSstvGuide: true,
  enableAutoTranslate: true,
  exampleName: 'Ej: Carlos Mendoza Ruiz',
  exampleCallsign: 'Ej: EA4ABC (Radioescuchas: SWL)',
  exampleEmail: 'Ej: operador@correo.com',
  exampleGrid: 'Ej: IN80DJ',

  execUrlPlaceholder: 'https://script.google.com/macros/s/TU_ID_DE_IMPLEMENTACION/exec',
  iframeMinHeight: 920,
  iframeMaxWidth: 760,
  iframeBorderRadius: 12,

  githubRepoUrl: 'https://github.com/iamravite/diploma-sstv',
};

export interface AuditFinding {
  id: string;
  file: 'Code.gs' | 'index.html';
  category: string;
  issue: string;
  resolution: string;
  severity: 'critico' | 'optimizacion' | 'marca';
}

export const WHITE_LABEL_IMPROVEMENTS: AuditFinding[] = [
  {
    id: 'ids-drive-sheets',
    file: 'Code.gs',
    category: 'IDs de Google Workspace',
    issue: 'Los 5 IDs privados de Slides, Sheets y carpetas de Drive estaban fijos en el script.',
    resolution: 'Sustituidos por marcadores claros + nueva función initializeDatabaseSheet() y testConfiguration() para crear y validar la hoja en 1 clic.',
    severity: 'critico',
  },
  {
    id: 'gmail-from-alias',
    file: 'Code.gs',
    category: 'Remitente de Gmail',
    issue: 'Un campo "from" fijo provoca error de permisos cuando otra persona ejecuta el script en su cuenta.',
    resolution: 'Convertido en opcional (BRAND.senderAliasEmail vacío por defecto) para usar automáticamente el Gmail de quien implementa.',
    severity: 'critico',
  },
  {
    id: 'startup-waterfall',
    file: 'index.html',
    category: 'Velocidad de carga inicial',
    issue: 'Se hacían 2 llamadas secuenciales al servidor al abrir el formulario (isFormOpen y luego getAvailableEvents), abriendo el Sheet 2 veces.',
    resolution: 'doGet() lee la fila 1 en una sola llamada e inyecta el estado inicial directo en el HTML: apertura instantánea sin esperas extra.',
    severity: 'optimizacion',
  },
  {
    id: 'submit-waterfall',
    file: 'index.html',
    category: 'Velocidad de envío',
    issue: 'El envío ejecutaba 2 viajes completos al servidor (checkDuplicate y luego processForm que volvía a revisar duplicados).',
    resolution: 'Unificado en 1 sola llamada protegida con LockService leyendo solo las columnas B–E antes de subir la imagen.',
    severity: 'optimizacion',
  },
  {
    id: 'batch-operations',
    file: 'Code.gs',
    category: 'Aprobaciones, rechazos, limpieza y respaldo',
    issue: 'Se abrían hojas y carpetas repetidamente en bucles, se escaneaba todo Drive y se pintaban filas una por una en el PDF anual.',
    resolution: 'Índice en memoria, caché de triggers, searchFiles en Drive, límite de tiempo anti-timeout, batch setBackgrounds() y deleteRows() agrupado.',
    severity: 'optimizacion',
  },
  {
    id: 'slides-markers',
    file: 'Code.gs',
    category: 'Reemplazo en Google Slides',
    issue: 'El reemplazo solo recorría formas sueltas (getShapes) y fallaba si el diseñador agrupaba cajas o usaba tablas.',
    resolution: 'Actualizado a slide.replaceAllText(), compatible con cuadros de texto, formas, tablas y elementos agrupados.',
    severity: 'optimizacion',
  },
  {
    id: 'external-logo-urls',
    file: 'Code.gs',
    category: 'Imágenes y marca en correos',
    issue: 'Las plantillas HTML de los correos apuntaban a URLs externas y nombres propios de una organización específica.',
    resolution: 'Todo centralizado en BRAND; si no se configuran URLs de logos, los correos se renderizan limpios sin imágenes rotas.',
    severity: 'marca',
  },
  {
    id: 'html-white-label',
    file: 'index.html',
    category: 'Marca e Iframe en web propia',
    issue: 'Textos, títulos y ejemplos personales estaban fijos dentro del HTML y el body usaba min-height: 100vh.',
    resolution: 'Conectado con BRAND desde Code.gs, lista completa de países restaurada y contenedor optimizado para incrustar /exec en iframe.',
    severity: 'marca',
  },
];

function escapeSingleQuotedJs(val: string): string {
  return String(val ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r?\n/g, ' ');
}

export function generateWhiteLabelCodeGs(cfg: WhiteLabelConfig): string {
  const s = escapeSingleQuotedJs;
  return `const CONFIG = {
  templateId: '${s(cfg.templateId)}',
  diplomaFolderId: '${s(cfg.diplomaFolderId)}',
  formFolderId: '${s(cfg.formFolderId)}',
  registroSheetId: '${s(cfg.registroSheetId)}',
  diplomaSheetName: '${s(cfg.diplomaSheetName)}',
  adminEmail: '${s(cfg.adminEmail)}',
};

const CLEANUP_CONFIG = {
  backupFolderId: '${s(cfg.backupFolderId)}',
  imageRetentionMonths: ${Number(cfg.imageRetentionMonths) || 1},
  dataRetentionYears: ${Number(cfg.dataRetentionYears) || 1},
};

const BRAND = {
  diplomaName: '${s(cfg.diplomaName)}',
  clubName: '${s(cfg.clubName)}',
  clubSubtitle: '${s(cfg.clubSubtitle)}',
  footerLegalLine: '${s(cfg.footerLegalLine)}',
  primaryColor: '${s(cfg.primaryColor)}',
  primaryDarkColor: '${s(cfg.primaryDarkColor)}',
  emailSenderName: '${s(cfg.emailSenderName)}',
  senderAliasEmail: '${s(cfg.senderAliasEmail)}',
  headerIconUrl: '${s(cfg.headerIconUrl)}',
  footerLogoUrl: '${s(cfg.footerLogoUrl)}',
  showSstvGuide: ${Boolean(cfg.showSstvGuide)},
  enableAutoTranslate: ${Boolean(cfg.enableAutoTranslate)},
  exampleName: '${s(cfg.exampleName)}',
  exampleCallsign: '${s(cfg.exampleCallsign)}',
  exampleEmail: '${s(cfg.exampleEmail)}',
  exampleGrid: '${s(cfg.exampleGrid)}',
  githubRepoUrl: '${s(cfg.githubRepoUrl)}',
};

function safeJsonForHtmlScript(obj) {
  return JSON.stringify(obj).replace(/</g, '\\\\u003c');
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

  if (/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(CONFIG.adminEmail) && CONFIG.adminEmail !== 'tu-correo-admin@gmail.com') {
    checks.push('OK - adminEmail configurado: ' + CONFIG.adminEmail);
  } else {
    checks.push('AVISO - Reemplaza CONFIG.adminEmail por tu correo real.');
  }

  try {
    checks.push('INFO - Cuota diaria restante de envío de correos: ' + MailApp.getRemainingDailyQuota());
  } catch (e) {}

  checks.forEach(function (line) { Logger.log(line); });
  return checks.join('\\n');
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
  const cleaned = str.replace(/\\D/g, '');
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

  const callsignRegex = /^(?=.{3,7}$)(?:[A-Z]{1,2}\\d[A-Z]{1,3}|\\d[A-Z]{1,3}\\d?[A-Z]?|[A-Z]{1,3}\\d{1,4}[A-Z]*)$/;
  return callsignRegex.test(cleanCall);
}

function cleanFormData(formData) {
  if (formData.indicativo) {
    formData.indicativo = formData.indicativo.toString().trim().replace(/\\s+/g, '').toUpperCase();
    if (!isValidCallsign(formData.indicativo)) {
      throw new Error('Formato de indicativo no válido. Use su indicativo de radioaficionado o SWL para radioescuchas.');
    }
  }

  if (formData.nombre) {
    formData.nombre = formData.nombre.toString().trim().replace(/\\s+/g, ' ').toUpperCase();
  }
  if (formData.email) {
    formData.email = formData.email.toString().trim().toLowerCase();
  }
  if (formData.grid) {
    formData.grid = formData.grid.toString().trim().replace(/\\s+/g, '').toUpperCase();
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
  if (domain === 'gmail.com') local = local.replace(/\\./g, '');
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
    .replace(/[\\u0300-\\u036f]/g, '')
    .replace(/\\s+/g, ' ');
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
    if (!captchaToken || !/^\\d+$/.test(captchaAnswerRaw)) {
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

    if (!/^\\d{4}$/.test(formData.hora)) {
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
    const cleanEventName = formData.evento.replace(/\\s+/g, ' ').replace(/[^\\w\\s\\-().]/g, '');
    const imageName = formattedDate + ' - ' + cleanEventName + ' - ' + formData.indicativo + ' - ' + formData.grid + '.' + ext;

    const imageBlob = Utilities.newBlob(
      decodedBytes,
      formData.imagenType || 'image/jpeg',
      imageName
    );

    let imageUrl = DriveApp.getFolderById(CONFIG.formFolderId)
      .createFile(imageBlob)
      .getUrl();
    imageUrl = imageUrl.replace(/(\\/file\\/d\\/[a-zA-Z0-9-_]+)(\\/[a-z]+)?(\\?.*)?$/, '$1/view');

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
        .setNote('ALERTA ANTIFRAUDE:\\n' + fraudCheck.alerts.join('\\n'));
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
      body: 'Error al verificar aprobaciones:\\n\\n' + error.message + '\\n\\n' + error.stack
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
    const pdfUrl = pdfFile.getUrl().replace(/(\\/file\\/d\\/[a-zA-Z0-9-_]+)(\\/[a-z]+)?(\\?.*)?$/, '$1/view');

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
      body: 'Error al generar diploma para fila ' + rowNumber + ':\\n\\n' + error.message + '\\n\\n' + error.stack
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
    const matchId = pdfUrl.match(/[-\\w]{25,}/);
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
      body: 'Error al notificar registros rechazados:\\n\\n' + error.message + '\\n\\n' + error.stack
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

  const dateStr = String(dateValue).trim().replace(/\\s+/g, ' ');
  const dmyRegex = /^(\\d{1,2})\\/(\\d{1,2})\\/(\\d{4})(?:\\s+(\\d{1,2}):(\\d{2})(?::(\\d{2}))?(?:\\s*(AM|PM|A\\.?\\s*M\\.?|P\\.?\\s*M\\.?))?)?$/i;
  const match = dateStr.match(dmyRegex);
  if (match) {
    const day = parseInt(match[1], 10);
    const month = parseInt(match[2], 10) - 1;
    const year = parseInt(match[3], 10);
    let hours = match[4] ? parseInt(match[4], 10) : 0;
    const minutes = match[5] ? parseInt(match[5], 10) : 0;
    const seconds = match[6] ? parseInt(match[6], 10) : 0;
    const periodRaw = match[7] ? match[7].replace(/[\\s.]/g, '').toUpperCase() : '';

    if (periodRaw === 'PM' && hours < 12) hours += 12;
    if (periodRaw === 'AM' && hours === 12) hours = 0;

    return new Date(year, month, day, hours, minutes, seconds);
  }

  if (/^\\d{4}-\\d{2}-\\d{2}/.test(dateStr)) {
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
`;
}

const FULL_COUNTRY_OPTIONS = `                            <option value="Afganistán">Afganistán</option>
                            <option value="Albania">Albania</option>
                            <option value="Alemania">Alemania</option>
                            <option value="Andorra">Andorra</option>
                            <option value="Angola">Angola</option>
                            <option value="Antigua y Barbuda">Antigua y Barbuda</option>
                            <option value="Arabia Saudita">Arabia Saudita</option>
                            <option value="Argelia">Argelia</option>
                            <option value="Argentina">Argentina</option>
                            <option value="Armenia">Armenia</option>
                            <option value="Australia">Australia</option>
                            <option value="Austria">Austria</option>
                            <option value="Azerbaiyán">Azerbaiyán</option>
                            <option value="Bahamas">Bahamas</option>
                            <option value="Bangladés">Bangladés</option>
                            <option value="Barbados">Barbados</option>
                            <option value="Baréin">Baréin</option>
                            <option value="Bélgica">Bélgica</option>
                            <option value="Belice">Belice</option>
                            <option value="Benín">Benín</option>
                            <option value="Bielorrusia">Bielorrusia</option>
                            <option value="Birmania">Birmania</option>
                            <option value="Bolivia">Bolivia</option>
                            <option value="Bosnia y Herzegovina">Bosnia y Herzegovina</option>
                            <option value="Botsuana">Botsuana</option>
                            <option value="Brasil">Brasil</option>
                            <option value="Brunéi">Brunéi</option>
                            <option value="Bulgaria">Bulgaria</option>
                            <option value="Burkina Faso">Burkina Faso</option>
                            <option value="Burundi">Burundi</option>
                            <option value="Bután">Bután</option>
                            <option value="Cabo Verde">Cabo Verde</option>
                            <option value="Camboya">Camboya</option>
                            <option value="Camerún">Camerún</option>
                            <option value="Canadá">Canadá</option>
                            <option value="Catar">Catar</option>
                            <option value="Chad">Chad</option>
                            <option value="Chile">Chile</option>
                            <option value="China">China</option>
                            <option value="Chipre">Chipre</option>
                            <option value="Ciudad del Vaticano">Ciudad del Vaticano</option>
                            <option value="Colombia">Colombia</option>
                            <option value="Comoras">Comoras</option>
                            <option value="Corea del Norte">Corea del Norte</option>
                            <option value="Corea del Sur">Corea del Sur</option>
                            <option value="Costa de Marfil">Costa de Marfil</option>
                            <option value="Costa Rica">Costa Rica</option>
                            <option value="Croacia">Croacia</option>
                            <option value="Cuba">Cuba</option>
                            <option value="Dinamarca">Dinamarca</option>
                            <option value="Dominica">Dominica</option>
                            <option value="Ecuador">Ecuador</option>
                            <option value="Egipto">Egipto</option>
                            <option value="El Salvador">El Salvador</option>
                            <option value="Emiratos Árabes Unidos">Emiratos Árabes Unidos</option>
                            <option value="Eritrea">Eritrea</option>
                            <option value="Eslovaquia">Eslovaquia</option>
                            <option value="Eslovenia">Eslovenia</option>
                            <option value="España">España</option>
                            <option value="Estados Unidos">Estados Unidos</option>
                            <option value="Estonia">Estonia</option>
                            <option value="Esuatini">Esuatini</option>
                            <option value="Etiopía">Etiopía</option>
                            <option value="Filipinas">Filipinas</option>
                            <option value="Finlandia">Finlandia</option>
                            <option value="Fiyi">Fiyi</option>
                            <option value="Francia">Francia</option>
                            <option value="Gabón">Gabón</option>
                            <option value="Gambia">Gambia</option>
                            <option value="Georgia">Georgia</option>
                            <option value="Ghana">Ghana</option>
                            <option value="Granada">Granada</option>
                            <option value="Grecia">Grecia</option>
                            <option value="Guatemala">Guatemala</option>
                            <option value="Guinea">Guinea</option>
                            <option value="Guinea Ecuatorial">Guinea Ecuatorial</option>
                            <option value="Guinea-Bisáu">Guinea-Bisáu</option>
                            <option value="Guyana">Guyana</option>
                            <option value="Haití">Haití</option>
                            <option value="Honduras">Honduras</option>
                            <option value="Hungría">Hungría</option>
                            <option value="India">India</option>
                            <option value="Indonesia">Indonesia</option>
                            <option value="Irak">Irak</option>
                            <option value="Irán">Irán</option>
                            <option value="Irlanda">Irlanda</option>
                            <option value="Islandia">Islandia</option>
                            <option value="Islas Marshall">Islas Marshall</option>
                            <option value="Islas Salomón">Islas Salomón</option>
                            <option value="Israel">Israel</option>
                            <option value="Italia">Italia</option>
                            <option value="Jamaica">Jamaica</option>
                            <option value="Japón">Japón</option>
                            <option value="Jordania">Jordania</option>
                            <option value="Kazajistán">Kazajistán</option>
                            <option value="Kenia">Kenia</option>
                            <option value="Kirguistán">Kirguistán</option>
                            <option value="Kiribati">Kiribati</option>
                            <option value="Kuwait">Kuwait</option>
                            <option value="Laos">Laos</option>
                            <option value="Lesoto">Lesoto</option>
                            <option value="Letonia">Letonia</option>
                            <option value="Líbano">Líbano</option>
                            <option value="Liberia">Liberia</option>
                            <option value="Libia">Libia</option>
                            <option value="Liechtenstein">Liechtenstein</option>
                            <option value="Lituania">Lituania</option>
                            <option value="Luxemburgo">Luxemburgo</option>
                            <option value="Macedonia del Norte">Macedonia del Norte</option>
                            <option value="Madagascar">Madagascar</option>
                            <option value="Malasia">Malasia</option>
                            <option value="Malaui">Malaui</option>
                            <option value="Maldivas">Maldivas</option>
                            <option value="Malí">Malí</option>
                            <option value="Malta">Malta</option>
                            <option value="Marruecos">Marruecos</option>
                            <option value="Mauricio">Mauricio</option>
                            <option value="Mauritania">Mauritania</option>
                            <option value="México">México</option>
                            <option value="Micronesia">Micronesia</option>
                            <option value="Moldavia">Moldavia</option>
                            <option value="Mónaco">Mónaco</option>
                            <option value="Mongolia">Mongolia</option>
                            <option value="Montenegro">Montenegro</option>
                            <option value="Mozambique">Mozambique</option>
                            <option value="Namibia">Namibia</option>
                            <option value="Nauru">Nauru</option>
                            <option value="Nepal">Nepal</option>
                            <option value="Nicaragua">Nicaragua</option>
                            <option value="Níger">Níger</option>
                            <option value="Nigeria">Nigeria</option>
                            <option value="Noruega">Noruega</option>
                            <option value="Nueva Zelanda">Nueva Zelanda</option>
                            <option value="Omán">Omán</option>
                            <option value="Países Bajos">Países Bajos</option>
                            <option value="Pakistán">Pakistán</option>
                            <option value="Palaos">Palaos</option>
                            <option value="Panamá">Panamá</option>
                            <option value="Papúa Nueva Guinea">Papúa Nueva Guinea</option>
                            <option value="Paraguay">Paraguay</option>
                            <option value="Perú">Perú</option>
                            <option value="Polonia">Polonia</option>
                            <option value="Portugal">Portugal</option>
                            <option value="Reino Unido">Reino Unido</option>
                            <option value="República Centroafricana">República Centroafricana</option>
                            <option value="República Checa">República Checa</option>
                            <option value="República del Congo">República del Congo</option>
                            <option value="República Democrática del Congo">República Democrática del Congo</option>
                            <option value="República Dominicana">República Dominicana</option>
                            <option value="Ruanda">Ruanda</option>
                            <option value="Rumanía">Rumanía</option>
                            <option value="Rusia">Rusia</option>
                            <option value="Samoa">Samoa</option>
                            <option value="San Cristóbal y Nieves">San Cristóbal y Nieves</option>
                            <option value="San Marino">San Marino</option>
                            <option value="San Vicente y las Granadinas">San Vicente y las Granadinas</option>
                            <option value="Santa Lucía">Santa Lucía</option>
                            <option value="Santo Tomé y Príncipe">Santo Tomé y Príncipe</option>
                            <option value="Senegal">Senegal</option>
                            <option value="Serbia">Serbia</option>
                            <option value="Seychelles">Seychelles</option>
                            <option value="Sierra Leona">Sierra Leona</option>
                            <option value="Singapur">Singapur</option>
                            <option value="Siria">Siria</option>
                            <option value="Somalia">Somalia</option>
                            <option value="Sri Lanka">Sri Lanka</option>
                            <option value="Sudáfrica">Sudáfrica</option>
                            <option value="Sudán">Sudán</option>
                            <option value="Sudán del Sur">Sudán del Sur</option>
                            <option value="Suecia">Suecia</option>
                            <option value="Suiza">Suiza</option>
                            <option value="Surinam">Surinam</option>
                            <option value="Tailandia">Tailandia</option>
                            <option value="Taiwán">Taiwán</option>
                            <option value="Tanzania">Tanzania</option>
                            <option value="Tayikistán">Tayikistán</option>
                            <option value="Timor Oriental">Timor Oriental</option>
                            <option value="Togo">Togo</option>
                            <option value="Tonga">Tonga</option>
                            <option value="Trinidad y Tobago">Trinidad y Tobago</option>
                            <option value="Túnez">Túnez</option>
                            <option value="Turkmenistán">Turkmenistán</option>
                            <option value="Turquía">Turquía</option>
                            <option value="Tuvalu">Tuvalu</option>
                            <option value="Ucrania">Ucrania</option>
                            <option value="Uganda">Uganda</option>
                            <option value="Uruguay">Uruguay</option>
                            <option value="Uzbekistán">Uzbekistán</option>
                            <option value="Vanuatu">Vanuatu</option>
                            <option value="Venezuela">Venezuela</option>
                            <option value="Vietnam">Vietnam</option>
                            <option value="Yemen">Yemen</option>
                            <option value="Yibuti">Yibuti</option>
                            <option value="Zambia">Zambia</option>
                            <option value="Zimbabue">Zimbabue</option>`;

export function generateWhiteLabelIndexHtml(cfg: WhiteLabelConfig): string {
  return `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= pageTitle ?></title>
    <meta name="robots" content="noindex, nofollow">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">

    <style>
        :root {
            --primary: ${cfg.primaryColor};
            --primary-dark: ${cfg.primaryDarkColor};
            --primary-light: ${cfg.primaryColor};
            --success: #34A853;
            --error: #EA4335;
            --text: #333;
            --light-gray: #f5f5f5;
            --border: #e0e0e0;
            --card-bg: #ffffff;
            --input-icon: #757575;
        }

        * { box-sizing: border-box; margin: 0; padding: 0; }

        body {
            font-family: 'Roboto', sans-serif;
            background-color: transparent;
            color: var(--text);
            line-height: 1.6;
            padding: 16px;
            display: flex;
            justify-content: center;
            align-items: flex-start;
            min-height: 100%;
            -webkit-user-select: none;
            -moz-user-select: none;
            -ms-user-select: none;
            user-select: none;
        }

        input, select, textarea {
            -webkit-user-select: text;
            -moz-user-select: text;
            -ms-user-select: text;
            user-select: text;
        }

        .form-container {
            position: relative;
            background: var(--card-bg);
            border-radius: 16px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
            border: 1px solid rgba(0, 0, 0, 0.06);
            width: 100%;
            max-width: 650px;
            overflow: hidden;
            margin: 8px 0;
        }

        .header {
            background: linear-gradient(135deg, var(--primary-dark), var(--primary-light));
            color: white;
            padding: 28px 30px;
            text-align: center;
        }

        .header h1 { font-size: 26px; margin-bottom: 8px; font-weight: 700; }
        .header p { opacity: 0.92; font-size: 15px; }

        .form-content { padding: 28px 30px 44px; }

        .instructions {
            background-color: rgba(26, 115, 232, 0.05);
            padding: 18px 20px;
            margin-bottom: 24px;
            text-align: left;
            border-radius: 8px;
            border: 1px solid rgba(26, 115, 232, 0.16);
            font-size: 14.5px;
        }

        .form-group { margin-bottom: 20px; position: relative; }

        label {
            display: block;
            margin-bottom: 8px;
            font-weight: 500;
            color: var(--text);
            font-size: 15px;
        }

        .required::after { content: " *"; color: var(--error); }

        .input-with-icon { position: relative; }

        .input-icon {
            position: absolute;
            left: 15px;
            top: 50%;
            transform: translateY(-50%);
            color: var(--input-icon);
            font-size: 16px;
        }

        input, select {
            width: 100%;
            padding: 12px 15px 12px 40px;
            border: 1px solid var(--border);
            border-radius: 8px;
            font-size: 15px;
            transition: all 0.25s;
            background: #fff;
        }

        select {
            appearance: none;
            background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
            background-repeat: no-repeat;
            background-position: right 10px center;
            background-size: 16px;
        }

        input:focus, select:focus {
            outline: none;
            border-color: var(--primary);
            box-shadow: 0 0 0 2px rgba(26, 115, 232, 0.18);
        }

        .error-message { color: var(--error); font-size: 13.5px; margin-top: 5px; display: none; }

        .upload-area {
            border: 2px dashed var(--border);
            border-radius: 12px;
            padding: 24px;
            cursor: pointer;
            transition: all 0.25s;
            margin-bottom: 12px;
            text-align: center;
            position: relative;
            min-height: 150px;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
        }

        .upload-area:hover { border-color: var(--primary); background: rgba(26, 115, 232, 0.03); }
        .upload-icon { font-size: 44px; color: var(--primary); margin-bottom: 12px; }
        #imageInput { display: none; }

        .image-preview-container {
            position: relative;
            width: 100%;
            display: flex;
            justify-content: center;
            align-items: center;
        }

        .image-preview { max-width: 100%; max-height: 200px; border-radius: 8px; display: none; }

        .close-preview-btn {
            position: absolute;
            top: -10px;
            right: -10px;
            background-color: var(--error);
            color: white;
            border: none;
            border-radius: 50%;
            width: 30px;
            height: 30px;
            display: flex;
            justify-content: center;
            align-items: center;
            cursor: pointer;
            z-index: 10;
            box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
        }

        .submit-btn {
            background: var(--primary);
            color: white;
            border: none;
            padding: 14px 28px;
            border-radius: 8px;
            font-size: 16px;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.25s;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            width: 100%;
        }

        .submit-btn:hover { background: var(--primary-dark); }
        .submit-btn:disabled { background: #CCCCCC; cursor: not-allowed; }

        .status-message {
            padding: 14px 16px;
            border-radius: 8px;
            margin: 16px 0;
            display: none;
            font-size: 14px;
        }
        .status-success { background-color: rgba(52, 168, 83, 0.1); color: #1e7e34; border: 1px solid rgba(52, 168, 83, 0.3); }
        .status-error { background-color: rgba(234, 67, 53, 0.1); color: #c62828; border: 1px solid rgba(234, 67, 53, 0.3); }

        .modal {
            display: none;
            position: fixed;
            top: 0; left: 0;
            width: 100%; height: 100%;
            background-color: rgba(0, 0, 0, 0.78);
            z-index: 1000;
            justify-content: center;
            align-items: center;
            padding: 16px;
        }

        .modal-content {
            background: white;
            border-radius: 16px;
            padding: 30px;
            text-align: center;
            max-width: 95%;
            width: 500px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }

        .modal-icon { font-size: 48px; color: var(--success); margin-bottom: 16px; }

        .modal-close-btn {
            background: var(--primary);
            color: white;
            border: none;
            padding: 11px 24px;
            border-radius: 8px;
            font-size: 15px;
            cursor: pointer;
            margin-top: 18px;
        }

        .grid-container { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }

        .captcha-container {
            margin: 20px 0;
            padding: 15px;
            background-color: #f5f5f5;
            border-radius: 8px;
            text-align: center;
        }

        .captcha-question {
            font-size: 17px;
            font-weight: 600;
            margin-bottom: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
        }

        .captcha-input-container { position: relative; display: inline-block; }

        .captcha-input {
            width: 130px;
            padding: 10px 40px 10px 15px;
            text-align: center;
            font-size: 16px;
            border: 1px solid var(--border);
            border-radius: 8px;
        }

        .captcha-refresh {
            position: absolute;
            right: 10px;
            top: 50%;
            transform: translateY(-50%);
            background: none;
            border: none;
            color: var(--primary);
            cursor: pointer;
            font-size: 16px;
        }

        .captcha-status { margin-top: 6px; font-size: 13.5px; display: none; }
        .captcha-success { color: var(--success); }
        .captcha-error { color: var(--error); }
        .hp-field { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; pointer-events: none; overflow: hidden; }

        .translate-container { margin-top: 20px; text-align: center; }
        .gtranslate_wrapper { display: inline-block; }

        .github-corner-btn {
            position: absolute;
            bottom: 12px;
            right: 12px;
            width: 28px;
            height: 28px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border-radius: 7px;
            border: 1px solid #e2e8f0;
            background-color: #f8fafc;
            color: #475569;
            text-decoration: none;
            opacity: 0.72;
            transition: opacity 0.2s, background-color 0.2s, border-color 0.2s, color 0.2s;
        }

        .github-corner-btn:hover {
            opacity: 1;
            background-color: #0d1117;
            border-color: #0d1117;
            color: #ffffff;
        }

        .closed-container { text-align: center; padding: 40px 24px 48px; }
        .closed-icon { font-size: 56px; color: #EA4335; margin-bottom: 18px; }
        .closed-title { font-size: 26px; color: var(--primary); margin-bottom: 12px; }
        .closed-message { font-size: 16px; color: #5f6368; margin-bottom: 20px; line-height: 1.6; }

        .instructions-link { color: var(--primary); font-weight: 500; text-decoration: none; cursor: pointer; }
        .instructions-link:hover { text-decoration: underline; }

        .instructions-modal { max-width: 700px; text-align: left; padding: 28px; position: relative; }
        .instructions-close-btn { position: absolute; top: 14px; right: 14px; margin: 0; padding: 8px 12px; }
        .instructions-title { margin-bottom: 18px; color: var(--primary); display: flex; align-items: center; gap: 10px; }
        .instructions-content { max-height: 68vh; overflow-y: auto; padding-right: 8px; }
        .instruction-section { margin-bottom: 22px; }
        .instruction-subtitle { color: var(--primary-dark); margin-bottom: 10px; display: flex; align-items: center; gap: 10px; }
        .instruction-list { margin-left: 28px; margin-bottom: 16px; }
        .instruction-list li { margin-bottom: 8px; line-height: 1.5; }
        .instruction-list a { color: var(--primary); text-decoration: none; font-weight: 500; }
        .instruction-list a:hover { text-decoration: underline; }
        .tips-section { background-color: rgba(26, 115, 232, 0.05); padding: 15px; border-radius: 8px; border: 1px solid rgba(26, 115, 232, 0.16); }

        @media (max-width: 768px) {
            body { padding: 8px; }
            .header { padding: 20px; }
            .form-content { padding: 20px; }
            .grid-container { grid-template-columns: 1fr; gap: 10px; }
        }
    </style>
</head>
<body>
    <script>
      window.APP_BRAND = <?!= brandJson ?>;
      window.APP_INITIAL_STATE = <?!= initialStateJson ?>;
    </script>

    <div id="formContainer" class="form-container" style="display: none;">
        <div class="header">
            <h1 translate="no"><i class="fas fa-award"></i> <span id="brandDiplomaTitle">Diploma SSTV</span></h1>
            <p translate="no" id="brandClubSubtitle">Sistema de Diplomas SSTV</p>
        </div>

        <div class="form-content">
            <div class="instructions">
                <p><i class="fas fa-info-circle"></i>
                    <span id="guideLinkWrap">
                      <a href="javascript:void(0)" onclick="openInstructionsModal()" class="instructions-link">
                          Recibir imágenes SSTV.
                      </a><br>
                    </span>
                    Todos los campos marcados con (*) son obligatorios.
                    Por favor asegúrese de que la información proporcionada sea correcta.
                </p>
            </div>

            <form id="sstvForm">
                <div class="form-group">
                    <label for="evento" class="required">Evento</label>
                    <div class="input-with-icon">
                        <i class="fas fa-calendar-alt input-icon"></i>
                        <select id="evento" name="evento" required>
                            <option value="" disabled selected>Cargando eventos...</option>
                        </select>
                    </div>
                    <div id="eventoError" class="error-message">Por favor seleccione un evento.</div>
                </div>

                <div class="form-group">
                    <label for="nombre" class="required">Nombre y apellidos</label>
                    <div class="input-with-icon">
                        <i class="fas fa-user input-icon"></i>
                        <input type="text" id="nombre" name="nombre" placeholder="Ej: Nombre completo" required>
                    </div>
                    <div id="nombreError" class="error-message">Por favor ingrese su nombre completo.</div>
                </div>

                <div class="form-group">
                    <label for="indicativo" class="required">Indicativo</label>
                    <div class="input-with-icon">
                        <i class="fas fa-id-card input-icon"></i>
                        <input type="text" id="indicativo" name="indicativo" placeholder="Ej: EA4ABC (Radioescuchas: SWL)" required>
                    </div>
                    <div id="indicativoError" class="error-message">Por favor ingrese su indicativo o SWL.</div>
                </div>

                <div class="form-group">
                    <label for="email" class="required">Correo Electrónico</label>
                    <div class="input-with-icon">
                        <i class="fas fa-envelope input-icon"></i>
                        <input type="email" id="email" name="email" placeholder="Ej: operador@correo.com" required>
                    </div>
                    <div id="emailError" class="error-message">Por favor ingrese un correo electrónico válido.</div>
                </div>

                <div class="form-group">
                    <label for="grid" class="required">Grid Locator</label>
                    <div class="input-with-icon">
                        <i class="fas fa-map-marker-alt input-icon"></i>
                        <input type="text" id="grid" name="grid" pattern="[A-Za-z]{2}[0-9]{2}[A-Za-z]{2}"
                               placeholder="Ej: IN80DJ" title="Formato: 6 caracteres (ej: IN80DJ)" required>
                    </div>
                    <div id="gridError" class="error-message">Por favor ingrese un grid locator válido (6 caracteres).</div>
                </div>

                <div class="form-group">
                    <label for="pais" class="required">País</label>
                    <div class="input-with-icon">
                        <i class="fas fa-globe-americas input-icon"></i>
                        <select id="pais" name="pais" required>
                            <option value="" disabled selected>Seleccione su país</option>
${FULL_COUNTRY_OPTIONS}
                        </select>
                    </div>
                    <div id="paisError" class="error-message">Por favor seleccione su país.</div>
                </div>

                <div class="grid-container">
                    <div class="form-group">
                        <label for="fecha" class="required">Fecha de recepción</label>
                        <div class="input-with-icon">
                            <i class="fas fa-calendar-day input-icon"></i>
                            <input type="date" id="fecha" name="fecha" required>
                        </div>
                        <div id="fechaError" class="error-message">Por favor ingrese una fecha válida (no más de un mes atrás y no futura).</div>
                    </div>

                    <div class="form-group">
                        <label for="hora" class="required">Hora de recepción (UTC)</label>
                        <div class="input-with-icon">
                            <i class="fas fa-clock input-icon"></i>
                            <input type="text" id="hora" name="hora" pattern="[0-9]{4}"
                                   placeholder="HHMM (ej: 1930)" title="Formato: HHMM (4 dígitos, UTC)" required
                                   maxlength="4" inputmode="numeric">
                        </div>
                        <div id="horaError" class="error-message">Por favor ingrese la hora en formato HHMM (4 dígitos, 0000-2359).</div>
                    </div>
                </div>

                <div class="form-group">
                    <label class="required">Imagen SSTV</label>
                    <div class="upload-area" id="uploadArea">
                        <div class="upload-text">
                            <i class="fas fa-cloud-upload-alt upload-icon"></i>
                            <h3>Haga clic para subir su imagen</h3>
                            <p style="font-style: italic; font-size: 13.5px; color: #5f6368; margin-top: 6px;">Subir 1 imagen (JPG, PNG, BMP o WebP) de menos de 1 MB que demuestre que es una imagen SSTV perteneciente al evento seleccionado.</p>
                        </div>
                        <div class="image-preview-container" style="display: none;">
                            <button type="button" class="close-preview-btn" id="closePreviewBtn"><i class="fas fa-times"></i></button>
                            <img id="imagePreview" class="image-preview" alt="Vista previa de la imagen">
                        </div>
                        <input type="file" id="imageInput" accept="image/jpeg, image/png, image/bmp, image/x-ms-bmp, image/x-bmp, image/webp">
                    </div>
                    <div id="imageError" class="error-message">Por favor suba una imagen SSTV válida (menor a 1MB).</div>
                </div>

                <div class="hp-field" aria-hidden="true">
                    <label for="website_url">Sitio web</label>
                    <input type="text" id="website_url" name="website_url" tabindex="-1" autocomplete="off">
                </div>

                <div class="captcha-container">
                    <div class="captcha-question" id="captchaQuestion">
                        <i class="fas fa-shield-alt"></i>
                        <span id="captchaText"></span>
                    </div>
                    <div class="captcha-input-container">
                        <input type="text" id="captchaAnswer" class="captcha-input" placeholder="#" required inputmode="numeric">
                        <button class="captcha-refresh" id="refreshCaptcha" type="button" onmousedown="event.preventDefault()" ontouchstart="event.preventDefault()">
                            <i class="fas fa-sync-alt"></i>
                        </button>
                    </div>
                    <div id="captchaStatus" class="captcha-status"></div>
                </div>

                <div id="formMessage" class="status-message"></div>

                <button type="submit" class="submit-btn" id="submitBtn">
                    <i class="fas fa-paper-plane"></i> <span id="submitText">Enviar formulario</span>
                </button>

                <div class="translate-container">
                    <div class="gtranslate_wrapper"></div>
                </div>
            </form>

        </div>
        <a href="https://github.com/iamravite/diploma-sstv" target="_blank" rel="noopener noreferrer" class="github-corner-btn js-github-repo-link" aria-label="GitHub" title="GitHub">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
            </svg>
        </a>
    </div>

    <div id="closedContainer" class="form-container" style="display: none;">
        <div class="closed-container">
            <i class="fas fa-door-closed closed-icon"></i>
            <h2 class="closed-title">Formulario cerrado</h2>
            <p class="closed-message" id="closedMessageText">
                El formulario para recibir el diploma se encuentra cerrado en este momento.
                Por favor intente nuevamente en próximos eventos.
            </p>
            <div class="translate-container">
                <div class="gtranslate_wrapper"></div>
            </div>
        </div>
        <a href="https://github.com/iamravite/diploma-sstv" target="_blank" rel="noopener noreferrer" class="github-corner-btn js-github-repo-link" aria-label="GitHub" title="GitHub">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
            </svg>
        </a>
    </div>

    <div class="modal" id="confirmationModal">
        <div class="modal-content">
            <i class="fas fa-check-circle modal-icon"></i>
            <h2>¡Formulario enviado correctamente!</h2>
            <p style="margin-top: 10px; color: #555; font-style: italic;" id="confirmMessageText">
                Gracias por solicitar nuestro diploma. Será enviado a su correo electrónico una vez sea revisada y aprobada su inscripción.
            </p>
            <button type="button" class="modal-close-btn" onclick="closeModal()">Aceptar</button>
        </div>
    </div>

    <div class="modal" id="instructionsModal">
        <div class="modal-content instructions-modal">
            <button type="button" class="modal-close-btn instructions-close-btn" onclick="closeInstructionsModal()">
                <i class="fas fa-times"></i>
            </button>

            <h2 class="instructions-title">
                <i class="fas fa-satellite-dish"></i> Recepción de SSTV
            </h2>

            <div class="instructions-content">
                <div class="instruction-section">
                    <h3 class="instruction-subtitle">
                        <i class="fas fa-globe-americas"></i> Desde la ISS
                    </h3>
                    <ol class="instruction-list">
                        <li>Verifica los próximos pases de la ISS en sitios como <a href="https://www.amsat.org/track/" target="_blank" rel="noopener noreferrer">AMSAT</a> o <a href="https://n2yo.com/?s=25544" target="_blank" rel="noopener noreferrer">N2YO</a>, aplicación Android <a href="https://play.google.com/store/apps/details?id=com.rtbishop.look4sat" target="_blank" rel="noopener noreferrer">Look4SAT</a>, o <a href="https://oz9aec.dk/gpredict/" target="_blank" rel="noopener noreferrer">GPredict</a> para Windows</li>
                        <li>Sintoniza tu radio en 145.800 MHz (FM, ancho de banda 25 kHz)</li>
                        <li>Conecta la salida de audio de tu radio a la entrada de línea de tu computadora o acerca el micrófono de tu móvil a la bocina de la radio (sólo para Robot36)</li>
                        <li>Usa software como <a href="https://hamsoft.ca/pages/mmsstv.php" target="_blank" rel="noopener noreferrer">MMSSTV (Windows)</a>, <a href="https://flathub.org/es/apps/net.qsl.QSSTV" target="_blank" rel="noopener noreferrer">QSSTV (Linux)</a> o <a href="https://play.google.com/store/apps/details?id=xdsopl.robot36" target="_blank" rel="noopener noreferrer">Robot36 (Android)</a> para decodificar las imágenes</li>
                        <li>Las transmisiones suelen usar el modo PD120 (Scottie 1 también es común) y durar 3 minutos, seguidos de 3 minutos de silencio</li>
                        <li>Mantén tu antena orientada hacia la ISS durante el pase</li>
                        <li><b>NOTA:</b> Las transmisiones se realizan en eventos. Consulta los próximos en <a href="https://issfanclub.eu/" target="_blank" rel="noopener noreferrer">ISS Fan Club</a></li>
                    </ol>
                </div>

                <div class="instruction-section">
                    <h3 class="instruction-subtitle">
                        <i class="fas fa-satellite"></i> Desde satélites
                    </h3>
                    <ol class="instruction-list">
                        <li>Identifica satélites activos que transmitan SSTV (AO-91, AO-92, etc.)</li>
                        <li>Configura tu equipo para compensación Doppler (varía ±10 kHz durante el pase)</li>
                        <li>Usa una antena direccional (Yagi, dipolo cruzado) preferiblemente con rotador</li>
                        <li>Los modos comunes son PD120, Scottie 1 y Martin 1</li>
                        <li>Mantén el volumen de audio óptimo (ni muy alto ni muy bajo) para mejor decodificación</li>
                        <li>Graba el audio para procesamiento posterior si es necesario</li>
                    </ol>
                </div>

                <div class="instruction-section">
                    <h3 class="instruction-subtitle">
                        <i class="fas fa-broadcast-tower"></i> Radioaficionados terrestres
                    </h3>
                    <ol class="instruction-list">
                        <li>Busca frecuencias locales donde se practique SSTV (14.230 MHz HF, 144.5 MHz VHF son comunes)</li>
                        <li>Configura tu software para el modo correcto (normalmente PD120 o Scottie 1)</li>
                        <li>Ajusta el ancho de filtro a aproximadamente 3 kHz para HF, 16 kHz para VHF</li>
                        <li>Usa cancelación de eco si hay reflexiones o multipath</li>
                        <li>Para mejor calidad, usa conexión directa de audio (no micrófono frente al altavoz)</li>
                        <li>Considera usar preénfasis/deénfasis para mejorar la relación señal/ruido</li>
                    </ol>
                </div>

                <div class="instruction-section tips-section">
                    <h3 class="instruction-subtitle">
                        <i class="fas fa-lightbulb"></i> Consejos generales
                    </h3>
                    <ul class="instruction-list">
                        <li>Prueba con diferentes niveles de ganancia de audio en tu software</li>
                        <li>Las imágenes imperfectas pero reconocibles son válidas para el diploma</li>
                        <li>Evita procesamiento digital excesivo que pueda alterar la imagen original</li>
                        <li>Para ISS, el mejor momento es cuando el satélite está a 30°-60° de elevación</li>
                        <li>Considera usar un preamplificador para recepciones marginales</li>
                        <li>Participa en eventos SSTV coordinados para mayor probabilidad de éxito</li>
                    </ul>
                </div>
            </div>
        </div>
    </div>

    <script>
        (function applyBrand() {
            const b = window.APP_BRAND || {};
            if (b.primaryColor) document.documentElement.style.setProperty('--primary', b.primaryColor);
            if (b.primaryColor) document.documentElement.style.setProperty('--primary-light', b.primaryColor);
            if (b.primaryDarkColor) document.documentElement.style.setProperty('--primary-dark', b.primaryDarkColor);

            if (b.diplomaName) {
                document.getElementById('brandDiplomaTitle').textContent = b.diplomaName;
                document.getElementById('closedMessageText').textContent =
                    'El formulario para recibir el ' + b.diplomaName + ' se encuentra cerrado en este momento. Por favor intente nuevamente en próximos eventos.';
                document.getElementById('confirmMessageText').textContent =
                    'Gracias por solicitar nuestro ' + b.diplomaName + '. Será enviado a su correo electrónico una vez sea revisada y aprobada su inscripción.';
            }
            if (b.clubName) {
                document.getElementById('brandClubSubtitle').textContent = b.clubName;
            }
            if (b.exampleName) document.getElementById('nombre').placeholder = b.exampleName;
            if (b.exampleCallsign) document.getElementById('indicativo').placeholder = b.exampleCallsign;
            if (b.exampleEmail) document.getElementById('email').placeholder = b.exampleEmail;
            if (b.exampleGrid) document.getElementById('grid').placeholder = b.exampleGrid;

            if (b.showSstvGuide === false) {
                document.getElementById('guideLinkWrap').style.display = 'none';
            }
            if (b.enableAutoTranslate === false) {
                document.querySelectorAll('.translate-container').forEach(function (el) {
                    el.style.display = 'none';
                });
            }
            if (b.githubRepoUrl) {
                document.querySelectorAll('.js-github-repo-link').forEach(function (el) {
                    el.setAttribute('href', b.githubRepoUrl);
                });
            }
        })();

        function openInstructionsModal() {
            document.getElementById('instructionsModal').style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
        function closeInstructionsModal() {
            document.getElementById('instructionsModal').style.display = 'none';
            document.body.style.overflow = 'auto';
        }
        function closeModal() {
            document.getElementById('confirmationModal').style.display = 'none';
        }

        function renderInitialState(state) {
            if (state && state.isOpen) {
                const eventoSelect = document.getElementById('evento');
                eventoSelect.innerHTML = '';

                const events = Array.isArray(state.events) ? state.events : [];
                const defaultOption = document.createElement('option');
                defaultOption.value = '';
                defaultOption.disabled = true;
                defaultOption.selected = true;
                defaultOption.textContent = events.length
                    ? 'Seleccione un evento'
                    : 'No hay eventos disponibles';
                eventoSelect.appendChild(defaultOption);

                events.forEach(function(event) {
                    const option = document.createElement('option');
                    option.value = event;
                    option.textContent = event;
                    eventoSelect.appendChild(option);
                });

                document.getElementById('formContainer').style.display = 'block';
                if (state.challenge) {
                    applyCaptchaChallenge(state.challenge);
                } else {
                    requestNewCaptcha();
                }
                setupRealTimeValidation();
            } else {
                document.getElementById('closedContainer').style.display = 'block';
            }
        }

        if (window.APP_INITIAL_STATE && typeof window.APP_INITIAL_STATE.isOpen === 'boolean') {
            renderInitialState(window.APP_INITIAL_STATE);
        } else {
            google.script.run
                .withSuccessHandler(renderInitialState)
                .withFailureHandler(function() {
                    document.getElementById('closedContainer').style.display = 'block';
                })
                .getInitialFormState();
        }

        const fechaInput = document.getElementById('fecha');
        const formatDate = function(date) {
            const d = new Date(date);
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return d.getFullYear() + '-' + month + '-' + day;
        };

        function setDefaultDateRange() {
            const hoy = new Date();
            const unMesAtras = new Date();
            unMesAtras.setMonth(unMesAtras.getMonth() - 1);
            fechaInput.min = formatDate(unMesAtras);
            fechaInput.max = formatDate(hoy);
            fechaInput.value = formatDate(hoy);
        }
        setDefaultDateRange();

        const VALID_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/bmp', 'image/x-ms-bmp', 'image/x-bmp', 'image/webp'];
        const MAX_IMAGE_SIZE = 1048576;
        let selectedFile = null;

        const imageInput = document.getElementById('imageInput');
        const uploadArea = document.getElementById('uploadArea');
        const imagePreview = document.getElementById('imagePreview');
        const uploadText = document.querySelector('.upload-text');
        const imagePreviewContainer = document.querySelector('.image-preview-container');
        const closePreviewBtn = document.getElementById('closePreviewBtn');

        uploadArea.addEventListener('click', function(e) {
            if (e.target === imageInput || closePreviewBtn.contains(e.target)) return;
            if (!imagePreviewContainer.style.display || imagePreviewContainer.style.display === 'none') {
                imageInput.click();
            }
        });

        imageInput.addEventListener('change', function() {
            if (this.files && this.files.length > 0) handleImageSelection(this.files[0]);
        });

        function clearImageSelection() {
            selectedFile = null;
            imageInput.value = '';
            imagePreview.src = '';
            imagePreview.style.display = 'none';
            imagePreviewContainer.style.display = 'none';
            uploadText.style.display = 'block';
            document.getElementById('imageError').style.display = 'none';
        }

        function handleImageSelection(file) {
            const errorElement = document.getElementById('imageError');
            if (!VALID_IMAGE_TYPES.includes(file.type)) {
                errorElement.textContent = 'Solo se permiten imágenes JPG, PNG, BMP o WebP.';
                errorElement.style.display = 'block';
                selectedFile = null;
                imageInput.value = '';
                return;
            }
            if (file.size > MAX_IMAGE_SIZE) {
                errorElement.textContent = 'La imagen debe ser menor a 1MB.';
                errorElement.style.display = 'block';
                selectedFile = null;
                imageInput.value = '';
                return;
            }

            errorElement.style.display = 'none';
            selectedFile = file;
            const reader = new FileReader();
            reader.onload = function(e) {
                imagePreview.src = e.target.result;
                uploadText.style.display = 'none';
                imagePreviewContainer.style.display = 'flex';
                imagePreview.style.display = 'block';
            };
            reader.readAsDataURL(file);
        }

        closePreviewBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            clearImageSelection();
        });

        function prepareImageForUpload(file) {
            return new Promise(function(resolve, reject) {
                const reader = new FileReader();
                reader.onerror = function() { reject(new Error('No se pudo leer la imagen.')); };
                reader.onload = function(e) {
                    const originalDataUrl = e.target.result;
                    if (file.type === 'image/webp') {
                        return resolve({ dataUrl: originalDataUrl, type: 'image/webp', name: file.name });
                    }
                    const img = new Image();
                    img.onerror = function() { resolve({ dataUrl: originalDataUrl, type: file.type, name: file.name }); };
                    img.onload = function() {
                        try {
                            const canvas = document.createElement('canvas');
                            canvas.width = img.width;
                            canvas.height = img.height;
                            canvas.getContext('2d').drawImage(img, 0, 0);
                            const webpDataUrl = canvas.toDataURL('image/webp', 0.85);
                            if (webpDataUrl.startsWith('data:image/webp') && webpDataUrl.length < originalDataUrl.length) {
                                const baseName = file.name.replace(/\\.[^.]+$/, '');
                                return resolve({ dataUrl: webpDataUrl, type: 'image/webp', name: baseName + '.webp' });
                            }
                        } catch (err) {}
                        resolve({ dataUrl: originalDataUrl, type: file.type, name: file.name });
                    };
                    img.src = originalDataUrl;
                };
                reader.readAsDataURL(file);
            });
        }

        let captchaToken = '';
        function applyCaptchaChallenge(challenge) {
            if (!challenge || !challenge.token || !challenge.question) return;
            captchaToken = challenge.token;
            document.getElementById('captchaText').textContent = '¿Cuánto es ' + challenge.question + '?';
            document.getElementById('captchaAnswer').value = '';
            document.getElementById('captchaStatus').style.display = 'none';
        }

        function requestNewCaptcha() {
            const btn = document.getElementById('refreshCaptcha');
            if (btn) btn.disabled = true;
            google.script.run
                .withSuccessHandler(function(challenge) {
                    applyCaptchaChallenge(challenge);
                    if (btn) btn.disabled = false;
                })
                .withFailureHandler(function() {
                    if (btn) btn.disabled = false;
                })
                .refreshFormChallenge();
        }

        const refreshBtn = document.getElementById('refreshCaptcha');
        refreshBtn.addEventListener('click', function(e) {
            if (e.cancelable) e.preventDefault();
            requestNewCaptcha();
        });
        refreshBtn.addEventListener('touchend', function(e) {
            if (e.cancelable) e.preventDefault();
            requestNewCaptcha();
            if (document.activeElement) document.activeElement.blur();
        });

        document.getElementById('captchaAnswer').addEventListener('input', function() {
            this.value = this.value.replace(/[^0-9]/g, '');
            document.getElementById('captchaStatus').style.display = 'none';
        });

        function setupRealTimeValidation() {
            document.getElementById('email').addEventListener('input', validateEmail);
            document.getElementById('indicativo').addEventListener('input', validateIndicativo);
            document.getElementById('evento').addEventListener('change', validateEvento);
            document.getElementById('nombre').addEventListener('input', validateNombre);
            document.getElementById('grid').addEventListener('input', validateGrid);
            document.getElementById('fecha').addEventListener('change', validateFecha);
            document.getElementById('pais').addEventListener('change', validatePais);
            document.getElementById('hora').addEventListener('input', function() {
                this.value = this.value.replace(/[^0-9]/g, '').slice(0, 4);
                validateHora();
            });
        }

        function validateEmail() {
            const email = document.getElementById('email').value.trim();
            const valid = Boolean(email && /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email));
            document.getElementById('emailError').style.display = valid ? 'none' : 'block';
            return valid;
        }

        function validateIndicativo() {
            const indicativo = document.getElementById('indicativo').value.trim().toUpperCase();
            const err = document.getElementById('indicativoError');
            if (indicativo === 'SWL') { err.style.display = 'none'; return true; }
            if (indicativo.includes('SWL')) {
                err.textContent = 'Para radioescuchas use solo "SWL" sin números ni letras adicionales.';
                err.style.display = 'block';
                return false;
            }
            const regex = /^(?=.{3,7}$)(?:[A-Z]{1,2}\\d[A-Z]{1,3}|\\d[A-Z]{1,3}\\d?[A-Z]?|[A-Z]{1,3}\\d{1,4}[A-Z]*)$/;
            const valid = Boolean(indicativo && regex.test(indicativo));
            err.textContent = valid ? '' : 'Formato de indicativo no válido. Ejemplos: W1AW, EA4ABC, 3D2A o SWL.';
            err.style.display = valid ? 'none' : 'block';
            return valid;
        }

        function validateEvento() {
            const valid = Boolean(document.getElementById('evento').value);
            document.getElementById('eventoError').style.display = valid ? 'none' : 'block';
            return valid;
        }
        function validateNombre() {
            const valid = Boolean(document.getElementById('nombre').value.trim());
            document.getElementById('nombreError').style.display = valid ? 'none' : 'block';
            return valid;
        }
        function validateGrid() {
            const grid = document.getElementById('grid').value.trim();
            const valid = Boolean(grid && /^[A-Za-z]{2}[0-9]{2}[A-Za-z]{2}$/.test(grid));
            document.getElementById('gridError').style.display = valid ? 'none' : 'block';
            return valid;
        }
        function validateFecha() {
            const fecha = fechaInput.value;
            const valid = Boolean(fecha && fecha >= fechaInput.min && fecha <= fechaInput.max);
            document.getElementById('fechaError').style.display = valid ? 'none' : 'block';
            return valid;
        }
        function validateHora() {
            const hora = document.getElementById('hora').value;
            const err = document.getElementById('horaError');
            if (!/^\\d{4}$/.test(hora)) { err.style.display = 'block'; return false; }
            const h = parseInt(hora.substring(0, 2), 10);
            const m = parseInt(hora.substring(2), 10);
            const valid = h <= 23 && m <= 59;
            err.style.display = valid ? 'none' : 'block';
            return valid;
        }
        function validateImage() {
            const err = document.getElementById('imageError');
            if (!selectedFile) { err.textContent = 'Por favor suba una imagen SSTV.'; err.style.display = 'block'; return false; }
            if (selectedFile.size > MAX_IMAGE_SIZE) { err.textContent = 'La imagen debe ser menor a 1MB.'; err.style.display = 'block'; return false; }
            if (!VALID_IMAGE_TYPES.includes(selectedFile.type)) { err.textContent = 'Solo se permiten imágenes JPG, PNG, BMP o WebP.'; err.style.display = 'block'; return false; }
            err.style.display = 'none';
            return true;
        }
        function validatePais() {
            const valid = Boolean(document.getElementById('pais').value);
            document.getElementById('paisError').style.display = valid ? 'none' : 'block';
            return valid;
        }

        function validateForm() {
            let ok = true;
            if (!validateEvento()) ok = false;
            if (!validateNombre()) ok = false;
            if (!validateIndicativo()) ok = false;
            if (!validateEmail()) ok = false;
            if (!validateGrid()) ok = false;
            if (!validatePais()) ok = false;
            if (!validateFecha()) ok = false;
            if (!validateHora()) ok = false;
            if (!validateImage()) ok = false;

            const rawCaptcha = document.getElementById('captchaAnswer').value.trim();
            if (!/^\\d+$/.test(rawCaptcha) || !captchaToken) {
                const status = document.getElementById('captchaStatus');
                status.textContent = 'Por favor ingrese el resultado numérico del CAPTCHA.';
                status.className = 'captcha-status captcha-error';
                status.style.display = 'block';
                ok = false;
            }
            return ok;
        }

        document.getElementById('sstvForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            if (!validateForm()) return;

            const form = document.getElementById('sstvForm');
            const submitBtn = document.getElementById('submitBtn');
            const submitText = document.getElementById('submitText');
            const formMessage = document.getElementById('formMessage');

            submitBtn.disabled = true;
            submitText.textContent = 'Enviando solicitud...';
            formMessage.style.display = 'none';

            try {
                const imagePayload = await prepareImageForUpload(selectedFile);
                const formData = {
                    evento: form.evento.value.trim(),
                    nombre: form.nombre.value.trim(),
                    indicativo: form.indicativo.value.trim(),
                    email: form.email.value.trim(),
                    grid: form.grid.value.trim(),
                    pais: form.pais.value.trim(),
                    fecha: form.fecha.value,
                    hora: form.hora.value.trim(),
                    imagen: imagePayload.dataUrl,
                    imagenType: imagePayload.type,
                    imagenName: imagePayload.name,
                    captchaToken: captchaToken,
                    captchaAnswer: document.getElementById('captchaAnswer').value.trim(),
                    honeypot: document.getElementById('website_url').value
                };

                google.script.run
                    .withSuccessHandler(function(response) {
                        if (response && response.success) {
                            document.getElementById('confirmationModal').style.display = 'flex';
                            form.reset();
                            setDefaultDateRange();
                            clearImageSelection();
                            requestNewCaptcha();
                        } else {
                            formMessage.textContent = (response && response.message) || 'No se pudo procesar la solicitud.';
                            formMessage.className = 'status-message status-error';
                            formMessage.style.display = 'block';
                            if (response && response.refreshCaptcha) {
                                requestNewCaptcha();
                            }
                        }
                        submitBtn.disabled = false;
                        submitText.textContent = 'Enviar formulario';
                    })
                    .withFailureHandler(function(error) {
                        formMessage.textContent = 'Error al enviar: ' + error.message;
                        formMessage.className = 'status-message status-error';
                        formMessage.style.display = 'block';
                        submitBtn.disabled = false;
                        submitText.textContent = 'Enviar formulario';
                    })
                    .processForm(formData);
            } catch (err) {
                formMessage.textContent = 'Error al procesar la imagen: ' + err.message;
                formMessage.className = 'status-message status-error';
                formMessage.style.display = 'block';
                submitBtn.disabled = false;
                submitText.textContent = 'Enviar formulario';
            }
        });
    </script>
    <script>
      if (!window.APP_BRAND || window.APP_BRAND.enableAutoTranslate !== false) {
        window.gtranslateSettings = {"default_language":"es","native_language_names":true,"detect_browser_language":true,"wrapper_selector":".gtranslate_wrapper","flag_size":24,"flag_style":"3d","alt_flags":{"en":"usa","pt":"brazil"}};
        var s = document.createElement('script');
        s.src = 'https://cdn.gtranslate.net/widgets/latest/popup.js';
        s.defer = true;
        document.body.appendChild(s);
      }
    </script>
</body>
</html>
`;
}

export function generateIframeSnippet(cfg: WhiteLabelConfig): string {
  const execUrl = cfg.execUrlPlaceholder.trim() || 'https://script.google.com/macros/s/TU_ID_DE_IMPLEMENTACION/exec';
  const minH = Number(cfg.iframeMinHeight) || 920;
  const maxW = Number(cfg.iframeMaxWidth) || 760;
  const radius = Number(cfg.iframeBorderRadius) || 12;

  return `<div class="sstv-embed-wrapper" style="max-width: ${maxW}px; margin: 0 auto; width: 100%; font-family: system-ui, -apple-system, sans-serif;">
  <div style="position: relative; width: 100%; border-radius: ${radius}px; overflow: hidden; border: 1px solid #e2e8f0; background: #ffffff; box-shadow: 0 4px 20px rgba(15, 23, 42, 0.06);">
    <iframe
      src="${execUrl}"
      title="${cfg.diplomaName} - ${cfg.clubName}"
      width="100%"
      height="${minH}"
      style="display: block; width: 100%; min-height: ${minH}px; border: 0; background: transparent;"
      loading="lazy"
      allow="clipboard-write"
      referrerpolicy="no-referrer-when-downgrade"
    ></iframe>
  </div>
  <p style="margin: 10px 0 0; text-align: center; font-size: 13px; color: #64748b;">
    ¿No visualizas el formulario correctamente en tu navegador?
    <a href="${execUrl}" target="_blank" rel="noopener noreferrer" style="color: ${cfg.primaryColor}; font-weight: 600; text-decoration: underline;">
      Abrir formulario en una pestaña nueva
    </a>
  </p>
</div>
`;
}

export function generateInstructionsTxt(cfg: WhiteLabelConfig): string {
  const execUrl = cfg.execUrlPlaceholder.trim() || 'https://script.google.com/macros/s/TU_ID_DE_IMPLEMENTACION/exec';
  const maxW = Number(cfg.iframeMaxWidth) || 760;
  const minH = Number(cfg.iframeMinHeight) || 920;

  return `================================================================================
MANUAL DE IMPLEMENTACIÓN PASO A PASO (SIN OMITIR NADA)
Sistema Automatizado de Recepción y Emisión de Diplomas SSTV (${cfg.diplomaName})
================================================================================

CONTENIDO DEL PAQUETE:
  1. Code.gs                          -> Código del servidor (Google Apps Script)
  2. index.html                       -> Formulario web del participante
  3. snippet-iframe.html              -> Código listo para insertar en tu web
  4. INSTRUCCIONES_IMPLEMENTACION.txt -> Este manual paso a paso

REQUISITOS PREVIOS ANTES DE EMPEZAR:
  - Una cuenta de Google (Gmail o Google Workspace).
  - IMPORTANTE (EVITA ERRORES DE SESIÓN): Abre tu navegador con UNA SOLA sesión
    de Google iniciada (la cuenta que será dueña del sistema). Si tienes dos o
    más cuentas de Gmail abiertas a la vez en la misma ventana, Google Apps
    Script puede mostrar errores de permisos. Si usas varias cuentas, abre un
    perfil nuevo de Chrome/Edge o una ventana de incógnito solo con esa cuenta.
  - No necesitas contratar servidor, hosting, dominio ni base de datos externa.


--------------------------------------------------------------------------------
0. ¿QUÉ ES GOOGLE APPS SCRIPT (GAS) Y CÓMO FUNCIONA ESTE SISTEMA?
--------------------------------------------------------------------------------
Si nunca has usado Google Apps Script (GAS), piensa en él como el "motor invisible"
gratuito de Google que conecta tus herramientas entre sí (Drive, Sheets, Slides
y Gmail) usando tu propia cuenta de Google. No tienes que instalar programas ni
pagar servidor: todo funciona en la nube de Google las 24 horas.

CÓMO SE CONECTAN LAS 5 PIEZAS DEL SISTEMA:
  1. Formulario Web (index.html + Code.gs):
     Es la página web pública donde el participante llena sus datos y sube su imagen.
     Google la aloja gratis en una dirección web pública terminada en /exec.
  2. Google Drive (3 carpetas):
     Almacena automáticamente las imágenes enviadas, los diplomas generados en PDF
     y los respaldos anuales.
  3. Google Sheets (Tu hoja de control y base de datos):
     Desde aquí abres o cierras el formulario, agregas eventos y decides qué
     solicitudes aprobar (OK) o rechazar (NO).
  4. Google Slides (1 diapositiva):
     Es tu molde visual del diploma con marcadores ({{NOMBRE}}, etc.) que el
     sistema rellena automáticamente y convierte a PDF.
  5. Gmail (Envío automático):
     Envía los correos con el PDF adjunto al participante aprobado, avisa rechazos
     y te manda a ti el reporte mensual de limpieza.

FLUJO COMPLETO DE PRINCIPIO A FIN:
  [Fase A - Participante]
    Abre tu enlace /exec (o tu web con el <iframe>) -> Elige el evento, escribe
    sus datos y sube su imagen SSTV (< 1 MB) -> Su navegador optimiza la imagen
    a formato WebP -> El script verifica que no esté duplicado, guarda la imagen
    en Drive y añade una nueva fila al final de tu Google Sheet.

  [Fase B - Administrador (Tú)]
    Abres tu Google Sheet -> Haces clic en el enlace de la imagen (columna J)
    para revisarla ->
      * Si es válida: escribes OK en la columna K.
      * Si no cumple: escribes NO en la columna K y el motivo en la columna L.

  [Fase C - Automatización en segundo plano (Triggers / Disparadores)]
    Un "Trigger" (disparador) es un reloj automático dentro de Google Apps Script
    que ejecuta tareas aunque tengas tu computadora apagada:
      * Cada 10 minutos (checkPendingApprovals):
        Busca filas con OK -> Crea copia temporal del Slides -> Reemplaza los
        marcadores -> Exporta PDF -> Guarda el PDF en Drive -> Lo registra en
        la pestaña "${cfg.diplomaSheetName}" -> Envía el correo con el PDF adjunto.
      * Cada 6 horas (notifyRejectedRegistrations):
        Busca filas con NO + motivo -> Envía correo explicando la razón del
        rechazo -> Pinta la fila en rojo suave para no volver a notificarla.
      * Día 1 de cada mes a las 00:00 (executeMonthlyCleanup):
        Elimina imágenes y registros antiguos según el tiempo configurado y te
        envía un resumen por correo. Cada 1 de enero crea un PDF de respaldo
        anual antes de limpiar y reinicia el contador de diplomas al 001.

GLOSARIO RÁPIDO DE GOOGLE APPS SCRIPT (LO QUE VERÁS EN PANTALLA):
  - "Editor de código": La pantalla donde pegas Code.gs e index.html.
  - "Ejecutar": Botón superior para correr una función manualmente (solo lo usarás
    al configurar o probar).
  - "Autorizar permisos / Aplicación no verificada": Pantalla normal la primera vez.
    Significa que el código es privado tuyo y Google te pide confirmar permiso.
  - "Activadores" (icono de reloj en el menú izquierdo): Muestra los 3 relojes
    automáticos creados por setup().
  - "Ejecuciones" (icono de lista en el menú izquierdo): Historial donde puedes
    ver si cada proceso terminó bien o si hubo algún error.
  - "Implementar > Aplicación web (/exec vs /dev)":
    * /dev  = Solo sirve para pruebas tuyas con tu sesión iniciada.
    * /exec = Es la URL pública definitiva para participantes e iframes.


--------------------------------------------------------------------------------
PASO 1: CREAR LAS 3 CARPETAS EN GOOGLE DRIVE Y OBTENER SUS IDs
--------------------------------------------------------------------------------
1. Entra a https://drive.google.com con tu cuenta de Google.
2. Haz clic en "+ Nuevo" > "Carpeta nueva" y créala con un nombre general, por
   ejemplo: "Sistema Diplomas SSTV". Haz doble clic para entrar en ella.
3. Dentro de esa carpeta principal, crea exactamente 3 subcarpetas nuevas:
   - Carpeta A: "01 - Imagenes Recibidas"   (guardará las imágenes subidas)
   - Carpeta B: "02 - Diplomas PDF"         (guardará los diplomas generados)
   - Carpeta C: "03 - Respaldos Anuales"    (guardará el PDF de respaldo anual)

4. CONFIGURAR PERMISO DE DESCARGA (MUY IMPORTANTE):
   - Las carpetas A y C déjalas como "Restringido" (solo para ti).
   - Sobre la Carpeta B ("02 - Diplomas PDF"), haz clic derecho > "Compartir" >
     "Compartir".
   - En la sección "Acceso general", haz clic donde dice "Restringido" y cámbialo
     a: "Cualquier persona con el enlace".
   - A la derecha, asegúrate de que el rol diga: "Lector" (NO "Editor").
   - Pulsa "Hecho".
   - Motivo: Así el botón "DESCARGAR DIPLOMA" que llega por correo funcionará
     para cualquier participante sin pedirle acceso.

5. OBTENER LOS 3 IDs DE CARPETA:
   - Abre la Carpeta A con doble clic y mira la barra de direcciones arriba:
     Ejemplo: https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz
   - El ID es únicamente el código largo que aparece después de /folders/
     (si al final ves ?usp=... o algo similar, NO lo copies; copia solo hasta antes del "?").
   - Repite lo mismo abriendo la Carpeta B y la Carpeta C.
   - Guarda los 3 IDs en un bloc de notas temporal indicando cuál es cuál.


--------------------------------------------------------------------------------
PASO 2: CREAR LA PLANTILLA DEL DIPLOMA EN GOOGLE SLIDES Y SUS MARCADORES
--------------------------------------------------------------------------------
1. Entra a https://slides.google.com y haz clic en "Presentación en blanco".
   (IMPORTANTE: Debe ser una presentación nativa de Google Slides, NO subas un
   archivo .pptx de PowerPoint sin convertirlo primero a Presentación de Google).
2. En la parte superior izquierda ponle un nombre, por ejemplo: "Plantilla Diploma SSTV".
3. Si aparecen cuadros predeterminados ("Haga clic para añadir título"), selecciónalos
   (Ctrl+A o Cmd+A) y presiona Suprimir/Borrar para dejar la diapositiva limpia.
   Deja únicamente 1 diapositiva en toda la presentación.
4. Configura el tamaño del diploma:
   - Menú "Archivo" > "Configuración de página".
   - Elige "Personalizado" y escribe: 29,7 x 21 centímetros (A4 horizontal) o usa
     "Panorámica 16:9" si lo prefieres. Pulsa "Aplicar".
5. Diseña tu diploma:
   - Añade tu imagen de fondo o marco ("Insertar > Imagen > Subir del ordenador"),
     escudos, firmas, título fijo y textos decorativos.
   - Si pones una imagen de fondo, envíala atrás (clic derecho sobre la imagen >
     "Ordenar > Enviar al fondo").
6. Añade los 6 MARCADORES VARIABLES:
   - Haz clic en "Insertar > Cuadro de texto" en el lugar donde deba aparecer cada
     dato del participante y escribe EXACTAMENTE estas etiquetas (con dobles llaves
     y en MAYÚSCULAS):

   {{NOMBRE}}      -> Nombre y apellidos del participante  (Ej: CARLOS MENDOZA RUIZ)
   {{INDICATIVO}}  -> Indicativo o SWL                    (Ej: EA4ABC o SWL)
   {{GRID}}        -> Grid Locator de 6 caracteres        (Ej: IN80DJ)
   {{EVENTO}}      -> Nombre del evento seleccionado      (Ej: EVENTO ISS 2026)
   {{NUMERO}}      -> Consecutivo anual automático        (Ej: 2026-001)
   {{FECHA}}       -> Fecha de emisión (dd/MM/yyyy)       (Ej: 09/12/2026)

7. REGLAS OBLIGATORIAS PARA LOS MARCADORES (LÉELO CON ATENCIÓN):
   - NO dejes espacios dentro de las llaves:
     Correcto: {{NOMBRE}}   |   Incorrecto: {{ NOMBRE }}
   - Aplica la misma fuente, tamaño y color a todo el marcador completo:
     Si quieres poner {{NOMBRE}} en negrita o azul, selecciona el cuadro de texto
     completo o toda la palabra desde la primera "{" hasta la última "}". Si aplicas
     formato distinto a una sola letra, Google Slides parte la etiqueta internamente
     y el script no podrá reemplazarla.
   - Puedes usar todos los marcadores o solo los que necesites en tu diseño.
   - Puedes colocarlos dentro de cuadros de texto, formas o tablas.

8. COPIAR EL ID DEL GOOGLE SLIDES:
   - Mira la barra de direcciones del navegador mientras tienes abierto el Slides:
     https://docs.google.com/presentation/d/ESTE_ES_EL_ID_DE_TU_SLIDES/edit
   - Copia únicamente el código largo entre /d/ y /edit. Anótalo como templateId.


--------------------------------------------------------------------------------
PASO 3: CREAR EL GOOGLE SHEET (BASE DE DATOS Y PANEL DE CONTROL)
--------------------------------------------------------------------------------
1. Entra a https://sheets.google.com y crea una "Hoja de cálculo en blanco".
2. Arriba a la izquierda ponle nombre, por ejemplo: "Registro Diplomas SSTV".
3. Copia su ID desde la barra de direcciones del navegador:
   https://docs.google.com/spreadsheets/d/ESTE_ES_EL_ID_DEL_SHEET/edit
   (Copia solo el código largo entre /d/ y /edit. Anótalo como registroSheetId).

NOTA AUTOMÁTICA: No hace falta que escribas a mano las 12 columnas ni crees la
segunda pestaña; en el Paso 4, cuando ejecutes la función "setup" (o
"initializeDatabaseSheet"), el propio código creará automáticamente todo en la
hoja en blanco sin borrar nada si ya existieran datos.

Estructura exacta que tendrá tu Google Sheet (referencia visual):
   - Primera pestaña (solicitudes):
     * Celda A1: Estado:
     * Celda B1: ABIERTO    (cámbialo a CERRADO cuando quieras cerrar el formulario)
     * Celda C1: Eventos:
     * Celdas D1, E1, F1...: Nombres de los eventos que aparecerán en el formulario
     * Fila 2 (A2:L2):
       A: Fecha de envío | B: Evento | C: Nombre | D: Indicativo | E: Correo |
       F: Grid | G: País | H: Fecha Recepción | I: Hora UTC | J: Imagen SSTV |
       K: Aprobación | L: Estado / Razón
     * Fila 3 en adelante: Se llena automáticamente con cada envío.

   - Segunda pestaña llamada exactamente: ${cfg.diplomaSheetName}
     * Fila 1 (A1:H1):
       A: Fecha Emisión | B: Evento | C: Nombre | D: Indicativo |
       E: Grid | F: País | G: Número Diploma | H: Enlace PDF


--------------------------------------------------------------------------------
PASO 4: INSTALAR, CONFIGURAR Y AUTORIZAR GOOGLE APPS SCRIPT
--------------------------------------------------------------------------------
1. Con tu Google Sheet abierto, ve al menú superior:
   "Extensiones" > "Apps Script".
   (Se abrirá una pestaña nueva con el editor de Google Apps Script).

2. Arriba a la izquierda, haz clic en "Proyecto sin título", cámbialo a
   "Sistema Diplomas SSTV" y pulsa "Cambiar nombre".

3. CONFIGURAR EL ARCHIVO Code.gs:
   - En el panel izquierdo ("Archivos"), verás un archivo llamado "Código.gs"
     (o "Code.gs"). Haz clic en él.
   - Selecciona todo el código de ejemplo que trae (Ctrl+A / Cmd+A) y bórralo.
   - Abre el archivo "Code.gs" de este paquete con el Bloc de notas / TextEdit,
     copia TODO su contenido y pégalo dentro del editor.
   - Ahora ve al principio del código y edita los valores ENTRE COMILLAS SIMPLES ('...'):
     (¡Ten cuidado de NO borrar las comillas simples ni las comas del final!)

     En CONFIG:
       templateId:      'PEGA_AQUI_EL_ID_DEL_GOOGLE_SLIDES',
       diplomaFolderId: 'PEGA_AQUI_EL_ID_CARPETA_B_DIPLOMAS_PDF',
       formFolderId:    'PEGA_AQUI_EL_ID_CARPETA_A_IMAGENES',
       registroSheetId: 'PEGA_AQUI_EL_ID_DEL_GOOGLE_SHEET',
       diplomaSheetName: '${cfg.diplomaSheetName}',
       adminEmail:      'tu-correo-real@gmail.com',

     En CLEANUP_CONFIG:
       backupFolderId:  'PEGA_AQUI_EL_ID_CARPETA_C_RESPALDOS',

     En BRAND:
       diplomaName:     Nombre de tu diploma (ej: 'Diploma SSTV 2026')
       clubName:        Nombre de tu club u organización
       emailSenderName: Nombre visible al enviar correos
       senderAliasEmail: Déjalo VACÍO '' para evitar errores de permisos.
                        (Solo rellénalo si tienes un alias configurado en Gmail >
                        Configuración > Cuentas > Enviar correo como).
       headerIconUrl y footerLogoUrl: Déjalos vacíos '' o pega URLs públicas HTTPS
                        de tus imágenes.
       githubRepoUrl:   Enlace al repositorio de código abierto (diploma-sstv).

   - Pulsa Guardar (icono del disquete arriba, o Ctrl+S / Cmd+S).

4. CREAR EL ARCHIVO index.html:
   - En el panel izquierdo ("Archivos"), haz clic en el botón "+" junto a Archivos.
   - Elige "HTML".
   - Escribe exactamente: index
     (NO escribas ".html", Apps Script añade ".html" automáticamente -> index.html).
   - Presiona Enter.
   - Selecciona todo el texto que trae por defecto (Ctrl+A / Cmd+A) y bórralo.
   - Abre el archivo "index.html" de este paquete, copia TODO su contenido y pégalo.
   - Pulsa Guardar (Ctrl+S / Cmd+S).

5. EJECUTAR setup() Y AUTORIZAR LOS PERMISOS DE GOOGLE:
   - Haz clic nuevamente en "Código.gs" (o "Code.gs") a la izquierda.
   - En la barra superior del editor, busca el menú desplegable de funciones
     (por defecto dice "doGet", al lado del botón "Ejecutar").
   - Haz clic en ese desplegable y selecciona: setup
   - Haz clic en el botón "Ejecutar".
   - Aparecerá la ventana "Se requiere autorización":
     a) Pulsa "Revisar permisos".
     b) Selecciona tu cuenta de Google.
     c) Aparecerá una pantalla que dice "Google no ha verificado esta aplicación".
        Haz clic abajo a la izquierda en "Configuración avanzada".
     d) Haz clic en el enlace inferior "Ir a Sistema Diplomas SSTV (no seguro)".
     e) Si aparecen casillas de permisos (Drive, Sheets, Slides, Gmail), márcalas
        todas y pulsa "Permitir".
   - En el panel inferior ("Registro de ejecución") verás el mensaje:
     "Sistema configurado correctamente (estructura y 3 disparadores activos)".

6. VERIFICAR QUE TODOS LOS IDs ESTÁN BIEN (testConfiguration):
   - En el mismo selector superior donde elegiste "setup", selecciona ahora:
     testConfiguration
   - Pulsa "Ejecutar".
   - Mira el "Registro de ejecución" abajo:
     * Todas las líneas deben empezar por "OK - ...".
     * Si alguna línea dice "ERROR - ...", revisa ese ID en CONFIG y vuelve a
       guardar y ejecutar testConfiguration hasta que todo diga OK.

7. COMPROBAR LOS 3 RELOJES AUTOMÁTICOS (ACTIVADORES):
   - En la barra lateral izquierda de Apps Script, haz clic en el icono del reloj
     ("Activadores").
   - Comprueba que aparezcan 3 activadores activos:
     1) checkPendingApprovals       (Basado en tiempo - Cada 10 minutos)
     2) notifyRejectedRegistrations (Basado en tiempo - Cada 6 horas)
     3) executeMonthlyCleanup       (Basado en tiempo - Día 1 de cada mes)


--------------------------------------------------------------------------------
PASO 5: PUBLICAR LA APLICACIÓN WEB, OBTENER LA URL /exec Y PROBAR TODO
--------------------------------------------------------------------------------
1. En Apps Script, arriba a la derecha, haz clic en el botón azul "Implementar"
   y elige "Nueva implementación".
2. A la izquierda de "Seleccionar tipo", haz clic en el icono del engranaje y elige:
   "Aplicación web".
3. Rellena el formulario de implementación EXACTAMENTE así:
   - Descripción:          Versión 1.0
   - Ejecutar como:        Yo (tu-correo@gmail.com)
   - Quién tiene acceso:   Cualquier usuario
     (¡MUY IMPORTANTE! No elijas "Solo yo" o nadie podrá abrir el formulario).
4. Pulsa el botón "Implementar".
5. Copia la "URL de la aplicación web". Terminará en /exec, por ejemplo:
   ${execUrl}
6. Pulsa "Hecho".

PRUEBA COMPLETA EN 2 MINUTOS (RECOMENDADO ANTES DE DIFUNDIR):
  1. Abre una ventana de incógnito en tu navegador y pega tu URL /exec.
  2. Debe cargar el formulario y mostrar "EVENTO SSTV 2026" en el selector de Evento.
  3. Llena el formulario con un correo tuyo de prueba y sube una imagen menor a 1 MB.
  4. Resuelve el CAPTCHA matemático y pulsa "Enviar formulario".
  5. Abre tu Google Sheet: verás la fila 3 recién creada con el enlace a la imagen en
     la columna J.
  6. Escribe OK en la celda K3.
  7. Para probar el envío sin esperar 10 minutos: ve al editor de Apps Script, elige
     la función "checkPendingApprovals" arriba y pulsa "Ejecutar".
  8. En unos segundos:
     - La celda L3 cambiará a "Generado y enviado".
     - En la pestaña "${cfg.diplomaSheetName}" aparecerá el diploma 2026-001.
     - Recibirás el correo con el PDF del diploma adjunto y el botón de descarga.
  9. Si quieres borrar esa prueba antes de abrir al público: borra la fila 3 de
     la primera pestaña, borra la fila 2 de "${cfg.diplomaSheetName}" y ejecuta la
     función "reiniciarcontador" en Apps Script para que vuelva a empezar en 001.

REGLA DE ORO SI EDITAS EL CÓDIGO EN EL FUTURO:
  Guardar (Ctrl+S) NO actualiza la URL /exec que ya publicaste. Siempre que cambies
  algo en Code.gs o index.html debes ir a:
    Implementar > Gestionar implementaciones > icono de lápiz (Editar) >
    en "Versión" elige "Nueva versión" > pulsa "Implementar".


--------------------------------------------------------------------------------
PASO 6: CÓMO INSERTAR LA URL /exec EN UN IFRAME DE UNA WEB PROPIA
--------------------------------------------------------------------------------
Este proyecto ya incluye en doGet():
  .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
Eso permite incrustar tu URL /exec dentro de cualquier sitio web externo usando
un <iframe>.

A) Código HTML listo para pegar (también lo tienes en "snippet-iframe.html"):
   (Reemplaza TU_URL_EXEC por la URL real terminada en /exec del Paso 5).

<div class="sstv-embed-wrapper" style="max-width: ${maxW}px; margin: 0 auto; width: 100%; font-family: system-ui, -apple-system, sans-serif;">
  <div style="position: relative; width: 100%; border-radius: ${cfg.iframeBorderRadius}px; overflow: hidden; border: 1px solid #e2e8f0; background: #ffffff; box-shadow: 0 4px 20px rgba(15, 23, 42, 0.06);">
    <iframe
      src="${execUrl}"
      title="${cfg.diplomaName} - ${cfg.clubName}"
      width="100%"
      height="${minH}"
      style="display: block; width: 100%; min-height: ${minH}px; border: 0; background: transparent;"
      loading="lazy"
      allow="clipboard-write"
      referrerpolicy="no-referrer-when-downgrade"
    ></iframe>
  </div>
  <p style="margin: 10px 0 0; text-align: center; font-size: 13px; color: #64748b;">
    ¿No visualizas el formulario correctamente en tu navegador?
    <a href="${execUrl}" target="_blank" rel="noopener noreferrer" style="color: ${cfg.primaryColor}; font-weight: 600; text-decoration: underline;">
      Abrir formulario en una pestaña nueva
    </a>
  </p>
</div>

B) Instrucciones según la plataforma de tu web:
  - HTML estático (cualquier sitio web propio):
    Pega el código dentro del <body> en la sección donde quieras mostrar el formulario.
  - WordPress (Editor de bloques / Gutenberg):
    Añade un bloque llamado "HTML personalizado" y pega el código.
    (NO uses el bloque "Párrafo" ni "Incrustar", o WordPress eliminará el iframe).
  - Elementor:
    Arrastra el widget "HTML" a tu página y pega el código completo.
  - Wix:
    Añadir elementos > Código incrustado > HTML embebido > Pega el código y
    ajusta el alto del contenedor a ${minH}px.
  - Blogger:
    En el editor de entrada o página, cambia de "Vista de redacción" a "Vista HTML"
    y pega el código.
  - Google Sites:
    Panel derecho > "Insertar" > pestaña "Insertar código" > pega el bloque HTML.

C) Reglas clave para evitar problemas con el iframe:
  1. NUNCA uses la URL terminada en /dev en el iframe; usa SIEMPRE /exec.
  2. Mantén min-height: ${minH}px (o al menos 900px) para que el formulario completo
     quepa verticalmente sin cortes.
  3. Algunos navegadores (Safari en iPhone/Mac, Brave o modo incógnito estricto)
     bloquean las cookies de Google dentro de iframes externos; por eso el bloque
     incluye debajo el enlace "Abrir formulario en una pestaña nueva" como respaldo.


--------------------------------------------------------------------------------
PASO 7: OPERACIÓN DIARIA DEL ADMINISTRADOR
--------------------------------------------------------------------------------
- ABRIR O CERRAR EL FORMULARIO:
  En la primera pestaña del Google Sheet, cambia la celda B1 entre ABIERTO y CERRADO.
- AÑADIR O QUITAR EVENTOS:
  Escribe los nombres de los eventos en la fila 1 a partir de D1 (D1, E1, F1...).
  Si borras un evento de la fila 1, desaparecerá del desplegable del formulario.
- APROBAR UNA SOLICITUD:
  Haz clic en el enlace de la columna J para ver la imagen. Si es correcta,
  escribe OK en la columna K. En máximo 10 minutos se generará y enviará el PDF.
- RECHAZAR UNA SOLICITUD:
  Escribe NO en la columna K y escribe el motivo exacto en la columna L (ejemplo:
  "La imagen corresponde a otro evento"). En máximo 6 horas se enviará el correo
  de aviso y la fila se marcará en rojo suave.
- REINICIAR EL NÚMERO DE DIPLOMAS:
  El sistema lo reinicia solo cada 1 de enero. Si deseas reiniciarlo manualmente a
  001 (por ejemplo después de hacer pruebas), abre Apps Script, elige la función
  "reiniciarcontador" arriba y pulsa "Ejecutar".


--------------------------------------------------------------------------------
PASO 8: SOLUCIÓN DE PROBLEMAS FRECUENTES
--------------------------------------------------------------------------------
1. "Aparece 'Formulario cerrado' aunque yo lo quiero abierto":
   -> Revisa que la celda B1 de la primera pestaña del Sheet diga exactamente ABIERTO.
2. "Escribí OK en la columna K pero no se envió el diploma":
   -> Verifica que la columna L de esa fila esté vacía, que el correo en E sea
      válido y revisa en Apps Script > "Ejecuciones" si hubo algún error con el
      ID de Slides o Drive. Recuerda que el reloj automático corre cada 10 minutos.
3. "El PDF se genera, pero sigue diciendo {{NOMBRE}} sin reemplazar":
   -> Abre tu Google Slides, borra ese marcador y vuelve a escribirlo de una sola
      vez sin cambiar el estilo a mitad de palabra, sin espacios dentro de {{ }}.
4. "Al participante le pide permiso de acceso al pulsar DESCARGAR DIPLOMA":
   -> Repite el Paso 1.4: la Carpeta B ("02 - Diplomas PDF") debe tener acceso
      "Cualquier persona con el enlace" en rol "Lector".
5. "Hice cambios en Code.gs o index.html pero la web /exec sigue igual":
   -> Debes crear una nueva versión en: Implementar > Gestionar implementaciones >
      Editar (lápiz) > Versión: Nueva versión > Implementar.
6. "Error de permisos al abrir o ejecutar Apps Script":
   -> Asegúrate de tener abierta una sola cuenta de Google en ese navegador.

================================================================================
`;
}

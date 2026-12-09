// Configuración
const CONFIG = {
  templateId: '1rGcS1Jek1Yct9zGWnBHXBcucCA0zhheQBWB2v6RjnLs',
  diplomaFolderId: '1FTZnp7uG8oqZQNkiyApGGbmgMf6arbki',
  formFolderId: '1NeyhCZlSgFO12rUC2wMEtM-m_arsnZE_',
  registroSheetId: '1-k4tCTcsmqzezbTrmIsbo3pZoX0FtAK-s0DQF_cOH6M',
  diplomaSheetName: "Diplomas",
  adminEmail: "cl8rav@gmail.com",
};

/**
 * Configuración del sistema de limpieza automatizado
 */
const CLEANUP_CONFIG = {
  backupFolderId: '1em2o_RErlIz5TRMafu43Ss91C-DbtFaS',
  imageRetentionMonths: 1,    // 1 mes para imágenes
  dataRetentionYears: 1,      // 1 año para registros y diplomas
};

// Función esencial para cargar el formulario HTML
function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Formulario SSTV')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// Escapa caracteres HTML para evitar inyección en correos
function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Función para obtener eventos disponibles desde la hoja de cálculo
function getAvailableEvents() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.registroSheetId);
    const sheet = ss.getSheets()[0];
    const lastCol = sheet.getLastColumn();

    if (lastCol <= 3) return [];

    // Obtener la fila 1 desde la columna D en adelante
    const headerRow = sheet.getRange(1, 4, 1, lastCol - 3).getValues()[0];

    return headerRow
      .filter(evento => evento && evento.toString().trim() !== '')
      .map(evento => evento.toString().trim().toUpperCase());
  } catch (error) {
    console.error('Error al obtener eventos:', error);
    return [];
  }
}

// Verificar si el formulario está abierto
function isFormOpen() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.registroSheetId);
    const sheet = ss.getSheets()[0];
    const statusCell = sheet.getRange(1, 2).getValue(); // Celda B1
    return statusCell.toString().trim().toUpperCase() === 'ABIERTO';
  } catch (error) {
    console.error('Error en isFormOpen:', error);
    return false;
  }
}

/**
 * Formatea la hora UTC
 * @param {string} utcTime - Hora en formato HHMM (ej: "1430")
 * @return {string} - Hora formateada (ej: "14:30 UTC")
 */
function formatUTCTime(utcTime) {
  const str = String(utcTime || '').trim();
  const cleaned = str.replace(/\D/g, '');
  if (cleaned.length === 4) {
    return `${cleaned.substring(0, 2)}:${cleaned.substring(2)} UTC`;
  }
  return str.includes('UTC') ? str : `${str} UTC`;
}

/**
 * Valida un indicativo de radioaficionado
 * @param {string} indicativo El indicativo a validar
 * @return {boolean} True si es válido, false si no
 */
function isValidCallsign(indicativo) {
  if (!indicativo) return false;

  const cleanCall = indicativo.toString().trim().toUpperCase();

  // Validación ESTRICTA para SWL
  if (cleanCall === "SWL") return true;
  if (cleanCall.includes("SWL")) return false;

  // Validación para indicativos normales
  const callsignRegex = /^(?=.{3,7}$)(?:[A-Z]{1,2}\d[A-Z]{1,3}|\d[A-Z]{1,3}\d?[A-Z]?|[A-Z]{1,3}\d{1,4}[A-Z]*)$/;

  return callsignRegex.test(cleanCall);
}

/**
 * Limpia y estandariza los datos del formulario
 * @param {Object} formData - Datos crudos del formulario
 * @return {Object} - Datos limpios y normalizados
 */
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

/**
 * Procesa el envío del formulario
 * @param {Object} formData - Datos del formulario
 * @return {Object} - {success: boolean, message: string}
 */
function processForm(formData) {
  try {
    if (!isFormOpen()) {
      return { success: false, message: 'El formulario ya no acepta más respuestas.' };
    }

    formData = cleanFormData(formData);

    // Validación de campos obligatorios
    const requiredFields = ['evento', 'nombre', 'indicativo', 'email', 'grid', 'fecha', 'hora', 'pais'];
    for (const field of requiredFields) {
      if (!formData[field]) {
        throw new Error(`Falta el campo requerido: ${field}`);
      }
    }

    // Validar que se haya subido una imagen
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

    // Validación estricta de hora (4 dígitos HHMM)
    if (!/^\d{4}$/.test(formData.hora)) {
      throw new Error('La hora debe tener exactamente 4 dígitos numéricos (HHMM).');
    }

    const horas = parseInt(formData.hora.substring(0, 2), 10);
    const minutos = parseInt(formData.hora.substring(2), 10);

    if (horas > 23 || minutos > 59) {
      throw new Error('Hora inválida. Las horas deben ser 00-23 y los minutos 00-59.');
    }

    // Validar fecha de recepción
    const fechaRecepcion = new Date(formData.fecha + 'T12:00:00');
    if (isNaN(fechaRecepcion.getTime())) {
      throw new Error('Fecha de recepción no válida.');
    }

    // Verificar duplicados antes de procesar
    const duplicateCheck = checkDuplicate(formData.email, formData.indicativo, formData.evento);
    if (duplicateCheck.isDuplicate) {
      return { success: false, message: duplicateCheck.message };
    }

    // Procesar imagen (ya viene convertida a WebP desde el navegador si el navegador lo soporta)
    const extensionMap = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/bmp': 'bmp',
      'image/x-ms-bmp': 'bmp',
      'image/x-bmp': 'bmp',
      'image/webp': 'webp',
    };
    const ext = extensionMap[formData.imagenType] || 'jpg';

    const imageBlob = Utilities.newBlob(
      Utilities.base64Decode(base64Data),
      formData.imagenType || 'image/jpeg',
      formData.imagenName || `sstv.${ext}`
    );

    const formattedDate = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd.MM.yyyy');
    const cleanEventName = formData.evento.replace(/\s+/g, ' ').replace(/[^\w\s\-().]/g, '');
    const imageName = `${formattedDate} - ${cleanEventName} - ${formData.indicativo} - ${formData.grid}.${ext}`;

    let imageUrl = DriveApp.getFolderById(CONFIG.formFolderId)
      .createFile(imageBlob)
      .setName(imageName)
      .getUrl();
    imageUrl = imageUrl.replace(/(\/file\/d\/[a-zA-Z0-9-_]+)(\/[a-z]+)?(\?.*)?$/, '$1/view');

    // Registrar en Google Sheets (hoja de formularios)
    const registroSheet = SpreadsheetApp.openById(CONFIG.registroSheetId).getSheets()[0];
    registroSheet.appendRow([
      Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy hh:mm a'), // A (0)
      formData.evento,                                                                     // B (1)
      formData.nombre,                                                                     // C (2)
      formData.indicativo,                                                                 // D (3)
      formData.email,                                                                      // E (4)
      formData.grid,                                                                       // F (5)
      formData.pais,                                                                       // G (6)
      Utilities.formatDate(fechaRecepcion, Session.getScriptTimeZone(), 'dd/MM/yyyy'),     // H (7)
      formatUTCTime(formData.hora),                                                        // I (8)
      imageUrl,                                                                            // J (9)
      '',                                                                                  // K (10) Aprobación
      ''                                                                                   // L (11) Estado / Razón
    ]);

    // Asegurar que existe el trigger sin recrearlo en cada envío
    ensureApprovalCheckTrigger();

    return {
      success: true,
      message: 'Formulario recibido. Su diploma será generado y enviado por correo una vez sea aprobado.'
    };
  } catch (error) {
    console.error('Error en processForm:', error);
    return { success: false, message: error.message || 'Error al procesar el formulario' };
  }
}

/**
 * Crea el trigger de aprobaciones solo si no existe ya uno activo
 */
function ensureApprovalCheckTrigger() {
  const exists = ScriptApp.getProjectTriggers()
    .some(t => t.getHandlerFunction() === 'checkPendingApprovals');
  if (!exists) {
    setupApprovalCheckTrigger();
  }
}

/**
 * Configura el trigger para revisar aprobaciones cada 10 minutos
 */
function setupApprovalCheckTrigger() {
  const triggers = ScriptApp.getProjectTriggers();
  for (const trigger of triggers) {
    if (trigger.getHandlerFunction() === 'checkPendingApprovals') {
      ScriptApp.deleteTrigger(trigger);
    }
  }

  ScriptApp.newTrigger('checkPendingApprovals')
    .timeBased()
    .everyMinutes(10)
    .create();
}

/**
 * Revisa registros pendientes de aprobación y genera diplomas para los aprobados
 */
function checkPendingApprovals() {
  try {
    const registroSheet = SpreadsheetApp.openById(CONFIG.registroSheetId).getSheets()[0];
    const data = registroSheet.getDataRange().getValues();
    const approvalColumnIndex = 10; // Columna K
    const statusColumnIndex = 11;   // Columna L

    // Comenzar desde la fila 3 (omitir estado/eventos y encabezados)
    for (let i = 2; i < data.length; i++) {
      const row = data[i];
      const approvalStatus = row[approvalColumnIndex];
      const currentStatus = row[statusColumnIndex];

      if (approvalStatus && approvalStatus.toString().trim().toUpperCase() === 'OK' &&
          !currentStatus && !checkDiplomaExists(row[3], row[1], row[2])) { // indicativo, evento, nombre

        const result = generateDiplomaForRow(i + 1);

        if (result.success) {
          registroSheet.getRange(i + 1, statusColumnIndex + 1).setValue('Generado y enviado');
        }
      }
    }
  } catch (error) {
    console.error('Error en checkPendingApprovals:', error);
    MailApp.sendEmail({
      to: CONFIG.adminEmail,
      subject: "Error en verificación de aprobaciones SSTV",
      body: `Error al verificar aprobaciones:\n\n${error.message}\n\n${error.stack}`
    });
  }
}

/**
 * Genera diploma para una fila específica del registro
 * @param {number} rowNumber - Número de fila en la hoja de registro (1-based)
 */
function generateDiplomaForRow(rowNumber) {
  let tempFile = null;
  const lock = LockService.getScriptLock();

  try {
    lock.waitLock(30000);

    const ss = SpreadsheetApp.openById(CONFIG.registroSheetId);
    const registroSheet = ss.getSheets()[0];
    // Columnas B a J (9 columnas, coincidiendo con processForm)
    const rowData = registroSheet.getRange(rowNumber, 2, 1, 9).getValues()[0];
    const [rawEvento, rawNombre, rawIndicativo, rawEmail, rawGrid, rawPais] = rowData;

    const evento = String(rawEvento || '').trim().toUpperCase();
    const nombre = String(rawNombre || '').trim().toUpperCase();
    const indicativo = String(rawIndicativo || '').trim().toUpperCase();
    const email = String(rawEmail || '').trim().toLowerCase();
    const grid = String(rawGrid || '').trim().toUpperCase();
    const pais = String(rawPais || '').trim().toUpperCase();

    if (!evento || !nombre || !indicativo || !email) {
      throw new Error(`Datos incompletos en la fila ${rowNumber}.`);
    }

    const fechaActual = new Date();
    const fechaFormateada = Utilities.formatDate(fechaActual, Session.getScriptTimeZone(), 'dd/MM/yyyy');

    // Generar número de diploma
    const scriptProps = PropertiesService.getScriptProperties();
    const consecutiveNum = parseInt(scriptProps.getProperty('consecutiveNum'), 10) || 1;
    const diplomaNum = `${fechaActual.getFullYear()}-${consecutiveNum.toString().padStart(3, '0')}`;

    // Procesar plantilla de Slides
    const tempFileName = `Temp_Diploma_${indicativo}_${fechaActual.getTime()}`;
    tempFile = DriveApp.getFileById(CONFIG.templateId).makeCopy(tempFileName);
    const presentation = SlidesApp.openById(tempFile.getId());

    const replacements = {
      '{{NOMBRE}}': nombre,
      '{{INDICATIVO}}': indicativo,
      '{{GRID}}': grid,
      '{{EVENTO}}': evento,
      '{{NUMERO}}': diplomaNum,
      '{{FECHA}}': fechaFormateada
    };

    presentation.getSlides().forEach(slide => {
      slide.getShapes().forEach(shape => {
        const textRange = shape.getText();
        Object.entries(replacements).forEach(([marker, value]) => {
          if (textRange.asString().includes(marker)) {
            textRange.replaceAllText(marker, value);
          }
        });
      });
    });

    presentation.saveAndClose();

    // Guardar PDF del diploma
    const pdfFileName = `Diploma Nº${diplomaNum}.pdf`;
    const pdfFile = DriveApp.getFolderById(CONFIG.diplomaFolderId)
      .createFile(tempFile.getAs('application/pdf'))
      .setName(pdfFileName);
    const pdfUrl = pdfFile.getUrl().replace(/(\/file\/d\/[a-zA-Z0-9-_]+)(\/[a-z]+)?(\?.*)?$/, '$1/view');

    // Registrar diploma en hoja de control
    const diplomaSheet = ss.getSheetByName(CONFIG.diplomaSheetName);
    if (!diplomaSheet) {
      throw new Error(`No se encontró la hoja "${CONFIG.diplomaSheetName}".`);
    }

    diplomaSheet.appendRow([
      Utilities.formatDate(fechaActual, Session.getScriptTimeZone(), 'dd/MM/yyyy hh:mm a'),
      evento,
      nombre,
      indicativo,
      grid,
      pais,
      diplomaNum,
      pdfUrl,
    ]);

    // Actualizar contador
    scriptProps.setProperty('consecutiveNum', (consecutiveNum + 1).toString());

    // Enviar email con el diploma
    sendEmail(email, nombre, indicativo, evento, diplomaNum, fechaFormateada, pdfUrl);

    return { success: true, pdfUrl: pdfUrl };
  } catch (error) {
    console.error('Error en generateDiplomaForRow:', error);
    MailApp.sendEmail({
      to: CONFIG.adminEmail,
      subject: "Error en generación de diploma SSTV",
      body: `Error al generar diploma para fila ${rowNumber}:\n\n${error.message}\n\n${error.stack}`
    });
    return { success: false, message: error.message };
  } finally {
    if (tempFile) {
      try {
        tempFile.setTrashed(true);
      } catch (e) {
        console.error('No se pudo eliminar archivo temporal:', e);
      }
    }
    try {
      lock.releaseLock();
    } catch (e) {
      // Lock no adquirido
    }
  }
}

function checkDuplicate(email, indicativo, evento) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.registroSheetId).getSheets()[0];
    const data = sheet.getDataRange().getValues();

    const COL_EVENTO = 1;     // B
    const COL_INDICATIVO = 3; // D
    const COL_EMAIL = 4;      // E

    const indicativoUpper = indicativo.toUpperCase().trim();
    const eventoUpper = evento.toUpperCase().trim();
    const emailLower = email.toLowerCase().trim();
    const isSWL = indicativoUpper === 'SWL';

    for (let i = 2; i < data.length; i++) {
      const row = data[i];
      if (!row[COL_EVENTO]) continue;

      if (row[COL_EVENTO].toString().toUpperCase().trim() === eventoUpper) {
        if (row[COL_EMAIL] && row[COL_EMAIL].toString().toLowerCase().trim() === emailLower) {
          return { isDuplicate: true, message: 'Usted ya está registrado en este evento.' };
        }

        if (!isSWL && row[COL_INDICATIVO] &&
            row[COL_INDICATIVO].toString().toUpperCase().trim() === indicativoUpper) {
          return { isDuplicate: true, message: 'Usted ya está registrado en este evento.' };
        }
      }
    }
    return { isDuplicate: false, message: '' };
  } catch (error) {
    console.error("Error en checkDuplicate:", error);
    return { isDuplicate: false, message: '' };
  }
}

/**
 * Verifica si ya existe un diploma para este indicativo y evento
 * (para SWL también compara el nombre)
 */
function checkDiplomaExists(indicativo, evento, nombre) {
  const diplomaSheet = SpreadsheetApp.openById(CONFIG.registroSheetId)
    .getSheetByName(CONFIG.diplomaSheetName);
  if (!diplomaSheet) return false;

  const lastRow = diplomaSheet.getLastRow();
  if (lastRow < 2) return false;

  const data = diplomaSheet.getRange(2, 1, lastRow - 1, 4).getValues();
  const targetCall = String(indicativo || '').trim().toUpperCase();
  const targetEvent = String(evento || '').trim().toUpperCase();
  const targetName = String(nombre || '').trim().toUpperCase();
  const isSWL = targetCall === 'SWL';

  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    const rowEvent = String(row[1] || '').trim().toUpperCase(); // Columna B
    const rowName = String(row[2] || '').trim().toUpperCase();  // Columna C
    const rowCall = String(row[3] || '').trim().toUpperCase();  // Columna D

    if (rowCall === targetCall && rowEvent === targetEvent) {
      if (!isSWL || rowName === targetName) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Envía el email con el diploma adjunto y enlace
 */
function sendEmail(email, nombre, indicativo, evento, diplomaNum, fechaFormateada, pdfUrl) {
  const safeNombre = escapeHtml(String(nombre || '').toUpperCase());
  const safeIndicativo = escapeHtml(String(indicativo || '').toUpperCase());
  const safeEvento = escapeHtml(String(evento || '').toUpperCase());
  const safeDiplomaNum = escapeHtml(diplomaNum);

  const subject = `Diploma ${diplomaNum} para ${String(indicativo || '').toUpperCase()}`;
  const fileId = pdfUrl.match(/[-\w]{25,}/)?.[0];
  if (!fileId) throw new Error("URL del PDF no válida");
  const pdfFile = DriveApp.getFileById(fileId);

  // Calcular fecha de caducidad (1 año después)
  const partesFecha = fechaFormateada.split('/');
  const dia = parseInt(partesFecha[0], 10);
  const mes = parseInt(partesFecha[1], 10) - 1;
  const anio = parseInt(partesFecha[2], 10);

  const fechaEmision = new Date(anio, mes, dia);
  fechaEmision.setFullYear(fechaEmision.getFullYear() + 1);

  const diaCad = String(fechaEmision.getDate()).padStart(2, '0');
  const mesCad = String(fechaEmision.getMonth() + 1).padStart(2, '0');
  const anioCad = fechaEmision.getFullYear();
  const fechaCaducidad = `${diaCad}/${mesCad}/${anioCad}`;

  const htmlBody = `
  <!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
  <html xmlns="http://www.w3.org/1999/xhtml">
  <head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Diploma Buenaventura SSTV</title>
    <!--[if mso]>
      <style type="text/css">
        body, table, td, a { font-family: Arial, Helvetica, sans-serif !important; }
      </style>
    <![endif]-->
  </head>
  <body style="margin: 0; padding: 0; font-family: 'Open Sans', Arial, sans-serif; color: #333; background-color: #f5f7fa;">
    <!--[if (gte mso 9)|(IE)]>
      <table width="600" align="center" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td>
    <![endif]-->
    <table align="center" cellpadding="0" cellspacing="0" border="0" style="width: 100%; max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);">
      <tr>
        <td style="background: #0056b3; padding: 30px 20px; text-align: center;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="text-align: center;">
                <img src="https://cl8rav.pages.dev/radioclub/index_files/premio.png" width="18" height="24" style="vertical-align: middle; margin-right: 8px;" alt="Icono diploma" />
                <span style="color: white; font-family: 'Montserrat', Arial, sans-serif; font-weight: 700; margin: 0; font-size: 23px; letter-spacing: 0.5px; vertical-align: middle;">Buenaventura SSTV</span>
              </td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding: 30px;">
          <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px;">Estimado/a <strong style="color: #0056b3;">${safeNombre} (${safeIndicativo})</strong>,</p>
          <p style="font-size: 15px; line-height: 1.6; margin-bottom: 20px;">Nos complace informarle que su diploma ha sido generado exitosamente como reconocimiento a su participación en este evento SSTV.</p>
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background: #f8fafc; border-left: 4px solid #0056b3; padding: 20px; margin: 25px 0; border-radius: 0 4px 4px 0;">
            <tr>
              <td>
                <p style="margin: 0 0 10px 0; font-size: 15px;"><strong style="color: #0056b3;">Evento:</strong> ${safeEvento}</p>
                <p style="margin: 0 0 10px 0; font-size: 15px;"><strong style="color: #0056b3;">Número de diploma:</strong> ${safeDiplomaNum}</p>
                <p style="margin: 0; font-size: 15px;"><strong style="color: #0056b3;">Fecha de emisión:</strong> ${fechaFormateada}</p>
              </td>
            </tr>
          </table>
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 30px 0; text-align: center;">
            <tr>
              <td>
                <a href="${pdfUrl}" style="display: inline-block; background: #0056b3; color: white; padding: 14px 28px; text-decoration: none; border-radius: 4px; font-weight: 600; font-size: 16px; box-shadow: 0 2px 10px rgba(0, 86, 179, 0.3);" target="_blank">DESCARGAR DIPLOMA</a>
              </td>
            </tr>
          </table>
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 20px;">
            <tr>
              <td style="text-align: center;">
                <p style="font-size: 12px; color: #666; margin: 0;">Enlace disponible hasta el ${fechaCaducidad}</p>
              </td>
            </tr>
          </table>
          <p style="font-size: 15px; line-height: 1.6; margin-bottom: 20px;">Este diploma es un reconocimiento a su dedicación y participación en las actividades de comunicación por radio. Agradecemos su compromiso con la comunidad de radioaficionados.</p>
          <p style="margin-top: 25px; font-style: italic; color: #555; font-size: 15px;">Atentamente,<br>El equipo del Radio Club de Calixto García</p>
        </td>
      </tr>
      <tr>
        <td style="background: #f8f9fa; padding: 20px; text-align: center; font-size: 12px; color: #666; border-top: 1px solid #eaeaea;">
          <img src="https://cl8rav.pages.dev/radioclub/index_files/frc.png" alt="Logo Radio Club" style="max-width: 50px; margin-bottom: 15px;" />
          <p style="margin: 5px 0;">Filial de Holguín - Federación de Radioaficionados de Cuba</p>
          <p style="margin: 5px 0;">© ${new Date().getFullYear()} - Todos los derechos reservados</p>
        </td>
      </tr>
    </table>
    <!--[if (gte mso 9)|(IE)]>
          </td>
        </tr>
      </table>
    <![endif]-->
  </body>
  </html>
  `;

  GmailApp.sendEmail(email, subject, "", {
    htmlBody: htmlBody,
    name: "Radio Club Calixto García - FRC",
    from: "frc.calixtogarcia@gmail.com",
    attachments: [pdfFile.getAs(MimeType.PDF)],
    noReply: false
  });
}

/**
 * Notifica registros no aprobados (se ejecuta cada 6 horas mediante trigger)
 */
function notifyRejectedRegistrations() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.registroSheetId);
    const sheet = ss.getSheets()[0];
    const data = sheet.getDataRange().getValues();

    const COL_APROBACION = 10; // K
    const COL_RAZON = 11;      // L
    const COL_EMAIL = 4;       // E
    const COL_NOMBRE = 2;      // C
    const COL_INDICATIVO = 3;  // D
    const COL_EVENTO = 1;      // B

    // Comenzar desde la fila 3 (omitir estado/eventos y encabezados)
    for (let i = 2; i < data.length; i++) {
      const row = data[i];
      const aprobacion = row[COL_APROBACION];
      const razon = row[COL_RAZON];
      const email = row[COL_EMAIL];
      const nombre = row[COL_NOMBRE];
      const indicativo = row[COL_INDICATIVO];
      const evento = row[COL_EVENTO];

      if (aprobacion && aprobacion.toString().trim().toUpperCase() === 'NO' &&
          razon && email && !isRowNotified(sheet, i + 1)) {

        sendRejectionEmail(email, nombre, indicativo, evento, razon);
        markRowAsNotified(sheet, i + 1);
        Utilities.sleep(500);
      }
    }
  } catch (error) {
    console.error('Error en notifyRejectedRegistrations:', error);
    MailApp.sendEmail({
      to: CONFIG.adminEmail,
      subject: "Error en notificación de registros rechazados SSTV",
      body: `Error al notificar registros rechazados:\n\n${error.message}\n\n${error.stack}`
    });
  }
}

function isRowNotified(sheet, rowNum) {
  return sheet.getRange(rowNum, 1).getBackground().toLowerCase() === '#f4cccc';
}

function markRowAsNotified(sheet, rowNum) {
  sheet.getRange(rowNum, 1, 1, 12).setBackground('#f4cccc');
}

/**
 * Envía correo de notificación de rechazo
 */
function sendRejectionEmail(email, nombre, indicativo, evento, razon) {
  const safeNombre = escapeHtml(String(nombre || '').toUpperCase());
  const safeIndicativo = escapeHtml(String(indicativo || '').toUpperCase());
  const safeEvento = escapeHtml(String(evento || '').toUpperCase());
  const safeRazon = escapeHtml(razon);

  const htmlBody = `
  <!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
  <html xmlns="http://www.w3.org/1999/xhtml">
  <head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Notificación SSTV</title>
    <!--[if mso]>
      <style type="text/css">
        body, table, td, a { font-family: Arial, Helvetica, sans-serif !important; }
      </style>
    <![endif]-->
  </head>
  <body style="margin: 0; padding: 0; font-family: 'Open Sans', Arial, sans-serif; color: #333; background-color: #f5f7fa;">
    <!--[if (gte mso 9)|(IE)]>
      <table width="600" align="center" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td>
    <![endif]-->
    <table align="center" cellpadding="0" cellspacing="0" border="0" style="width: 100%; max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);">
      <tr>
        <td style="background: #0056b3; padding: 30px 20px; text-align: center;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="text-align: center;">
                <img src="https://cl8rav.pages.dev/radioclub/index_files/premio.png" width="18" height="24" style="vertical-align: middle; margin-right: 8px;" alt="Icono diploma" />
                <span style="color: white; font-family: 'Montserrat', Arial, sans-serif; font-weight: 700; margin: 0; font-size: 23px; letter-spacing: 0.5px; vertical-align: middle;">Buenaventura SSTV</span>
              </td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding: 30px;">
          <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px;">Estimado/a <strong style="color: #0056b3;">${safeNombre} (${safeIndicativo})</strong>,</p>
          <p style="font-size: 15px; line-height: 1.6; margin-bottom: 20px;">Lamentamos informarle que su registro para el evento <strong>${safeEvento}</strong> no ha sido aprobado.</p>
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background: #fff8f8; border-left: 4px solid #d93025; padding: 20px; margin: 25px 0; border-radius: 0 4px 4px 0;">
            <tr>
              <td>
                <p style="margin: 0; font-size: 15px; color: #d93025;"><strong>Razón:</strong> ${safeRazon}</p>
              </td>
            </tr>
          </table>
          <p style="font-size: 15px; line-height: 1.6; margin-bottom: 20px;">Agradecemos su participación y le invitamos a solicitar nuestro Diploma en próximos eventos SSTV, asegurándose de cumplir con todos los requisitos establecidos.</p>
          <p style="font-size: 15px; line-height: 1.6; margin-bottom: 20px;">Si considera que esto es un error o necesita más información, no dude en contactarnos respondiendo a este correo.</p>
          <p style="margin-top: 25px; font-style: italic; color: #555; font-size: 15px;">Atentamente,<br>El equipo del Radio Club de Calixto García</p>
        </td>
      </tr>
      <tr>
        <td style="background: #f8f9fa; padding: 20px; text-align: center; font-size: 12px; color: #666; border-top: 1px solid #eaeaea;">
          <img src="https://cl8rav.pages.dev/radioclub/index_files/frc.png" alt="Logo Radio Club" style="max-width: 50px; margin-bottom: 15px;" />
          <p style="margin: 5px 0;">Filial de Holguín - Federación de Radioaficionados de Cuba</p>
          <p style="margin: 5px 0;">© ${new Date().getFullYear()} - Todos los derechos reservados</p>
        </td>
      </tr>
    </table>
    <!--[if (gte mso 9)|(IE)]>
          </td>
        </tr>
      </table>
    <![endif]-->
  </body>
  </html>
  `;

  GmailApp.sendEmail(email, `Registro no aprobado en ${String(evento || '').toUpperCase()}`, "", {
    htmlBody: htmlBody,
    name: "Radio Club Calixto García - FRC",
    from: "frc.calixtogarcia@gmail.com",
    noReply: false
  });
}

/**
 * Configura el trigger para ejecutar notificaciones de rechazo cada 6 horas
 */
function setupRejectionNotificationTrigger() {
  const existingTriggers = ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'notifyRejectedRegistrations');

  existingTriggers.forEach(t => ScriptApp.deleteTrigger(t));

  ScriptApp.newTrigger('notifyRejectedRegistrations')
    .timeBased()
    .everyHours(6)
    .create();

  console.log('Trigger de notificación de rechazos configurado para ejecutarse cada 6 horas');
}

/**
 * Configura el trigger para la limpieza mensual (día 1 a medianoche)
 */
function setupMonthlyCleanupTrigger() {
  const existingTriggers = ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'executeMonthlyCleanup');

  existingTriggers.forEach(t => ScriptApp.deleteTrigger(t));

  ScriptApp.newTrigger('executeMonthlyCleanup')
    .timeBased()
    .onMonthDay(1)
    .atHour(0)
    .create();

  console.log('Trigger de limpieza mensual configurado para el día 1 a las 12:00 AM');
}

/**
 * Función principal de limpieza mensual
 */
function executeMonthlyCleanup() {
  const startTime = new Date();
  const currentDate = new Date();
  const isJanuary = currentDate.getMonth() === 0; // 0 = Enero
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
    // 1. Proceso especial para enero: crear backup ANTES de eliminar registros
    if (isJanuary) {
      const backupResult = createAnnualBackup();
      reportData.backupCreated = backupResult.success;
      if (!backupResult.success && backupResult.error) {
        reportData.errors.push(`Backup anual: ${backupResult.error}`);
      }

      // Reiniciar contador de diplomas
      PropertiesService.getScriptProperties().setProperty('consecutiveNum', '1');
      reportData.counterReset = true;
    }

    // 2. Limpieza de imágenes (1 mes de antigüedad)
    const imageCutoff = new Date();
    imageCutoff.setMonth(imageCutoff.getMonth() - CLEANUP_CONFIG.imageRetentionMonths);
    reportData.imagesDeleted = cleanOldFilesInFolder(CONFIG.formFolderId, imageCutoff);

    // 3. Limpieza de registros y diplomas (1 año de antigüedad)
    const dataCutoff = new Date();
    dataCutoff.setFullYear(dataCutoff.getFullYear() - CLEANUP_CONFIG.dataRetentionYears);

    reportData.formRowsDeleted = cleanSheetData(
      CONFIG.registroSheetId,
      0, // Primera hoja
      3, // Fila inicial
      dataCutoff
    );

    const diplomaSheet = SpreadsheetApp.openById(CONFIG.registroSheetId)
      .getSheetByName(CONFIG.diplomaSheetName);

    if (diplomaSheet) {
      reportData.diplomaRowsDeleted = cleanSheetData(
        CONFIG.registroSheetId,
        diplomaSheet.getIndex() - 1,
        2, // Fila inicial
        dataCutoff
      );
    }

    reportData.diplomaFilesDeleted = cleanOldFilesInFolder(CONFIG.diplomaFolderId, dataCutoff);

    const duration = (new Date() - startTime) / 1000;
    sendCleanupReport(reportData, duration, isJanuary);

    return {
      success: reportData.errors.length === 0,
      message: 'Limpieza mensual completada',
      details: reportData
    };
  } catch (error) {
    console.error('Error en executeMonthlyCleanup:', error);
    reportData.errors.push(error.message);
    const duration = (new Date() - startTime) / 1000;
    sendCleanupReport(reportData, duration, isJanuary);

    return {
      success: false,
      message: 'Error durante la limpieza',
      details: reportData
    };
  }
}

/**
 * Limpia archivos antiguos en una carpeta de Drive
 */
function cleanOldFilesInFolder(folderId, cutoffDate) {
  let filesDeleted = 0;
  try {
    const folder = DriveApp.getFolderById(folderId);
    const files = folder.getFiles();

    while (files.hasNext()) {
      const file = files.next();
      if (file.getDateCreated() < cutoffDate) {
        file.setTrashed(true);
        filesDeleted++;
        Utilities.sleep(200);
      }
    }
    return filesDeleted;
  } catch (error) {
    console.error('Error en cleanOldFilesInFolder:', error);
    throw error;
  }
}

/**
 * Limpia datos antiguos en una hoja de cálculo
 */
function cleanSheetData(sheetId, sheetIndex, startRow, cutoffDate) {
  let rowsDeleted = 0;
  const ss = SpreadsheetApp.openById(sheetId);
  const sheet = ss.getSheets()[sheetIndex];
  const lastRow = sheet.getLastRow();

  if (lastRow < startRow) return 0;

  const dataRange = sheet.getRange(startRow, 1, lastRow - startRow + 1, 1);
  const dates = dataRange.getValues();
  const rowsToDelete = [];

  for (let i = 0; i < dates.length; i++) {
    try {
      const rowDate = parseSheetDate(dates[i][0]);
      if (rowDate && rowDate < cutoffDate) {
        rowsToDelete.push(startRow + i);
      }
    } catch (e) {
      console.error(`Error al procesar fila ${startRow + i}:`, e);
    }
  }

  rowsToDelete.sort((a, b) => b - a).forEach(row => {
    sheet.deleteRow(row);
    rowsDeleted++;
    Utilities.sleep(200);
  });

  return rowsDeleted;
}

/**
 * Parsea fechas priorizando dd/MM/yyyy (con o sin hora AM/PM) e ISO yyyy-MM-dd
 * @return {Date|null}
 */
function parseSheetDate(dateValue) {
  if (!dateValue) return null;
  if (dateValue instanceof Date) {
    return isNaN(dateValue.getTime()) ? null : dateValue;
  }

  const dateStr = String(dateValue).trim().replace(/\s+/g, ' ');

  // Formato dd/MM/yyyy [hh:mm[:ss] [AM|PM]]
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

  // Formato ISO yyyy-MM-dd
  if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) {
    const isoDate = new Date(dateStr);
    return isNaN(isoDate.getTime()) ? null : isoDate;
  }

  return null;
}

/**
 * Crea copia de seguridad anual en PDF
 * @return {{success: boolean, error?: string}}
 */
function createAnnualBackup() {
  let tempSSId = null;

  try {
    const ss = SpreadsheetApp.openById(CONFIG.registroSheetId);
    const backupFolder = DriveApp.getFolderById(CLEANUP_CONFIG.backupFolderId);
    const year = new Date().getFullYear() - 1;

    // Hoja de formularios (excluye columna J [índice 9], incluye K [10] y L [11])
    const formSheet = ss.getSheets()[0];
    const formLastRow = formSheet.getLastRow();
    let formData = [];
    if (formLastRow > 0) {
      const formCols = Math.min(Math.max(formSheet.getLastColumn(), 12), formSheet.getMaxColumns());
      const rawForm = formSheet.getRange(1, 1, formLastRow, Math.min(formCols, 12)).getValues();
      formData = rawForm.map(row => {
        const padded = Array.from({ length: 12 }, (_, idx) => row[idx] !== undefined ? row[idx] : '');
        return padded.slice(0, 9).concat([padded[10], padded[11]]);
      });
    }

    // Hoja de diplomas (columnas A-G, sin columna H de URL)
    const diplomaSheet = ss.getSheetByName(CONFIG.diplomaSheetName);
    let diplomaData = [];
    if (diplomaSheet && diplomaSheet.getLastRow() > 0) {
      diplomaData = diplomaSheet.getRange(1, 1, diplomaSheet.getLastRow(), 7).getValues();
    }

    // Crear hoja temporal para el backup
    const tempSS = SpreadsheetApp.create(`Backup SSTV ${year}`);
    tempSSId = tempSS.getId();

    const tempFormSheet = tempSS.getSheets()[0];
    tempFormSheet.setName('Registros');
    if (formData.length > 0 && formData[0].length > 0) {
      tempFormSheet.getRange(1, 1, formData.length, formData[0].length).setValues(formData);
    }

    const tempDiplomaSheet = tempSS.insertSheet('Diplomas');
    if (diplomaData.length > 0 && diplomaData[0].length > 0) {
      tempDiplomaSheet.getRange(1, 1, diplomaData.length, diplomaData[0].length).setValues(diplomaData);
    }

    // Forzar guardado antes de exportar a PDF
    SpreadsheetApp.flush();

    const pdfBlob = DriveApp.getFileById(tempSSId)
      .getAs('application/pdf')
      .setName(`Backup SSTV ${year}.pdf`);

    backupFolder.createFile(pdfBlob);

    return { success: true };
  } catch (error) {
    console.error('Error en createAnnualBackup:', error);
    return { success: false, error: error.message || String(error) };
  } finally {
    if (tempSSId) {
      try {
        DriveApp.getFileById(tempSSId).setTrashed(true);
      } catch (e) {
        console.error('No se pudo eliminar spreadsheet temporal del backup:', e);
      }
    }
  }
}

function sendCleanupReport(reportData, duration, isJanuary) {
  const fechaActual = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy');
  const htmlTemplate = `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="UTF-8">
      <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin:0; padding:0; font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color:#333; background-color:#f5f5f5;">
      <!--[if (gte mso 9)|(IE)]>
      <table width="600" align="center" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td>
      <![endif]-->
      <table align="center" cellpadding="0" cellspacing="0" border="0" style="width:100%; max-width:600px; margin:0 auto;">
        <tr>
          <td style="padding:30px 20px; text-align:center; color:white; background:#0056b3; border-radius:8px 8px 0 0;">
            <h2 style="margin:0; font-size:24px; font-weight:normal;">Limpieza ${isJanuary ? 'Anual' : 'Mensual'}</h2>
            <p style="margin:10px 0 0; font-size:16px;">Buenaventura SSTV - ${fechaActual}</p>
          </td>
        </tr>
        <tr>
          <td style="padding:25px; background:#ffffff;">
            <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#f8f9fa; border-radius:8px; margin-bottom:20px;">
              <tr>
                <td style="padding:20px;">
                  <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom:15px;">
                    <tr>
                      <td style="font-size:15px; color:#5f6368;">Registros eliminados</td>
                      <td style="font-size:24px; font-weight:600; color:#1a73e8; text-align:right;">${reportData.formRowsDeleted || 0}</td>
                    </tr>
                  </table>
                  <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom:15px;">
                    <tr>
                      <td style="font-size:15px; color:#5f6368;">Diplomas eliminados</td>
                      <td style="font-size:24px; font-weight:600; color:#1a73e8; text-align:right;">${reportData.diplomaRowsDeleted || 0}</td>
                    </tr>
                  </table>
                  <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom:15px;">
                    <tr>
                      <td style="font-size:15px; color:#5f6368;">Imágenes eliminadas</td>
                      <td style="font-size:24px; font-weight:600; color:#1a73e8; text-align:right;">${reportData.imagesDeleted || 0}</td>
                    </tr>
                  </table>
                  <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom:15px;">
                    <tr>
                      <td style="font-size:15px; color:#5f6368;">Archivos PDF eliminados</td>
                      <td style="font-size:24px; font-weight:600; color:#1a73e8; text-align:right;">${reportData.diplomaFilesDeleted || 0}</td>
                    </tr>
                  </table>
                  <table cellpadding="0" cellspacing="0" border="0" width="100%">
                    <tr>
                      <td style="font-size:15px; color:#5f6368;">Tiempo de ejecución</td>
                      <td style="font-size:24px; font-weight:600; color:#1a73e8; text-align:right;">${duration.toFixed(2)}s</td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
            ${isJanuary ? `
            <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#e8f5e9; border-left:4px solid #2e7d32; border-radius:0 4px 4px 0; margin:20px 0;">
              <tr>
                <td style="padding:15px;">
                  <h3 style="color:#2e7d32; margin-top:0; font-size:18px;">Proceso Anual Adicional</h3>
                  <ul style="margin-bottom:0; padding-left:20px;">
                    <li style="margin-bottom:5px;">Copia de seguridad creada: ${reportData.backupCreated ? 'Sí' : 'No'}</li>
                    <li>Contador reiniciado: ${reportData.counterReset ? 'Sí' : 'No'}</li>
                  </ul>
                </td>
              </tr>
            </table>
            ` : ''}
            ${reportData.errors.length > 0 ? `
            <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#ffeeee; border-left:4px solid #ff0000; border-radius:0 4px 4px 0; margin:20px 0;">
              <tr>
                <td style="padding:15px;">
                  <h3 style="color:#d32f2f; margin-top:0; font-size:18px;">Errores encontrados</h3>
                  <ul style="margin-bottom:0; padding-left:20px;">
                    ${reportData.errors.map(err => `<li style="margin-bottom:5px;">${escapeHtml(err)}</li>`).join('')}
                  </ul>
                </td>
              </tr>
            </table>
            ` : ''}
            <p style="font-size:14px; color:#5f6368; margin-bottom:0;">
              Este reporte se generó automáticamente el ${fechaActual}.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:20px; text-align:center; font-size:12px; color:#70757a; background:#f8f9fa; border-top:1px solid #e0e0e0; border-radius:0 0 8px 8px;">
            <img src="https://cl8rav.pages.dev/radioclub/index_files/frc.png" alt="Logo Radio Club" style="max-width:50px; height:auto; display:block; margin:0 auto 10px;">
            <p style="margin:5px 0;">Radio Club Calixto García - Filial de Holguín</p>
            <p style="margin:5px 0;">Federación de Radioaficionados de Cuba</p>
            <p style="margin:5px 0;">© ${new Date().getFullYear()}</p>
          </td>
        </tr>
      </table>
      <!--[if (gte mso 9)|(IE)]>
          </td>
        </tr>
      </table>
      <![endif]-->
    </body>
  </html>
  `;

  GmailApp.sendEmail(
    CONFIG.adminEmail,
    `Reporte de Limpieza ${isJanuary ? 'Anual' : 'Mensual'} - ${fechaActual}`,
    '',
    {
      htmlBody: htmlTemplate,
      name: "SYS / RC Calixto García - FRC",
      noReply: false
    }
  );
}

/**
 * Configuración inicial del sistema de limpieza
 */
function setupCleanupSystem() {
  setupMonthlyCleanupTrigger();
  console.log('Sistema de limpieza configurado correctamente');
  return 'Sistema de limpieza configurado correctamente';
}

/**
 * Configuración inicial completa
 */
function setup() {
  setupApprovalCheckTrigger();
  setupMonthlyCleanupTrigger();
  setupRejectionNotificationTrigger();

  console.log("Sistema configurado correctamente");
  return "Sistema configurado correctamente";
}

/**
 * Reinicia el contador de diplomas
 */
function reiniciarcontador() {
  PropertiesService.getScriptProperties().setProperty('consecutiveNum', '1');
  console.log("Contador de diplomas reiniciado");
  return "Contador de diplomas reiniciado";
}
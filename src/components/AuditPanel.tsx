import React, { useState } from 'react';
import {
  WHITE_LABEL_IMPROVEMENTS,
  WhiteLabelConfig,
  generateWhiteLabelCodeGs,
  generateWhiteLabelIndexHtml,
} from '../utils/templateGenerators';
import { CheckCircle2, AlertTriangle, Table2, Copy, Check, ShieldCheck } from 'lucide-react';

interface AuditPanelProps {
  config: WhiteLabelConfig;
}

const SLIDES_MARKERS = [
  { marker: '{{NOMBRE}}', desc: 'Nombre y apellidos del participante (en mayúsculas)', ex: 'CARLOS MENDOZA RUIZ' },
  { marker: '{{INDICATIVO}}', desc: 'Indicativo de radioaficionado o SWL', ex: 'EA4ABC' },
  { marker: '{{GRID}}', desc: 'Grid Locator de 6 caracteres', ex: 'IN80DJ' },
  { marker: '{{EVENTO}}', desc: 'Nombre del evento seleccionado en el formulario', ex: 'EVENTO ISS 2026' },
  { marker: '{{NUMERO}}', desc: 'Número consecutivo anual generado automáticamente', ex: '2026-001' },
  { marker: '{{FECHA}}', desc: 'Fecha de emisión del diploma (dd/MM/yyyy)', ex: '09/12/2026' },
];

export const AuditPanel: React.FC<AuditPanelProps> = ({ config }) => {
  const [copiedMarkers, setCopiedMarkers] = useState(false);

  const generatedCode = generateWhiteLabelCodeGs(config);
  const generatedHtml = generateWhiteLabelIndexHtml(config);
  const combined = generatedCode + '\n' + generatedHtml;

  // Escaneo automático en tiempo real para garantizar cero rastros privados o errores de configuración
  const isGenericIds =
    config.templateId.startsWith('PEGA_AQUI') &&
    config.diplomaFolderId.startsWith('PEGA_AQUI') &&
    config.formFolderId.startsWith('PEGA_AQUI') &&
    config.registroSheetId.startsWith('PEGA_AQUI') &&
    config.backupFolderId.startsWith('PEGA_AQUI');

  const hasCustomAlias = Boolean(config.senderAliasEmail.trim());
  const hasRealAdminEmail =
    config.adminEmail.trim() !== '' && config.adminEmail !== 'tu-correo-admin@gmail.com';
  const hasAnyExternalLogo = Boolean(config.headerIconUrl.trim() || config.footerLogoUrl.trim());
  const noResidualPersonalLinks = !combined.includes('pages.dev');

  const handleCopyMarkers = async () => {
    const text = SLIDES_MARKERS.map((m) => `${m.marker} -> ${m.desc} (Ej: ${m.ex})`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMarkers(true);
      setTimeout(() => setCopiedMarkers(false), 2000);
    } catch {
      // Fallback silencioso
    }
  };

  return (
    <div className="space-y-8">
      {/* Explicación visual para principiantes: Qué es GAS y flujo del sistema */}
      <div className="border border-slate-200 bg-white rounded-xl p-6 space-y-5">
        <div className="pb-4 border-b border-slate-100">
          <h3 className="text-base font-semibold text-slate-900">
            ¿Qué es Google Apps Script (GAS) y cómo funciona este sistema?
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            Incluido al inicio de <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">INSTRUCCIONES_IMPLEMENTACION.txt</code> para que cualquier persona sin conocimientos previos entienda la arquitectura y el flujo diario.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
            <p className="text-xs font-mono text-blue-700 font-semibold">01 · Recepción web (/exec)</p>
            <p className="font-medium text-slate-900">El participante envía su captura</p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Google aloja gratis el formulario (<code className="font-mono">index.html</code>) en una URL <code className="font-mono">/exec</code>. Al enviar, la imagen se guarda en Drive y se registra una fila en Google Sheets.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
            <p className="text-xs font-mono text-blue-700 font-semibold">02 · Control en Google Sheets</p>
            <p className="font-medium text-slate-900">El administrador aprueba o rechaza</p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Desde la hoja de cálculo se abre o cierra el formulario (<code className="font-mono">B1</code>), se añaden eventos (<code className="font-mono">D1+</code>) y se escribe <code className="font-mono">OK</code> o <code className="font-mono">NO</code> en la columna K.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
            <p className="text-xs font-mono text-blue-700 font-semibold">03 · Triggers automáticos</p>
            <p className="font-medium text-slate-900">GAS emite, notifica y limpia solo</p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Sin PC encendida: cada 10 min genera el PDF desde Slides y lo envía por Gmail; cada 6 h avisa rechazos; el día 1 de mes limpia datos antiguos y en enero crea respaldo anual.
            </p>
          </div>
        </div>
      </div>

      {/* Verificador en tiempo real del paquete generado */}
      <div className="border border-slate-200 bg-white rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Verificación de paquete limpio y listo para entregar
              </h3>
              <p className="text-sm text-slate-600 mt-0.5">
                Comprobación automática sobre los archivos que se descargan en el ZIP.
              </p>
            </div>
          </div>
          <span className="text-xs font-medium text-emerald-700 inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {noResidualPersonalLinks ? '0 rastros de implementación original' : 'Revisar enlaces externos'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 text-sm">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-xs font-medium text-slate-500">IDs de Google Workspace</p>
            <p className="mt-1 font-medium text-slate-900 inline-flex items-center gap-1.5">
              {isGenericIds ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  Marcadores genéricos activos
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  IDs personalizados cargados
                </>
              )}
            </p>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-xs font-medium text-slate-500">Remitente de Gmail</p>
            <p className="mt-1 font-medium text-slate-900 inline-flex items-center gap-1.5">
              {!hasCustomAlias ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  Cuenta automática (sin alias fijo)
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  Alias manual configurado
                </>
              )}
            </p>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <p className="text-xs font-medium text-slate-500">Correos y logos</p>
            <p className="mt-1 font-medium text-slate-900 inline-flex items-center gap-1.5">
              {!hasRealAdminEmail && !hasAnyExternalLogo ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  100% neutro para terceros
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  Contiene correo o logo propio
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Mejoras de rendimiento, correcciones y limpieza */}
      <div className="border border-slate-200 bg-white rounded-xl p-6">
        <div className="pb-4 border-b border-slate-100">
          <h3 className="text-base font-semibold text-slate-900">
            Optimizaciones y correcciones aplicadas al código
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            Misma funcionalidad completa (lista íntegra de países, guía SSTV, validaciones, WebP, correos, limpieza mensual y respaldo anual), con mejor velocidad de respuesta y cero datos personales.
          </p>
        </div>

        <div className="divide-y divide-slate-100 mt-2">
          {WHITE_LABEL_IMPROVEMENTS.map((item, idx) => (
            <div key={item.id} className="py-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
              <div className="md:col-span-4">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono tabular-nums text-slate-400">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-slate-700">{item.file}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      item.severity === 'critico'
                        ? 'text-red-700 font-medium'
                        : item.severity === 'optimizacion'
                          ? 'text-blue-700 font-medium'
                          : 'text-slate-600'
                    }
                  >
                    {item.severity === 'critico'
                      ? 'Corrección crítica'
                      : item.severity === 'optimizacion'
                        ? 'Rendimiento'
                        : 'White-Label'}
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-900 mt-1">
                  {item.category}
                </p>
              </div>
              <div className="md:col-span-4 text-sm text-slate-600">
                {item.issue}
              </div>
              <div className="md:col-span-4 text-sm text-emerald-800">
                {item.resolution}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Marcadores exactos para Google Slides */}
      <div className="border border-slate-200 bg-white rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Marcadores exactos para la plantilla de Google Slides
            </h3>
            <p className="text-sm text-slate-600 mt-0.5">
              La persona que implemente el proyecto debe escribir estas etiquetas exactas en su diseño de Google Slides.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyMarkers}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer shrink-0"
          >
            {copiedMarkers ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copiedMarkers ? 'Marcadores copiados' : 'Copiar lista de marcadores'}
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4 font-medium">Marcador en Slides</th>
                <th className="py-2 px-4 font-medium">Dato que inserta el script</th>
                <th className="py-2 pl-4 font-medium">Ejemplo de salida</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {SLIDES_MARKERS.map((row) => (
                <tr key={row.marker}>
                  <td className="py-2.5 pr-4 font-mono font-semibold text-blue-700 whitespace-nowrap">{row.marker}</td>
                  <td className="py-2.5 px-4">{row.desc}</td>
                  <td className="py-2.5 pl-4 font-mono text-slate-600 whitespace-nowrap">{row.ex}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mapa del Google Sheet */}
      <div className="border border-slate-200 bg-white rounded-xl p-6">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <Table2 className="w-4 h-4 text-blue-700 shrink-0" />
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Estructura del Google Sheet (autoinicializable con setup())
            </h3>
            <p className="text-sm text-slate-600 mt-0.5">
              El implementador puede crear una hoja en blanco y ejecutar <code className="font-mono text-xs bg-slate-100 px-1 rounded">initializeDatabaseSheet()</code> o <code className="font-mono text-xs bg-slate-100 px-1 rounded">setup()</code> para generar estas columnas automáticamente.
            </p>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-mono">
                <th className="py-2 pr-3 font-medium">Fila / Celda</th>
                <th className="py-2 px-3 font-medium">A</th>
                <th className="py-2 px-3 font-medium">B</th>
                <th className="py-2 px-3 font-medium">C</th>
                <th className="py-2 px-3 font-medium">D .. I</th>
                <th className="py-2 px-3 font-medium">J</th>
                <th className="py-2 px-3 font-medium">K</th>
                <th className="py-2 pl-3 font-medium">L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-2.5 pr-3 font-mono font-medium text-slate-900 whitespace-nowrap">Fila 1 (Control)</td>
                <td className="py-2.5 px-3 text-slate-500">Estado:</td>
                <td className="py-2.5 px-3 font-mono font-semibold text-blue-700">ABIERTO</td>
                <td className="py-2.5 px-3 text-slate-500">Eventos:</td>
                <td className="py-2.5 px-3 font-mono" colSpan={4}>
                  D1: EVENTO 1 · E1: EVENTO 2 · F1: EVENTO 3 ...
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-mono font-medium text-slate-900 whitespace-nowrap">Fila 2 (Títulos)</td>
                <td className="py-2.5 px-3">Fecha</td>
                <td className="py-2.5 px-3">Evento</td>
                <td className="py-2.5 px-3">Nombre</td>
                <td className="py-2.5 px-3">Indicativo, Correo, Grid, País, Fecha Rx, Hora UTC</td>
                <td className="py-2.5 px-3">Imagen URL</td>
                <td className="py-2.5 px-3 font-semibold text-emerald-700">OK / NO</td>
                <td className="py-2.5 pl-3">Estado / Motivo</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-mono font-medium text-slate-900 whitespace-nowrap">Pestaña 2</td>
                <td className="py-2.5 px-3 font-mono text-slate-900" colSpan={7}>
                  Nombre exacto: <span className="font-semibold">{config.diplomaSheetName || 'Diplomas'}</span> — Columnas A..H: Fecha, Evento, Nombre, Indicativo, Grid, País, Número, Enlace PDF
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

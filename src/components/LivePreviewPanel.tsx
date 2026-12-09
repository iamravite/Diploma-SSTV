import React, { useState } from 'react';
import { WhiteLabelConfig } from '../utils/templateGenerators';
import { Award, Mail, DoorClosed, UploadCloud, ShieldCheck, Globe } from 'lucide-react';

interface LivePreviewPanelProps {
  config: WhiteLabelConfig;
}

type PreviewMode = 'form-open' | 'form-closed' | 'email-approved' | 'email-rejected';

export const LivePreviewPanel: React.FC<LivePreviewPanelProps> = ({ config }) => {
  const [mode, setMode] = useState<PreviewMode>('form-open');

  return (
    <div className="border border-slate-200 bg-white rounded-xl overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-800">
          Vista previa en tiempo real
        </span>
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto">
          {[
            { id: 'form-open', label: 'Formulario' },
            { id: 'form-closed', label: 'Cerrado' },
            { id: 'email-approved', label: 'Correo Diploma' },
            { id: 'email-rejected', label: 'Correo Rechazo' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id as PreviewMode)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6 bg-slate-100/70">
        {mode === 'form-open' && (
          <div className="max-w-[540px] mx-auto bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <div
              className="px-6 py-7 text-center text-white"
              style={{
                background: `linear-gradient(135deg, ${config.primaryDarkColor}, ${config.primaryColor})`,
              }}
            >
              <div className="inline-flex items-center justify-center gap-2 text-xl font-bold">
                <Award className="w-5 h-5" />
                <span>{config.diplomaName || 'Diploma SSTV'}</span>
              </div>
              <p className="text-sm text-white/90 mt-1">
                {config.clubName || 'Tu Radio Club / Organización'}
              </p>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-xs leading-relaxed">
                {config.showSstvGuide && (
                  <p className="font-medium mb-1" style={{ color: config.primaryColor }}>
                    ¿Cómo recibir imágenes SSTV?
                  </p>
                )}
                <p>Todos los campos marcados con (*) son obligatorios.</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Evento *</label>
                <div className="px-3 py-2 rounded-lg border border-slate-200 text-slate-500 text-xs bg-white">
                  EVENTO SSTV 2026 (cargado desde fila 1 de Sheets)
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Nombre y apellidos *</label>
                <input
                  type="text"
                  readOnly
                  value=""
                  placeholder={config.exampleName}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Indicativo *</label>
                  <input
                    type="text"
                    readOnly
                    value=""
                    placeholder={config.exampleCallsign}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Grid Locator *</label>
                  <input
                    type="text"
                    readOnly
                    value=""
                    placeholder={config.exampleGrid}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Correo electrónico *</label>
                <input
                  type="text"
                  readOnly
                  value=""
                  placeholder={config.exampleEmail}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white"
                />
              </div>

              <div className="border-2 border-dashed border-slate-200 rounded-lg p-4 text-center">
                <UploadCloud className="w-6 h-6 mx-auto mb-1.5" style={{ color: config.primaryColor }} />
                <p className="text-xs font-medium text-slate-700">Subir imagen SSTV (máx. 1 MB)</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Conversión automática a WebP en el navegador</p>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs text-slate-700">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="w-4 h-4 text-slate-500" />
                  ¿Cuánto es 3 + 4?
                </span>
                <span className="font-mono px-2.5 py-1 bg-white border border-slate-200 rounded text-slate-400">
                  #
                </span>
              </div>

              <button
                type="button"
                className="w-full py-2.5 rounded-lg text-white text-xs font-medium"
                style={{ backgroundColor: config.primaryColor }}
              >
                Enviar formulario
              </button>

              {config.enableAutoTranslate && (
                <div className="pt-1 text-center text-[11px] text-slate-500 inline-flex items-center justify-center w-full gap-1.5">
                  <Globe className="w-3.5 h-3.5" />
                  Selector automático de idioma (GTranslate activo)
                </div>
              )}

              <div className="pt-3.5 mt-2 border-t border-slate-100 flex flex-col items-center justify-center gap-2 text-[11.5px] text-slate-500 text-center">
                <span>Sistema de código abierto creado por</span>
                <a
                  href={config.githubRepoUrl || 'https://github.com/iamravite/diploma-sstv'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md border border-[#0d1117] bg-[#0d1117] text-white font-medium hover:bg-slate-800 hover:border-slate-800 transition-colors"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                  </svg>
                  <span className="tracking-wide">
                    <span className="text-red-500 font-bold">CL</span>
                    <span className="text-blue-500 font-bold">8</span>
                    <span className="text-white font-bold">RAV</span>
                  </span>
                </a>
              </div>
            </div>
          </div>
        )}

        {mode === 'form-closed' && (
          <div className="max-w-[540px] mx-auto bg-white rounded-xl border border-slate-200 p-10 text-center">
            <DoorClosed className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h4 className="text-lg font-semibold" style={{ color: config.primaryColor }}>
              Formulario cerrado
            </h4>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              El formulario para solicitar el {config.diplomaName || 'Diploma SSTV'} se encuentra cerrado en este momento.
              Por favor intente nuevamente en próximos eventos.
            </p>
            <div className="pt-4 mt-6 border-t border-slate-100 flex flex-col items-center justify-center gap-2 text-[11.5px] text-slate-500 text-center">
              <span>Sistema de código abierto creado por</span>
              <a
                href={config.githubRepoUrl || 'https://github.com/iamravite/diploma-sstv'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md border border-[#0d1117] bg-[#0d1117] text-white font-medium hover:bg-slate-800 hover:border-slate-800 transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                </svg>
                <span className="tracking-wide">
                  <span className="text-red-500 font-bold">CL</span>
                  <span className="text-blue-500 font-bold">8</span>
                  <span className="text-white font-bold">RAV</span>
                </span>
              </a>
            </div>
          </div>
        )}

        {mode === 'email-approved' && (
          <div className="max-w-[540px] mx-auto bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <div
              className="px-6 py-6 text-center text-white flex items-center justify-center gap-2.5"
              style={{ backgroundColor: config.primaryDarkColor }}
            >
              {config.headerIconUrl && (
                <img
                  src={config.headerIconUrl}
                  alt="Icono cabecera"
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 object-contain"
                />
              )}
              <span className="font-bold text-lg">{config.diplomaName || 'Diploma SSTV'}</span>
            </div>
            <div className="p-6 text-sm text-slate-700 space-y-4">
              <div className="flex items-center gap-2 text-xs text-slate-500 pb-3 border-b border-slate-100">
                <Mail className="w-3.5 h-3.5" />
                <span>Remitente: {config.emailSenderName}</span>
                {config.senderAliasEmail && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{config.senderAliasEmail}</span>
                  </>
                )}
              </div>
              <p>
                Estimado/a <strong style={{ color: config.primaryDarkColor }}>CARLOS MENDOZA (EA4ABC)</strong>,
              </p>
              <p className="text-xs leading-relaxed text-slate-600">
                Nos complace informarle que su diploma ha sido generado exitosamente como reconocimiento a su participación en este evento SSTV.
              </p>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <p><strong style={{ color: config.primaryDarkColor }}>Evento:</strong> EVENTO SSTV 2026</p>
                <p><strong style={{ color: config.primaryDarkColor }}>Número de diploma:</strong> 2026-001</p>
                <p><strong style={{ color: config.primaryDarkColor }}>Fecha de emisión:</strong> 09/12/2026</p>
              </div>
              <div className="text-center py-2">
                <span
                  className="inline-block px-6 py-2.5 rounded text-white text-xs font-semibold"
                  style={{ backgroundColor: config.primaryDarkColor }}
                >
                  DESCARGAR DIPLOMA
                </span>
              </div>
              <p className="text-xs italic text-slate-500">
                Atentamente,<br />{config.clubName}
              </p>
            </div>
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 text-center text-[11px] text-slate-500">
              {config.footerLogoUrl && (
                <img
                  src={config.footerLogoUrl}
                  alt="Logo pie"
                  referrerPolicy="no-referrer"
                  className="max-h-10 mx-auto mb-2 object-contain"
                />
              )}
              <p>{config.clubName}</p>
              <p className="mt-0.5">© 2026 - {config.footerLegalLine}</p>
            </div>
          </div>
        )}

        {mode === 'email-rejected' && (
          <div className="max-w-[540px] mx-auto bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <div
              className="px-6 py-6 text-center text-white font-bold text-lg"
              style={{ backgroundColor: config.primaryDarkColor }}
            >
              {config.diplomaName || 'Diploma SSTV'}
            </div>
            <div className="p-6 text-sm text-slate-700 space-y-4">
              <p>
                Estimado/a <strong style={{ color: config.primaryDarkColor }}>CARLOS MENDOZA (EA4ABC)</strong>,
              </p>
              <p className="text-xs leading-relaxed text-slate-600">
                Lamentamos informarle que su registro para el evento <strong>EVENTO SSTV 2026</strong> no ha sido aprobado.
              </p>
              <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                <strong>Razón:</strong> La imagen enviada no corresponde al evento indicado o es ilegible.
              </div>
              <p className="text-xs italic text-slate-500">
                Atentamente,<br />{config.clubName}
              </p>
            </div>
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 text-center text-[11px] text-slate-500">
              <p>{config.clubName}</p>
              <p className="mt-0.5">© 2026 - {config.footerLegalLine}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

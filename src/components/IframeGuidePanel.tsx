import React, { useState } from 'react';
import {
  WhiteLabelConfig,
  generateIframeSnippet,
} from '../utils/templateGenerators';
import { triggerFileDownload } from '../utils/zipBuilder';
import {
  Copy,
  Check,
  Download,
  AlertTriangle,
  CheckCircle2,
  Monitor,
  Smartphone,
  Award,
} from 'lucide-react';

interface IframeGuidePanelProps {
  config: WhiteLabelConfig;
  onChange: (patch: Partial<WhiteLabelConfig>) => void;
}

type CmsTarget = 'html' | 'wordpress' | 'blogger_wix';

export const IframeGuidePanel: React.FC<IframeGuidePanelProps> = ({
  config,
  onChange,
}) => {
  const [copied, setCopied] = useState(false);
  const [cmsTab, setCmsTab] = useState<CmsTarget>('html');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  const snippet = generateIframeSnippet(config);
  const url = config.execUrlPlaceholder.trim();
  const isDevUrl = url.endsWith('/dev');
  const isValidExec =
    url.startsWith('https://script.google.com/') && url.endsWith('/exec');
  const isPlaceholder = url.includes('TU_ID_DE_IMPLEMENTACION');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback silencioso
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="border border-slate-200 bg-white rounded-xl p-6 space-y-5">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Configurador de Iframe para web externa
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Tu <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">Code.gs</code> ya incluye{' '}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">XFrameOptionsMode.ALLOWALL</code>, por lo que funciona dentro de cualquier sitio web.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                URL de implementación web (/exec)
              </label>
              <input
                type="url"
                value={config.execUrlPlaceholder}
                onChange={(e) => onChange({ execUrlPlaceholder: e.target.value })}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
              />
              <div className="mt-2 text-xs flex items-start gap-2">
                {isDevUrl ? (
                  <span className="text-red-700 inline-flex items-start gap-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    Estás usando una URL terminada en <strong>/dev</strong>. Esa solo funciona con tu sesión abierta. Usa la URL terminada en <strong>/exec</strong>.
                  </span>
                ) : isValidExec && !isPlaceholder ? (
                  <span className="text-emerald-700 inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    URL /exec válida para incrustar en iframe público.
                  </span>
                ) : (
                  <span className="text-slate-500">
                    Pega aquí la URL /exec real o deja el marcador genérico para quien lo implemente.
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Ancho máx. (px)
                </label>
                <input
                  type="number"
                  min={420}
                  max={1200}
                  value={config.iframeMaxWidth}
                  onChange={(e) =>
                    onChange({ iframeMaxWidth: Number(e.target.value) || 760 })
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Alto mín. (px)
                </label>
                <input
                  type="number"
                  min={600}
                  max={1600}
                  value={config.iframeMinHeight}
                  onChange={(e) =>
                    onChange({ iframeMinHeight: Number(e.target.value) || 920 })
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Radio (px)
                </label>
                <input
                  type="number"
                  min={0}
                  max={32}
                  value={config.iframeBorderRadius}
                  onChange={(e) =>
                    onChange({ iframeBorderRadius: Number(e.target.value) || 0 })
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800">
                  Código listo para copiar
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copiado' : 'Copiar HTML'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerFileDownload(snippet, 'snippet-iframe.html', 'text/html;charset=utf-8')
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Descargar .html
                  </button>
                </div>
              </div>

              <pre className="p-4 rounded-lg bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto leading-relaxed">
                <code>{snippet}</code>
              </pre>
            </div>
          </div>

          <div className="border border-slate-200 bg-white rounded-xl p-6">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <h4 className="text-sm font-semibold text-slate-900">
                Guía según plataforma web
              </h4>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {[
                  { id: 'html', label: 'HTML / Sitio propio' },
                  { id: 'wordpress', label: 'WordPress' },
                  { id: 'blogger_wix', label: 'Wix / Blogger' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setCmsTab(t.id as CmsTarget)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      cmsTab === t.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {cmsTab === 'html' && (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-700 list-decimal pl-5">
                <li>Abre el archivo <code className="font-mono text-xs bg-slate-100 px-1 rounded">.html</code> de tu web donde quieras mostrar el formulario.</li>
                <li>Pega el bloque <code className="font-mono text-xs bg-slate-100 px-1 rounded">snippet-iframe.html</code> dentro del <code className="font-mono text-xs bg-slate-100 px-1 rounded">&lt;body&gt;</code>.</li>
                <li>Conserva el enlace inferior de respaldo para usuarios con Safari o navegadores que bloquean cookies de terceros en iframes.</li>
              </ol>
            )}

            {cmsTab === 'wordpress' && (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-700 list-decimal pl-5">
                <li>En el editor de WordPress (Gutenberg), añade un bloque llamado <strong>HTML personalizado</strong> (o widget HTML en Elementor).</li>
                <li>Pega todo el código del snippet arriba generado.</li>
                <li>No uses el bloque "Párrafo" ni "Embed", porque WordPress elimina la etiqueta <code className="font-mono text-xs bg-slate-100 px-1 rounded">&lt;iframe&gt;</code> por seguridad si no es un bloque HTML.</li>
              </ol>
            )}

            {cmsTab === 'blogger_wix' && (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-700 list-decimal pl-5">
                <li><strong>Wix:</strong> Añadir elementos &gt; Código incrustado &gt; HTML embebido &gt; pega el snippet y ajusta la altura del cuadro a {config.iframeMinHeight}px.</li>
                <li><strong>Blogger / Google Sites:</strong> En Blogger cambia a vista <strong>HTML</strong> y pega el código; en Google Sites usa <strong>Insertar &gt; Insertar código</strong>.</li>
              </ol>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 border border-slate-200 bg-white rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
            <div>
              <span className="text-sm font-medium text-slate-800">
                Simulador de web externa con Iframe
              </span>
              <span className="text-xs text-slate-500 ml-2 font-mono tabular-nums">
                {config.iframeMaxWidth}px × {config.iframeMinHeight}px
              </span>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  viewport === 'desktop' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                Escritorio
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  viewport === 'mobile' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                Móvil
              </button>
            </div>
          </div>

          <div className="p-6 bg-slate-100">
            <div
              className={`mx-auto bg-white border border-slate-300 rounded-xl overflow-hidden transition-all ${
                viewport === 'mobile' ? 'max-w-[375px]' : 'w-full'
              }`}
            >
              {/* Barra simulada de la web externa */}
              <div className="px-4 py-2.5 bg-slate-800 text-slate-200 text-xs flex items-center justify-between">
                <span className="font-mono truncate">https://tu-web-radioclub.org/diploma-sstv</span>
                <span className="text-slate-400 shrink-0">Web del club / evento</span>
              </div>

              <div className="p-5 bg-slate-50 space-y-4">
                <div className="text-center space-y-1">
                  <p className="text-sm font-semibold text-slate-800">
                    Página oficial del evento en tu sitio web
                  </p>
                  <p className="text-xs text-slate-500">
                    Debajo se renderiza el cuadro &lt;iframe&gt; apuntando a la URL /exec de Google Apps Script
                  </p>
                </div>

                {/* Contenedor iframe simulado */}
                <div
                  className="mx-auto bg-white border border-slate-200 overflow-hidden shadow-xs"
                  style={{
                    maxWidth: viewport === 'mobile' ? '100%' : `${Math.min(config.iframeMaxWidth, 560)}px`,
                    borderRadius: `${config.iframeBorderRadius}px`,
                  }}
                >
                  <div
                    className="px-5 py-5 text-center text-white"
                    style={{
                      background: `linear-gradient(135deg, ${config.primaryDarkColor}, ${config.primaryColor})`,
                    }}
                  >
                    <div className="inline-flex items-center gap-2 font-bold text-base">
                      <Award className="w-4 h-4" />
                      <span>{config.diplomaName}</span>
                    </div>
                    <p className="text-xs text-white/90 mt-0.5">{config.clubName}</p>
                  </div>
                  <div className="p-5 space-y-3 text-xs text-slate-600">
                    <div className="h-8 rounded border border-slate-200 bg-slate-50 px-3 flex items-center">
                      Evento: EVENTO SSTV 2026
                    </div>
                    <div className="h-8 rounded border border-slate-200 bg-slate-50 px-3 flex items-center">
                      Nombre y apellidos *
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="h-8 rounded border border-slate-200 bg-slate-50 px-3 flex items-center">
                        Indicativo *
                      </div>
                      <div className="h-8 rounded border border-slate-200 bg-slate-50 px-3 flex items-center">
                        Grid *
                      </div>
                    </div>
                    <div className="h-16 rounded border-2 border-dashed border-slate-200 flex items-center justify-center text-slate-400">
                      Área de carga de imagen SSTV
                    </div>
                    <div
                      className="h-9 rounded-lg text-white font-medium flex items-center justify-center"
                      style={{ backgroundColor: config.primaryColor }}
                    >
                      Enviar formulario
                    </div>
                  </div>
                </div>

                <p className="text-center text-xs text-slate-500">
                  ¿No visualizas el formulario?{' '}
                  <span className="underline font-medium" style={{ color: config.primaryColor }}>
                    Abrir formulario en una pestaña nueva
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

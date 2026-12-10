import { useState } from 'react';
import {
  DEFAULT_OPEN_SOURCE_CONFIG,
  WhiteLabelConfig,
  generateWhiteLabelCodeGs,
  generateWhiteLabelIndexHtml,
  generateInstructionsTxt,
  generateIframeSnippet,
} from './utils/templateGenerators';
import { createZipBlob, triggerFileDownload } from './utils/zipBuilder';
import { LivePreviewPanel } from './components/LivePreviewPanel';
import { FilesBundlePanel } from './components/FilesBundlePanel';
import { IframeGuidePanel } from './components/IframeGuidePanel';
import { AuditPanel } from './components/AuditPanel';
import { Download, RotateCcw, FileText } from 'lucide-react';

type ActiveSection = 'config' | 'files' | 'iframe' | 'audit';

export default function App() {
  const [config, setConfig] = useState<WhiteLabelConfig>(DEFAULT_OPEN_SOURCE_CONFIG);
  const [activeSection, setActiveSection] = useState<ActiveSection>('config');
  const [downloadedNotice, setDownloadedNotice] = useState(false);

  const updateConfig = (patch: Partial<WhiteLabelConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleResetGeneric = () => {
    setConfig(DEFAULT_OPEN_SOURCE_CONFIG);
  };

  const handleDownloadZip = () => {
    const zipBlob = createZipBlob([
      { name: 'Code.gs', content: generateWhiteLabelCodeGs(config) },
      { name: 'index.html', content: generateWhiteLabelIndexHtml(config) },
      { name: 'INSTRUCCIONES_IMPLEMENTACION.txt', content: generateInstructionsTxt(config) },
      { name: 'snippet-iframe.html', content: generateIframeSnippet(config) },
    ]);
    const slug = (config.diplomaName || 'diploma-sstv')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    triggerFileDownload(zipBlob, `${slug || 'diploma-sstv'}-kit.zip`, 'application/zip');
    setDownloadedNotice(true);
    setTimeout(() => setDownloadedNotice(false), 3000);
  };

  const handleDownloadTxt = () => {
    triggerFileDownload(
      generateInstructionsTxt(config),
      'INSTRUCCIONES_IMPLEMENTACION.txt',
      'text/plain;charset=utf-8'
    );
  };

  const navItems: { id: ActiveSection; label: string }[] = [
    { id: 'config', label: 'Configurar Marca' },
    { id: 'files', label: 'Archivos del Kit' },
    { id: 'iframe', label: 'Insertar Iframe' },
    { id: 'audit', label: 'Auditoría y Sheet' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: exactamente 3 zonas separadas por gap-8 */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('config');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            SSTV Kit Studio
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-blue-700 text-slate-900'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDownloadZip}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{downloadedNotice ? 'Kit descargado' : 'Descargar Kit (.zip)'}</span>
            </button>
          </div>
        </div>

        {/* Navegación móvil compacta */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-2 overflow-x-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                activeSection === item.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Encabezado editorial limpio sin pills ni prefijos técnicos */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Generador de Diplomas SSTV (Código Abierto)
            </h1>
            <p className="text-sm text-slate-600 mt-1.5 flex flex-wrap items-center gap-2">
              <span>4 archivos de distribución libre</span>
              <span aria-hidden="true">·</span>
              <span>Sin credenciales personales</span>
              <span aria-hidden="true">·</span>
              <span>Compatible con incrustación en iframe /exec</span>
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>Descargar Manual .txt</span>
            </button>
          </div>
        </div>

        {activeSection === 'config' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Columna izquierda: Configuración */}
            <div className="lg:col-span-5 border border-slate-200 bg-white rounded-xl p-6 space-y-6">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Parámetros del paquete
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Edita para descargar genérico o personalizado para tu radio club.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetGeneric}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restaurar genérico
                </button>
              </div>

              {/* 01. Identidad */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-900">
                  01. Identidad del diploma y club
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Nombre del diploma
                    </label>
                    <input
                      type="text"
                      value={config.diplomaName}
                      onChange={(e) => updateConfig({ diplomaName: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Club u organización
                    </label>
                    <input
                      type="text"
                      value={config.clubName}
                      onChange={(e) => updateConfig({ clubName: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Pie legal de correos
                  </label>
                  <input
                    type="text"
                    value={config.footerLegalLine}
                    onChange={(e) => updateConfig({ footerLegalLine: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Color principal
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={config.primaryColor}
                        onChange={(e) => updateConfig({ primaryColor: e.target.value })}
                        className="h-9 w-11 p-0.5 rounded border border-slate-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={config.primaryColor}
                        onChange={(e) => updateConfig({ primaryColor: e.target.value })}
                        className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Color oscuro (correos)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={config.primaryDarkColor}
                        onChange={(e) => updateConfig({ primaryDarkColor: e.target.value })}
                        className="h-9 w-11 p-0.5 rounded border border-slate-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={config.primaryDarkColor}
                        onChange={(e) => updateConfig({ primaryDarkColor: e.target.value })}
                        className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 02. Correos */}
              <div className="pt-5 border-t border-slate-100 space-y-4">
                <h3 className="text-sm font-semibold text-slate-900">
                  02. Correos y logos opcionales
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Correo del administrador
                    </label>
                    <input
                      type="text"
                      value={config.adminEmail}
                      onChange={(e) => updateConfig({ adminEmail: e.target.value })}
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Nombre del remitente
                    </label>
                    <input
                      type="text"
                      value={config.emailSenderName}
                      onChange={(e) => updateConfig({ emailSenderName: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Alias de salida Gmail (dejar vacío recomendado)
                  </label>
                  <input
                    type="text"
                    value={config.senderAliasEmail}
                    onChange={(e) => updateConfig({ senderAliasEmail: e.target.value })}
                    placeholder="Vacío = usa la cuenta de Google que ejecuta el script"
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      URL ícono cabecera (opcional)
                    </label>
                    <input
                      type="url"
                      value={config.headerIconUrl}
                      onChange={(e) => updateConfig({ headerIconUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      URL logo pie correo (opcional)
                    </label>
                    <input
                      type="url"
                      value={config.footerLogoUrl}
                      onChange={(e) => updateConfig({ footerLogoUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* 03. IDs de Google Workspace */}
              <div className="pt-5 border-t border-slate-100 space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    03. IDs de Google Drive, Sheets y Slides
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Para distribución genérica de código abierto, conserva los marcadores descriptivos.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {[
                    { key: 'registroSheetId', label: 'ID de Google Sheet (Registros)' },
                    { key: 'templateId', label: 'ID de plantilla Google Slides' },
                    { key: 'formFolderId', label: 'ID carpeta imágenes recibidas' },
                    { key: 'diplomaFolderId', label: 'ID carpeta diplomas PDF' },
                    { key: 'backupFolderId', label: 'ID carpeta respaldos anuales' },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        {field.label}
                      </label>
                      <input
                        type="text"
                        value={config[field.key as keyof WhiteLabelConfig] as string}
                        onChange={(e) =>
                          updateConfig({ [field.key]: e.target.value } as Partial<WhiteLabelConfig>)
                        }
                        className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* 04. Opciones */}
              <div className="pt-5 border-t border-slate-100 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  04. Opciones del formulario y limpieza
                </h3>
                <div className="flex flex-col gap-2.5 text-sm">
                  <label className="inline-flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.showSstvGuide}
                      onChange={(e) => updateConfig({ showSstvGuide: e.target.checked })}
                      className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                    />
                    <span className="text-xs text-slate-700">
                      Mostrar enlace "¿Cómo recibir imágenes SSTV?" en el formulario
                    </span>
                  </label>
                  <label className="inline-flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.enableAutoTranslate}
                      onChange={(e) => updateConfig({ enableAutoTranslate: e.target.checked })}
                      className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                    />
                    <span className="text-xs text-slate-700">
                      Incluir widget traductor multi-idioma (GTranslate)
                    </span>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Retención imágenes (meses)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={24}
                      value={config.imageRetentionMonths}
                      onChange={(e) =>
                        updateConfig({ imageRetentionMonths: Number(e.target.value) || 1 })
                      }
                      className="w-full px-3 py-1.5 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Retención diplomas (años)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={config.dataRetentionYears}
                      onChange={(e) =>
                        updateConfig({ dataRetentionYears: Number(e.target.value) || 1 })
                      }
                      className="w-full px-3 py-1.5 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div className="pt-1">
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    URL repositorio GitHub (botón discreto en esquina)
                  </label>
                  <input
                    type="url"
                    value={config.githubRepoUrl}
                    onChange={(e) => updateConfig({ githubRepoUrl: e.target.value })}
                    placeholder="https://github.com/iamravite/diploma-sstv"
                    className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                  />
                </div>
              </div>
            </div>

            {/* Columna derecha: Vista previa en vivo */}
            <div className="lg:col-span-7 space-y-6">
              <LivePreviewPanel config={config} />
            </div>
          </div>
        )}

        {activeSection === 'files' && <FilesBundlePanel config={config} />}

        {activeSection === 'iframe' && (
          <IframeGuidePanel config={config} onChange={updateConfig} />
        )}

        {activeSection === 'audit' && <AuditPanel config={config} />}
      </main>
    </div>
  );
}

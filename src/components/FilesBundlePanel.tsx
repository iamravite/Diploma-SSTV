import React, { useState } from 'react';
import {
  WhiteLabelConfig,
  generateWhiteLabelCodeGs,
  generateWhiteLabelIndexHtml,
  generateInstructionsTxt,
  generateIframeSnippet,
} from '../utils/templateGenerators';
import { triggerFileDownload } from '../utils/zipBuilder';
import { Copy, Check, Download, FileCode2, FileText } from 'lucide-react';

interface FilesBundlePanelProps {
  config: WhiteLabelConfig;
  initialFile?: FileKey;
}

export type FileKey = 'code' | 'html' | 'txt' | 'iframe';

export const FilesBundlePanel: React.FC<FilesBundlePanelProps> = ({
  config,
  initialFile = 'code',
}) => {
  const [activeFile, setActiveFile] = useState<FileKey>(initialFile);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const files: Record<
    FileKey,
    { filename: string; label: string; description: string; mime: string; content: string; isCode: boolean }
  > = {
    code: {
      filename: 'Code.gs',
      label: 'Code.gs (Servidor Apps Script)',
      description: 'Código backend white-label con CONFIG, BRAND, testConfiguration() y disparadores.',
      mime: 'text/plain;charset=utf-8',
      content: generateWhiteLabelCodeGs(config),
      isCode: true,
    },
    html: {
      filename: 'index.html',
      label: 'index.html (Formulario Web)',
      description: 'Formulario responsive que recibe la marca automáticamente desde Code.gs.',
      mime: 'text/html;charset=utf-8',
      content: generateWhiteLabelIndexHtml(config),
      isCode: true,
    },
    txt: {
      filename: 'INSTRUCCIONES_IMPLEMENTACION.txt',
      label: 'INSTRUCCIONES_IMPLEMENTACION.txt',
      description: 'Manual paso a paso en texto plano para implementar libremente junto al código.',
      mime: 'text/plain;charset=utf-8',
      content: generateInstructionsTxt(config),
      isCode: false,
    },
    iframe: {
      filename: 'snippet-iframe.html',
      label: 'snippet-iframe.html',
      description: 'Bloque HTML listo para insertar la URL /exec en cualquier sitio web propio.',
      mime: 'text/html;charset=utf-8',
      content: generateIframeSnippet(config),
      isCode: true,
    },
  };

  const current = files[activeFile];
  const lineCount = current.content.split('\n').length;
  const charCount = current.content.length;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.content);
      setCopiedKey(activeFile);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Fallback silencioso
    }
  };

  return (
    <div className="border border-slate-200 bg-white rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto">
          {(Object.keys(files) as FileKey[]).map((key) => {
            const f = files[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveFile(key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeFile === key
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f.isCode ? <FileCode2 className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
                {f.filename}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="text-xs text-slate-500 font-mono tabular-nums hidden sm:inline">
            {lineCount} líneas · {(charCount / 1024).toFixed(1)} KB
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            {copiedKey === activeFile ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copiedKey === activeFile ? 'Copiado' : 'Copiar contenido'}
          </button>
          <button
            type="button"
            onClick={() => triggerFileDownload(current.content, current.filename, current.mime)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Descargar {current.filename}
          </button>
        </div>
      </div>

      <div className="px-5 py-3 border-b border-slate-100 text-xs text-slate-600 flex items-center justify-between">
        <span>{current.description}</span>
      </div>

      <div className="bg-slate-950 text-slate-100 p-5 overflow-x-auto max-h-[680px] overflow-y-auto">
        <pre className="text-xs font-mono leading-relaxed whitespace-pre">
          <code>{current.content}</code>
        </pre>
      </div>
    </div>
  );
};

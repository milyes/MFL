import React, { useState } from 'react';
import { Check, Code2, Copy, Download, Eye } from 'lucide-react';
import { DOCS_SECTIONS, REPO_TREE_TEXT } from '../mcldz/docsData';

export function DocsView() {
  const [selectedDocId, setSelectedDocId] = useState(DOCS_SECTIONS[0].id);
  const [htmlViewMode, setHtmlViewMode] = useState<'source' | 'preview'>('source');
  const [copied, setCopied] = useState(false);

  const currentDoc =
    DOCS_SECTIONS.find((d) => d.id === selectedDocId) ?? DOCS_SECTIONS[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentDoc.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const mime =
      currentDoc.kind === 'html'
        ? 'text/html;charset=utf-8'
        : 'text/markdown;charset=utf-8';
    const blob = new Blob([currentDoc.content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentDoc.downloadName;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          01. Arborescence du projet MCL_MILYES
        </h2>
        <pre className="p-4 rounded-lg bg-slate-950 text-slate-200 font-mono text-xs leading-6 overflow-x-auto">
          {REPO_TREE_TEXT}
        </pre>
      </section>

      <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-1 bg-slate-50 dark:bg-slate-900/60">
          {DOCS_SECTIONS.map((doc) => (
            <button
              key={doc.id}
              type="button"
              onClick={() => {
                setSelectedDocId(doc.id);
                setCopied(false);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                selectedDocId === doc.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {doc.title}
            </button>
          ))}
        </div>

        <div className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                {currentDoc.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {currentDoc.subtitle} · {currentDoc.content.length.toLocaleString('fr-FR')} caractères
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {currentDoc.kind === 'html' && (
                <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setHtmlViewMode('source')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                      htmlViewMode === 'source'
                        ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    <span>Source</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHtmlViewMode('preview')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                      htmlViewMode === 'preview'
                        ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Aperçu</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copied ? 'Copié' : 'Copier'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E95420] hover:bg-[#d24717] text-white text-xs font-semibold cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Télécharger {currentDoc.downloadName}</span>
              </button>
            </div>
          </div>

          {currentDoc.kind === 'html' && htmlViewMode === 'preview' ? (
            <div className="h-[480px] rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
              <iframe
                title="Aperçu standalone index.html"
                srcDoc={currentDoc.content}
                sandbox="allow-scripts"
                className="w-full h-full border-0"
              />
            </div>
          ) : (
            <pre className="p-4 rounded-lg bg-slate-950 text-slate-200 font-mono text-xs leading-relaxed overflow-auto max-h-[480px] whitespace-pre-wrap">
              {currentDoc.content}
            </pre>
          )}
        </div>
      </section>
    </div>
  );
}

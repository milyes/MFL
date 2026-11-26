import React, { useState } from 'react';
import { DOCS_SECTIONS, REPO_TREE_TEXT } from '../mcldz/docsData';

export function DocsView() {
  const [selectedDocId, setSelectedDocId] = useState(DOCS_SECTIONS[0].id);
  const currentDoc =
    DOCS_SECTIONS.find((d) => d.id === selectedDocId) ?? DOCS_SECTIONS[0];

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
              onClick={() => setSelectedDocId(doc.id)}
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

        <div className="p-6 space-y-3">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              {currentDoc.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {currentDoc.subtitle}
            </p>
          </div>
          <pre className="p-4 rounded-lg bg-slate-950 text-slate-200 font-mono text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap">
            {currentDoc.content}
          </pre>
        </div>
      </section>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  Layers,
  Play,
  Server,
  X,
} from 'lucide-react';
import {
  buildBatchIndexHtml,
  buildBatchManifestJson,
  runBatchDeploy,
  type BatchDeployItem,
  type BatchDeployReport,
} from '../mcldz/batchDeploy';
import {
  MCLDZ_CONFIG,
  type BusinessCategory,
  type PersistedBuildMeta,
} from '../mcldz/config';
import { BUSINESS_IDEAS, type BusinessIdea } from '../mcldz/ideas';
import type { LogoShape } from '../mcldz/logo';

interface BatchDeployViewProps {
  defaultIncludeCib: boolean;
  defaultLogoShape: LogoShape;
  onOpenInForge: (idea: BusinessIdea) => void;
  onExportBin: (html: string) => void;
  onServerBatchSuccess: (builds: PersistedBuildMeta[]) => void;
}

export function BatchDeployView({
  defaultIncludeCib,
  defaultLogoShape,
  onOpenInForge,
  onExportBin,
  onServerBatchSuccess,
}: BatchDeployViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Toutes' | BusinessCategory>('Toutes');
  const [includeCib, setIncludeCib] = useState(defaultIncludeCib);
  const [logoShape, setLogoShape] = useState<LogoShape>(defaultLogoShape);
  const [simulateErrorTest, setSimulateErrorTest] = useState(false);
  const [previewItem, setPreviewItem] = useState<BatchDeployItem | null>(null);
  const [isServerDeploying, setIsServerDeploying] = useState(false);
  const [serverMessage, setServerMessage] = useState<string | null>(null);

  const targetIdeas = useMemo(() => {
    if (selectedCategory === 'Toutes') return BUSINESS_IDEAS;
    return BUSINESS_IDEAS.filter((idea) => idea.category === selectedCategory);
  }, [selectedCategory]);

  const [report, setReport] = useState<BatchDeployReport>(() =>
    runBatchDeploy({
      ideas: BUSINESS_IDEAS,
      includeCib: defaultIncludeCib,
      logoShape: defaultLogoShape,
    }),
  );

  const handleRunBatch = () => {
    setServerMessage(null);
    const nextReport = runBatchDeploy({
      ideas: targetIdeas,
      includeCib,
      logoShape,
      simulateInvalidId: simulateErrorTest && targetIdeas[0] ? targetIdeas[0].id : undefined,
    });
    setReport(nextReport);
  };

  const handleServerBatchDeploy = async () => {
    setIsServerDeploying(true);
    setServerMessage(null);
    try {
      const res = await fetch('/api/batch-deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: selectedCategory,
          includeCib,
          logoShape,
        }),
      });
      const data = (await res.json()) as {
        report?: BatchDeployReport;
        builds?: PersistedBuildMeta[];
        error?: string;
      };
      if (!res.ok || !data.report) {
        throw new Error(data.error || 'Échec du déploiement serveur.');
      }
      setReport(data.report);
      if (data.builds) {
        onServerBatchSuccess(data.builds);
      }
      setServerMessage(
        `${data.builds?.length ?? data.report.succeeded} site(s) écrits sur disque dans data/builds/ et manifeste enregistré.`,
      );
    } catch (err) {
      setServerMessage(err instanceof Error ? err.message : 'Erreur réseau.');
    } finally {
      setIsServerDeploying(false);
    }
  };

  const handleDownloadManifest = () => {
    const json = buildBatchManifestJson(report);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.batchId}-manifest.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadIndex = () => {
    const html = buildBatchIndexHtml(report);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `index-${report.batchId}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadSingleHtml = (item: BatchDeployItem) => {
    if (!item.html) return;
    const blob = new Blob([item.html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalBytes = useMemo(
    () => report.items.reduce((sum, i) => sum + i.htmlBytes, 0),
    [report],
  );

  return (
    <div className="space-y-6">
      {/* Batch Controls */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              01. Déploiement en lot (mcl_batch_deploy.py)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              Lot {report.batchId} · {report.succeeded}/{report.total} sites compilés ·{' '}
              {(totalBytes / 1024).toFixed(1)} Ko HTML5 · {report.totalDurationMs} ms
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadManifest}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Manifeste JSON</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadIndex}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Index HTML</span>
            </button>
            <button
              type="button"
              onClick={handleRunBatch}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Compiler ({targetIdeas.length})</span>
            </button>
            <button
              type="button"
              onClick={handleServerBatchDeploy}
              disabled={isServerDeploying}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E95420] hover:bg-[#d24717] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Server className="h-3.5 w-3.5" />
              <span>
                {isServerDeploying
                  ? 'Écriture disque...'
                  : `Déployer sur serveur (${targetIdeas.length})`}
              </span>
            </button>
          </div>
        </div>

        {serverMessage && (
          <div className="p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-300">
            {serverMessage}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(['Toutes', ...MCLDZ_CONFIG.categories] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 dark:text-slate-300">
            <select
              aria-label="Emblème SVG du lot"
              value={logoShape}
              onChange={(e) => setLogoShape(e.target.value as LogoShape)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            >
              <option value="hex-forge">Emblème Hexagone</option>
              <option value="crescent-spark">Emblème Croissant</option>
              <option value="orbit-grid">Emblème Orbite</option>
              <option value="monogram-shield">Emblème Bouclier</option>
            </select>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeCib}
                onChange={(e) => setIncludeCib(e.target.checked)}
                className="accent-[#E95420]"
              />
              <span>Widget CIB / Edahabia</span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={simulateErrorTest}
                onChange={(e) => setSimulateErrorTest(e.target.checked)}
                className="accent-[#E95420]"
              />
              <span>Tester error_handler sur 1 cible</span>
            </label>
          </div>
        </div>
      </section>

      {/* Deployed Sites Grid Table */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <th className="py-3 px-4 font-medium">Marque & Secteur</th>
              <th className="py-3 px-4 font-medium">Wilaya</th>
              <th className="py-3 px-4 font-medium">Statut</th>
              <th className="py-3 px-4 font-medium text-right">Tarif</th>
              <th className="py-3 px-4 font-medium text-right">Taille HTML</th>
              <th className="py-3 px-4 font-medium text-right">Durée</th>
              <th className="py-3 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {report.items.map((item) => {
              const sourceIdea = BUSINESS_IDEAS.find((i) => i.id === item.ideaId);
              return (
                <tr
                  key={item.ideaId}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-2.5 px-4">
                    <div className="font-medium text-slate-900 dark:text-slate-100">
                      {item.brandName}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      {item.category}
                      {item.error ? ` · ${item.error.code}` : ''}
                    </div>
                  </td>
                  <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
                    {item.wilaya}
                  </td>
                  <td className="py-2.5 px-4">
                    {item.status === 'Déployé' ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Déployé</span>
                      </span>
                    ) : (
                      <span
                        className="inline-flex items-center gap-1.5 text-red-600 dark:text-red-400 font-medium"
                        title={item.error?.message}
                      >
                        <AlertTriangle className="h-3.5 w-3.5" />
                        <span>Échec ({item.error?.code})</span>
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {item.priceDzd.toLocaleString('fr-FR')} DZD
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {item.htmlBytes.toLocaleString('fr-FR')} o
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {item.durationMs.toFixed(2)} ms
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      {item.status === 'Déployé' && (
                        <>
                          <button
                            type="button"
                            onClick={() => setPreviewItem(item)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                          >
                            <Eye className="h-3 w-3" />
                            <span>Aperçu</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadSingleHtml(item)}
                            className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                          >
                            .HTML
                          </button>
                          <button
                            type="button"
                            onClick={() => onExportBin(item.html)}
                            className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                          >
                            .BIN
                          </button>
                        </>
                      )}
                      {sourceIdea && (
                        <button
                          type="button"
                          onClick={() => onOpenInForge(sourceIdea)}
                          className="text-[#E95420] font-semibold hover:underline cursor-pointer"
                        >
                          Éditer
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {/* Error Handler Diagnostics Summary if any failure occurred */}
      {report.failed > 0 && (
        <section className="bg-white dark:bg-slate-900 border border-red-500/30 rounded-xl p-5 space-y-2">
          <h3 className="font-display text-sm font-semibold text-red-600 dark:text-red-400">
            Diagnostic error_handler.ts ({report.failed} incident(s) isolé(s))
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {report.items
              .filter((i) => i.error)
              .map((i) => (
                <div key={i.ideaId} className="py-2 space-y-0.5">
                  <div className="font-mono text-slate-900 dark:text-slate-100">
                    [{i.error!.code}] {i.brandName} — {i.error!.message}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400">
                    Conseil : {i.error!.hint}
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Sandboxed Modal Preview for any Batch Item */}
      {previewItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-5xl h-[82vh] flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {previewItem.brandName} · {previewItem.category} · {previewItem.wilaya}
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                aria-label="Fermer l’aperçu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <iframe
              title={`Aperçu batch ${previewItem.brandName}`}
              srcDoc={previewItem.html}
              sandbox="allow-scripts"
              className="flex-1 w-full border-0 bg-slate-950"
            />
          </div>
        </div>
      )}
    </div>
  );
}

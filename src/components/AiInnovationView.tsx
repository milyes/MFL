import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Cpu,
  Download,
  Eye,
  FileArchive,
  Laptop,
  Package,
  Play,
  Plus,
  Server,
  Sparkles,
  Terminal,
  Trash2,
} from 'lucide-react';
import {
  AI23N_INNOVATION_MODULES,
  buildLocalCustomModule,
  compileInnovationBundle,
  type CustomAiModuleSpec,
  type InnovationCategory,
} from '../mcldz/aiInnovationModules';
import { MCLDZ_CONFIG, type BusinessCategory, type PersistedBuildMeta } from '../mcldz/config';
import { buildAi23nExecHtml, buildPkgArchive } from '../mcldz/generator';

interface AiInnovationViewProps {
  brandName: string;
  category: BusinessCategory;
  priceDzd: number;
  wilaya: string;
  promptText: string;
  forgeHtml: string;
  geminiConfigured: boolean;
  onApplyToForge: (html: string) => void;
  onSendToStudio: (html: string) => void;
  onExportBin: (html: string) => void;
  onPublishBuild: (html: string) => Promise<PersistedBuildMeta | null>;
}

type FilterCat = 'Tous' | InnovationCategory;
type PreviewTab = 'preview' | 'code' | 'exec';

function downloadBlob(content: string | Uint8Array, filename: string, mime: string) {
  const blob =
    typeof content === 'string'
      ? new Blob([content], { type: mime })
      : new Blob([new Uint8Array(content).buffer], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AiInnovationView({
  brandName,
  category,
  priceDzd,
  wilaya,
  promptText,
  forgeHtml,
  geminiConfigured,
  onApplyToForge,
  onSendToStudio,
  onExportBin,
  onPublishBuild,
}: AiInnovationViewProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    AI23N_INNOVATION_MODULES.filter((m) => m.defaultEnabled).map((m) => m.id),
  );
  const [customModules, setCustomModules] = useState<CustomAiModuleSpec[]>([]);
  const [filterCat, setFilterCat] = useState<FilterCat>('Tous');
  const [previewTab, setPreviewTab] = useState<PreviewTab>('preview');
  const [synthMode, setSynthMode] = useState<'local' | 'gemini'>(
    geminiConfigured ? 'gemini' : 'local',
  );
  const [synthPrompt, setSynthPrompt] = useState(
    'Calculateur ROI et simulateur de conversion e-commerce pour 58 wilayas avec paiement CIB',
  );
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!statusMsg) return;
    const t = setTimeout(() => setStatusMsg(null), 2600);
    return () => clearTimeout(t);
  }, [statusMsg]);

  const compiled = useMemo(
    () =>
      compileInnovationBundle({
        baseHtml: forgeHtml,
        selectedModuleIds: selectedIds,
        customModules,
        context: {
          brandName,
          category,
          wilaya,
          priceDzd,
          promptText,
        },
      }),
    [forgeHtml, selectedIds, customModules, brandName, category, wilaya, priceDzd, promptText],
  );

  const execHtml = useMemo(
    () =>
      buildAi23nExecHtml({
        appName: 'Ubuntu Intelligence · Modules IA Innovation',
        version: MCLDZ_CONFIG.runtimeTag,
        activeBrand: brandName,
        activeCategory: category,
        activePriceDzd: priceDzd,
        promptText,
        innovationModules: [
          ...compiled.activeModules.map((m) => ({
            id: m.id,
            title: m.runtimeLabel,
            isOpen: true,
          })),
          ...customModules.map((c) => ({
            id: c.id,
            title: `${c.title} (${c.code})`,
            isOpen: true,
          })),
        ],
      }),
    [brandName, category, priceDzd, promptText, compiled.activeModules, customModules],
  );

  const visibleModules = useMemo(
    () =>
      filterCat === 'Tous'
        ? AI23N_INNOVATION_MODULES
        : AI23N_INNOVATION_MODULES.filter((m) => m.category === filterCat),
    [filterCat],
  );

  const toggleModule = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSynthesizeModule = async () => {
    setErrorMsg(null);
    const trimmed = synthPrompt.trim();
    if (!trimmed) {
      setErrorMsg('Décrivez le module IA innovation à générer.');
      return;
    }

    if (synthMode === 'local') {
      const generated = buildLocalCustomModule({
        promptText: trimmed,
        brandName,
        category,
        wilaya,
        priceDzd,
      });
      setCustomModules((prev) => [generated, ...prev]);
      setStatusMsg(`Module local « ${generated.title} » compilé et injecté dans AI23N BUILD HTML.`);
      return;
    }

    setIsSynthesizing(true);
    try {
      const res = await fetch('/api/ai-innovation/build-html', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: trimmed,
          brandName,
          category,
          wilaya,
          priceDzd,
        }),
      });
      const data = (await res.json()) as { module?: CustomAiModuleSpec; error?: string };
      if (!res.ok || !data.module) {
        throw new Error(data.error || 'Échec de synthèse Gemini.');
      }
      setCustomModules((prev) => [data.module!, ...prev]);
      setStatusMsg(
        `Module Gemini « ${data.module.title} » (score ${data.module.innovationScore}/100) injecté dans le build HTML.`,
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur lors de la synthèse Gemini.');
    } finally {
      setIsSynthesizing(false);
    }
  };

  const handleSynthKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setErrorMsg(null);
      e.currentTarget.blur();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isSynthesizing) {
        void handleSynthesizeModule();
      }
    }
  };

  const slug = (brandName || 'ai23n-innovation').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const activeTotal = compiled.activeModules.length + customModules.length;
  const compiledBytes = new TextEncoder().encode(compiled.compiledHtml).length;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        previewTab === 'exec' ? execHtml : compiled.compiledHtml,
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadHtml = () => {
    downloadBlob(compiled.compiledHtml, `${slug}-ai23n-ia.html`, 'text/html;charset=utf-8');
    setStatusMsg(`Build HTML5 ${slug}-ai23n-ia.html téléchargé.`);
  };

  const handleExportPkg = () => {
    const built = buildPkgArchive({
      brandName: brandName || 'AI23N Innovation',
      category,
      wilaya,
      priceDzd,
      prompt: `${promptText} | Modules IA: ${activeTotal}`,
      execHtml,
      forgeHtml: compiled.compiledHtml,
      version: MCLDZ_CONFIG.runtimeTag,
    });
    downloadBlob(built.bytes, `ai23n-ia-${slug}.pkg`, 'application/octet-stream');
    setStatusMsg(
      `Archive ai23n-ia-${slug}.pkg exportée (${built.bytes.length.toLocaleString('fr-FR')} octets).`,
    );
  };

  const handlePublish = async () => {
    setErrorMsg(null);
    setIsPublishing(true);
    try {
      const saved = await onPublishBuild(compiled.compiledHtml);
      if (saved) {
        setStatusMsg(`Build IA publié sur disque : ${saved.url} (${saved.htmlBytes} octets).`);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Échec de publication serveur.');
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Synthesizer Section */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              01. Modules IA Innovation · AI23N BUILD HTML
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {activeTotal} module(s) actif(s) · Bundle compilé :{' '}
              {compiledBytes.toLocaleString('fr-FR')} octets ·{' '}
              <span className="font-mono">Ctrl+Entrée</span> synthétiser
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setSynthMode('local');
                  setErrorMsg(null);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  synthMode === 'local'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Compilateur Local AI23N
              </button>
              <button
                type="button"
                onClick={() => setSynthMode('gemini')}
                className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  synthMode === 'gemini'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Sparkles className="h-3 w-3 text-[#E95420]" />
                <span>IA Gemini</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-9">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Synthétiseur de nouveau module HTML5 autonome (AI23N)
            </label>
            <textarea
              rows={2}
              value={synthPrompt}
              onChange={(e) => setSynthPrompt(e.target.value)}
              onKeyDown={handleSynthKeyDown}
              placeholder="Ex: Widget calculateur de marge livraison Yalidine + remise CIB instantanée..."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
            />
          </div>
          <div className="lg:col-span-3 flex gap-2">
            <button
              type="button"
              onClick={handleSynthesizeModule}
              disabled={isSynthesizing}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#E95420] hover:bg-[#d24717] disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              {synthMode === 'gemini' ? (
                <Sparkles className="h-3.5 w-3.5" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              <span>
                {isSynthesizing
                  ? 'Synthèse Gemini...'
                  : synthMode === 'gemini'
                    ? 'Générer Module Gemini'
                    : 'Ajouter Module Local'}
              </span>
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="px-4 py-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
            <Check className="h-3.5 w-3.5 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="px-4 py-2.5 rounded-lg border border-red-500/30 bg-red-500/10 text-xs text-red-700 dark:text-red-300">
            {errorMsg}
          </div>
        )}
      </section>

      {/* Main Split: Module Catalog (Left) + Live Build Output (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Module Catalog */}
        <section className="xl:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              02. Catalogue Modules AI23N ({selectedIds.length}/{AI23N_INNOVATION_MODULES.length})
            </h3>
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setSelectedIds(AI23N_INNOVATION_MODULES.map((m) => m.id))}
                className="text-[#E95420] hover:underline font-medium cursor-pointer"
              >
                Tout activer
              </button>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              >
                Réinitialiser
              </button>
            </div>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(['Tous', 'Noyau IA', 'Commerce DZ', 'Sécurité', 'Croissance'] as FilterCat[]).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCat(cat)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    filterCat === cat
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {cat}
                </button>
              ),
            )}
          </div>

          {/* Custom Synthesized Modules List */}
          {customModules.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Modules synthétisés ({customModules.length})
              </div>
              <div className="space-y-2">
                {customModules.map((mod) => (
                  <div
                    key={mod.id}
                    className="p-3 rounded-lg border border-[#E95420]/40 bg-[#E95420]/5 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-mono text-[#E95420] tabular-nums">
                        {mod.code} · {mod.source.toUpperCase()} · Score {mod.innovationScore}/100
                      </div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {mod.title}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        {mod.summary}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setCustomModules((prev) => prev.filter((item) => item.id !== mod.id))
                      }
                      className="p-1 text-slate-400 hover:text-red-500 cursor-pointer shrink-0"
                      aria-label={`Supprimer ${mod.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Built-in AI23N Modules */}
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {visibleModules.map((mod) => {
              const checked = selectedIds.includes(mod.id);
              return (
                <label
                  key={mod.id}
                  className="py-3 flex items-start gap-3 cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/40 px-2 rounded-lg transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleModule(mod.id)}
                    className="mt-1 rounded border-slate-300 dark:border-slate-700 accent-[#E95420]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      <span>
                        {mod.code} · {mod.category}
                      </span>
                      <span className={checked ? 'text-[#E95420] font-semibold' : ''}>
                        {checked ? 'ACTIF' : 'INACTIF'}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                      {mod.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                      {mod.summary}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </section>

        {/* Live Preview, Code & Actions */}
        <section className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setPreviewTab('preview')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  previewTab === 'preview'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Aperçu AI23N HTML</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab('code')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  previewTab === 'code'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Code Injecté</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab('exec')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  previewTab === 'exec'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>Runtime Exec ({activeTotal} IA)</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onApplyToForge(compiled.compiledHtml);
                  setStatusMsg('Modules IA Innovation appliqués à la Forge Principale.');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E95420] hover:bg-[#d24717] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Appliquer à la Forge</span>
              </button>

              <button
                type="button"
                onClick={() => onSendToStudio(compiled.compiledHtml)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Laptop className="h-3.5 w-3.5 text-[#E95420]" />
                <span>Ouvrir Studio</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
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
                onClick={handleDownloadHtml}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>.HTML</span>
              </button>

              <button
                type="button"
                onClick={() => onExportBin(compiled.compiledHtml)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileArchive className="h-3.5 w-3.5" />
                <span>.BIN</span>
              </button>

              <button
                type="button"
                onClick={handleExportPkg}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E95420]/40 bg-[#E95420]/10 hover:bg-[#E95420]/20 text-xs font-semibold text-[#E95420] dark:text-[#FF9C78] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Package className="h-3.5 w-3.5" />
                <span>.PKG</span>
              </button>

              <button
                type="button"
                onClick={handlePublish}
                disabled={isPublishing}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <Server className="h-3.5 w-3.5 text-[#E95420]" />
                <span>{isPublishing ? '...' : 'Publier'}</span>
              </button>
            </div>
          </div>

          {previewTab === 'preview' && (
            <div className="h-[640px] bg-slate-950">
              <iframe
                title="Aperçu Modules IA Innovation AI23N"
                srcDoc={compiled.compiledHtml}
                sandbox="allow-scripts"
                className="w-full h-full border-0"
              />
            </div>
          )}

          {previewTab === 'code' && (
            <div className="h-[640px] flex flex-col bg-slate-950">
              <div className="px-4 py-2 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between text-xs font-mono text-slate-400 tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Cpu className="h-3.5 w-3.5 text-[#E95420]" />
                  <span>
                    Blocs IA injectés ({activeTotal}) ·{' '}
                    {compiled.injectedSnippet.length.toLocaleString('fr-FR')} car.
                  </span>
                </span>
                <span>HTML5 + CSS3 + JS Vanilla</span>
              </div>
              <pre className="flex-1 p-4 overflow-auto text-xs font-mono text-slate-200 whitespace-pre-wrap break-words leading-relaxed">
                {compiled.injectedSnippet ||
                  '/* Aucun module IA sélectionné. Activez au moins un module dans le catalogue. */'}
              </pre>
            </div>
          )}

          {previewTab === 'exec' && (
            <div className="h-[640px] bg-slate-950">
              <iframe
                title="Runtime AI23N Exec avec Modules IA Innovation"
                srcDoc={execHtml}
                sandbox="allow-scripts"
                className="w-full h-full border-0"
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

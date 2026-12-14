import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Package,
  Pause,
  Play,
  RotateCcw,
  Server,
  Sparkles,
  Terminal,
  Trash2,
} from 'lucide-react';
import { injectAutoScrollShowScript } from '../mcldz/autoScrollShow';
import {
  CATEGORY_PROFILES,
  MCLDZ_CONFIG,
  type BusinessCategory,
  type PersistedBuildMeta,
} from '../mcldz/config';
import { runForgePipeline, type ForgeOutput } from '../mcldz/forge';
import { BUSINESS_IDEAS } from '../mcldz/ideas';
import type { LogoShape } from '../mcldz/logo';
import { WILAYAS_58 } from '../mcldz/wilayas';

interface ForgeViewProps {
  brandName: string;
  prompt: string;
  categoryOverride?: BusinessCategory;
  priceDzd: number;
  wilaya: string;
  includeCib: boolean;
  logoShape: LogoShape;
  onChangeField: (patch: {
    brandName?: string;
    prompt?: string;
    categoryOverride?: BusinessCategory;
    priceDzd?: number;
    wilaya?: string;
    includeCib?: boolean;
    logoShape?: LogoShape;
  }) => void;
  onForgeComplete: (output: ForgeOutput) => void;
  onExportBin: (html: string) => void;
  onLaunchAi23nExec: () => void;
  onLaunchPromptPkg: () => void;
  onOpenExportEditor: () => void;
  htmlOverride: string | null;
  onHtmlOverrideChange: (html: string | null) => void;
  geminiConfigured: boolean;
  persistedBuilds: PersistedBuildMeta[];
  onPublishBuild: (html: string) => Promise<PersistedBuildMeta | null>;
  onDeleteBuild: (slug: string) => Promise<void>;
}

type PreviewTab = 'preview' | 'code' | 'console';

export function ForgeView({
  brandName,
  prompt,
  categoryOverride,
  priceDzd,
  wilaya,
  includeCib,
  logoShape,
  onChangeField,
  onForgeComplete,
  onExportBin,
  onLaunchAi23nExec,
  onLaunchPromptPkg,
  onOpenExportEditor,
  htmlOverride,
  onHtmlOverrideChange,
  geminiConfigured,
  persistedBuilds,
  onPublishBuild,
  onDeleteBuild,
}: ForgeViewProps) {
  const [activeTab, setActiveTab] = useState<PreviewTab>('preview');
  const [mode, setMode] = useState<'local' | 'gemini'>(
    geminiConfigured ? 'gemini' : 'local',
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishNotice, setPublishNotice] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [cliInput, setCliInput] = useState('');
  const [cliHistory, setCliHistory] = useState<string[]>([
    'AI_AUTO.py — Noyau MCL_MILYES Mode Réel prêt. Tapez "help", "ideas", "status", "autoscrollshow" ou "forge <texte>".',
  ]);

  // AutoScroll Show State & Controls
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const consoleBottomRef = useRef<HTMLDivElement>(null);
  const [autoScrollActive, setAutoScrollActive] = useState(false);
  const [autoScrollSpeed, setAutoScrollSpeed] = useState<number>(1.2);
  const [autoScrollProgress, setAutoScrollProgress] = useState<number>(0);
  const [autoScrollDirection, setAutoScrollDirection] = useState<'down' | 'up'>('down');
  const [consoleAutoScroll, setConsoleAutoScroll] = useState(true);

  useEffect(() => {
    const handleMsg = (e: MessageEvent) => {
      if (e.data && e.data.type === 'AUTOSCROLL_SHOW_STATE') {
        setAutoScrollActive(Boolean(e.data.active));
        if (typeof e.data.progress === 'number') setAutoScrollProgress(e.data.progress);
        if (e.data.direction) setAutoScrollDirection(e.data.direction);
        if (typeof e.data.speedMultiplier === 'number') setAutoScrollSpeed(e.data.speedMultiplier);
      }
    };
    window.addEventListener('message', handleMsg);
    return () => window.removeEventListener('message', handleMsg);
  }, []);

  const sendAutoScrollCmd = (cmd: string, speedMultiplier?: number) => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        {
          type: 'AUTOSCROLL_SHOW_CMD',
          cmd,
          speedMultiplier: speedMultiplier ?? autoScrollSpeed,
        },
        '*',
      );
    } catch {}
  };

  const handleToggleAutoScroll = (forced?: boolean, speed?: number) => {
    const next = forced !== undefined ? forced : !autoScrollActive;
    setAutoScrollActive(next);
    sendAutoScrollCmd(next ? 'start' : 'pause', speed ?? autoScrollSpeed);
  };

  const localForge = useMemo(() => {
    return runForgePipeline({
      brandName,
      prompt,
      categoryOverride,
      priceDzd,
      wilaya,
      includeCib,
      logoShape,
    });
  }, [brandName, prompt, categoryOverride, priceDzd, wilaya, includeCib, logoShape]);

  const activeHtml = htmlOverride ?? localForge.html;
  const previewHtml = useMemo(() => {
    return injectAutoScrollShowScript(activeHtml, {
      enableFloatingButton: false,
    });
  }, [activeHtml]);

  const [sourceDraft, setSourceDraft] = useState<string>(activeHtml);
  const [sourceAppliedMsg, setSourceAppliedMsg] = useState<string | null>(null);

  useEffect(() => {
    setSourceDraft(activeHtml);
  }, [activeHtml]);

  useEffect(() => {
    if (consoleAutoScroll && activeTab === 'console') {
      consoleBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [cliHistory, consoleAutoScroll, activeTab]);

  const isSourceDirty = sourceDraft !== activeHtml;

  const handleRunForge = async () => {
    setApiError(null);
    if (mode === 'local') {
      onHtmlOverrideChange(null);
      const fresh = runForgePipeline({
        brandName,
        prompt,
        categoryOverride,
        priceDzd,
        wilaya,
        includeCib,
        logoShape,
      });
      onForgeComplete(fresh);
      setCliHistory((prev) => [
        ...prev,
        `[FORGE] Modèle local compilé pour "${brandName}" (${fresh.effectiveCategory}, ${fresh.html.length} octets).`,
      ]);
      return;
    }

    setIsGenerating(true);
    try {
      const res = await fetch('/api/forge/ai-html', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName,
          prompt,
          category: categoryOverride ?? localForge.effectiveCategory,
          priceDzd,
          wilaya,
          includeCib,
          logoShape,
        }),
      });
      const data = (await res.json()) as { html?: string; error?: string };
      if (!res.ok || !data.html) {
        throw new Error(data.error || 'Échec de génération serveur.');
      }
      onHtmlOverrideChange(data.html);
      onForgeComplete({ ...localForge, html: data.html });
      setCliHistory((prev) => [
        ...prev,
        `[GEMINI] Page HTML5 générée via gemini-4-hydrogen pour "${brandName}".`,
      ]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur inconnue.';
      setApiError(msg);
      setCliHistory((prev) => [...prev, `[ERREUR] ${msg}`]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadHtml = () => {
    const payload = activeTab === 'code' ? sourceDraft : activeHtml;
    const blob = new Blob([payload], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(brandName || 'projet-mcldz').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyHtml = async () => {
    try {
      const payload = activeTab === 'code' ? sourceDraft : activeHtml;
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleApplySourceDraft = () => {
    onHtmlOverrideChange(sourceDraft);
    setSourceAppliedMsg('Source HTML appliquée à l’aperçu live.');
    setTimeout(() => setSourceAppliedMsg(null), 2200);
  };

  const handleRevertSourceDraft = () => {
    setSourceDraft(activeHtml);
    setSourceAppliedMsg(null);
  };

  const handleParamsEditorKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setApiError(null);
      setPublishNotice(null);
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isGenerating) {
        void handleRunForge();
      }
    }
  };

  const handleSourceEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (isSourceDirty) {
        handleRevertSourceDraft();
      } else {
        e.currentTarget.blur();
      }
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleApplySourceDraft();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      handleDownloadHtml();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = sourceDraft.slice(0, start) + '  ' + sourceDraft.slice(end);
      setSourceDraft(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  const handlePublishServer = async () => {
    setApiError(null);
    setPublishNotice(null);
    setIsPublishing(true);
    try {
      const saved = await onPublishBuild(activeHtml);
      if (saved) {
        setPublishNotice(`Publié sur disque : ${saved.url} (${saved.htmlBytes} octets)`);
        setCliHistory((prev) => [
          ...prev,
          `[SERVEUR] Site persisté dans data/builds/${saved.slug}.html et .bin`,
        ]);
      }
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Échec de publication serveur.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleCliSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = cliInput.trim();
    if (!raw) return;
    setCliInput('');
    const lower = raw.toLowerCase();

    if (lower === 'clear') {
      setCliHistory([]);
      return;
    }
    if (lower === 'help') {
      setCliHistory((prev) => [
        ...prev,
        `mcldz:~$ ${raw}`,
        'Commandes : help, status, ideas, forge <description>, autoscrollshow, bin, clear',
      ]);
      return;
    }
    if (
      lower === 'autoscrollshow' ||
      lower === 'autoscroll' ||
      lower === 'show' ||
      lower.startsWith('autoscroll')
    ) {
      setActiveTab('preview');
      if (lower.includes('stop') || lower.includes('pause')) {
        handleToggleAutoScroll(false);
        setCliHistory((prev) => [
          ...prev,
          `mcldz:~$ ${raw}`,
          '[AUTOSCROLL SHOW] Défilement automatique mis en pause.',
        ]);
        return;
      }
      let targetSpeed = autoScrollSpeed;
      if (lower.includes('0.8x') || lower.includes('0.5x')) targetSpeed = 0.8;
      else if (lower.includes('1.5x') || lower.includes('1.2x')) targetSpeed = 1.2;
      else if (lower.includes('2x') || lower.includes('2.0x')) targetSpeed = 1.8;
      else if (lower.includes('3x') || lower.includes('2.5x')) targetSpeed = 2.5;

      setAutoScrollSpeed(targetSpeed);
      handleToggleAutoScroll(true, targetSpeed);
      setCliHistory((prev) => [
        ...prev,
        `mcldz:~$ ${raw}`,
        `[AUTOSCROLL SHOW] Mode défilement automatique cinématique ACTIVÉ (${targetSpeed}x).`,
        `[INFO] L'aperçu live défile automatiquement (avec pause de lecture en bas et en haut). Contrôles HUD disponibles sur l'aperçu.`,
      ]);
      return;
    }
    if (lower === 'status') {
      setCliHistory((prev) => [
        ...prev,
        `mcldz:~$ ${raw}`,
        `Produit: ${MCLDZ_CONFIG.product} v${MCLDZ_CONFIG.version} | Catégorie active: ${localForge.effectiveCategory} | Confiance: ${localForge.analysis.confidence}%`,
      ]);
      return;
    }
    if (lower === 'ideas') {
      const sample = BUSINESS_IDEAS.slice(0, 5)
        .map((i) => ` - [${i.category}] ${i.brandSuggestion}: ${i.title}`)
        .join('\n');
      setCliHistory((prev) => [...prev, `mcldz:~$ ${raw}`, sample]);
      return;
    }
    if (lower === 'bin') {
      onExportBin(activeHtml);
      setCliHistory((prev) => [
        ...prev,
        `mcldz:~$ ${raw}`,
        '[BIN] Archive binaire AI23N générée.',
      ]);
      return;
    }
    if (lower.startsWith('forge ')) {
      const text = raw.slice(6).trim();
      onChangeField({ prompt: text, categoryOverride: undefined });
      onHtmlOverrideChange(null);
      setCliHistory((prev) => [
        ...prev,
        `mcldz:~$ ${raw}`,
        `[FORGE] Pipeline mis à jour avec le nouveau prompt.`,
      ]);
      return;
    }
    setCliHistory((prev) => [
      ...prev,
      `mcldz:~$ ${raw}`,
      `Commande non reconnue. Tapez "help" pour la liste.`,
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Configuration Column */}
        <section
          onKeyDown={handleParamsEditorKeyDown}
          className="xl:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                01. Paramètres de génération
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Orchestrateur forge.ts · {localForge.effectiveCategory} ·{' '}
                <span className="tabular-nums">{localForge.analysis.confidence}%</span> confiance
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setMode('local');
                  setApiError(null);
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  mode === 'local'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Modèle Local
              </button>
              <button
                type="button"
                onClick={() => setMode('gemini')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  mode === 'gemini'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                IA Gemini
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Nom de marque
                </label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => {
                    onHtmlOverrideChange(null);
                    onChangeField({ brandName: e.target.value });
                  }}
                  placeholder="Ex: Atlas Craft DZ"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Wilaya / Zone
                </label>
                <select
                  aria-label="Sélectionner la wilaya"
                  value={wilaya}
                  onChange={(e) => {
                    onHtmlOverrideChange(null);
                    onChangeField({ wilaya: e.target.value });
                  }}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
                >
                  <option value="Alger · 58 Wilayas">Alger · 58 Wilayas (National)</option>
                  {WILAYAS_58.map((w) => (
                    <option key={w.code} value={w.name}>
                      {w.code} — {w.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Description du projet (analysée automatiquement)
                </label>
                <select
                  aria-label="Charger une idée exemple"
                  value=""
                  onChange={(e) => {
                    const idea = BUSINESS_IDEAS.find((i) => i.id === e.target.value);
                    if (idea) {
                      onHtmlOverrideChange(null);
                      onChangeField({
                        brandName: idea.brandSuggestion,
                        prompt: idea.pitch,
                        categoryOverride: undefined,
                        priceDzd: idea.priceDzd,
                        wilaya: idea.wilaya,
                      });
                    }
                  }}
                  className="text-xs bg-transparent text-[#E95420] font-medium cursor-pointer focus:outline-none"
                >
                  <option value="">Charger une des 20 idées...</option>
                  {BUSINESS_IDEAS.map((idea) => (
                    <option key={idea.id} value={idea.id} className="text-slate-900">
                      {idea.category} — {idea.brandSuggestion}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                rows={4}
                value={prompt}
                onChange={(e) => {
                  onHtmlOverrideChange(null);
                  onChangeField({ prompt: e.target.value, categoryOverride: undefined });
                }}
                placeholder="Décrivez votre activité, offre, livraison ou solution SaaS..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Catégorie
                </label>
                <select
                  value={categoryOverride ?? localForge.effectiveCategory}
                  onChange={(e) => {
                    onHtmlOverrideChange(null);
                    onChangeField({ categoryOverride: e.target.value as BusinessCategory });
                  }}
                  className="w-full px-2.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
                >
                  {MCLDZ_CONFIG.categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Tarif (DZD)
                </label>
                <input
                  type="number"
                  min={100}
                  max={2000000}
                  step={100}
                  value={priceDzd}
                  onChange={(e) => {
                    onHtmlOverrideChange(null);
                    onChangeField({ priceDzd: Number(e.target.value) });
                  }}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Emblème SVG
                </label>
                <select
                  value={logoShape}
                  onChange={(e) => {
                    onHtmlOverrideChange(null);
                    onChangeField({ logoShape: e.target.value as LogoShape });
                  }}
                  className="w-full px-2.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
                >
                  <option value="hex-forge">Hexagone</option>
                  <option value="crescent-spark">Croissant</option>
                  <option value="orbit-grid">Orbite</option>
                  <option value="monogram-shield">Bouclier</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeCib}
                  onChange={(e) => {
                    onHtmlOverrideChange(null);
                    onChangeField({ includeCib: e.target.checked });
                  }}
                  className="rounded border-slate-300 dark:border-slate-700 accent-[#E95420]"
                />
                <span>Inclure le widget CIB / Edahabia</span>
              </label>
              <span
                className="inline-block w-3 h-3 rounded-full"
                style={{
                  backgroundColor: CATEGORY_PROFILES[localForge.effectiveCategory].accentHex,
                }}
                title={`Couleur sectorielle ${localForge.effectiveCategory}`}
              />
            </div>

            {apiError && (
              <div className="p-3 rounded-lg border border-red-500/30 bg-red-500/10 text-xs text-red-700 dark:text-red-300">
                {apiError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleRunForge}
                disabled={isGenerating}
                title="Exécuter la compilation / génération (Ctrl+Entrée)"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#E95420] hover:bg-[#d24717] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {mode === 'gemini' ? (
                  <Sparkles className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                <span>
                  {isGenerating
                    ? 'Génération IA...'
                    : mode === 'gemini'
                      ? 'Générer (Gemini)'
                      : 'Compiler (Local)'}
                </span>
              </button>

              <button
                type="button"
                onClick={handlePublishServer}
                disabled={isPublishing}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-60 text-slate-900 dark:text-slate-100 text-sm font-semibold transition-colors cursor-pointer"
              >
                <Server className="h-4 w-4 text-[#E95420]" />
                <span>{isPublishing ? 'Publication...' : 'Publier sur serveur'}</span>
              </button>
            </div>

            {publishNotice && (
              <div className="p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-300">
                {publishNotice}
              </div>
            )}
          </div>

          {/* Pipeline Trace Divider */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Exécution du pipeline
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {localForge.steps.map((s) => (
                <div
                  key={s.step}
                  className="py-2 flex items-center justify-between gap-4 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {s.step}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 truncate">
                      {s.detail}
                    </div>
                  </div>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                    {s.durationMs} ms
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Persisted Real Builds on Disk */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Sites déployés sur disque ({persistedBuilds.length})
              </h3>
              <span className="text-[11px] font-mono text-slate-400">data/builds/</span>
            </div>
            {persistedBuilds.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-1">
                Aucun site publié sur disque pour le moment. Cliquez sur « Publier sur serveur ».
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-48 overflow-auto">
                {persistedBuilds.map((b) => (
                  <div
                    key={b.slug}
                    className="py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-slate-800 dark:text-slate-200 truncate">
                        {b.brandName}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        {b.category} · {(b.htmlBytes / 1024).toFixed(1)} Ko
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={b.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <span>Voir</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <a
                        href={b.binUrl}
                        className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-mono"
                      >
                        .bin
                      </a>
                      <button
                        type="button"
                        onClick={() => onDeleteBuild(b.slug)}
                        className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                        aria-label={`Supprimer ${b.brandName}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Right Live Output Column */}
        <section className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'preview'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Aperçu Live</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('code')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'code'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Source HTML</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('console')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'console'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>Console CLI</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('preview');
                  handleToggleAutoScroll();
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  autoScrollActive
                    ? 'border-[#E95420] bg-[#E95420] text-white shadow-md shadow-[#E95420]/30'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 hover:border-[#E95420] hover:text-[#E95420]'
                }`}
                title="Activer/Désactiver le défilement automatique cinématique (AutoScroll Show)"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>AutoScroll Show</span>
                {autoScrollActive && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-full bg-black/40 text-[10px] font-mono">
                    {autoScrollDirection === 'down' ? '↓' : '↑'} {autoScrollProgress}%
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopyHtml}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copié' : 'Copier'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadHtml}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Télécharger .HTML</span>
              </button>
              <button
                type="button"
                onClick={onOpenExportEditor}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Code2 className="h-3.5 w-3.5 text-[#E95420]" />
                <span>Export Manager Editor</span>
              </button>
              <button
                type="button"
                onClick={onLaunchPromptPkg}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E95420]/40 bg-[#E95420]/10 hover:bg-[#E95420]/20 text-xs font-semibold text-[#E95420] dark:text-[#FF9C78] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Package className="h-3.5 w-3.5" />
                <span>AI23N BUILD HTML Exec.pkg /prompt</span>
              </button>
              <button
                type="button"
                onClick={onLaunchAi23nExec}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E95420] hover:bg-[#d24717] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Lancer AI23N Build HTML Exec</span>
              </button>
            </div>
          </div>

          {activeTab === 'preview' && (
            <div className="relative bg-slate-950 h-[620px] flex flex-col overflow-hidden">
              {/* AutoScroll Show HUD overlay */}
              <div
                className={`px-4 py-2 border-b flex flex-wrap items-center justify-between gap-3 text-xs transition-colors shrink-0 ${
                  autoScrollActive
                    ? 'bg-slate-900 border-[#E95420]/50 text-white'
                    : 'bg-slate-900/90 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-block w-2.5 h-2.5 rounded-full ${
                      autoScrollActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
                    }`}
                  />
                  <span className="font-semibold text-white">AutoScroll Show :</span>
                  <span className={autoScrollActive ? 'text-[#FF9C78] font-semibold' : 'text-slate-400'}>
                    {autoScrollActive
                      ? `Défilement en cours (${autoScrollDirection === 'down' ? 'descente' : 'remontée'} · ${autoScrollProgress}%)`
                      : 'En pause (cliquez pour lancer)'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleAutoScroll()}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#E95420] hover:bg-[#d24717] text-white font-semibold text-xs cursor-pointer"
                  >
                    {autoScrollActive ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    <span>{autoScrollActive ? 'Pause' : 'Lancer Show'}</span>
                  </button>

                  <div className="flex items-center gap-1 bg-black/50 px-2 py-0.5 rounded border border-white/10">
                    <span className="text-[11px] text-slate-400">Vitesse :</span>
                    {[0.8, 1.2, 1.8, 2.5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setAutoScrollSpeed(s);
                          sendAutoScrollCmd('speed', s);
                          if (!autoScrollActive) handleToggleAutoScroll(true, s);
                        }}
                        className={`px-1.5 py-0.5 rounded text-[11px] font-mono cursor-pointer ${
                          Math.abs(autoScrollSpeed - s) < 0.1
                            ? 'bg-[#E95420] text-white font-bold'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => sendAutoScrollCmd('top')}
                    title="Revenir en haut de page"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 text-[11px] cursor-pointer"
                  >
                    <ArrowUp className="h-3 w-3" />
                    <span>Haut</span>
                  </button>
                </div>
              </div>

              <iframe
                ref={iframeRef}
                title="Aperçu généré MCL_MILYES"
                srcDoc={previewHtml}
                sandbox="allow-scripts allow-same-origin"
                className="w-full flex-1 border-0"
              />
            </div>
          )}

          {activeTab === 'code' && (
            <div className="h-[620px] flex flex-col bg-slate-950">
              <div className="px-4 py-2 border-b border-slate-800 bg-slate-900/90 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 font-mono tabular-nums text-slate-400">
                  <span>{sourceDraft.split('\n').length} lignes</span>
                  <span aria-hidden="true">·</span>
                  <span>{sourceDraft.length.toLocaleString('fr-FR')} car.</span>
                  {isSourceDirty && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#FF9C78] font-medium">Modifié</span>
                    </>
                  )}
                  {sourceAppliedMsg && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-400 font-medium">{sourceAppliedMsg}</span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline font-mono text-[11px] text-slate-500">
                    Ctrl+Entrée appliquer · Échap annuler
                  </span>
                  {isSourceDirty && (
                    <button
                      type="button"
                      onClick={handleRevertSourceDraft}
                      title="Annuler les modifications (Échap)"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-700 text-slate-300 hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Annuler</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleApplySourceDraft}
                    disabled={!isSourceDirty}
                    title="Appliquer à l’aperçu live (Ctrl+Entrée)"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#E95420] hover:bg-[#d24717] disabled:opacity-40 text-white font-semibold whitespace-nowrap cursor-pointer"
                  >
                    <Check className="h-3 w-3" />
                    <span>Appliquer</span>
                  </button>
                </div>
              </div>

              <textarea
                value={sourceDraft}
                onChange={(e) => setSourceDraft(e.target.value)}
                onKeyDown={handleSourceEditorKeyDown}
                spellCheck={false}
                aria-label="Éditeur Source HTML ForgeView"
                className="flex-1 w-full p-4 bg-slate-950 text-slate-200 font-mono text-xs leading-relaxed resize-none focus:outline-none"
              />
            </div>
          )}

          {activeTab === 'console' && (
            <div className="h-[620px] flex flex-col bg-slate-950 text-slate-100">
              <div className="px-4 py-2 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-mono">Terminal CLI embarqué</span>
                <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consoleAutoScroll}
                    onChange={(e) => setConsoleAutoScroll(e.target.checked)}
                    className="rounded border-slate-700 accent-[#E95420]"
                  />
                  <span>Auto-scroll console</span>
                </label>
              </div>
              <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-6 space-y-1.5">
                {cliHistory.map((line, i) => (
                  <div
                    key={i}
                    className={
                      line.startsWith('mcldz:~$')
                        ? 'text-[#FF9C78] font-semibold'
                        : line.startsWith('[ERREUR]')
                          ? 'text-red-400'
                          : line.startsWith('[AUTOSCROLL')
                            ? 'text-emerald-400 font-semibold'
                            : 'text-slate-300 whitespace-pre-wrap'
                    }
                  >
                    {line}
                  </div>
                ))}
                <div ref={consoleBottomRef} />
              </div>
              <form
                onSubmit={handleCliSubmit}
                className="flex items-center gap-2 px-4 py-3 border-t border-slate-800 bg-slate-900"
              >
                <span className="font-mono text-xs font-semibold text-emerald-400">
                  mcldz:~$
                </span>
                <input
                  type="text"
                  value={cliInput}
                  onChange={(e) => setCliInput(e.target.value)}
                  placeholder="Tapez help, status, ideas, autoscrollshow, forge ..., bin, clear"
                  className="flex-1 bg-transparent text-xs font-mono text-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-md bg-[#E95420] text-white text-xs font-semibold cursor-pointer"
                >
                  Exécuter
                </button>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

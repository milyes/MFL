import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Code2,
  Download,
  FileArchive,
  HardDrive,
  Package,
  Play,
  Rocket,
  RotateCcw,
  ShieldAlert,
  Terminal,
  Upload,
  Wrench,
  X,
} from 'lucide-react';
import { detectCategory } from '../mcldz/analyzer';
import { MCLDZ_CONFIG, type BusinessCategory } from '../mcldz/config';
import {
  applyExportPresetToHtml,
  EXPORT_PRESET_LIST,
  EXPORT_PRESETS,
  getExportFilenames,
  type ExportPresetId,
} from '../mcldz/exportPresets';
import {
  buildAi23nExecHtml,
  buildBinArchive,
  buildPkgArchive,
  generateTemplateHtml,
  inspectBinArchive,
  type Ai23nPkgManifest,
  type BinInspectionResult,
} from '../mcldz/generator';

export type ExportManagerTab = 'exec' | 'pkg' | 'editor' | 'binary' | 'inspect';

interface ExportManagerModalProps {
  isOpen: boolean;
  initialTab?: ExportManagerTab;
  onClose: () => void;
  brandName: string;
  category: BusinessCategory;
  priceDzd: number;
  wilaya: string;
  promptText: string;
  forgeHtml: string;
  onApplyForgeHtml?: (html: string) => void;
  onApplyPromptBuild?: (patch: {
    brandName: string;
    prompt: string;
    category: BusinessCategory;
    priceDzd: number;
    wilaya: string;
    html: string;
  }) => void;
}

function downloadBytes(bytes: Uint8Array, filename: string, mime: string) {
  const safe = new Uint8Array(bytes);
  const blob = new Blob([safe.buffer], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadText(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

interface CompiledPkgState {
  pkgFilename: string;
  bytes: Uint8Array;
  manifest: Ai23nPkgManifest;
  execHtml: string;
  forgeHtml: string;
  confidence: number;
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export function ExportManagerModal({
  isOpen,
  initialTab = 'exec',
  onClose,
  brandName,
  category,
  priceDzd,
  wilaya,
  promptText,
  forgeHtml,
  onApplyForgeHtml,
  onApplyPromptBuild,
}: ExportManagerModalProps) {
  const [tab, setTab] = useState<ExportManagerTab>(initialTab);
  const [exportPreset, setExportPreset] = useState<ExportPresetId>('production');
  const [buildNonce, setBuildNonce] = useState(0);
  const [sha256Hex, setSha256Hex] = useState<string>('Calcul...');
  const [lastActionMsg, setLastActionMsg] = useState<string | null>(null);
  const [inspectedBin, setInspectedBin] = useState<BinInspectionResult | null>(null);
  const [inspectError, setInspectError] = useState<string | null>(null);
  const [editorTarget, setEditorTarget] = useState<'forge' | 'exec'>('forge');
  const [editorDirty, setEditorDirty] = useState(false);
  const [editorCode, setEditorCode] = useState<string>(() =>
    applyExportPresetToHtml(forgeHtml, 'production', { brandName, category }),
  );
  const [pkgPromptInput, setPkgPromptInput] = useState<string>(promptText);
  const [pkgBrandInput, setPkgBrandInput] = useState<string>(brandName);
  const [pkgPreviewTarget, setPkgPreviewTarget] = useState<'exec' | 'forge'>('exec');
  const [isBuildingPkg, setIsBuildingPkg] = useState(false);
  const [compiledPkg, setCompiledPkg] = useState<CompiledPkgState | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const keyHandlerRef = useRef<(e: KeyboardEvent) => void>(() => {});

  const activePresetConfig = EXPORT_PRESETS[exportPreset];
  const slug = (brandName || 'mcldz').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const exportFilenames = useMemo(
    () => getExportFilenames(slug, exportPreset),
    [slug, exportPreset],
  );

  const configuredForgeHtml = useMemo(
    () => applyExportPresetToHtml(forgeHtml, exportPreset, { brandName, category }),
    [forgeHtml, exportPreset, brandName, category],
  );

  const execHtml = useMemo(
    () =>
      buildAi23nExecHtml({
        appName: 'Ubuntu Intelligence · MCL_MILYES',
        version: MCLDZ_CONFIG.runtimeTag,
        activeBrand: brandName,
        activeCategory: category,
        activePriceDzd: priceDzd,
        promptText,
        exportPreset,
      }),
    [brandName, category, priceDzd, promptText, exportPreset, buildNonce],
  );

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setLastActionMsg(null);
      setEditorTarget('forge');
      setEditorDirty(false);
      setEditorCode(configuredForgeHtml);
      setPkgPromptInput(promptText);
      setPkgBrandInput(brandName);
      requestAnimationFrame(() => {
        dialogRef.current?.focus({ preventScroll: true });
      });
    }
  }, [isOpen, initialTab, configuredForgeHtml, promptText, brandName]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      keyHandlerRef.current(e);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const runtimeBin = useMemo(() => buildBinArchive(execHtml), [execHtml]);
  const forgeBin = useMemo(() => buildBinArchive(configuredForgeHtml), [configuredForgeHtml]);
  const editorBin = useMemo(() => buildBinArchive(editorCode), [editorCode]);
  const editorLineCount = useMemo(() => editorCode.split('\n').length, [editorCode]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    async function computeHash() {
      if (!globalThis.crypto?.subtle) {
        setSha256Hex('Indisponible dans ce contexte');
        return;
      }
      try {
        const copy = new Uint8Array(runtimeBin);
        const digest = await crypto.subtle.digest('SHA-256', copy.buffer);
        if (!active) return;
        const hex = Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
        setSha256Hex(hex);
      } catch {
        if (active) setSha256Hex('Indisponible');
      }
    }
    computeHash();
    return () => {
      active = false;
    };
  }, [isOpen, runtimeBin]);

  if (!isOpen) return null;

  const handleSwitchExportPreset = (nextPresetId: ExportPresetId) => {
    if (nextPresetId === exportPreset) return;
    setExportPreset(nextPresetId);
    setBuildNonce((n) => n + 1);
    const nextConfig = EXPORT_PRESETS[nextPresetId];
    if (!editorDirty) {
      const nextSource =
        editorTarget === 'forge'
          ? applyExportPresetToHtml(forgeHtml, nextPresetId, { brandName, category })
          : buildAi23nExecHtml({
              appName: 'Ubuntu Intelligence · MCL_MILYES',
              version: MCLDZ_CONFIG.runtimeTag,
              activeBrand: brandName,
              activeCategory: category,
              activePriceDzd: priceDzd,
              promptText,
              exportPreset: nextPresetId,
            });
      setEditorCode(nextSource);
    }
    setLastActionMsg(
      `Configuration d’export basculée vers ${nextConfig.label} (${nextConfig.environmentTag}) — ${nextConfig.subtitle}`,
    );
  };

  const handleLaunchBuildExec = () => {
    setBuildNonce((n) => n + 1);
    setTab('exec');
    setLastActionMsg(
      `Runtime AI23N Exec [${activePresetConfig.environmentTag}] compilé (${execHtml.length.toLocaleString('fr-FR')} octets) et démarré dans le bac à sable.`,
    );
  };

  const handleExportRuntimeBin = () => {
    downloadBytes(runtimeBin, exportFilenames.runtimeBin, 'application/octet-stream');
    setLastActionMsg(
      `Archive binaire ${exportFilenames.runtimeBin} (${activePresetConfig.label}) exportée (${runtimeBin.length.toLocaleString('fr-FR')} octets).`,
    );
  };

  const handleExportForgeBin = () => {
    downloadBytes(forgeBin, exportFilenames.forgeBin, 'application/octet-stream');
    setLastActionMsg(
      `Archive binaire ${exportFilenames.forgeBin} (${activePresetConfig.label}) exportée (${forgeBin.length.toLocaleString('fr-FR')} octets).`,
    );
  };

  const handleDownloadExecHtml = () => {
    downloadText(execHtml, exportFilenames.execHtml, 'text/html;charset=utf-8');
    setLastActionMsg(
      `Fichier autonome ${exportFilenames.execHtml} (${activePresetConfig.label}) téléchargé.`,
    );
  };

  const handleInspectFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setInspectError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setInspectError('Fichier trop volumineux (limite 5 Mo).');
      return;
    }
    try {
      const buf = await file.arrayBuffer();
      const result = inspectBinArchive(new Uint8Array(buf));
      setInspectedBin(result);
    } catch {
      setInspectError('Impossible de lire le fichier binaire.');
    }
  };

  const handleSwitchEditorTarget = (target: 'forge' | 'exec') => {
    setEditorTarget(target);
    setEditorDirty(false);
    setEditorCode(target === 'forge' ? configuredForgeHtml : execHtml);
    setLastActionMsg(null);
  };

  const handleResetEditor = () => {
    setEditorDirty(false);
    setEditorCode(editorTarget === 'forge' ? configuredForgeHtml : execHtml);
    setLastActionMsg(`Source réinitialisée depuis le build ${activePresetConfig.label} actif.`);
  };

  const handleApplyEditorToForge = () => {
    if (editorTarget !== 'forge' || !onApplyForgeHtml) return;
    onApplyForgeHtml(editorCode);
    setEditorDirty(false);
    setLastActionMsg('Modifications appliquées à la Forge Principale.');
  };

  const handleExportEditorHtml = () => {
    const filename = exportFilenames.editorHtml(editorTarget);
    downloadText(editorCode, filename, 'text/html;charset=utf-8');
    setLastActionMsg(`Source HTML (${activePresetConfig.label}) exportée vers ${filename}.`);
  };

  const handleExportEditorBin = () => {
    const filename = exportFilenames.editorBin(editorTarget);
    downloadBytes(editorBin, filename, 'application/octet-stream');
    setLastActionMsg(
      `Archive binaire ${filename} (${activePresetConfig.label}) exportée (${editorBin.length.toLocaleString('fr-FR')} octets).`,
    );
  };

  const handleBuildPromptPkg = async (downloadImmediately: boolean) => {
    setIsBuildingPkg(true);
    setTab('pkg');
    const cleanPrompt =
      pkgPromptInput.trim() || 'Plateforme SaaS & commerce algérien avec paiement CIB / Edahabia';
    const cleanBrand = pkgBrandInput.trim() || brandName || 'AI23N Exec DZ';

    try {
      const res = await fetch('/prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: cleanPrompt,
          brandName: cleanBrand,
          wilaya,
          priceDzd,
          exportPreset,
        }),
      });
      if (!res.ok) throw new Error('Route /prompt indisponible');
      const data = (await res.json()) as {
        pkgFilename: string;
        pkgBase64: string;
        manifest: Ai23nPkgManifest;
        execHtml: string;
        forgeHtml: string;
        analysis?: { confidence?: number };
      };
      const bytes = base64ToUint8Array(data.pkgBase64);
      const nextState: CompiledPkgState = {
        pkgFilename: data.pkgFilename,
        bytes,
        manifest: data.manifest,
        execHtml: data.execHtml,
        forgeHtml: data.forgeHtml,
        confidence: data.analysis?.confidence ?? 85,
      };
      setCompiledPkg(nextState);
      if (downloadImmediately) {
        downloadBytes(bytes, data.pkgFilename, 'application/octet-stream');
      }
      setLastActionMsg(
        `Package /prompt [${activePresetConfig.environmentTag}] compilé : ${data.pkgFilename} (${bytes.length.toLocaleString('fr-FR')} octets · ${data.manifest.category}).`,
      );
    } catch {
      const analysis = detectCategory(cleanPrompt);
      const rawLocalForge = generateTemplateHtml({
        brandName: cleanBrand,
        headline: cleanBrand,
        description: cleanPrompt,
        category: analysis.category,
        priceDzd: priceDzd || analysis.recommendedPriceDzd,
        wilaya,
        includeCib: true,
      });
      const localForge = applyExportPresetToHtml(rawLocalForge, exportPreset, {
        brandName: cleanBrand,
        category: analysis.category,
      });
      const localExec = buildAi23nExecHtml({
        appName: 'Ubuntu Intelligence · MCL_MILYES',
        version: MCLDZ_CONFIG.runtimeTag,
        activeBrand: cleanBrand,
        activeCategory: analysis.category,
        activePriceDzd: priceDzd || analysis.recommendedPriceDzd,
        promptText: cleanPrompt,
        exportPreset,
      });
      const built = buildPkgArchive({
        brandName: cleanBrand,
        category: analysis.category,
        wilaya,
        priceDzd: priceDzd || analysis.recommendedPriceDzd,
        prompt: cleanPrompt,
        execHtml: localExec,
        forgeHtml: localForge,
        version: MCLDZ_CONFIG.runtimeTag,
        exportPreset,
      });
      const filename = getExportFilenames(
        cleanBrand.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        exportPreset,
      ).pkgArchive;
      setCompiledPkg({
        pkgFilename: filename,
        bytes: built.bytes,
        manifest: built.manifest,
        execHtml: localExec,
        forgeHtml: localForge,
        confidence: analysis.confidence,
      });
      if (downloadImmediately) {
        downloadBytes(built.bytes, filename, 'application/octet-stream');
      }
      setLastActionMsg(
        `Package /prompt [${activePresetConfig.environmentTag}] compilé localement : ${filename} (${built.bytes.length.toLocaleString('fr-FR')} octets).`,
      );
    } finally {
      setIsBuildingPkg(false);
    }
  };

  const handleEditorTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = editorCode.slice(0, start) + '  ' + editorCode.slice(end);
      setEditorCode(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  keyHandlerRef.current = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }

    const isMod = e.ctrlKey || e.metaKey;
    if (!isMod) return;

    if (e.key === 'Enter') {
      e.preventDefault();
      if (tab === 'editor') {
        if (editorTarget === 'forge' && onApplyForgeHtml) {
          handleApplyEditorToForge();
        } else {
          handleExportEditorBin();
        }
      } else if (tab === 'pkg') {
        if (e.shiftKey && compiledPkg && onApplyPromptBuild) {
          onApplyPromptBuild({
            brandName: compiledPkg.manifest.brandName,
            prompt: compiledPkg.manifest.prompt,
            category: compiledPkg.manifest.category,
            priceDzd: compiledPkg.manifest.priceDzd,
            wilaya: compiledPkg.manifest.wilaya,
            html: compiledPkg.forgeHtml,
          });
          setLastActionMsg('Build /prompt appliqué à la Forge Principale.');
        } else {
          void handleBuildPromptPkg(false);
        }
      } else if (tab === 'exec') {
        handleLaunchBuildExec();
      }
      return;
    }

    if (e.key.toLowerCase() === 's') {
      e.preventDefault();
      if (tab === 'editor') {
        if (e.shiftKey) {
          handleExportEditorBin();
        } else {
          handleExportEditorHtml();
        }
      } else if (tab === 'pkg') {
        void handleBuildPromptPkg(true);
      } else if (tab === 'exec' || tab === 'binary') {
        handleExportRuntimeBin();
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Export Manager BIN et AI23N Build HTML Exec"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-6xl h-[88vh] flex flex-col overflow-hidden shadow-2xl focus:outline-none"
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
              Export Manager BIN · AI23N Build HTML Exec
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {brandName} · {category} · Profil {activePresetConfig.label} ({activePresetConfig.environmentTag}) ·{' '}
              <span className="font-mono">Échap</span> fermer ·{' '}
              <span className="font-mono">Ctrl+Entrée</span> appliquer/compiler ·{' '}
              <span className="font-mono">Ctrl+S</span> exporter
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            title="Fermer Export Manager (Échap)"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Fermer Export Manager"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Export Configuration Preset Selector */}
        <div className="px-5 py-2.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 shrink-0">
              Profil d’export :
            </span>
            <div
              role="radiogroup"
              aria-label="Sélecteur de profil d’export"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
            >
              {EXPORT_PRESET_LIST.map((preset) => {
                const isSelected = preset.id === exportPreset;
                const Icon =
                  preset.id === 'production'
                    ? Rocket
                    : preset.id === 'staging'
                      ? Wrench
                      : HardDrive;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSwitchExportPreset(preset.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-white dark:bg-slate-950 text-[#E95420] shadow-xs font-semibold'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 min-w-0">
            <span className="font-mono text-slate-700 dark:text-slate-200 font-medium">
              {exportFilenames.runtimeBin}
            </span>
            <span aria-hidden="true">·</span>
            {activePresetConfig.capabilities.map((cap, idx) => (
              <React.Fragment key={cap}>
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span>{cap}</span>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Action Strip */}
        <div className="px-5 py-3 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLaunchBuildExec}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E95420] hover:bg-[#d24717] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Lancer AI23N Build HTML Exec</span>
            </button>

            <button
              type="button"
              onClick={() => handleBuildPromptPkg(true)}
              disabled={isBuildingPkg}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E95420]/40 bg-[#E95420]/10 hover:bg-[#E95420]/20 text-xs font-semibold text-[#E95420] dark:text-[#FF9C78] whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <Package className="h-3.5 w-3.5" />
              <span>AI23N BUILD HTML Exec.pkg /prompt</span>
            </button>

            <button
              type="button"
              onClick={handleExportRuntimeBin}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#E95420]" />
              <span>Exporter Runtime .BIN</span>
            </button>

            <button
              type="button"
              onClick={handleExportForgeBin}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
            >
              <FileArchive className="h-3.5 w-3.5" />
              <span>Exporter Forge .BIN</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadExecHtml}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Télécharger index.html</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setTab('exec')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'exec'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Runtime AI23N Exec
            </button>
            <button
              type="button"
              onClick={() => setTab('pkg')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'pkg'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              <span>Exec.pkg /prompt</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('editor')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'editor'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>Éditeur HTML/BIN</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('binary')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'binary'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Spécification .BIN
            </button>
            <button
              type="button"
              onClick={() => setTab('inspect')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'inspect'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Inspecter .BIN/.PKG
            </button>
          </div>
        </div>

        {lastActionMsg && (
          <div className="px-5 py-2 bg-emerald-500/10 border-b border-emerald-500/20 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
            <Check className="h-3.5 w-3.5 shrink-0" />
            <span>{lastActionMsg}</span>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-auto">
          {tab === 'exec' && (
            <iframe
              key={buildNonce}
              title="AI23N Build HTML Exec Runtime"
              srcDoc={execHtml}
              sandbox="allow-scripts"
              className="w-full h-full border-0 bg-slate-950"
            />
          )}

          {tab === 'pkg' && (
            <div className="h-full flex flex-col lg:grid lg:grid-cols-12 min-h-[480px] divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
              <div className="lg:col-span-5 p-5 space-y-4 overflow-y-auto bg-white dark:bg-slate-900">
                <div>
                  <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Compilateur AI23N BUILD HTML Exec.pkg /prompt
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Route serveur <code className="font-mono">/prompt</code> · Signature{' '}
                    <code className="font-mono">AI23N-PKG\0</code>
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Nom de marque / Package
                    </label>
                    <input
                      type="text"
                      value={pkgBrandInput}
                      onChange={(e) => setPkgBrandInput(e.target.value)}
                      placeholder="Ex: Atlas Craft DZ"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Instruction <span className="font-mono text-[#E95420]">/prompt</span>
                    </label>
                    <textarea
                      rows={4}
                      value={pkgPromptInput}
                      onChange={(e) => setPkgPromptInput(e.target.value)}
                      placeholder="/prompt Décrivez votre application ou service algérien..."
                      className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleBuildPromptPkg(false)}
                      disabled={isBuildingPkg}
                      title="Compiler /prompt (Ctrl+Entrée)"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E95420] hover:bg-[#d24717] text-white text-xs font-semibold whitespace-nowrap cursor-pointer disabled:opacity-60"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>{isBuildingPkg ? 'Compilation...' : 'Compiler /prompt'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBuildPromptPkg(true)}
                      disabled={isBuildingPkg}
                      title="Exporter Exec.pkg (Ctrl+S)"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer disabled:opacity-60"
                    >
                      <Download className="h-3.5 w-3.5 text-[#E95420]" />
                      <span>Exporter Exec.pkg</span>
                    </button>
                    {compiledPkg && onApplyPromptBuild && (
                      <button
                        type="button"
                        onClick={() => {
                          onApplyPromptBuild({
                            brandName: compiledPkg.manifest.brandName,
                            prompt: compiledPkg.manifest.prompt,
                            category: compiledPkg.manifest.category,
                            priceDzd: compiledPkg.manifest.priceDzd,
                            wilaya: compiledPkg.manifest.wilaya,
                            html: compiledPkg.forgeHtml,
                          });
                          setLastActionMsg('Build /prompt appliqué à la Forge Principale.');
                        }}
                        title="Appliquer à la Forge (Ctrl+Maj+Entrée)"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        <span>Appliquer à la Forge</span>
                      </button>
                    )}
                  </div>
                </div>

                {compiledPkg && (
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      Manifeste du package (.pkg)
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 font-mono tabular-nums">
                      <div className="py-1.5 flex justify-between gap-2">
                        <span className="text-slate-500">Fichier</span>
                        <span className="text-slate-900 dark:text-slate-100 truncate">
                          {compiledPkg.pkgFilename}
                        </span>
                      </div>
                      <div className="py-1.5 flex justify-between gap-2">
                        <span className="text-slate-500">Profil d’export</span>
                        <span className="text-slate-900 dark:text-slate-100">
                          {compiledPkg.manifest.environmentTag || activePresetConfig.environmentTag} ·{' '}
                          {compiledPkg.manifest.offlineSelfContained
                            ? 'Autonome hors-ligne'
                            : compiledPkg.manifest.minified
                              ? 'Minifié'
                              : 'Debug / QA'}
                        </span>
                      </div>
                      <div className="py-1.5 flex justify-between gap-2">
                        <span className="text-slate-500">Secteur détecté</span>
                        <span className="text-slate-900 dark:text-slate-100">
                          {compiledPkg.manifest.category} ({compiledPkg.confidence}%)
                        </span>
                      </div>
                      <div className="py-1.5 flex justify-between gap-2">
                        <span className="text-slate-500">Taille .pkg</span>
                        <span className="text-slate-900 dark:text-slate-100">
                          {compiledPkg.bytes.length.toLocaleString('fr-FR')} octets
                        </span>
                      </div>
                      <div className="py-1.5 flex justify-between gap-2">
                        <span className="text-slate-500">Exec / Forge</span>
                        <span className="text-slate-900 dark:text-slate-100">
                          {compiledPkg.manifest.execHtmlBytes.toLocaleString('fr-FR')} o /{' '}
                          {compiledPkg.manifest.forgeHtmlBytes.toLocaleString('fr-FR')} o
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 flex flex-col min-h-[320px] bg-slate-950">
                <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-3">
                  <span className="text-xs font-mono text-slate-300">
                    Aperçu {compiledPkg ? compiledPkg.pkgFilename : 'AI23N BUILD HTML Exec.pkg'}
                  </span>
                  <div className="flex items-center gap-1 p-0.5 bg-slate-800 rounded-md">
                    <button
                      type="button"
                      onClick={() => setPkgPreviewTarget('exec')}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded cursor-pointer ${
                        pkgPreviewTarget === 'exec'
                          ? 'bg-slate-950 text-white'
                          : 'text-slate-400'
                      }`}
                    >
                      Runtime Exec
                    </button>
                    <button
                      type="button"
                      onClick={() => setPkgPreviewTarget('forge')}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded cursor-pointer ${
                        pkgPreviewTarget === 'forge'
                          ? 'bg-slate-950 text-white'
                          : 'text-slate-400'
                      }`}
                    >
                      Page Forge
                    </button>
                  </div>
                </div>
                <iframe
                  title="Aperçu AI23N BUILD HTML Exec.pkg /prompt"
                  srcDoc={
                    compiledPkg
                      ? pkgPreviewTarget === 'exec'
                        ? compiledPkg.execHtml
                        : compiledPkg.forgeHtml
                      : execHtml
                  }
                  sandbox="allow-scripts"
                  className="flex-1 w-full h-full border-0 bg-slate-950"
                />
              </div>
            </div>
          )}

          {tab === 'editor' && (
            <div className="h-full flex flex-col min-h-[480px]">
              <div className="px-5 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                    <button
                      type="button"
                      onClick={() => handleSwitchEditorTarget('forge')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        editorTarget === 'forge'
                          ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Page Forge
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwitchEditorTarget('exec')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        editorTarget === 'exec'
                          ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Runtime AI23N Exec
                    </button>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {editorLineCount} lignes · {editorCode.length.toLocaleString('fr-FR')} car. ·{' '}
                    {editorBin.length.toLocaleString('fr-FR')} octets .BIN
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetEditor}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Réinitialiser</span>
                  </button>
                  {editorTarget === 'forge' && onApplyForgeHtml && (
                    <button
                      type="button"
                      onClick={handleApplyEditorToForge}
                      title="Appliquer à la Forge (Ctrl+Entrée)"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      <span>Appliquer à la Forge</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleExportEditorHtml}
                    title="Exporter .HTML (Ctrl+S)"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Exporter .HTML</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportEditorBin}
                    title="Compiler & Exporter .BIN (Ctrl+Maj+S)"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E95420] hover:bg-[#d24717] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    <FileArchive className="h-3.5 w-3.5" />
                    <span>Compiler & Exporter .BIN</span>
                  </button>
                </div>
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
                <div className="flex flex-col min-h-[260px] bg-slate-950">
                  <textarea
                    value={editorCode}
                    onChange={(e) => {
                      setEditorCode(e.target.value);
                      setEditorDirty(true);
                    }}
                    onKeyDown={handleEditorTextareaKeyDown}
                    spellCheck={false}
                    aria-label="Éditeur HTML Export Manager"
                    className="flex-1 w-full h-full p-4 bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed resize-none focus:outline-none"
                  />
                </div>
                <div className="flex flex-col min-h-[260px] bg-slate-950">
                  <iframe
                    title="Aperçu en direct Export Manager Editor"
                    srcDoc={editorCode}
                    sandbox="allow-scripts"
                    className="w-full h-full border-0 bg-white"
                  />
                </div>
              </div>
            </div>
          )}

          {tab === 'binary' && (
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Profil actif · En-tête magique
                  </div>
                  <div className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
                    {activePresetConfig.environmentTag} · 41 49 32 33 4E 00 02 03
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {exportFilenames.runtimeBin}
                  </div>
                  <div className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
                    {runtimeBin.length.toLocaleString('fr-FR')} octets
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {exportFilenames.forgeBin}
                  </div>
                  <div className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
                    {forgeBin.length.toLocaleString('fr-FR')} octets
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
                <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Empreinte SHA-256 ({exportFilenames.runtimeBin})
                </div>
                <div className="font-mono text-xs text-slate-900 dark:text-slate-100 break-all">
                  {sha256Hex}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <Terminal className="h-4 w-4 text-[#E95420]" />
                  <span>Source HTML5 embarquée dans AI23N Exec</span>
                </div>
                <pre className="p-4 rounded-xl bg-slate-950 text-slate-200 font-mono text-xs overflow-auto max-h-72 whitespace-pre-wrap break-words">
                  {execHtml}
                </pre>
              </div>
            </div>
          )}

          {tab === 'inspect' && (
            <div className="p-6 space-y-5">
              <div className="border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6 text-center space-y-3">
                <Upload className="h-6 w-6 mx-auto text-slate-400" />
                <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  Charger un fichier <code className="font-mono">.bin</code> ou{' '}
                  <code className="font-mono">.pkg</code> généré par AI23N / MCL_MILYES
                </div>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E95420] hover:bg-[#d24717] text-white text-xs font-semibold cursor-pointer">
                  <span>Choisir un fichier .BIN / .PKG</span>
                  <input
                    type="file"
                    accept=".bin,.pkg,application/octet-stream"
                    onChange={handleInspectFile}
                    className="hidden"
                  />
                </label>
              </div>

              {inspectError && (
                <div className="p-3 rounded-lg border border-red-500/30 bg-red-500/10 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>{inspectError}</span>
                </div>
              )}

              {inspectedBin && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">Signature</div>
                      <div className="mt-1 font-semibold flex items-center gap-1.5">
                        {inspectedBin.validMagic ? (
                          <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Valide ({inspectedBin.archiveType})
                          </span>
                        ) : (
                          <span className="text-red-600 dark:text-red-400">Non reconnue</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">En-tête Hex</div>
                      <div className="mt-1 font-mono tabular-nums">{inspectedBin.magicHex}</div>
                    </div>
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">Version</div>
                      <div className="mt-1 font-mono">{inspectedBin.versionLabel}</div>
                    </div>
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">Charge HTML</div>
                      <div className="mt-1 font-mono tabular-nums">
                        {inspectedBin.payloadBytes.toLocaleString('fr-FR')} octets
                      </div>
                    </div>
                  </div>

                  <div className="h-[340px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                    <iframe
                      title="Aperçu charge extraite du .BIN"
                      srcDoc={inspectedBin.htmlPreview}
                      sandbox="allow-scripts"
                      className="w-full h-full border-0 bg-slate-950"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

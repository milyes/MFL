import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Download,
  FileArchive,
  Play,
  ShieldAlert,
  Terminal,
  Upload,
  X,
} from 'lucide-react';
import { MCLDZ_CONFIG, type BusinessCategory } from '../mcldz/config';
import {
  buildAi23nExecHtml,
  buildBinArchive,
  inspectBinArchive,
  type BinInspectionResult,
} from '../mcldz/generator';

interface ExportManagerModalProps {
  isOpen: boolean;
  initialTab?: 'exec' | 'binary' | 'inspect';
  onClose: () => void;
  brandName: string;
  category: BusinessCategory;
  priceDzd: number;
  forgeHtml: string;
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

export function ExportManagerModal({
  isOpen,
  initialTab = 'exec',
  onClose,
  brandName,
  category,
  priceDzd,
  forgeHtml,
}: ExportManagerModalProps) {
  const [tab, setTab] = useState<'exec' | 'binary' | 'inspect'>(initialTab);
  const [buildNonce, setBuildNonce] = useState(0);
  const [sha256Hex, setSha256Hex] = useState<string>('Calcul...');
  const [lastActionMsg, setLastActionMsg] = useState<string | null>(null);
  const [inspectedBin, setInspectedBin] = useState<BinInspectionResult | null>(null);
  const [inspectError, setInspectError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setLastActionMsg(null);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const execHtml = useMemo(
    () =>
      buildAi23nExecHtml({
        appName: 'Ubuntu Intelligence · MCL_MILYES',
        version: MCLDZ_CONFIG.runtimeTag,
        activeBrand: brandName,
        activeCategory: category,
        activePriceDzd: priceDzd,
      }),
    [brandName, category, priceDzd, buildNonce],
  );

  const runtimeBin = useMemo(() => buildBinArchive(execHtml), [execHtml]);
  const forgeBin = useMemo(() => buildBinArchive(forgeHtml), [forgeHtml]);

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

  const slug = (brandName || 'mcldz').toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const handleLaunchBuildExec = () => {
    setBuildNonce((n) => n + 1);
    setTab('exec');
    setLastActionMsg(
      `Runtime AI23N Build HTML Exec compilé (${execHtml.length.toLocaleString('fr-FR')} octets) et démarré dans le bac à sable.`,
    );
  };

  const handleExportRuntimeBin = () => {
    downloadBytes(runtimeBin, 'ai23n-runtime.bin', 'application/octet-stream');
    setLastActionMsg(
      `Archive binaire ai23n-runtime.bin exportée (${runtimeBin.length.toLocaleString('fr-FR')} octets).`,
    );
  };

  const handleExportForgeBin = () => {
    downloadBytes(forgeBin, `ai23n-${slug}.bin`, 'application/octet-stream');
    setLastActionMsg(
      `Archive binaire ai23n-${slug}.bin exportée (${forgeBin.length.toLocaleString('fr-FR')} octets).`,
    );
  };

  const handleDownloadExecHtml = () => {
    downloadText(execHtml, 'ai23n-exec-build.html', 'text/html;charset=utf-8');
    setLastActionMsg('Fichier autonome ai23n-exec-build.html téléchargé.');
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

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Export Manager BIN et AI23N Build HTML Exec"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-6xl h-[88vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
              Export Manager BIN · AI23N Build HTML Exec
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {brandName} · {category} · Signature AI23N\0 v2.3
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Fermer Export Manager"
          >
            <X className="h-4 w-4" />
          </button>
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
              <span>Télécharger HTML Exec</span>
            </button>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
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
              Inspecter un .BIN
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

          {tab === 'binary' && (
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    En-tête magique (8 octets)
                  </div>
                  <div className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
                    41 49 32 33 4E 00 02 03
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Taille Runtime .BIN
                  </div>
                  <div className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
                    {runtimeBin.length.toLocaleString('fr-FR')} octets
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Taille Page Forge .BIN
                  </div>
                  <div className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
                    {forgeBin.length.toLocaleString('fr-FR')} octets
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
                <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Empreinte SHA-256 (ai23n-runtime.bin)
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
                  Charger un fichier <code className="font-mono">.bin</code> généré par AI23N / MCL_MILYES
                </div>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E95420] hover:bg-[#d24717] text-white text-xs font-semibold cursor-pointer">
                  <span>Choisir un fichier .BIN</span>
                  <input
                    type="file"
                    accept=".bin,application/octet-stream"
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
                            <CheckCircle2 className="h-3.5 w-3.5" /> Valide (AI23N)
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

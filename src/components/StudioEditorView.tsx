import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  FileArchive,
  Laptop,
  Monitor,
  Package,
  Pause,
  Play,
  RotateCcw,
  Server,
  Smartphone,
  Sparkles,
  Tablet,
} from 'lucide-react';
import { injectAutoScrollShowScript } from '../mcldz/autoScrollShow';
import { MCLDZ_CONFIG, type BusinessCategory, type PersistedBuildMeta } from '../mcldz/config';
import { buildAi23nExecHtml, buildPkgArchive } from '../mcldz/generator';

interface StudioEditorViewProps {
  brandName: string;
  category: BusinessCategory;
  priceDzd: number;
  wilaya: string;
  promptText: string;
  forgeHtml: string;
  externalSeed?: { nonce: number; html: string } | null;
  onApplyToForge: (html: string) => void;
  onExportBin: (html: string) => void;
  onPublishBuild: (html: string) => Promise<PersistedBuildMeta | null>;
}

type CodeTab = 'html' | 'css' | 'js';
type ViewportMode = 'desktop' | 'tablet' | 'mobile';
type PaneLayout = 'split' | 'code' | 'preview';

interface WebappPreset {
  id: string;
  label: string;
  html: string;
  css: string;
  js: string;
}

function downloadFile(content: string | Uint8Array, filename: string, mime: string) {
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

function buildCompiledDocument(htmlCode: string, cssCode: string, jsCode: string): string {
  const trimmedHtml = htmlCode.trim();
  const hasCss = cssCode.trim().length > 0;
  const hasJs = jsCode.trim().length > 0;
  const styleBlock = hasCss ? `<style>\n${cssCode}\n</style>` : '';
  const scriptBlock = hasJs ? `<script>\n${jsCode}\n</script>` : '';

  if (/<!doctype|<html[\s>]/i.test(trimmedHtml)) {
    let out = htmlCode;
    if (styleBlock) {
      out = /<\/head>/i.test(out)
        ? out.replace(/<\/head>/i, `${styleBlock}\n</head>`)
        : `${styleBlock}\n${out}`;
    }
    if (scriptBlock) {
      out = /<\/body>/i.test(out)
        ? out.replace(/<\/body>/i, `${scriptBlock}\n</body>`)
        : `${out}\n${scriptBlock}`;
    }
    return out;
  }

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Studio Webapp · MCL_MILYES</title>
  ${styleBlock}
</head>
<body>
${htmlCode}
${scriptBlock}
</body>
</html>`;
}

export function StudioEditorView({
  brandName,
  category,
  priceDzd,
  wilaya,
  promptText,
  forgeHtml,
  externalSeed,
  onApplyToForge,
  onExportBin,
  onPublishBuild,
}: StudioEditorViewProps) {
  const presets = useMemo<WebappPreset[]>(() => {
    const execHtml = buildAi23nExecHtml({
      appName: 'Ubuntu Intelligence · MCL_MILYES',
      version: MCLDZ_CONFIG.runtimeTag,
      activeBrand: brandName,
      activeCategory: category,
      activePriceDzd: priceDzd,
      promptText,
    });

    return [
      {
        id: 'saas-starter',
        label: 'Webapp SaaS & CIB',
        html: `<div class="app-shell">
  <header class="topbar">
    <div class="brand">${brandName || 'Studio DZ'}</div>
    <nav class="nav-links">
      <a href="#features">Modules</a>
      <a href="#pricing">Tarifs</a>
    </nav>
    <button id="ctaBtn" class="btn-primary">Activer</button>
  </header>

  <main class="hero">
    <p class="kicker">${category} · ${wilaya}</p>
    <h1>Application web autonome prête pour la production</h1>
    <p class="subtitle">Interface HTML5/CSS/JS compilée localement sans dépendances externes, avec encaissement CIB / Edahabia.</p>
    <div class="metrics">
      <div><strong>${priceDzd.toLocaleString('fr-FR')} DZD</strong><span>Forfait mensuel</span></div>
      <div><strong>58 Wilayas</strong><span>Couverture nationale</span></div>
      <div><strong id="counterVal">0</strong><span>Actions enregistrées</span></div>
    </div>
  </main>
</div>`,
        css: `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: system-ui, -apple-system, sans-serif;
  background: #090d16;
  color: #f8fafc;
  min-height: 100vh;
}
.app-shell { max-width: 960px; margin: 0 auto; padding: 24px 20px; }
.topbar {
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding-bottom: 18px; border-bottom: 1px solid rgba(255,255,255,0.1);
}
.brand { font-weight: 700; font-size: 16px; letter-spacing: -0.01em; }
.nav-links { display: flex; gap: 20px; font-size: 13px; }
.nav-links a { color: #cbd5e1; text-decoration: none; }
.btn-primary {
  padding: 8px 16px; border: 0; border-radius: 8px;
  background: #E95420; color: #fff; font-weight: 600; font-size: 13px; cursor: pointer;
}
.hero { padding: 48px 0; }
.kicker { font-size: 12px; color: #ff9c78; margin-bottom: 10px; }
h1 { font-size: clamp(26px, 4vw, 40px); line-height: 1.15; max-width: 660px; margin-bottom: 14px; }
.subtitle { color: #94a3b8; font-size: 15px; line-height: 1.6; max-width: 580px; margin-bottom: 32px; }
.metrics {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px; padding-top: 24px; border-top: 1px solid rgba(255,255,255,0.08);
}
.metrics strong { display: block; font-size: 20px; font-variant-numeric: tabular-nums; margin-bottom: 4px; }
.metrics span { font-size: 12px; color: #94a3b8; }`,
        js: `let count = 0;
const btn = document.getElementById('ctaBtn');
const val = document.getElementById('counterVal');
if (btn && val) {
  btn.addEventListener('click', () => {
    count += 1;
    val.textContent = String(count);
    btn.textContent = 'Activé (' + count + ')';
  });
}`,
      },
      {
        id: 'forge-current',
        label: 'Build Forge actif',
        html: forgeHtml,
        css: '',
        js: '',
      },
      {
        id: 'ecommerce-cart',
        label: 'Boutique DZ interactive',
        html: `<div class="store">
  <header class="store-head">
    <h1>${brandName || 'Boutique DZ'}</h1>
    <div class="cart-summary">Panier : <strong id="cartTotal">0 DZD</strong> (<span id="cartQty">0</span>)</div>
  </header>
  <section class="catalog" id="catalog"></section>
</div>`,
        css: `* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: system-ui, sans-serif; background: #0f172a; color: #f1f5f9; padding: 24px; }
.store { max-width: 880px; margin: 0 auto; }
.store-head {
  display: flex; justify-content: space-between; align-items: center; gap: 16px;
  padding-bottom: 16px; border-bottom: 1px solid rgba(255,255,255,0.1); margin-bottom: 24px;
}
.store-head h1 { font-size: 20px; }
.cart-summary { font-size: 13px; color: #cbd5e1; font-variant-numeric: tabular-nums; }
.catalog { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
.item {
  background: #1e293b; border: 1px solid rgba(255,255,255,0.08);
  border-radius: 10px; padding: 16px; display: flex; flex-direction: column; gap: 10px;
}
.item h3 { font-size: 15px; }
.price { font-family: monospace; color: #ff9c78; font-size: 14px; }
button {
  margin-top: auto; padding: 9px 14px; border: 0; border-radius: 8px;
  background: #E95420; color: #fff; font-weight: 600; font-size: 12px; cursor: pointer;
}`,
        js: `const products = [
  { name: 'Pack Pro Alger', price: ${Math.max(1200, priceDzd)} },
  { name: 'Module Livraison 58W', price: 2500 },
  { name: 'Passerelle CIB / Edahabia', price: 4900 }
];
let qty = 0; let total = 0;
const root = document.getElementById('catalog');
products.forEach((p) => {
  const card = document.createElement('article');
  card.className = 'item';
  card.innerHTML = '<h3>' + p.name + '</h3><div class="price">' + p.price.toLocaleString('fr-FR') + ' DZD</div>';
  const btn = document.createElement('button');
  btn.textContent = 'Ajouter au panier';
  btn.onclick = () => {
    qty += 1; total += p.price;
    document.getElementById('cartQty').textContent = String(qty);
    document.getElementById('cartTotal').textContent = total.toLocaleString('fr-FR') + ' DZD';
  };
  card.appendChild(btn);
  root.appendChild(card);
});`,
      },
      {
        id: 'ai23n-exec',
        label: 'Runtime AI23N Exec',
        html: execHtml,
        css: '',
        js: '',
      },
    ];
  }, [brandName, category, priceDzd, wilaya, promptText, forgeHtml]);

  const [selectedPresetId, setSelectedPresetId] = useState<string>('saas-starter');
  const [codeTab, setCodeTab] = useState<CodeTab>('html');
  const [paneLayout, setPaneLayout] = useState<PaneLayout>('split');
  const [viewport, setViewport] = useState<ViewportMode>('desktop');

  const [htmlCode, setHtmlCode] = useState<string>(presets[0].html);
  const [cssCode, setCssCode] = useState<string>(presets[0].css);
  const [jsCode, setJsCode] = useState<string>(presets[0].js);
  const [previewNonce, setPreviewNonce] = useState<number>(0);

  const [copied, setCopied] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // AutoScroll Show State in Studio
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [autoScrollActive, setAutoScrollActive] = useState(false);
  const [autoScrollSpeed, setAutoScrollSpeed] = useState<number>(1.2);
  const [autoScrollProgress, setAutoScrollProgress] = useState<number>(0);
  const [autoScrollDirection, setAutoScrollDirection] = useState<'down' | 'up'>('down');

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

  const compiledHtml = useMemo(
    () => buildCompiledDocument(htmlCode, cssCode, jsCode),
    [htmlCode, cssCode, jsCode],
  );

  const previewHtml = useMemo(() => {
    return injectAutoScrollShowScript(compiledHtml, { enableFloatingButton: false });
  }, [compiledHtml]);

  const activeBufferValue =
    codeTab === 'html' ? htmlCode : codeTab === 'css' ? cssCode : jsCode;

  const setActiveBufferValue = (next: string) => {
    if (codeTab === 'html') setHtmlCode(next);
    else if (codeTab === 'css') setCssCode(next);
    else setJsCode(next);
  };

  useEffect(() => {
    if (!statusNotice) return;
    const timer = setTimeout(() => setStatusNotice(null), 2600);
    return () => clearTimeout(timer);
  }, [statusNotice]);

  useEffect(() => {
    if (!externalSeed) return;
    setSelectedPresetId('forge-current');
    setCodeTab('html');
    setHtmlCode(externalSeed.html);
    setCssCode('');
    setJsCode('');
    setPreviewNonce((n) => n + 1);
    setStatusNotice('Build AI23N IA Innovation chargé dans le Studio.');
  }, [externalSeed]);

  const loadPreset = (presetId: string) => {
    const found = presets.find((p) => p.id === presetId);
    if (!found) return;
    setSelectedPresetId(found.id);
    setHtmlCode(found.html);
    setCssCode(found.css);
    setJsCode(found.js);
    setPreviewNonce((n) => n + 1);
    setErrorNotice(null);
    setStatusNotice(`Modèle « ${found.label} » chargé dans le Studio.`);
  };

  const handleResetToForge = () => {
    setSelectedPresetId('forge-current');
    setHtmlCode(forgeHtml);
    setCssCode('');
    setJsCode('');
    setPreviewNonce((n) => n + 1);
    setErrorNotice(null);
    setStatusNotice('Source synchronisée avec la Forge Principale.');
  };

  const handleApplyToForge = () => {
    onApplyToForge(compiledHtml);
    setPreviewNonce((n) => n + 1);
    setStatusNotice('Application compilée et appliquée à la Forge Principale.');
  };

  const handleCopyCompiled = async () => {
    try {
      await navigator.clipboard.writeText(compiledHtml);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const slug = (brandName || 'studio-webapp').toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const handleDownloadHtml = () => {
    downloadFile(compiledHtml, `${slug}-studio.html`, 'text/html;charset=utf-8');
    setStatusNotice(`Fichier ${slug}-studio.html téléchargé.`);
  };

  const handleExportPkg = () => {
    const built = buildPkgArchive({
      brandName: brandName || 'Studio Webapp',
      category,
      wilaya,
      priceDzd,
      prompt: promptText || 'Webapp générée depuis Studio Éditor',
      execHtml: compiledHtml,
      forgeHtml: compiledHtml,
      version: MCLDZ_CONFIG.runtimeTag,
    });
    downloadFile(built.bytes, `ai23n-studio-${slug}.pkg`, 'application/octet-stream');
    setStatusNotice(
      `Package ai23n-studio-${slug}.pkg exporté (${built.bytes.length.toLocaleString('fr-FR')} octets).`,
    );
  };

  const handlePublish = async () => {
    setErrorNotice(null);
    setIsPublishing(true);
    try {
      const saved = await onPublishBuild(compiledHtml);
      if (saved) {
        setStatusNotice(`Webapp publiée sur disque : ${saved.url} (${saved.htmlBytes} octets).`);
      }
    } catch (err) {
      setErrorNotice(err instanceof Error ? err.message : 'Échec de publication serveur.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = activeBufferValue.slice(0, start) + '  ' + activeBufferValue.slice(end);
      setActiveBufferValue(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleApplyToForge();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      handleDownloadHtml();
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      e.currentTarget.blur();
    }
  };

  const viewportLabel =
    viewport === 'mobile' ? '390px' : viewport === 'tablet' ? '768px' : '100%';
  const viewportWidthClass =
    viewport === 'mobile' ? 'w-[390px]' : viewport === 'tablet' ? 'w-[768px]' : 'w-full';

  const lineCount = activeBufferValue.split('\n').length;
  const compiledBytes = new TextEncoder().encode(compiledHtml).length;

  return (
    <div className="space-y-4">
      {/* Top Studio Control Header */}
      <section className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            01. Studio Éditor Webapp
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            HTML5 · CSS3 · JS · Bundle autonome : {compiledBytes.toLocaleString('fr-FR')} octets ·{' '}
            <span className="font-mono">Ctrl+Entrée</span> appliquer ·{' '}
            <span className="font-mono">Ctrl+S</span> exporter
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Charger un modèle webapp"
            value={selectedPresetId}
            onChange={(e) => loadPreset(e.target.value)}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#E95420] cursor-pointer"
          >
            {presets.map((preset) => (
              <option key={preset.id} value={preset.id}>
                Modèle : {preset.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleResetToForge}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Importer Forge</span>
          </button>

          <button
            type="button"
            onClick={handleApplyToForge}
            title="Appliquer le bundle à la Forge Principale (Ctrl+Entrée)"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E95420] hover:bg-[#d24717] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Appliquer à la Forge</span>
          </button>

          <button
            type="button"
            onClick={handlePublish}
            disabled={isPublishing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-60 text-xs font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Server className="h-3.5 w-3.5 text-[#E95420]" />
            <span>{isPublishing ? 'Publication...' : 'Publier'}</span>
          </button>
        </div>
      </section>

      {statusNotice && (
        <div className="px-4 py-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <Check className="h-3.5 w-3.5 shrink-0" />
          <span>{statusNotice}</span>
        </div>
      )}

      {errorNotice && (
        <div className="px-4 py-2.5 rounded-lg border border-red-500/30 bg-red-500/10 text-xs text-red-700 dark:text-red-300">
          {errorNotice}
        </div>
      )}

      {/* Main Split Studio Workbench */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
        {/* Workbench Toolbar */}
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/60">
          {/* File Buffer Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
            {(
              [
                { id: 'html', label: 'index.html' },
                { id: 'css', label: 'styles.css' },
                { id: 'js', label: 'app.js' },
              ] as Array<{ id: CodeTab; label: string }>
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCodeTab(item.id)}
                className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  codeTab === item.id
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Layout & Viewport Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setPaneLayout('code')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  paneLayout === 'code'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Code</span>
              </button>
              <button
                type="button"
                onClick={() => setPaneLayout('split')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  paneLayout === 'split'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Laptop className="h-3.5 w-3.5" />
                <span>Split</span>
              </button>
              <button
                type="button"
                onClick={() => setPaneLayout('preview')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  paneLayout === 'preview'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Aperçu</span>
              </button>
            </div>

            {paneLayout !== 'code' && (
              <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setViewport('desktop')}
                  title="Bureau (100%)"
                  aria-label="Aperçu bureau"
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    viewport === 'desktop'
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewport('tablet')}
                  title="Tablette (768px)"
                  aria-label="Aperçu tablette"
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    viewport === 'tablet'
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Tablet className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewport('mobile')}
                  title="Mobile (390px)"
                  aria-label="Aperçu mobile"
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    viewport === 'mobile'
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleCopyCompiled}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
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
              title="Télécharger HTML5 autonome (Ctrl+S)"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>.HTML</span>
            </button>

            <button
              type="button"
              onClick={() => onExportBin(compiledHtml)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileArchive className="h-3.5 w-3.5" />
              <span>.BIN</span>
            </button>

            <button
              type="button"
              onClick={handleExportPkg}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E95420]/40 bg-[#E95420]/10 hover:bg-[#E95420]/20 text-xs font-semibold text-[#E95420] dark:text-[#FF9C78] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Package className="h-3.5 w-3.5" />
              <span>.PKG</span>
            </button>
          </div>
        </div>

        {/* Editor & Preview Split Surface */}
        <div
          className={`h-[640px] grid divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800 ${
            paneLayout === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {paneLayout !== 'preview' && (
            <div className="flex flex-col min-h-0 bg-slate-950">
              <div className="px-4 py-2 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400 tabular-nums">
                <span>
                  {codeTab === 'html'
                    ? 'index.html'
                    : codeTab === 'css'
                      ? 'styles.css'
                      : 'app.js'}{' '}
                  · {lineCount} lignes · {activeBufferValue.length.toLocaleString('fr-FR')} car.
                </span>
                <span className="text-slate-500">Tab indenter · Échap quitter focus</span>
              </div>
              <textarea
                value={activeBufferValue}
                onChange={(e) => setActiveBufferValue(e.target.value)}
                onKeyDown={handleEditorKeyDown}
                spellCheck={false}
                aria-label={`Éditeur Studio ${codeTab}`}
                className="flex-1 w-full p-4 bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed resize-none focus:outline-none"
              />
            </div>
          )}

          {paneLayout !== 'code' && (
            <div className="flex flex-col min-h-0 bg-slate-100 dark:bg-slate-950 relative">
              <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    Aperçu live · {viewportLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleAutoScroll()}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-all cursor-pointer ${
                      autoScrollActive
                        ? 'bg-[#E95420] text-white shadow-sm'
                        : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:border-[#E95420]'
                    }`}
                    title="Activer le défilement automatique cinématique (AutoScroll Show)"
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>AutoScroll Show</span>
                    {autoScrollActive && (
                      <span className="text-[10px] opacity-90">
                        {autoScrollDirection === 'down' ? '↓' : '↑'} {autoScrollProgress}%
                      </span>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewNonce((n) => n + 1)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#E95420] cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Recharger</span>
                  </button>
                </div>
              </div>

              {autoScrollActive && (
                <div className="px-4 py-1.5 bg-slate-900 border-b border-[#E95420]/40 text-white flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="font-semibold text-white">AutoScroll Show Actif</span>
                    <span className="text-slate-400 text-[11px]">
                      ({autoScrollDirection === 'down' ? 'descente' : 'remontée'} · {autoScrollProgress}%)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleAutoScroll()}
                      className="px-2 py-0.5 rounded bg-[#E95420] hover:bg-[#d24717] text-white text-[11px] font-semibold cursor-pointer"
                    >
                      {autoScrollActive ? 'Pause' : 'Reprendre'}
                    </button>
                    <div className="flex items-center gap-1 bg-black/40 px-1 py-0.5 rounded border border-white/10 text-[11px]">
                      {[0.8, 1.2, 1.8, 2.5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => {
                            setAutoScrollSpeed(s);
                            sendAutoScrollCmd('speed', s);
                          }}
                          className={`px-1 rounded cursor-pointer ${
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
                      className="p-1 rounded text-slate-300 hover:text-white cursor-pointer"
                      title="Haut de page"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              )}

              <div className="flex-1 min-h-0 overflow-auto flex justify-center p-2 sm:p-3">
                <iframe
                  ref={iframeRef}
                  key={previewNonce}
                  title="Aperçu live Studio Éditor Webapp"
                  srcDoc={previewHtml}
                  sandbox="allow-scripts allow-same-origin"
                  className={`${viewportWidthClass} h-full max-w-full border border-slate-200 dark:border-slate-800 rounded-lg bg-white transition-all duration-200`}
                />
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

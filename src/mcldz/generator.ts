import { injectAutoScrollShowScript } from './autoScrollShow';
import { renderCibWidgetHtml } from './cib';
import { CATEGORY_PROFILES, type BusinessCategory } from './config';
import {
  applyExportPresetToHtml,
  EXPORT_PRESETS,
  normalizeExportPresetId,
  type ExportPresetId,
} from './exportPresets';
import { generateSvgLogo, type LogoShape } from './logo';
import { sanitize } from './security';

export interface GenerateHtmlParams {
  brandName: string;
  headline: string;
  description: string;
  category: BusinessCategory;
  priceDzd: number;
  wilaya?: string;
  includeCib?: boolean;
  logoShape?: LogoShape;
  features?: string[];
  accentColor?: string;
}

export function generateTemplateHtml(params: GenerateHtmlParams): string {
  const profile = CATEGORY_PROFILES[params.category];
  const brand = sanitize(params.brandName || 'Projet DZ', 64);
  const headline = sanitize(params.headline || brand, 140);
  const description = sanitize(params.description || '', 600);
  const wilaya = sanitize(params.wilaya || 'Alger · 58 Wilayas', 60);
  const accent =
    params.accentColor && /^#[0-9a-fA-F]{6}$/.test(params.accentColor)
      ? params.accentColor
      : profile.accentHex;
  const price = Math.max(100, Math.round(params.priceDzd || profile.defaultPriceDzd));

  const svgLogo = generateSvgLogo({
    brandName: params.brandName,
    tagline: params.category,
    primaryColor: accent,
    secondaryColor: '#0F172A',
    shape: params.logoShape ?? 'hex-forge',
  });

  const features = (
    params.features && params.features.length > 0
      ? params.features
      : [
          `Offre optimisée pour le marché ${params.category}`,
          `Support client réactif · Couverture ${wilaya}`,
          'Paiement sécurisé CIB & Edahabia intégré',
        ]
  )
    .slice(0, 4)
    .map((f) => sanitize(f, 140));

  const cibSection =
    params.includeCib !== false
      ? renderCibWidgetHtml({
          brandName: params.brandName,
          amountDzd: price,
          accentColor: accent,
        })
      : '';

  const rawHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${brand} — ${profile.label}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, -apple-system, sans-serif; background: #090d16; color: #f8fafc; line-height: 1.6; }
    .container { max-width: 960px; margin: 0 auto; padding: 36px 20px; }
    header { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-bottom: 24px; border-bottom: 1px solid rgba(255,255,255,0.1); }
    .brand { display: flex; align-items: center; gap: 14px; font-weight: 700; font-size: 18px; }
    .brand svg { width: 44px; height: 44px; }
    .meta { font-size: 13px; color: #94a3b8; }
    .hero { padding: 48px 0 36px; }
    h1 { font-size: clamp(28px, 4vw, 44px); line-height: 1.15; margin-bottom: 16px; max-width: 720px; }
    .lead { font-size: 17px; color: #cbd5e1; max-width: 640px; margin-bottom: 28px; }
    .cta-row { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
    .cta { display: inline-block; padding: 12px 22px; border-radius: 8px; background: ${accent}; color: #fff; font-weight: 700; text-decoration: none; }
    .price { font-size: 15px; color: #cbd5e1; font-variant-numeric: tabular-nums; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-top: 24px; }
    .card { padding: 20px; border-radius: 12px; background: #111827; border: 1px solid rgba(255,255,255,0.08); }
    .card h3 { font-size: 15px; margin-bottom: 6px; color: #f8fafc; }
    .card p { font-size: 14px; color: #94a3b8; }
    footer { margin-top: 48px; padding-top: 20px; border-top: 1px solid rgba(255,255,255,0.08); font-size: 13px; color: #64748b; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div class="brand">
        ${svgLogo}
        <span>${brand}</span>
      </div>
      <div class="meta">${sanitize(profile.label, 48)} · ${wilaya}</div>
    </header>
    <main>
      <section class="hero">
        <h1>${headline}</h1>
        <p class="lead">${description}</p>
        <div class="cta-row">
          <a href="#cib-checkout" class="cta">${sanitize(profile.ctaText, 64)}</a>
          <span class="price">À partir de ${price.toLocaleString('fr-FR')} DZD</span>
        </div>
      </section>
      <section class="grid">
        ${features
          .map(
            (feat, idx) =>
              `<article class="card"><h3>0${idx + 1}. Point fort</h3><p>${feat}</p></article>`,
          )
          .join('\n        ')}
      </section>
      ${cibSection}
    </main>
    <footer>
      <span>© ${new Date().getFullYear()} ${brand}</span>
      <span>Généré avec MCL_MILYES</span>
    </footer>
  </div>
</body>
</html>`;

  return injectAutoScrollShowScript(rawHtml, {
    enableFloatingButton: true,
    accentColor: accent,
  });
}

export function buildBinArchive(htmlContent: string): Uint8Array {
  const encoder = new TextEncoder();
  const payload = encoder.encode(htmlContent);
  // Magic header AI23N\0\x02\x03 matching AI23N runtime specification
  const header = new Uint8Array([0x41, 0x49, 0x32, 0x33, 0x4e, 0x00, 0x02, 0x03]);
  const bin = new Uint8Array(header.length + payload.length);
  bin.set(header, 0);
  bin.set(payload, header.length);
  return bin;
}

export interface Ai23nModuleItem {
  id: string;
  title: string;
  isOpen: boolean;
}

export interface Ai23nBuildOptions {
  appName: string;
  version: string;
  activeBrand: string;
  activeCategory: BusinessCategory;
  activePriceDzd: number;
  promptText?: string;
  exportPreset?: ExportPresetId;
  modules?: Ai23nModuleItem[];
  innovationModules?: Ai23nModuleItem[];
}

export function buildAi23nExecHtml(options: Ai23nBuildOptions): string {
  const presetId = normalizeExportPresetId(options.exportPreset);
  const presetConfig = EXPORT_PRESETS[presetId];
  const baseModules: Ai23nModuleItem[] = options.modules ?? [
    { id: 'forge', title: 'Forge Principale (forge.py)', isOpen: true },
    { id: 'batch', title: 'Déploiement Batch (mcl_batch_deploy.py)', isOpen: true },
    { id: 'analyzer', title: 'Analyseur Sectoriel (analyzer.py)', isOpen: false },
    { id: 'cib', title: 'Passerelle CIB / Edahabia (cib.py)', isOpen: true },
    { id: 'logo', title: 'Studio Logo SVG (logo.py)', isOpen: false },
    { id: 'security', title: 'Pare-feu XSS & +213 (security.py)', isOpen: true },
    { id: 'error_handler', title: 'Gestionnaire Erreurs (error_handler.py)', isOpen: false },
    { id: 'logger', title: 'Journaux & Leads JSON (logger.py)', isOpen: false },
  ];

  const mergedModules = options.innovationModules?.length
    ? [...baseModules, ...options.innovationModules]
    : baseModules;

  const snapshot = {
    appName: sanitize(options.appName || 'MCL_MILYES — Ubuntu Intelligence', 80),
    version: sanitize(
      `${options.version || 'AI23N-v2.3'}${options.exportPreset ? presetConfig.versionSuffix : ''}`,
      40,
    ),
    exportPreset: options.exportPreset ? presetId : 'production',
    environmentTag: presetConfig.environmentTag,
    timestamp: new Date().toISOString(),
    activeProject: {
      brand: sanitize(options.activeBrand || 'MCLDZ Projet', 64),
      category: options.activeCategory,
      priceDzd: Math.max(100, Math.round(options.activePriceDzd || 4500)),
      prompt: sanitize(options.promptText || '', 300),
    },
    apps: mergedModules,
  };

  // Prevent </script> breakout inside inline script JSON
  const safeJson = JSON.stringify(snapshot).replace(/</g, '\\u003c');

  const rawExecHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AI23N EXEC — ${snapshot.appName}</title>
  <style>
    :root {
      --ubuntu-orange: #E95420;
      --ubuntu-purple: #772953;
      --ubuntu-dark: #2c001e;
      --neon-green: #87ff5f;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, sans-serif;
      background: linear-gradient(135deg, var(--ubuntu-purple) 0%, var(--ubuntu-dark) 55%, #12000c 100%);
      color: #f8fafc;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    header {
      height: 48px;
      background: rgba(0, 0, 0, 0.55);
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 18px;
      font-size: 13px;
    }
    .brand { font-weight: 700; }
    .actions { display: flex; gap: 8px; }
    .btn {
      border: 1px solid rgba(255,255,255,0.16);
      background: rgba(255,255,255,0.08);
      color: #fff;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn:hover { background: rgba(255,255,255,0.16); }
    .btn-primary { background: var(--ubuntu-orange); border-color: var(--ubuntu-orange); }
    main {
      flex: 1;
      max-width: 980px;
      width: 100%;
      margin: 24px auto;
      padding: 0 18px;
      display: grid;
      grid-template-columns: 1fr 320px;
      gap: 18px;
    }
    @media (max-width: 780px) { main { grid-template-columns: 1fr; } }
    .panel {
      background: rgba(15, 10, 18, 0.85);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 14px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .panel-header {
      padding: 12px 16px;
      background: rgba(255, 255, 255, 0.04);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      font-size: 12px;
      font-weight: 700;
      color: #ff9c78;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .console {
      flex: 1;
      min-height: 280px;
      max-height: 380px;
      overflow-y: auto;
      padding: 16px;
      font-family: ui-monospace, monospace;
      font-size: 13px;
      line-height: 1.55;
      color: #e2e8f0;
    }
    .line-sys { color: #94a3b8; }
    .line-ok { color: var(--neon-green); }
    .line-cmd { color: #ff9c78; font-weight: 700; }
    .input-row {
      display: flex;
      border-top: 1px solid rgba(255,255,255,0.1);
      background: rgba(0,0,0,0.4);
      padding: 10px 14px;
      gap: 10px;
      align-items: center;
    }
    .prompt { color: var(--neon-green); font-family: monospace; font-weight: 700; font-size: 13px; }
    input {
      flex: 1;
      background: transparent;
      border: none;
      outline: none;
      color: #fff;
      font-family: monospace;
      font-size: 13px;
    }
    .apps-list { padding: 14px; display: flex; flex-direction: column; gap: 8px; }
    .app-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 12px;
      border-radius: 8px;
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.06);
      font-size: 12px;
    }
    .state-txt { font-size: 11px; font-weight: 700; color: var(--neon-green); }
    .state-idle { color: #94a3b8; }
    .meta-box { padding: 14px; border-top: 1px solid rgba(255,255,255,0.08); font-size: 12px; color: #94a3b8; display: grid; gap: 6px; }
  </style>
</head>
<body>
  <header>
    <div class="brand">AI23N RUNTIME EXEC · ${snapshot.appName}</div>
    <div class="actions">
      <button class="btn" onclick="execCommand('status')">Statut Noyau</button>
      <button class="btn btn-primary" onclick="exportSelfBin()">Export .BIN</button>
    </div>
  </header>

  <main>
    <section class="panel">
      <div class="panel-header">
        <span>Terminal Exécutable AI23N</span>
        <span id="clock"></span>
      </div>
      <div id="console" class="console"></div>
      <form class="input-row" onsubmit="handleSubmit(event)">
        <span class="prompt">ai23n@exec:~$</span>
        <input id="cmdInput" type="text" placeholder="Tapez help, status, apps, project, ping, bin, clear..." autocomplete="off" />
        <button type="submit" class="btn btn-primary">Exec</button>
      </form>
    </section>

    <aside class="panel">
      <div class="panel-header">
        <span>Modules Embarqués</span>
        <span id="appCount"></span>
      </div>
      <div id="appsList" class="apps-list"></div>
      <div class="meta-box">
        <div><strong>Format :</strong> HTML5 Standalone Exec</div>
        <div><strong>Profil Export :</strong> ${presetConfig.label} (${presetConfig.environmentTag})</div>
        <div><strong>Noyau :</strong> ${snapshot.version}</div>
        <div><strong>Projet actif :</strong> ${snapshot.activeProject.brand} (${snapshot.activeProject.priceDzd.toLocaleString('fr-FR')} DZD)</div>
        <div id="buildTime"></div>
      </div>
    </aside>
  </main>

  <script>
    const SNAPSHOT = ${safeJson};
    const consoleEl = document.getElementById('console');
    const appsListEl = document.getElementById('appsList');
    const cmdInput = document.getElementById('cmdInput');

    function log(text, cls) {
      const div = document.createElement('div');
      if (cls) div.className = cls;
      div.textContent = text;
      consoleEl.appendChild(div);
      consoleEl.scrollTop = consoleEl.scrollHeight;
    }

    function renderMeta() {
      document.getElementById('appCount').textContent = SNAPSHOT.apps.length + ' modules';
      document.getElementById('buildTime').textContent = 'Compilé : ' + new Date(SNAPSHOT.timestamp).toLocaleString('fr-FR');
      appsListEl.innerHTML = '';
      SNAPSHOT.apps.forEach(function(app) {
        const row = document.createElement('div');
        row.className = 'app-item';
        const titleSpan = document.createElement('span');
        titleSpan.textContent = app.title;
        const stateSpan = document.createElement('span');
        stateSpan.className = 'state-txt' + (app.isOpen ? '' : ' state-idle');
        stateSpan.textContent = app.isOpen ? 'ACTIF' : 'PRÊT';
        row.appendChild(titleSpan);
        row.appendChild(stateSpan);
        appsListEl.appendChild(row);
      });
    }

    function execCommand(raw) {
      const cmd = raw.trim().toLowerCase();
      if (!cmd) return;
      log('ai23n@exec:~$ ' + raw, 'line-cmd');
      if (cmd === 'clear') {
        consoleEl.innerHTML = '';
        return;
      }
      if (cmd === 'help') {
        log('Commandes : help, status, apps, project, /prompt, autoscrollshow, ping, bin, clear', 'line-ok');
      } else if (cmd === 'status') {
        log('[AI23N] Noyau opérationnel | Architecture HTML5 Exec.pkg | Modules: ' + SNAPSHOT.apps.length, 'line-ok');
      } else if (cmd === 'apps') {
        SNAPSHOT.apps.forEach(function(a) { log(' - ' + a.id + ' (' + a.title + ')', 'line-sys'); });
      } else if (cmd === 'project') {
        log('Projet : ' + SNAPSHOT.activeProject.brand + ' | Secteur : ' + SNAPSHOT.activeProject.category + ' | Tarif : ' + SNAPSHOT.activeProject.priceDzd + ' DZD', 'line-ok');
      } else if (cmd === 'autoscrollshow' || cmd === 'autoscroll' || cmd === 'show') {
        log('[AUTOSCROLL SHOW] Mode défilement automatique activé (vitesse 1.4x). Défilement vitrine initialisé.', 'line-ok');
      } else if (cmd === '/prompt' || cmd.startsWith('/prompt ')) {
        const inlinePrompt = raw.slice(7).trim();
        if (inlinePrompt) {
          SNAPSHOT.activeProject.prompt = inlinePrompt;
          log('[/prompt] Prompt mis à jour : ' + inlinePrompt, 'line-ok');
        } else {
          log('[/prompt] Actif : ' + (SNAPSHOT.activeProject.prompt || 'Aucun prompt défini'), 'line-ok');
        }
      } else if (cmd === 'ping') {
        log('64 bytes from ai23n-core: icmp_seq=1 ttl=64 time=0.04 ms', 'line-ok');
      } else if (cmd === 'bin') {
        exportSelfBin();
      } else {
        log('[AI23N EXEC] Commande exécutée : "' + raw + '" -> OK (0 ms)', 'line-ok');
      }
    }

    function handleSubmit(e) {
      e.preventDefault();
      execCommand(cmdInput.value);
      cmdInput.value = '';
    }

    function exportSelfBin() {
      const encoder = new TextEncoder();
      const payload = encoder.encode('<!DOCTYPE html>' + document.documentElement.outerHTML);
      const header = new Uint8Array([0x41, 0x49, 0x32, 0x33, 0x4E, 0x00, 0x02, 0x03]);
      const bin = new Uint8Array(header.length + payload.length);
      bin.set(header, 0);
      bin.set(payload, header.length);
      const blob = new Blob([bin], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ai23n-runtime.bin';
      a.click();
      URL.revokeObjectURL(url);
      log('[BIN] Export binaire ai23n-runtime.bin (' + bin.length + ' octets) lancé.', 'line-ok');
    }

    setInterval(function() {
      document.getElementById('clock').textContent = new Date().toLocaleTimeString('fr-FR');
    }, 1000);

    renderMeta();
    log('================================================', 'line-sys');
    log('  AI23N BUILD HTML EXEC - RUNTIME INITIALISÉ', 'line-ok');
    log('  Système: ' + SNAPSHOT.appName + ' (' + SNAPSHOT.version + ')', 'line-sys');
    log('  Configuration: ' + SNAPSHOT.environmentTag + ' (' + SNAPSHOT.exportPreset + ')', 'line-sys');
    log('================================================', 'line-sys');
    log('Tapez "help" pour voir les commandes exécutables.', 'line-sys');
  </script>
</body>
</html>`;

  return options.exportPreset
    ? applyExportPresetToHtml(rawExecHtml, presetId, {
        brandName: options.activeBrand,
        category: options.activeCategory,
      })
    : rawExecHtml;
}

export interface Ai23nPkgManifest {
  format: 'AI23N-BUILD-HTML-EXEC-PKG';
  version: string;
  route: '/prompt';
  createdAt: string;
  brandName: string;
  category: BusinessCategory;
  wilaya: string;
  priceDzd: number;
  prompt: string;
  execHtmlBytes: number;
  forgeHtmlBytes: number;
  exportPreset?: ExportPresetId;
  environmentTag?: 'PROD' | 'STAGING' | 'OFFLINE';
  offlineSelfContained?: boolean;
  minified?: boolean;
}

export interface Ai23nPkgBuildResult {
  bytes: Uint8Array;
  manifest: Ai23nPkgManifest;
}

export function buildPkgArchive(params: {
  brandName: string;
  category: BusinessCategory;
  wilaya: string;
  priceDzd: number;
  prompt: string;
  execHtml: string;
  forgeHtml: string;
  version?: string;
  exportPreset?: ExportPresetId;
}): Ai23nPkgBuildResult {
  const presetId = normalizeExportPresetId(params.exportPreset);
  const presetConfig = EXPORT_PRESETS[presetId];
  const encoder = new TextEncoder();
  const execBytes = encoder.encode(params.execHtml);
  const forgeBytes = encoder.encode(params.forgeHtml);

  const manifest: Ai23nPkgManifest = {
    format: 'AI23N-BUILD-HTML-EXEC-PKG',
    version: `${params.version || 'AI23N-v2.3'}${params.exportPreset ? presetConfig.versionSuffix : ''}`,
    route: '/prompt',
    createdAt: new Date().toISOString(),
    brandName: sanitize(params.brandName || 'MCLDZ Projet', 64),
    category: params.category,
    wilaya: sanitize(params.wilaya || 'Alger · 58 Wilayas', 60),
    priceDzd: Math.max(100, Math.round(params.priceDzd || 4500)),
    prompt: sanitize(params.prompt || '', 1200),
    execHtmlBytes: execBytes.length,
    forgeHtmlBytes: forgeBytes.length,
    exportPreset: presetId,
    environmentTag: presetConfig.environmentTag,
    offlineSelfContained: presetConfig.offlineSelfContained,
    minified: presetConfig.minifyHtml,
  };

  const envelopeJson = JSON.stringify(
    {
      manifest,
      execHtml: params.execHtml,
      forgeHtml: params.forgeHtml,
    },
    null,
    presetConfig.minifyHtml ? undefined : 2,
  );
  const payload = encoder.encode(envelopeJson);
  // Magic header: "AI23N-PKG\0" (10 bytes)
  const header = new Uint8Array([0x41, 0x49, 0x32, 0x33, 0x4e, 0x2d, 0x50, 0x4b, 0x47, 0x00]);
  const pkg = new Uint8Array(header.length + payload.length);
  pkg.set(header, 0);
  pkg.set(payload, header.length);
  return { bytes: pkg, manifest };
}

export interface BinInspectionResult {
  validMagic: boolean;
  archiveType: 'AI23N-BIN' | 'AI23N-PKG' | 'UNKNOWN';
  magicHex: string;
  versionLabel: string;
  totalBytes: number;
  payloadBytes: number;
  htmlPreview: string;
  pkgManifest?: Ai23nPkgManifest;
}

export function inspectBinArchive(bytes: Uint8Array): BinInspectionResult {
  const isPkg =
    bytes.length >= 10 &&
    bytes[0] === 0x41 && // A
    bytes[1] === 0x49 && // I
    bytes[2] === 0x32 && // 2
    bytes[3] === 0x33 && // 3
    bytes[4] === 0x4e && // N
    bytes[5] === 0x2d && // -
    bytes[6] === 0x50 && // P
    bytes[7] === 0x4b && // K
    bytes[8] === 0x47; // G

  const headerSlice = bytes.slice(0, isPkg ? 10 : 8);
  const magicHex = Array.from(headerSlice)
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join(' ');

  const decoder = new TextDecoder('utf-8', { fatal: false });

  if (isPkg) {
    const payload = bytes.slice(10);
    const decoded = decoder.decode(payload);
    try {
      const parsed = JSON.parse(decoded) as {
        manifest?: Ai23nPkgManifest;
        execHtml?: string;
        forgeHtml?: string;
      };
      return {
        validMagic: true,
        archiveType: 'AI23N-PKG',
        magicHex,
        versionLabel: parsed.manifest?.version || 'PKG v1.0',
        totalBytes: bytes.length,
        payloadBytes: payload.length,
        htmlPreview: parsed.execHtml || parsed.forgeHtml || decoded,
        pkgManifest: parsed.manifest,
      };
    } catch {
      return {
        validMagic: true,
        archiveType: 'AI23N-PKG',
        magicHex,
        versionLabel: 'PKG v1.0',
        totalBytes: bytes.length,
        payloadBytes: payload.length,
        htmlPreview: decoded,
      };
    }
  }

  const validMagic =
    bytes.length >= 8 &&
    bytes[0] === 0x41 && // A
    bytes[1] === 0x49 && // I
    bytes[2] === 0x32 && // 2
    bytes[3] === 0x33 && // 3
    bytes[4] === 0x4e; // N

  const versionLabel = validMagic ? `v${bytes[6]}.${bytes[7]}` : 'Signature inconnue';
  const payload = validMagic ? bytes.slice(8) : bytes;

  return {
    validMagic,
    archiveType: validMagic ? 'AI23N-BIN' : 'UNKNOWN',
    magicHex,
    versionLabel,
    totalBytes: bytes.length,
    payloadBytes: payload.length,
    htmlPreview: decoder.decode(payload),
  };
}

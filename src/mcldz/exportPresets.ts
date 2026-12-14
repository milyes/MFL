import { sanitize } from './security';

export type ExportPresetId = 'production' | 'staging' | 'offline';

export interface ExportPresetConfig {
  id: ExportPresetId;
  label: string;
  shortLabel: string;
  environmentTag: 'PROD' | 'STAGING' | 'OFFLINE';
  subtitle: string;
  minifyHtml: boolean;
  includeSourceComments: boolean;
  includeDebugBanner: boolean;
  offlineSelfContained: boolean;
  stripExternalAssets: boolean;
  versionSuffix: string;
  filenameTag: string;
  capabilities: string[];
}

export const EXPORT_PRESETS: Record<ExportPresetId, ExportPresetConfig> = {
  production: {
    id: 'production',
    label: 'Production',
    shortLabel: 'Production',
    environmentTag: 'PROD',
    subtitle: 'HTML compacté, commentaires supprimés, empreinte SHA-256 prête au déploiement CDN.',
    minifyHtml: true,
    includeSourceComments: false,
    includeDebugBanner: false,
    offlineSelfContained: false,
    stripExternalAssets: false,
    versionSuffix: '',
    filenameTag: 'prod',
    capabilities: [
      'HTML5 compacté',
      'Zéro trace debug',
      'Signature AI23N\0 v2.3',
    ],
  },
  staging: {
    id: 'staging',
    label: 'Staging',
    shortLabel: 'Staging',
    environmentTag: 'STAGING',
    subtitle: 'Source lisible non minifiée, bandeau d’inspection QA et journalisation console active.',
    minifyHtml: false,
    includeSourceComments: true,
    includeDebugBanner: true,
    offlineSelfContained: false,
    stripExternalAssets: false,
    versionSuffix: '-rc.staging',
    filenameTag: 'staging',
    capabilities: [
      'Source non minifiée',
      'Bandeau & logs QA',
      'Sonde __MCLDZ_STAGING__',
    ],
  },
  offline: {
    id: 'offline',
    label: 'Offline Bundle',
    shortLabel: 'Offline Bundle',
    environmentTag: 'OFFLINE',
    subtitle: 'Bundle 100% autonome hors-ligne avec file d’attente locale CIB/Leads sans dépendance réseau.',
    minifyHtml: false,
    includeSourceComments: true,
    includeDebugBanner: false,
    offlineSelfContained: true,
    stripExternalAssets: true,
    versionSuffix: '-offline',
    filenameTag: 'offline-bundle',
    capabilities: [
      '100% Autonome hors-ligne',
      'Pont localStorage DZ',
      'Manifeste embarqué',
    ],
  },
};

export const EXPORT_PRESET_LIST: ExportPresetConfig[] = [
  EXPORT_PRESETS.production,
  EXPORT_PRESETS.staging,
  EXPORT_PRESETS.offline,
];

export function normalizeExportPresetId(value: unknown): ExportPresetId {
  if (value === 'staging' || value === 'offline' || value === 'production') {
    return value;
  }
  return 'production';
}

export interface ExportFilenames {
  runtimeBin: string;
  forgeBin: string;
  execHtml: string;
  pkgArchive: string;
  editorHtml: (target: 'forge' | 'exec') => string;
  editorBin: (target: 'forge' | 'exec') => string;
}

export function getExportFilenames(slug: string, presetId: ExportPresetId): ExportFilenames {
  const cleanSlug = (slug || 'mcldz').toLowerCase().replace(/[^a-z0-9-]+/g, '-') || 'mcldz';
  const preset = EXPORT_PRESETS[presetId];
  const tag = preset.filenameTag;

  return {
    runtimeBin:
      presetId === 'offline'
        ? 'ai23n-runtime-offline-bundle.bin'
        : `ai23n-runtime.${tag}.bin`,
    forgeBin:
      presetId === 'offline'
        ? `ai23n-${cleanSlug}-offline-bundle.bin`
        : `ai23n-${cleanSlug}.${tag}.bin`,
    execHtml:
      presetId === 'offline'
        ? `${cleanSlug}-offline-bundle.html`
        : `${cleanSlug}.${tag}.index.html`,
    pkgArchive:
      presetId === 'offline'
        ? `ai23n-offline-bundle-${cleanSlug}.pkg`
        : `ai23n-build-html-exec-${cleanSlug}.${tag}.pkg`,
    editorHtml: (target) =>
      target === 'exec'
        ? `ai23n-exec-${tag}.html`
        : `${cleanSlug}-${tag}.html`,
    editorBin: (target) =>
      target === 'exec'
        ? `ai23n-runtime-${tag}.bin`
        : `ai23n-${cleanSlug}-${tag}.bin`,
  };
}

function minifyHtmlSafely(html: string): string {
  // Preserve <script> and <style> inner line breaks so inline JS/CSS remain valid,
  // while stripping HTML comments and collapsing inter-tag whitespace.
  const preserved: string[] = [];
  const tokenized = html.replace(
    /<(script|style|pre|textarea)\b[^>]*>[\s\S]*?<\/\1>/gi,
    (match) => {
      const idx = preserved.length;
      preserved.push(match);
      return `__MCLDZ_PRESERVE_${idx}__`;
    },
  );

  const compacted = tokenized
    .replace(/<!--(?!\s*MCL_MILYES)[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .replace(/\n{2,}/g, '\n')
    .trim();

  return compacted.replace(/__MCLDZ_PRESERVE_(\d+)__/g, (_, i) => preserved[Number(i)] ?? '');
}

export function applyExportPresetToHtml(
  html: string,
  presetId: ExportPresetId,
  meta?: { brandName?: string; category?: string },
): string {
  if (!html || typeof html !== 'string') return html;
  const preset = EXPORT_PRESETS[presetId];
  const safeBrand = sanitize(meta?.brandName || 'MCL_MILYES', 64);
  const safeCat = sanitize(meta?.category || 'DZ', 48);

  // Remove any previously injected preset blocks so switching presets is idempotent
  let clean = html
    .replace(/<meta name="mcldz-export-env"[^>]*>\s*/gi, '')
    .replace(/<meta name="mcldz-bundle-mode"[^>]*>\s*/gi, '')
    .replace(/<!-- MCLDZ_PRESET_START -->[\s\S]*?<!-- MCLDZ_PRESET_END -->\s*/gi, '');

  const metaTags = [
    `<meta name="mcldz-export-env" content="${preset.id}" />`,
    `<meta name="mcldz-bundle-mode" content="${preset.offlineSelfContained ? 'offline-self-contained' : preset.minifyHtml ? 'production-minified' : 'staging-debug'}" />`,
  ].join('\n  ');

  if (/<head[^>]*>/i.test(clean)) {
    clean = clean.replace(/<head[^>]*>/i, (m) => `${m}\n  ${metaTags}`);
  }

  let runtimeHook = '';
  if (preset.id === 'staging') {
    runtimeHook = `<!-- MCLDZ_PRESET_START -->
<div id="mcldz-staging-banner" style="position:fixed;top:10px;left:10px;z-index:999998;background:rgba(15,23,42,0.92);color:#ff9c78;border:1px solid rgba(233,84,32,0.6);padding:5px 10px;border-radius:6px;font:600 11px/1.2 ui-monospace,monospace;pointer-events:none;">STAGING · ${safeBrand} (${safeCat})</div>
<script>
  window.__MCLDZ_STAGING__ = { env: 'staging', brand: ${JSON.stringify(safeBrand)}, debug: true, timestamp: '${new Date().toISOString()}' };
  if (console && console.info) console.info('[MCL_MILYES STAGING]', window.__MCLDZ_STAGING__);
</script>
<!-- MCLDZ_PRESET_END -->`;
  } else if (preset.id === 'offline') {
    // Strip remote stylesheet/script CDNs if any exist so bundle runs offline cleanly
    clean = clean.replace(
      /<link[^>]+href=["']https?:\/\/[^"']+["'][^>]*>\s*/gi,
      '',
    );
    runtimeHook = `<!-- MCLDZ_PRESET_START -->
<script>
  window.__MCLDZ_OFFLINE_BUNDLE__ = {
    env: 'offline',
    selfContained: true,
    brand: ${JSON.stringify(safeBrand)},
    storageKey: 'mcldz_offline_queue',
    queueEvent: function(evt) {
      try {
        var cur = JSON.parse(localStorage.getItem('mcldz_offline_queue') || '[]');
        cur.push({ event: evt, at: new Date().toISOString() });
        localStorage.setItem('mcldz_offline_queue', JSON.stringify(cur));
      } catch (e) {}
    }
  };
</script>
<!-- MCLDZ_PRESET_END -->`;
  }

  if (runtimeHook) {
    if (/<\/body>/i.test(clean)) {
      clean = clean.replace(/<\/body>/i, `${runtimeHook}\n</body>`);
    } else {
      clean = `${clean}\n${runtimeHook}`;
    }
  }

  if (preset.minifyHtml) {
    clean = minifyHtmlSafely(clean);
  }

  return clean;
}

import type { BusinessCategory } from './config';
import { McldzError, withErrorHandling, type McldzErrorPayload } from './error_handler';
import { runForgePipeline } from './forge';
import type { BusinessIdea } from './ideas';
import type { LogoShape } from './logo';
import { sanitize } from './security';

export interface BatchDeployOptions {
  ideas: BusinessIdea[];
  includeCib: boolean;
  logoShape: LogoShape;
  simulateInvalidId?: string;
}

export interface BatchDeployItem {
  ideaId: string;
  brandName: string;
  category: BusinessCategory;
  wilaya: string;
  priceDzd: number;
  status: 'Déployé' | 'Échec';
  durationMs: number;
  htmlBytes: number;
  svgBytes: number;
  html: string;
  error?: McldzErrorPayload;
}

export interface BatchDeployReport {
  batchId: string;
  startedAt: string;
  completedAt: string;
  totalDurationMs: number;
  total: number;
  succeeded: number;
  failed: number;
  items: BatchDeployItem[];
}

export function runBatchDeploy(options: BatchDeployOptions): BatchDeployReport {
  const startedAt = new Date().toISOString();
  const tStart = performance.now();

  const items: BatchDeployItem[] = options.ideas.map((idea) => {
    const tItem = performance.now();
    const res = withErrorHandling('mcl_batch_deploy', () => {
      if (options.simulateInvalidId && idea.id === options.simulateInvalidId) {
        throw new McldzError({
          code: 'ERR_BATCH',
          module: 'mcl_batch_deploy',
          message: `Cible "${idea.brandSuggestion}" interrompue pour diagnostic error_handler.`,
          recoverable: true,
          hint: 'Relancez le lot sans simulation d’erreur.',
        });
      }
      if (!idea.brandSuggestion.trim() || !idea.pitch.trim()) {
        throw new McldzError({
          code: 'ERR_VALIDATION',
          module: 'mcl_batch_deploy',
          message: `Paramètres incomplets pour ${idea.id}.`,
          recoverable: true,
        });
      }
      return runForgePipeline({
        brandName: idea.brandSuggestion,
        prompt: idea.pitch,
        categoryOverride: idea.category,
        priceDzd: idea.priceDzd,
        wilaya: idea.wilaya,
        includeCib: options.includeCib,
        logoShape: options.logoShape,
      });
    });

    const durationMs = Number(Math.max(0.1, performance.now() - tItem).toFixed(2));
    if (res.ok) {
      return {
        ideaId: idea.id,
        brandName: idea.brandSuggestion,
        category: idea.category,
        wilaya: idea.wilaya,
        priceDzd: idea.priceDzd,
        status: 'Déployé',
        durationMs,
        htmlBytes: res.data.html.length,
        svgBytes: res.data.svgLogo.length,
        html: res.data.html,
      };
    }

    return {
      ideaId: idea.id,
      brandName: idea.brandSuggestion,
      category: idea.category,
      wilaya: idea.wilaya,
      priceDzd: idea.priceDzd,
      status: 'Échec',
      durationMs,
      htmlBytes: 0,
      svgBytes: 0,
      html: '',
      error: res.error.toJSON(),
    };
  });

  const succeeded = items.filter((i) => i.status === 'Déployé').length;
  return {
    batchId: `batch-${Date.now()}`,
    startedAt,
    completedAt: new Date().toISOString(),
    totalDurationMs: Number(Math.max(0.1, performance.now() - tStart).toFixed(2)),
    total: items.length,
    succeeded,
    failed: items.length - succeeded,
    items,
  };
}

export function buildBatchManifestJson(report: BatchDeployReport): string {
  return JSON.stringify(
    {
      schema: 'mcldz.batch-deploy.v1',
      batchId: report.batchId,
      startedAt: report.startedAt,
      completedAt: report.completedAt,
      totalDurationMs: report.totalDurationMs,
      summary: {
        total: report.total,
        succeeded: report.succeeded,
        failed: report.failed,
      },
      deployments: report.items.map((item) => ({
        ideaId: item.ideaId,
        brandName: item.brandName,
        category: item.category,
        wilaya: item.wilaya,
        priceDzd: item.priceDzd,
        status: item.status,
        durationMs: item.durationMs,
        htmlBytes: item.htmlBytes,
        svgBytes: item.svgBytes,
        error: item.error ?? null,
      })),
    },
    null,
    2,
  );
}

export function buildBatchIndexHtml(report: BatchDeployReport): string {
  const rows = report.items
    .map((item) => {
      const brand = sanitize(item.brandName, 64);
      const cat = sanitize(item.category, 40);
      const wilaya = sanitize(item.wilaya, 40);
      return `<tr>
        <td><strong>${brand}</strong></td>
        <td>${cat}</td>
        <td>${wilaya}</td>
        <td style="text-align:right;font-variant-numeric:tabular-nums;">${item.priceDzd.toLocaleString('fr-FR')} DZD</td>
        <td style="text-align:right;font-variant-numeric:tabular-nums;">${item.htmlBytes.toLocaleString('fr-FR')} o</td>
        <td>${item.status}</td>
      </tr>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Index Batch Deploy — ${sanitize(report.batchId, 48)}</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #090d16; color: #f8fafc; margin: 0; padding: 36px 20px; }
    .wrap { max-width: 960px; margin: 0 auto; }
    h1 { font-size: 26px; margin-bottom: 6px; }
    p { color: #94a3b8; font-size: 14px; margin-bottom: 24px; }
    table { width: 100%; border-collapse: collapse; background: #111827; border-radius: 10px; overflow: hidden; }
    th, td { padding: 12px 14px; border-bottom: 1px solid rgba(255,255,255,0.08); font-size: 13px; text-align: left; }
    th { color: #94a3b8; font-weight: 600; }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>Index de déploiement MCL_MILYES</h1>
    <p>Lot ${sanitize(report.batchId, 48)} · ${report.succeeded}/${report.total} sites générés en ${report.totalDurationMs} ms</p>
    <table>
      <thead>
        <tr><th>Marque</th><th>Catégorie</th><th>Wilaya</th><th style="text-align:right;">Tarif</th><th style="text-align:right;">Taille HTML</th><th>Statut</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  </div>
</body>
</html>`;
}

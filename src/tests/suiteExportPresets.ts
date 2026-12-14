import {
  applyExportPresetToHtml,
  EXPORT_PRESET_LIST,
  EXPORT_PRESETS,
  getExportFilenames,
  normalizeExportPresetId,
} from '../mcldz/exportPresets';
import { buildAi23nExecHtml, buildPkgArchive } from '../mcldz/generator';
import { assert, assertEqual, type TestSuiteDefinition } from './types';

export const exportPresetsSuite: TestSuiteDefinition = {
  id: 'export-presets',
  fileName: 'tests/test_export_presets.py',
  title: 'Profils d’Export Manager (Production · Staging · Offline Bundle)',
  tests: [
    {
      id: 'exp-01',
      name: 'Définit exactement 3 profils distincts : production, staging et offline',
      run: () => {
        assertEqual(EXPORT_PRESET_LIST.length, 3);
        assertEqual(EXPORT_PRESETS.production.minifyHtml, true);
        assertEqual(EXPORT_PRESETS.staging.includeDebugBanner, true);
        assertEqual(EXPORT_PRESETS.offline.offlineSelfContained, true);
        assertEqual(normalizeExportPresetId('unknown'), 'production');
        assertEqual(normalizeExportPresetId('offline'), 'offline');
      },
    },
    {
      id: 'exp-02',
      name: 'applyExportPresetToHtml transforme le HTML de façon idempotente selon le profil',
      run: () => {
        const sample = `<!DOCTYPE html>
<html>
<head>
  <title>Test DZ</title>
  <link rel="stylesheet" href="https://cdn.example.com/app.css" />
</head>
<body>
  <!-- Commentaire debug -->
  <h1>Boutique DZ</h1>
</body>
</html>`;

        const prodHtml = applyExportPresetToHtml(sample, 'production', {
          brandName: 'Atlas DZ',
          category: 'E-Commerce',
        });
        assert(prodHtml.includes('content="production"'), 'Meta env production requise.');
        assert(!prodHtml.includes('<!-- Commentaire debug -->'), 'Commentaire doit être supprimé en production.');

        // Switching from prod -> staging -> offline must remain clean & idempotent
        const stagingHtml = applyExportPresetToHtml(prodHtml, 'staging', {
          brandName: 'Atlas DZ',
          category: 'E-Commerce',
        });
        assert(stagingHtml.includes('content="staging"'), 'Meta env staging requise.');
        assert(stagingHtml.includes('__MCLDZ_STAGING__'), 'Sonde staging requise.');
        assert(!stagingHtml.includes('content="production"'), 'Ancienne meta production retirée.');

        const offlineHtml = applyExportPresetToHtml(stagingHtml, 'offline', {
          brandName: 'Atlas DZ',
          category: 'E-Commerce',
        });
        assert(offlineHtml.includes('content="offline"'), 'Meta env offline requise.');
        assert(offlineHtml.includes('__MCLDZ_OFFLINE_BUNDLE__'), 'Pont offline requis.');
        assert(!offlineHtml.includes('https://cdn.example.com/app.css'), 'Lien CDN distant retiré en mode offline.');
        assert(!offlineHtml.includes('__MCLDZ_STAGING__'), 'Ancienne sonde staging retirée.');
      },
    },
    {
      id: 'exp-03',
      name: 'getExportFilenames génère des noms distincts et valides par environnement',
      run: () => {
        const prod = getExportFilenames('atlas-dz', 'production');
        const staging = getExportFilenames('atlas-dz', 'staging');
        const offline = getExportFilenames('atlas-dz', 'offline');

        assert(prod.runtimeBin.includes('.prod.bin'), 'Nom runtime prod attendu.');
        assert(staging.pkgArchive.includes('.staging.pkg'), 'Nom pkg staging attendu.');
        assert(offline.pkgArchive.includes('offline-bundle'), 'Nom pkg offline attendu.');
        assert(prod.forgeBin !== staging.forgeBin && staging.forgeBin !== offline.forgeBin, 'Noms distincts requis.');
      },
    },
    {
      id: 'exp-04',
      name: 'buildAi23nExecHtml et buildPkgArchive embarquent le profil d’export dans le manifeste',
      run: () => {
        const execOffline = buildAi23nExecHtml({
          appName: 'MCL_MILYES',
          version: 'AI23N-v2.3',
          activeBrand: 'Casbah Pro',
          activeCategory: 'Tech & SaaS',
          activePriceDzd: 9900,
          exportPreset: 'offline',
        });
        assert(execOffline.includes('Offline Bundle (OFFLINE)'), 'Profil offline attendu dans Exec.');

        const pkg = buildPkgArchive({
          brandName: 'Casbah Pro',
          category: 'Tech & SaaS',
          wilaya: 'Alger',
          priceDzd: 9900,
          prompt: 'SaaS offline',
          execHtml: execOffline,
          forgeHtml: '<html><body></body></html>',
          exportPreset: 'offline',
        });
        assertEqual(pkg.manifest.exportPreset, 'offline');
        assertEqual(pkg.manifest.environmentTag, 'OFFLINE');
        assertEqual(pkg.manifest.offlineSelfContained, true);
      },
    },
  ],
};

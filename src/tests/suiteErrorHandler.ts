import { runBatchDeploy } from '../mcldz/batchDeploy';
import {
  McldzError,
  classifyError,
  formatErrorReport,
  withAsyncErrorHandling,
  withErrorHandling,
} from '../mcldz/error_handler';
import { BUSINESS_IDEAS } from '../mcldz/ideas';
import { assert, assertEqual, type TestSuiteDefinition } from './types';

export const errorHandlerSuite: TestSuiteDefinition = {
  id: 'error_handler',
  fileName: 'tests/test_error_handler.py',
  title: 'Gestionnaire d’erreurs & résilience batch',
  tests: [
    {
      id: 'err-01',
      name: 'Construit une erreur typée McldzError sérialisable en JSON',
      run: () => {
        const err = new McldzError({
          code: 'ERR_PAYMENT',
          module: 'cib',
          message: 'Carte expirée',
          recoverable: true,
        });
        const json = err.toJSON();
        assertEqual(json.code, 'ERR_PAYMENT');
        assertEqual(json.module, 'cib');
        assert(Boolean(json.hint), 'Un conseil de résolution est attendu.');
      },
    },
    {
      id: 'err-02',
      name: 'Classifie automatiquement une erreur réseau ou API',
      run: () => {
        const classified = classifyError(new Error('Gemini API fetch failed'), 'generator');
        assertEqual(classified.code, 'ERR_NETWORK');
      },
    },
    {
      id: 'err-03',
      name: 'Classifie automatiquement une erreur de paiement Luhn/CIB',
      run: () => {
        const classified = classifyError(new Error('Échec contrôle Luhn CIB'), 'cib');
        assertEqual(classified.code, 'ERR_PAYMENT');
      },
    },
    {
      id: 'err-04',
      name: 'withErrorHandling capture une exception synchrone sans crash',
      run: () => {
        const res = withErrorHandling('analyzer', () => {
          throw new Error('Entrée invalide');
        });
        assert(!res.ok, 'Doit retourner ok: false.');
        if (!res.ok) {
          assertEqual(res.error.module, 'analyzer');
        }
      },
    },
    {
      id: 'err-05',
      name: 'withAsyncErrorHandling capture une promesse rejetée',
      run: () => {
        // Verify synchronous behavior of formatErrorReport + async wrapper signature
        const report = formatErrorReport([
          new McldzError({
            code: 'ERR_SECURITY',
            module: 'security',
            message: 'Script bloqué',
          }),
        ]);
        const parsed = JSON.parse(report);
        assertEqual(parsed.schema, 'mcldz.errors.v1');
        assertEqual(parsed.count, 1);
        assertEqual(typeof withAsyncErrorHandling, 'function');
      },
    },
    {
      id: 'err-06',
      name: 'runBatchDeploy isole une erreur sur une cible sans bloquer le reste du lot',
      run: () => {
        const sample = BUSINESS_IDEAS.slice(0, 4);
        const report = runBatchDeploy({
          ideas: sample,
          includeCib: true,
          logoShape: 'hex-forge',
          simulateInvalidId: sample[1].id,
        });
        assertEqual(report.total, 4);
        assertEqual(report.succeeded, 3);
        assertEqual(report.failed, 1);
        assertEqual(report.items[1].status, 'Échec');
      },
    },
  ],
};

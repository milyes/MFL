import { aiInnovationSuite } from './suiteAiInnovation';
import { analyzerSuite } from './suiteAnalyzer';
import { autoScrollShowSuite } from './suiteAutoScrollShow';
import { cibSuite } from './suiteCib';
import { errorHandlerSuite } from './suiteErrorHandler';
import { exportPresetsSuite } from './suiteExportPresets';
import { generatorSuite } from './suiteGenerator';
import { loggerSuite } from './suiteLogger';
import { logoSuite } from './suiteLogo';
import { manualSuite } from './suiteManual';
import { securitySuite } from './suiteSecurity';
import { subscriptionSmsSuite } from './suiteSubscriptionSms';
import { superPromptsSuite } from './suiteSuperPrompts';
import type {
  TestCaseResult,
  TestSuiteDefinition,
  TestSuiteResult,
} from './types';

export const ALL_TEST_SUITES: TestSuiteDefinition[] = [
  securitySuite,
  analyzerSuite,
  generatorSuite,
  exportPresetsSuite,
  aiInnovationSuite,
  superPromptsSuite,
  loggerSuite,
  logoSuite,
  cibSuite,
  subscriptionSmsSuite,
  manualSuite,
  autoScrollShowSuite,
  errorHandlerSuite,
];

export function runSuite(suite: TestSuiteDefinition): TestSuiteResult {
  const suiteStart = performance.now();
  const cases: TestCaseResult[] = suite.tests.map((testCase) => {
    const t0 = performance.now();
    try {
      testCase.run();
      return {
        id: testCase.id,
        name: testCase.name,
        passed: true,
        durationMs: Number(Math.max(0.05, performance.now() - t0).toFixed(2)),
      };
    } catch (err) {
      return {
        id: testCase.id,
        name: testCase.name,
        passed: false,
        durationMs: Number(Math.max(0.05, performance.now() - t0).toFixed(2)),
        error: err instanceof Error ? err.message : String(err),
      };
    }
  });

  const passed = cases.filter((c) => c.passed).length;
  return {
    id: suite.id,
    fileName: suite.fileName,
    title: suite.title,
    total: cases.length,
    passed,
    failed: cases.length - passed,
    durationMs: Number(Math.max(0.1, performance.now() - suiteStart).toFixed(2)),
    cases,
  };
}

export function runAllSuites(): TestSuiteResult[] {
  return ALL_TEST_SUITES.map(runSuite);
}

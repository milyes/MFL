import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, Play, XCircle } from 'lucide-react';
import { ALL_TEST_SUITES, runAllSuites, runSuite } from '../tests/runner';
import type { TestSuiteResult } from '../tests/types';

interface TestsRunnerViewProps {
  results: TestSuiteResult[];
  onResultsUpdate: (results: TestSuiteResult[]) => void;
}

export function TestsRunnerView({ results, onResultsUpdate }: TestsRunnerViewProps) {
  const [expandedSuite, setExpandedSuite] = useState<string | null>('security');

  const totals = results.reduce(
    (acc, suite) => {
      acc.total += suite.total;
      acc.passed += suite.passed;
      acc.failed += suite.failed;
      acc.duration += suite.durationMs;
      return acc;
    },
    { total: 0, passed: 0, failed: 0, duration: 0 },
  );

  const handleRunAll = () => {
    onResultsUpdate(runAllSuites());
  };

  const handleRunOne = (suiteId: string) => {
    const def = ALL_TEST_SUITES.find((s) => s.id === suiteId);
    if (!def) return;
    const singleResult = runSuite(def);
    onResultsUpdate(
      results.map((existing) => (existing.id === suiteId ? singleResult : existing)),
    );
    setExpandedSuite(suiteId);
  };

  return (
    <div className="space-y-6">
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            01. Suite de vérification unitaire ({totals.total} tests)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {totals.passed} / {totals.total} réussis · {totals.failed} échec(s) · Durée cumulée{' '}
            {totals.duration.toFixed(2)} ms
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunAll}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#E95420] hover:bg-[#d24717] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="h-3.5 w-3.5" />
          <span>Exécuter les {totals.total} tests</span>
        </button>
      </section>

      <div className="space-y-3">
        {results.map((suite) => {
          const isExpanded = expandedSuite === suite.id;
          return (
            <section
              key={suite.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
            >
              <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setExpandedSuite(isExpanded ? null : suite.id)}
                  className="flex items-center gap-3 text-left min-w-0 cursor-pointer"
                >
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {suite.fileName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {suite.title}
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="font-mono text-xs tabular-nums">
                    <span
                      className={
                        suite.failed === 0
                          ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                          : 'text-red-600 dark:text-red-400 font-semibold'
                      }
                    >
                      {suite.passed}/{suite.total} OK
                    </span>
                    <span className="text-slate-400 mx-2">·</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {suite.durationMs.toFixed(2)} ms
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRunOne(suite.id)}
                    className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Relancer
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80">
                  {suite.cases.map((tc) => (
                    <div
                      key={tc.id}
                      className="px-5 py-2.5 flex items-center justify-between gap-4 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {tc.passed ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <span className="font-mono text-slate-400 mr-2">{tc.id}</span>
                          <span className="text-slate-800 dark:text-slate-200">
                            {tc.name}
                          </span>
                          {tc.error && (
                            <div className="text-red-500 mt-0.5 font-mono">{tc.error}</div>
                          )}
                        </div>
                      </div>
                      <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                        {tc.durationMs.toFixed(2)} ms
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

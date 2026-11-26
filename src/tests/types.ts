export interface TestCase {
  id: string;
  name: string;
  run: () => void;
}

export interface TestSuiteDefinition {
  id: string;
  fileName: string;
  title: string;
  tests: TestCase[];
}

export interface TestCaseResult {
  id: string;
  name: string;
  passed: boolean;
  durationMs: number;
  error?: string;
}

export interface TestSuiteResult {
  id: string;
  fileName: string;
  title: string;
  total: number;
  passed: number;
  failed: number;
  durationMs: number;
  cases: TestCaseResult[];
}

export function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(message);
  }
}

export function assertEqual<T>(actual: T, expected: T, message?: string): void {
  if (actual !== expected) {
    throw new Error(
      message ?? `Attendu "${String(expected)}", reçu "${String(actual)}".`,
    );
  }
}

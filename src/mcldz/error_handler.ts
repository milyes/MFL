import { sanitize } from './security';

export type McldzErrorCode =
  | 'ERR_VALIDATION'
  | 'ERR_SECURITY'
  | 'ERR_PAYMENT'
  | 'ERR_GENERATOR'
  | 'ERR_NETWORK'
  | 'ERR_BATCH';

export interface McldzErrorPayload {
  code: McldzErrorCode;
  module: string;
  message: string;
  recoverable: boolean;
  hint: string;
  timestamp: string;
}

export class McldzError extends Error {
  readonly code: McldzErrorCode;
  readonly module: string;
  readonly recoverable: boolean;
  readonly hint: string;
  readonly timestamp: string;

  constructor(params: {
    code: McldzErrorCode;
    module: string;
    message: string;
    recoverable?: boolean;
    hint?: string;
  }) {
    super(params.message);
    this.name = 'McldzError';
    this.code = params.code;
    this.module = sanitize(params.module || 'core', 40);
    this.recoverable = params.recoverable ?? true;
    this.hint =
      params.hint ?? 'Vérifiez les paramètres saisis et relancez l’opération.';
    this.timestamp = new Date().toISOString();
  }

  toJSON(): McldzErrorPayload {
    return {
      code: this.code,
      module: this.module,
      message: sanitize(this.message, 300),
      recoverable: this.recoverable,
      hint: sanitize(this.hint, 300),
      timestamp: this.timestamp,
    };
  }
}

export function classifyError(err: unknown, module = 'forge'): McldzError {
  if (err instanceof McldzError) {
    return err;
  }
  const rawMessage = err instanceof Error ? err.message : String(err || 'Erreur inconnue');
  const lower = rawMessage.toLowerCase();

  if (lower.includes('xss') || lower.includes('script') || lower.includes('sanitize')) {
    return new McldzError({
      code: 'ERR_SECURITY',
      module,
      message: rawMessage,
      recoverable: true,
      hint: 'Supprimez les balises HTML ou scripts non autorisés dans le texte.',
    });
  }
  if (lower.includes('cib') || lower.includes('luhn') || lower.includes('adahabia') || lower.includes('dzd')) {
    return new McldzError({
      code: 'ERR_PAYMENT',
      module,
      message: rawMessage,
      recoverable: true,
      hint: 'Contrôlez le numéro de carte (16 chiffres Luhn), la date MM/AA et le montant DZD.',
    });
  }
  if (lower.includes('fetch') || lower.includes('network') || lower.includes('gemini') || lower.includes('api')) {
    return new McldzError({
      code: 'ERR_NETWORK',
      module,
      message: rawMessage,
      recoverable: true,
      hint: 'Vérifiez la connectivité serveur ou basculez vers le Modèle Local.',
    });
  }
  if (lower.includes('batch')) {
    return new McldzError({
      code: 'ERR_BATCH',
      module,
      message: rawMessage,
      recoverable: true,
      hint: 'Certaines cibles du lot ont échoué ; inspectez les lignes concernées.',
    });
  }

  return new McldzError({
    code: 'ERR_VALIDATION',
    module,
    message: rawMessage,
    recoverable: true,
    hint: 'Validez les champs obligatoires avant de relancer.',
  });
}

export function withErrorHandling<T>(
  module: string,
  fn: () => T,
): { ok: true; data: T } | { ok: false; error: McldzError } {
  try {
    return { ok: true, data: fn() };
  } catch (err) {
    return { ok: false, error: classifyError(err, module) };
  }
}

export async function withAsyncErrorHandling<T>(
  module: string,
  fn: () => Promise<T>,
): Promise<{ ok: true; data: T } | { ok: false; error: McldzError }> {
  try {
    const data = await fn();
    return { ok: true, data };
  } catch (err) {
    return { ok: false, error: classifyError(err, module) };
  }
}

export function formatErrorReport(errors: McldzError[]): string {
  return JSON.stringify(
    {
      schema: 'mcldz.errors.v1',
      count: errors.length,
      generatedAt: new Date().toISOString(),
      errors: errors.map((e) => e.toJSON()),
    },
    null,
    2,
  );
}

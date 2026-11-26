export interface PhoneValidationResult {
  valid: boolean;
  normalized: string;
  operator?: 'Mobilis' | 'Djezzy' | 'Ooredoo';
  error?: string;
}

const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '/': '&#x2F;',
};

export function sanitize(input: unknown, maxLength = 2000): string {
  if (typeof input !== 'string') {
    return '';
  }
  const trimmed = input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);

  return trimmed.replace(/[&<>"'/]/g, (ch) => HTML_ESCAPE_MAP[ch] ?? ch);
}

export function stripTagsAndScripts(input: unknown, maxLength = 2000): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeUrl(rawUrl: unknown): string {
  if (typeof rawUrl !== 'string') return '#';
  const cleaned = rawUrl.trim();
  if (!cleaned) return '#';
  if (cleaned.startsWith('/') || cleaned.startsWith('#')) {
    return cleaned;
  }
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '#';
  } catch {
    return '#';
  }
}

export function validatePhone(phone: unknown): PhoneValidationResult {
  if (typeof phone !== 'string') {
    return { valid: false, normalized: '', error: 'Numéro requis.' };
  }

  // Strip spaces, dashes, dots, parentheses
  const compact = phone.replace(/[\s\-().]/g, '');

  let local = compact;
  if (local.startsWith('+213')) {
    local = '0' + local.slice(4);
  } else if (local.startsWith('00213')) {
    local = '0' + local.slice(5);
  } else if (/^213[567]\d{8}$/.test(local)) {
    local = '0' + local.slice(3);
  }

  if (!/^0[567]\d{8}$/.test(local)) {
    return {
      valid: false,
      normalized: compact,
      error: 'Format attendu : 05/06/07 XX XX XX XX ou +213 5/6/7 XX XX XX XX.',
    };
  }

  const prefix = local.slice(0, 2);
  const operator =
    prefix === '06' ? 'Mobilis' : prefix === '07' ? 'Djezzy' : 'Ooredoo';

  const formatted = `+213 ${local.slice(1, 2)} ${local.slice(2, 4)} ${local.slice(4, 6)} ${local.slice(6, 8)} ${local.slice(8, 10)}`;
  return {
    valid: true,
    normalized: formatted,
    operator,
  };
}

export function maskCardNumber(cardNumber: string): string {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.length < 8) return '****';
  return `${digits.slice(0, 4)} **** **** ${digits.slice(-4)}`;
}

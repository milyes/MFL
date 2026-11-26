import { sanitize } from './security';

export type LogoShape = 'hex-forge' | 'crescent-spark' | 'orbit-grid' | 'monogram-shield';

export interface LogoOptions {
  brandName: string;
  tagline?: string;
  primaryColor?: string;
  secondaryColor?: string;
  shape?: LogoShape;
}

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function safeHex(color: string | undefined, fallback: string): string {
  if (!color) return fallback;
  return HEX_COLOR_RE.test(color.trim()) ? color.trim() : fallback;
}

function getInitials(brand: string): string {
  const words = brand
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'MZ';
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function generateSvgLogo(options: LogoOptions): string {
  const safeBrand = sanitize(options.brandName || 'MCLDZ Studio', 48);
  const safeTagline = sanitize(options.tagline || 'Edition Algerie', 48);
  const primary = safeHex(options.primaryColor, '#E95420');
  const secondary = safeHex(options.secondaryColor, '#0F172A');
  const shape: LogoShape = options.shape ?? 'hex-forge';
  const initials = sanitize(getInitials(options.brandName || 'MZ'), 4);

  let emblem = '';
  if (shape === 'hex-forge') {
    emblem = `
      <polygon points="60,10 104,35 104,85 60,110 16,85 16,35" fill="${secondary}" stroke="${primary}" stroke-width="4" />
      <polygon points="60,24 91,42 91,78 60,96 29,78 29,42" fill="none" stroke="${primary}" stroke-opacity="0.45" stroke-width="2" />
    `;
  } else if (shape === 'crescent-spark') {
    emblem = `
      <circle cx="60" cy="60" r="46" fill="${secondary}" stroke="${primary}" stroke-width="4" />
      <path d="M72 30 A30 30 0 1 0 72 90 A23 23 0 1 1 72 30 Z" fill="${primary}" fill-opacity="0.25" />
    `;
  } else if (shape === 'orbit-grid') {
    emblem = `
      <rect x="14" y="14" width="92" height="92" rx="22" fill="${secondary}" stroke="${primary}" stroke-width="4" />
      <ellipse cx="60" cy="60" rx="34" ry="16" transform="rotate(-25 60 60)" fill="none" stroke="${primary}" stroke-width="2.5" stroke-opacity="0.7" />
      <ellipse cx="60" cy="60" rx="34" ry="16" transform="rotate(25 60 60)" fill="none" stroke="${primary}" stroke-width="2.5" stroke-opacity="0.4" />
    `;
  } else {
    emblem = `
      <path d="M60 10 L102 26 V60 C102 85 83 102 60 110 C37 102 18 85 18 60 V26 Z" fill="${secondary}" stroke="${primary}" stroke-width="4" />
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120" role="img" aria-label="Logo ${safeBrand}">
  <title>${safeBrand} — ${safeTagline}</title>
  ${emblem}
  <text x="60" y="67" text-anchor="middle" fill="#F8FAFC" font-family="system-ui, sans-serif" font-size="28" font-weight="700" letter-spacing="1">${initials}</text>
  <circle cx="96" cy="24" r="5" fill="${primary}" />
</svg>`;
}

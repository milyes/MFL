import {
  CATEGORY_PROFILES,
  MCLDZ_CONFIG,
  type BusinessCategory,
} from './config';

export interface CategoryScore {
  category: BusinessCategory;
  score: number;
  matchedKeywords: string[];
}

export interface AnalysisResult {
  category: BusinessCategory;
  secondaryCategory: BusinessCategory;
  confidence: number;
  matchedKeywords: string[];
  extractedTokens: string[];
  recommendedPriceDzd: number;
  recommendedCta: string;
  breakdown: CategoryScore[];
}

const STOP_WORDS = new Set([
  'avec',
  'pour',
  'dans',
  'sans',
  'plus',
  'une',
  'des',
  'les',
  'aux',
  'sur',
  'par',
  'qui',
  'que',
  'est',
  'sont',
  'votre',
  'notre',
  'algérie',
  'algerie',
  'ligne',
]);

export function extractKeywords(text: string): string[] {
  const normalized = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ');

  const tokens = normalized
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !STOP_WORDS.has(t));

  return Array.from(new Set(tokens)).slice(0, 16);
}

function normalizeForMatch(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function detectCategory(text: string): AnalysisResult {
  const source = normalizeForMatch(text || '');
  const extractedTokens = extractKeywords(text || '');

  const breakdown: CategoryScore[] = MCLDZ_CONFIG.categories.map((category) => {
    const profile = CATEGORY_PROFILES[category];
    const matchedKeywords: string[] = [];
    let score = 0;

    for (const kw of profile.keywords) {
      const normalizedKw = normalizeForMatch(kw);
      if (source.includes(normalizedKw)) {
        matchedKeywords.push(kw);
        score += normalizedKw.includes(' ') ? 3 : 2;
      }
    }

    return { category, score, matchedKeywords };
  });

  breakdown.sort((a, b) => b.score - a.score);

  const top = breakdown[0];
  const second = breakdown[1];
  const totalScore = breakdown.reduce((acc, item) => acc + item.score, 0);

  const primaryCategory: BusinessCategory =
    top.score > 0 ? top.category : 'Services';
  const secondaryCategory: BusinessCategory =
    second && second.score > 0
      ? second.category
      : primaryCategory === 'Services'
        ? 'E-Commerce'
        : 'Services';

  const confidence =
    totalScore === 0
      ? 35
      : Math.min(98, Math.max(48, Math.round((top.score / totalScore) * 100)));

  const profile = CATEGORY_PROFILES[primaryCategory];

  return {
    category: primaryCategory,
    secondaryCategory,
    confidence,
    matchedKeywords: top.matchedKeywords,
    extractedTokens,
    recommendedPriceDzd: profile.defaultPriceDzd,
    recommendedCta: profile.ctaText,
    breakdown,
  };
}

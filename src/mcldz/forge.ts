import { detectCategory, type AnalysisResult } from './analyzer';
import { CATEGORY_PROFILES, type BusinessCategory } from './config';
import { generateTemplateHtml } from './generator';
import { createLogEntry, type LogEntry } from './logger';
import { generateSvgLogo, type LogoShape } from './logo';
import { stripTagsAndScripts } from './security';

export interface ForgeInput {
  brandName: string;
  prompt: string;
  categoryOverride?: BusinessCategory;
  priceDzd?: number;
  wilaya?: string;
  includeCib?: boolean;
  logoShape?: LogoShape;
  accentColor?: string;
}

export interface ForgeStep {
  step: string;
  module: LogEntry['module'];
  durationMs: number;
  detail: string;
}

export interface ForgeOutput {
  cleanPrompt: string;
  analysis: AnalysisResult;
  effectiveCategory: BusinessCategory;
  effectivePriceDzd: number;
  svgLogo: string;
  html: string;
  steps: ForgeStep[];
  logs: LogEntry[];
}

export function runForgePipeline(input: ForgeInput): ForgeOutput {
  const logs: LogEntry[] = [];
  const steps: ForgeStep[] = [];

  // 1. Security sanitization
  const t0 = performance.now();
  const cleanPrompt = stripTagsAndScripts(input.prompt || '', 1200);
  const cleanBrand = stripTagsAndScripts(input.brandName || 'MCLDZ Projet', 64) || 'MCLDZ Projet';
  const t1 = performance.now();
  steps.push({
    step: 'Assainissement & garde-fous XSS',
    module: 'security',
    durationMs: Math.max(0.1, Number((t1 - t0).toFixed(2))),
    detail: `${cleanPrompt.length} caractères validés`,
  });
  logs.push(createLogEntry('security', 'OK', `Entrée nettoyée pour "${cleanBrand}"`));

  // 2. Category & keyword analysis
  const t2 = performance.now();
  const analysis = detectCategory(`${cleanBrand} ${cleanPrompt}`);
  const effectiveCategory = input.categoryOverride ?? analysis.category;
  const profile = CATEGORY_PROFILES[effectiveCategory];
  const effectivePriceDzd =
    input.priceDzd && input.priceDzd >= 100
      ? Math.round(input.priceDzd)
      : analysis.recommendedPriceDzd;
  const t3 = performance.now();
  steps.push({
    step: 'Détection sectorielle & mots-clés',
    module: 'analyzer',
    durationMs: Math.max(0.1, Number((t3 - t2).toFixed(2))),
    detail: `${effectiveCategory} (${analysis.confidence}% confiance)`,
  });
  logs.push(
    createLogEntry(
      'analyzer',
      'INFO',
      `Catégorie : ${effectiveCategory} · Mots-clés : ${analysis.matchedKeywords.join(', ') || 'générique'}`,
    ),
  );

  // 3. SVG Logo synthesis
  const t4 = performance.now();
  const accent = input.accentColor || profile.accentHex;
  const svgLogo = generateSvgLogo({
    brandName: cleanBrand,
    tagline: effectiveCategory,
    primaryColor: accent,
    secondaryColor: '#0F172A',
    shape: input.logoShape ?? 'hex-forge',
  });
  const t5 = performance.now();
  steps.push({
    step: 'Génération du logo vectoriel SVG',
    module: 'logo',
    durationMs: Math.max(0.1, Number((t5 - t4).toFixed(2))),
    detail: `Emblème ${input.logoShape ?? 'hex-forge'} (${svgLogo.length} octets)`,
  });
  logs.push(createLogEntry('logo', 'OK', `Logo SVG généré pour ${cleanBrand}`));

  // 4. HTML5 Landing + CIB Widget generation
  const t6 = performance.now();
  const html = generateTemplateHtml({
    brandName: cleanBrand,
    headline: cleanBrand,
    description:
      cleanPrompt ||
      `Solution ${effectiveCategory.toLowerCase()} conçue pour le marché algérien avec paiement CIB et Edahabia.`,
    category: effectiveCategory,
    priceDzd: effectivePriceDzd,
    wilaya: input.wilaya || 'Alger · 58 Wilayas',
    includeCib: input.includeCib !== false,
    logoShape: input.logoShape ?? 'hex-forge',
    accentColor: accent,
    features: [
      `Positionnement ${profile.label} prêt pour lancement commercial`,
      `Mots-clés ciblés : ${analysis.extractedTokens.slice(0, 4).join(', ') || 'qualité, proximité, DZ'}`,
      input.includeCib !== false
        ? `Encaissement direct CIB & Edahabia (${effectivePriceDzd.toLocaleString('fr-FR')} DZD)`
        : 'Formulaire de capture de leads qualifiés',
    ],
  });
  const t7 = performance.now();
  steps.push({
    step: 'Assemblage HTML5 autonome + module CIB',
    module: 'generator',
    durationMs: Math.max(0.1, Number((t7 - t6).toFixed(2))),
    detail: `${html.length} octets HTML5 compilés`,
  });
  logs.push(createLogEntry('generator', 'OK', `Page HTML5 compilée (${html.length} octets)`));

  return {
    cleanPrompt,
    analysis,
    effectiveCategory,
    effectivePriceDzd,
    svgLogo,
    html,
    steps,
    logs,
  };
}

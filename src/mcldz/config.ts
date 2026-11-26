export type BusinessCategory =
  | 'E-Commerce'
  | 'Services'
  | 'Tech & SaaS'
  | 'Restauration'
  | 'Éducation';

export interface PersistedBuildMeta {
  slug: string;
  brandName: string;
  category: BusinessCategory;
  wilaya: string;
  priceDzd: number;
  htmlBytes: number;
  binBytes: number;
  updatedAt: string;
  url: string;
  binUrl: string;
}

export const MCLDZ_CONFIG = {
  version: '2.3.0',
  product: 'MCL_MILYES Forge',
  certification: 'MCLDZ-2026-DZ',
  runtimeTag: 'AI23N-v2.3',
  currency: 'DZD',
  defaultPort: 3000,
  minAmountDzd: 100,
  maxAmountDzd: 2_000_000,
  cibPrefixes: ['6280', '4021', '4539', '5412'],
  edahabiaPrefixes: ['628058', '628011', '6036'],
  categories: [
    'E-Commerce',
    'Services',
    'Tech & SaaS',
    'Restauration',
    'Éducation',
  ] as BusinessCategory[],
} as const;

export const CATEGORY_PROFILES: Record<
  BusinessCategory,
  {
    label: string;
    accentHex: string;
    surfaceHex: string;
    defaultPriceDzd: number;
    ctaText: string;
    keywords: string[];
  }
> = {
  'E-Commerce': {
    label: 'E-Commerce & Retail',
    accentHex: '#E95420',
    surfaceHex: '#1E293B',
    defaultPriceDzd: 4500,
    ctaText: 'Commander avec CIB / Edahabia',
    keywords: [
      'boutique',
      'vente',
      'produit',
      'livraison',
      'colis',
      'stock',
      'catalogue',
      'ecommerce',
      'e-commerce',
      'magasin',
      'cosmétique',
      'mode',
      'artisanat',
      'shopping',
      'prix',
      'yalidine',
    ],
  },
  Services: {
    label: 'Services & Proximité',
    accentHex: '#0284C7',
    surfaceHex: '#0F172A',
    defaultPriceDzd: 3200,
    ctaText: 'Réserver une prestation',
    keywords: [
      'service',
      'dépannage',
      'réparation',
      'plomberie',
      'nettoyage',
      'maintenance',
      'intervention',
      'devis',
      'transport',
      'déménagement',
      'beauté',
      'coiffure',
      'domicile',
      'rendez-vous',
      'artisan',
    ],
  },
  'Tech & SaaS': {
    label: 'Tech, IA & SaaS',
    accentHex: '#7C3AED',
    surfaceHex: '#18181B',
    defaultPriceDzd: 8900,
    ctaText: 'Activer l’abonnement',
    keywords: [
      'saas',
      'logiciel',
      'application',
      'api',
      'cloud',
      'ia',
      'automatisation',
      'tableau de bord',
      'facturation',
      'erp',
      'crm',
      'analytics',
      'plateforme',
      'hébergement',
      'digital',
      'code',
    ],
  },
  Restauration: {
    label: 'Restauration & FoodTech',
    accentHex: '#D97706',
    surfaceHex: '#1C1917',
    defaultPriceDzd: 1850,
    ctaText: 'Commander le menu',
    keywords: [
      'restaurant',
      'cuisine',
      'traiteur',
      'repas',
      'menu',
      'pâtisserie',
      'café',
      'gastronomie',
      'burger',
      'pizza',
      'couscous',
      'livraison repas',
      'boulangerie',
      'box',
      'table',
    ],
  },
  Éducation: {
    label: 'Éducation & Formation',
    accentHex: '#16A34A',
    surfaceHex: '#0F172A',
    defaultPriceDzd: 6500,
    ctaText: 'S’inscrire à la formation',
    keywords: [
      'formation',
      'cours',
      'école',
      'académie',
      'apprentissage',
      'bootcamp',
      'atelier',
      'certificat',
      'étudiant',
      'bac',
      'bem',
      'langue',
      'tutorat',
      'e-learning',
      'mentorat',
    ],
  },
};

import { CATEGORY_PROFILES, MCLDZ_CONFIG, type BusinessCategory } from './config';
import { sanitize } from './security';

export type PromptTier = 'Exécutif' | 'Architecture' | 'Commerce DZ' | 'Croissance';

export interface SuperPromptCommand {
  id: string;
  code: string;
  title: string;
  tier: PromptTier;
  category: BusinessCategory;
  brandSuggestion: string;
  defaultWilaya: string;
  priceDzd: number;
  commandLine: string;
  masterPrompt: string;
  deliverables: [string, string, string];
  keywords: string[];
  isCustom?: boolean;
}

export const SUPER_PRODUCT_PROMPTS: SuperPromptCommand[] = [
  {
    id: 'cmd-exec-01',
    code: 'CMD-01',
    title: 'Suite SaaS B2B Multi-Tenant Facturation Fatora',
    tier: 'Exécutif',
    category: 'Tech & SaaS',
    brandSuggestion: 'Fatora Enterprise DZ',
    defaultWilaya: 'Alger · 58 Wilayas',
    priceDzd: 14900,
    commandLine:
      '/prompt --brand="Fatora Enterprise DZ" --tier=executif --cat="Tech & SaaS" --price=14900 --cib=true --pkg="AI23N-EXEC"',
    masterPrompt:
      'Concevoir une plateforme SaaS B2B haute disponibilité pour PME algériennes : facturation conforme NIF/NIS/RC, gestion multi-utilisateurs, relances automatisées par SMS Crédit, encaissement récurrent par carte CIB SATIM et Edahabia, tableau de bord comptable temps réel et export PDF/JSON sécurisé.',
    deliverables: [
      'Portail client multi-rôles avec génération factures DZD conformes',
      'Passerelle paiement CIB + Edahabia + recharge abonnement mensuel',
      'Console analytique MRR, impayés et export comptable automatisé',
    ],
    keywords: ['SaaS B2B', 'Facturation NIF/NIS', 'CIB Récurrent', 'Multi-Tenant'],
  },
  {
    id: 'cmd-exec-02',
    code: 'CMD-02',
    title: 'Tunnel Checkout Hybride CIB + Edahabia + SMS Crédit',
    tier: 'Architecture',
    category: 'E-Commerce',
    brandSuggestion: 'PayFlow Algérie',
    defaultWilaya: 'Alger',
    priceDzd: 9500,
    commandLine:
      '/prompt --brand="PayFlow Algérie" --tier=architecture --cat="E-Commerce" --price=9500 --cib=true --sms=true',
    masterPrompt:
      'Déployer un tunnel de commande express optimisé conversion pour le marché algérien : contrôle BIN Luhn instantané CIB (6280/4021) et Edahabia (628058/6036), paiement par pack SMS Crédit, validation téléphonique +213, calcul automatique frais de livraison sur les 58 wilayas et journalisation anti-fraude.',
    deliverables: [
      'Formulaire checkout mobile-first 1 étape avec détection BIN automatique',
      'Module SMS Crédit & OTP de confirmation commande en moins de 10s',
      'Webhook reçu instantané et traçabilité JSON des transactions',
    ],
    keywords: ['Checkout CIB', 'Edahabia', 'SMS Crédit', '58 Wilayas'],
  },
  {
    id: 'cmd-exec-03',
    code: 'CMD-03',
    title: 'Marketplace & Logistique 58 Wilayas Inter-Réseaux',
    tier: 'Commerce DZ',
    category: 'E-Commerce',
    brandSuggestion: 'SoukPro 58W',
    defaultWilaya: 'Alger · 58 Wilayas',
    priceDzd: 12500,
    commandLine:
      '/prompt --brand="SoukPro 58W" --tier=commerce --cat="E-Commerce" --wilaya="Alger · 58 Wilayas" --price=12500',
    masterPrompt:
      'Construire une vitrine catalogue e-commerce multi-vendeurs couvrant les 58 wilayas (01 Adrar à 58 El Meniaa) avec tarification dynamique Stop-Desk vs Domicile, panier temps réel DZD, fiche produit orientée conversion Darija/FR et suivi colis intégré.',
    deliverables: [
      'Matrice tarifaire automatique des 58 wilayas par zone géographique',
      'Catalogue interactif avec filtrage stock, remises volume et panier DZD',
      'Interface vendeur avec génération étiquettes et export leads CSV',
    ],
    keywords: ['58 Wilayas', 'E-Commerce', 'Panier DZD', 'Stop-Desk'],
  },
  {
    id: 'cmd-exec-04',
    code: 'CMD-04',
    title: 'Hub IA Concierge Commercial Darija / FR / EN',
    tier: 'Exécutif',
    category: 'Services',
    brandSuggestion: 'Marhba AI Desk',
    defaultWilaya: 'Oran',
    priceDzd: 8900,
    commandLine:
      '/prompt --brand="Marhba AI Desk" --tier=executif --cat="Services" --wilaya="Oran" --ai-mod=darija-nlp',
    masterPrompt:
      'Intégrer un assistant commercial intelligent bilingue Darija algérien, Français et Anglais capable de qualifier les prospects +213, répondre aux objections prix/livraison, recommander le bon forfait en DZD et capturer le lead vers le journal CRM avec paiement acompte CIB.',
    deliverables: [
      'Widget conversationnel HTML5 autonome sans latence ni dépendance',
      'Traducteur lexical commercial Darija / FR / EN pour fiches produits',
      'Capture automatique nom, téléphone +213 et wilaya dans le CRM',
    ],
    keywords: ['IA Darija', 'Concierge 24/7', 'Qualification Lead', 'CRM'],
  },
  {
    id: 'cmd-exec-05',
    code: 'CMD-05',
    title: 'Plateforme EdTech Bootcamp & Certification Certifiée',
    tier: 'Croissance',
    category: 'Éducation',
    brandSuggestion: 'Najah Academy Pro',
    defaultWilaya: 'Constantine',
    priceDzd: 6500,
    commandLine:
      '/prompt --brand="Najah Academy Pro" --tier=croissance --cat="Éducation" --wilaya="Constantine" --price=6500',
    masterPrompt:
      'Créer une académie en ligne haute conversion pour formations professionnelles et préparation examens en Algérie : programme modulaire par cohortes, espace vidéo, quiz d’évaluation, inscription rapide par Edahabia ou carte d’abonnement prépayée et certificat vérifiable.',
    deliverables: [
      'Catalogue parcours certifiants avec calendrier de cohortes et places',
      'Inscription instantanée par Edahabia, CIB ou code carte abonnement',
      'Espace preuve sociale apprenants et suivi taux de réussite',
    ],
    keywords: ['EdTech', 'Bootcamp', 'Carte Abonnement', 'Certificat'],
  },
  {
    id: 'cmd-exec-06',
    code: 'CMD-06',
    title: 'Système Commande Directe & Réservation Gastronomie',
    tier: 'Commerce DZ',
    category: 'Restauration',
    brandSuggestion: 'El Bahdja Kitchen',
    defaultWilaya: 'Alger',
    priceDzd: 4800,
    commandLine:
      '/prompt --brand="El Bahdja Kitchen" --tier=commerce --cat="Restauration" --wilaya="Alger" --price=4800',
    masterPrompt:
      'Concevoir une application web de commande directe sans commission tierce pour restaurant et traiteur premium : menu digital interactif, formules déjeuner/événements, sélection créneau retrait ou livraison express quartier, et règlement sans contact CIB / Edahabia.',
    deliverables: [
      'Carte interactive filtrable (plats, menus corporate, pâtisserie)',
      'Calculateur devis traiteur selon nombre de convives et wilaya',
      'Prise de commande directe avec confirmation SMS immédiate',
    ],
    keywords: ['Restauration', 'Menu Digital', 'Traiteur B2B', 'Zero Commission'],
  },
  {
    id: 'cmd-exec-07',
    code: 'CMD-07',
    title: 'Noyau API Développeur & Monitoring Webhooks JSON',
    tier: 'Architecture',
    category: 'Tech & SaaS',
    brandSuggestion: 'DzCore Cloud API',
    defaultWilaya: 'Alger',
    priceDzd: 18000,
    commandLine:
      '/prompt --brand="DzCore Cloud API" --tier=architecture --cat="Tech & SaaS" --price=18000 --pkg="AI23N-EXEC"',
    masterPrompt:
      'Architecturer un portail développeur complet pour produit API/Microservice algérien : documentation interactive REST/JSON, simulateur de requêtes, plans tarifaires par volume d’appels en DZD, recharge crédit API par carte abonnement et SLA 99.9%.',
    deliverables: [
      'Grille tarifaire développeur Starter / Pro / Enterprise en DZD',
      'Console de test endpoints et génération clés API sécurisées',
      'Système de facturation à l’usage avec alertes quota SMS',
    ],
    keywords: ['API REST', 'DevPortal', 'Microservice', 'SLA 99.9%'],
  },
  {
    id: 'cmd-exec-08',
    code: 'CMD-08',
    title: 'Bouclier Audit Sécurité XSS, Luhn & Conformité DZ',
    tier: 'Architecture',
    category: 'Tech & SaaS',
    brandSuggestion: 'Aegis Shield DZ',
    defaultWilaya: 'Béjaïa',
    priceDzd: 11500,
    commandLine:
      '/prompt --brand="Aegis Shield DZ" --tier=architecture --cat="Tech & SaaS" --wilaya="Béjaïa" --price=11500',
    masterPrompt:
      'Mettre en place une suite de durcissement applicatif pour sites commerciaux algériens : assainissement XSS des entrées formulaires, validation stricte numéros +213 (Mobilis/Djezzy/Ooredoo), vérification Luhn cartes bancaires et journalisation des anomalies.',
    deliverables: [
      'Module de diagnostic sécurité temps réel et score conformité',
      'Validation stricte +213, BIN SATIM/Poste DZ et protection CSRF',
      'Rapport d’audit exportable et correctifs automatiques intégrés',
    ],
    keywords: ['Sécurité XSS', 'Audit Luhn', 'Validation +213', 'Conformité'],
  },
  {
    id: 'cmd-exec-09',
    code: 'CMD-09',
    title: 'Moteur SEO Local Algérie & Données Structurées JSON-LD',
    tier: 'Croissance',
    category: 'Services',
    brandSuggestion: 'Atlas Growth SEO',
    defaultWilaya: 'Sétif',
    priceDzd: 7200,
    commandLine:
      '/prompt --brand="Atlas Growth SEO" --tier=croissance --cat="Services" --wilaya="Sétif" --ai-mod=seo-schema-dz',
    masterPrompt:
      'Générer une page de destination haute performance optimisée référencement Google Algérie : balises Schema.org LocalBusiness géo-ciblées sur les 58 wilayas, métadonnées OpenGraph complètes, maillage sémantique secteur et formulaire audit gratuit.',
    deliverables: [
      'Prévisualisation SERP Google + injection JSON-LD automatique',
      'Sections landing page haute vélocité avec balisage sémantique H1-H3',
      'Capture leads audit SEO avec estimation ROI mensuel DZD',
    ],
    keywords: ['SEO Local', 'Schema.org', 'OpenGraph', 'Acquisition'],
  },
  {
    id: 'cmd-exec-10',
    code: 'CMD-10',
    title: 'Cabinet Digital & Prise de Rendez-Vous Clinique / Pro',
    tier: 'Exécutif',
    category: 'Services',
    brandSuggestion: 'Shifa Clinic Pro',
    defaultWilaya: 'Blida',
    priceDzd: 5900,
    commandLine:
      '/prompt --brand="Shifa Clinic Pro" --tier=executif --cat="Services" --wilaya="Blida" --price=5900',
    masterPrompt:
      'Déployer une plateforme de prise de rendez-vous et téléconsultation pour cliniques, cabinets médicaux ou experts juridiques : agenda créneaux disponibles, confirmation SMS patient, acompte consultation par CIB/Edahabia et dossier pré-visite sécurisé.',
    deliverables: [
      'Sélecteur spécialité, praticien et créneau horaire en 3 clics',
      'Rappel automatique SMS Crédit et gestion liste d’attente',
      'Paiement acompte sécurisé réduisant les absences de 60%',
    ],
    keywords: ['Prise de RDV', 'Rappel SMS', 'Santé / Conseil', 'Acompte CIB'],
  },
  {
    id: 'cmd-exec-11',
    code: 'CMD-11',
    title: 'Système Recharge Carte Abonnement & Portefeuille Prépayé',
    tier: 'Commerce DZ',
    category: 'Tech & SaaS',
    brandSuggestion: 'Milyes Wallet DZ',
    defaultWilaya: 'Tizi Ouzou',
    priceDzd: 10000,
    commandLine:
      '/prompt --brand="Milyes Wallet DZ" --tier=commerce --cat="Tech & SaaS" --wilaya="Tizi Ouzou" --price=10000',
    masterPrompt:
      'Créer une interface complète de distribution et recharge de cartes d’abonnement numériques (format MCL-XXXX-XXXX-XXXX) avec paliers 2 000 / 5 000 / 10 000 / 25 000 DZD, activation instantanée de crédit compte et historique comptable client.',
    deliverables: [
      'Générateur & validateur de codes recharge prépayés MCL sécurisés',
      'Tableau solde client en temps réel et cumul multi-recharges',
      'Facturation instantanée et export reçu client vérifiable',
    ],
    keywords: ['Carte Abonnement', 'Wallet DZD', 'Code MCL', 'Fidélisation'],
  },
  {
    id: 'cmd-exec-12',
    code: 'CMD-12',
    title: 'Usine Déploiement Batch Multi-Sites AI23N Exec PKG',
    tier: 'Exécutif',
    category: 'Tech & SaaS',
    brandSuggestion: 'MCL_MILYES Factory',
    defaultWilaya: 'Alger · 58 Wilayas',
    priceDzd: 24000,
    commandLine:
      '/prompt --brand="MCL_MILYES Factory" --tier=executif --cat="Tech & SaaS" --price=24000 --batch=20 --pkg="AI23N-EXEC"',
    masterPrompt:
      'Orchestrer une suite agence digitale pour générer, packager et déployer simultanément 20 sites web clients autonomes en HTML5/BIN/PKG avec logo vectoriel SVG sur mesure, passerelle paiement CIB intégrée et pipeline de tests automatisés.',
    deliverables: [
      'Compile jusqu’à 20 artefacts HTML5 autonomes + archives .BIN/.PKG',
      'Personnalisation automatique marque, secteur, logo SVG et wilaya',
      'Rapport déploiement batch et publication serveur en 1 clic',
    ],
    keywords: ['Batch 20 Sites', 'AI23N PKG', 'Studio Agence', 'Auto-Build'],
  },
];

export function buildMasterPromptWithContext(
  item: SuperPromptCommand,
  overrides?: {
    brandName?: string;
    wilaya?: string;
    priceDzd?: number;
    extraInstruction?: string;
  },
): {
  brandName: string;
  wilaya: string;
  priceDzd: number;
  commandLine: string;
  masterPrompt: string;
} {
  const brandName = sanitize(overrides?.brandName || item.brandSuggestion, 64) || item.brandSuggestion;
  const wilaya = sanitize(overrides?.wilaya || item.defaultWilaya, 60) || item.defaultWilaya;
  const priceDzd = Math.max(100, Math.round(overrides?.priceDzd || item.priceDzd));
  const extra = sanitize(overrides?.extraInstruction || '', 300);

  const commandLine = `/prompt --brand="${brandName}" --cat="${item.category}" --wilaya="${wilaya}" --price=${priceDzd} --tier=${item.tier.toLowerCase().replace(/\s+/g, '-')} --cib=true`;

  const masterPrompt = [
    `[${item.code} · ${item.tier.toUpperCase()} · MCL_MILYES] ${item.title} pour ${brandName} (${wilaya}, forfait ${priceDzd.toLocaleString('fr-FR')} DZD).`,
    item.masterPrompt,
    `Livrables prioritaires : ${item.deliverables.join(' ; ')}.`,
    extra ? `Directive complémentaire : ${extra}.` : '',
  ]
    .filter(Boolean)
    .join(' ');

  return {
    brandName,
    wilaya,
    priceDzd,
    commandLine,
    masterPrompt,
  };
}

export function buildCustomSuperCommand(params: {
  title: string;
  masterPrompt: string;
  brandSuggestion: string;
  category: BusinessCategory;
  tier: PromptTier;
  wilaya: string;
  priceDzd: number;
  deliverables?: string[];
  existingCount?: number;
}): SuperPromptCommand {
  const title = sanitize(params.title, 90) || 'Module Produit Haut Niveau MCL_MILYES';
  const brand = sanitize(params.brandSuggestion, 64) || 'MCL_MILYES Pro';
  const wilaya = sanitize(params.wilaya, 60) || 'Alger · 58 Wilayas';
  const category: BusinessCategory = MCLDZ_CONFIG.categories.includes(params.category)
    ? params.category
    : 'Tech & SaaS';
  const priceDzd = Math.max(
    100,
    Math.round(params.priceDzd || CATEGORY_PROFILES[category].defaultPriceDzd),
  );
  const promptBody =
    sanitize(params.masterPrompt, 900) ||
    `Solution digitale haut niveau ${category} pour ${brand} couvrant ${wilaya}.`;
  const idx = (params.existingCount ?? 0) + 1;
  const code = `CMD-P${String(idx).padStart(2, '0')}`;

  const rawDeliverables = (params.deliverables ?? [])
    .map((d) => sanitize(d, 140))
    .filter(Boolean);
  const deliverables: [string, string, string] = [
    rawDeliverables[0] || `Architecture HTML5 autonome & responsive pour ${brand}`,
    rawDeliverables[1] || `Tunnel paiement CIB / Edahabia / SMS Crédit (${priceDzd.toLocaleString('fr-FR')} DZD)`,
    rawDeliverables[2] || `Couverture géographique optimisée (${wilaya}) & export PKG`,
  ];

  return {
    id: `cmd-custom-${Date.now()}-${idx}`,
    code,
    title,
    tier: params.tier,
    category,
    brandSuggestion: brand,
    defaultWilaya: wilaya,
    priceDzd,
    commandLine: `/prompt --brand="${brand}" --cat="${category}" --wilaya="${wilaya}" --price=${priceDzd} --tier=${params.tier.toLowerCase().replace(/\s+/g, '-')}`,
    masterPrompt: promptBody,
    deliverables,
    keywords: [category, params.tier, wilaya.split('·')[0].trim(), 'MCL_MILYES'],
    isCustom: true,
  };
}

export function formatSuperListMarkdown(items: SuperPromptCommand[]): string {
  const lines = [
    '# MCL_MILYES — Super Liste Commandes & Prompts Produits Haut Niveau',
    '',
    `Total : ${items.length} commande(s) · Noyau ${MCLDZ_CONFIG.runtimeTag}`,
    '',
  ];

  for (const item of items) {
    lines.push(`## ${item.code} — ${item.title}`);
    lines.push(
      `- **Niveau** : ${item.tier} | **Secteur** : ${item.category} | **Marque** : ${item.brandSuggestion} | **Wilaya** : ${item.defaultWilaya} | **Tarif** : ${item.priceDzd.toLocaleString('fr-FR')} DZD`,
    );
    lines.push(`- **Commande** : \`${item.commandLine}\``);
    lines.push(`- **Prompt Produit** : ${item.masterPrompt}`);
    lines.push(`- **Livrables** :`);
    for (const del of item.deliverables) {
      lines.push(`  - ${del}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

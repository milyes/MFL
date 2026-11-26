import type { BusinessCategory } from './config';

export interface BusinessIdea {
  id: string;
  title: string;
  brandSuggestion: string;
  category: BusinessCategory;
  wilaya: string;
  pitch: string;
  priceDzd: number;
  keywords: string[];
}

export const BUSINESS_IDEAS: BusinessIdea[] = [
  // 1-4: E-Commerce
  {
    id: 'ec-01',
    title: 'Boutique d’artisanat kabyle & céramique moderne',
    brandSuggestion: 'Atlas Craft DZ',
    category: 'E-Commerce',
    wilaya: 'Tizi Ouzou',
    pitch:
      'Vente en ligne de poteries, bijoux d’argent et tapis authentiques avec livraison 58 wilayas via Yalidine et paiement CIB.',
    priceDzd: 5400,
    keywords: ['boutique', 'artisanat', 'livraison', 'vente', 'produit'],
  },
  {
    id: 'ec-02',
    title: 'Parapharmacie bio & soins naturels d’Algérie',
    brandSuggestion: 'Nectar Saharien',
    category: 'E-Commerce',
    wilaya: 'Alger',
    pitch:
      'Catalogue de cosmétiques à l’huile de figue de Barbarie, savons artisanaux et coffrets cadeaux expédiés en 48h.',
    priceDzd: 3800,
    keywords: ['cosmétique', 'catalogue', 'boutique', 'produit', 'colis'],
  },
  {
    id: 'ec-03',
    title: 'Pièces détachées auto vérifiées avec garantie',
    brandSuggestion: 'MecaDirect DZ',
    category: 'E-Commerce',
    wilaya: 'Sétif',
    pitch:
      'Plateforme e-commerce de pièces automobiles certifiées avec recherche par référence châssis et paiement Edahabia.',
    priceDzd: 12500,
    keywords: ['ecommerce', 'stock', 'vente', 'livraison', 'prix'],
  },
  {
    id: 'ec-04',
    title: 'Dattes Deglet Nour & produits du terroir premium',
    brandSuggestion: 'Palmeraie Biskra',
    category: 'E-Commerce',
    wilaya: 'Biskra',
    pitch:
      'Vente directe producteur de coffrets Deglet Nour, miel de montagne et huile d’olive pressée à froid.',
    priceDzd: 4200,
    keywords: ['vente', 'produit', 'boutique', 'colis', 'livraison'],
  },

  // 5-8: Services
  {
    id: 'sv-01',
    title: 'Dépannage climatisation, plomberie et électricité à domicile',
    brandSuggestion: 'Ouvrier Express',
    category: 'Services',
    wilaya: 'Alger',
    pitch:
      'Réservation d’artisans qualifiés en moins de 2 heures avec devis transparent et règlement sécurisé après intervention.',
    priceDzd: 3500,
    keywords: ['dépannage', 'plomberie', 'artisan', 'intervention', 'domicile'],
  },
  {
    id: 'sv-02',
    title: 'Nettoyage écologique de bureaux et résidences',
    brandSuggestion: 'Safaa Pro',
    category: 'Services',
    wilaya: 'Oran',
    pitch:
      'Prestations ponctuelles ou contrats mensuels de nettoyage professionnel pour PME, cliniques et copropriétés.',
    priceDzd: 6800,
    keywords: ['nettoyage', 'service', 'devis', 'maintenance', 'rendez-vous'],
  },
  {
    id: 'sv-03',
    title: 'Déménagement clé en main & garde-meubles sécurisé',
    brandSuggestion: 'TransWilaya',
    category: 'Services',
    wilaya: 'Constantine',
    pitch:
      'Équipe dédiée pour emballage, transport inter-wilayas assuré et suivi temps réel de votre déménagement.',
    priceDzd: 18000,
    keywords: ['déménagement', 'transport', 'service', 'devis', 'intervention'],
  },
  {
    id: 'sv-04',
    title: 'Atelier mobile de réparation smartphone & laptops',
    brandSuggestion: 'Clinique Mobile DZ',
    category: 'Services',
    wilaya: 'Blida',
    pitch:
      'Réparation rapide d’écrans, batteries et cartes mères à domicile ou au bureau avec garantie 6 mois.',
    priceDzd: 4900,
    keywords: ['réparation', 'domicile', 'service', 'maintenance', 'rendez-vous'],
  },

  // 9-12: Tech & SaaS
  {
    id: 'ts-01',
    title: 'Logiciel de facturation conforme & gestion de stock PME',
    brandSuggestion: 'Fatora Cloud',
    category: 'Tech & SaaS',
    wilaya: 'Alger',
    pitch:
      'SaaS de facturation algérienne (NIF, NIS, RC, timbre fiscal) avec export comptable et tableau de bord trésorerie.',
    priceDzd: 7900,
    keywords: ['saas', 'logiciel', 'facturation', 'tableau de bord', 'cloud'],
  },
  {
    id: 'ts-02',
    title: 'API de suivi colis & automatisation e-commerce',
    brandSuggestion: 'ColisSync API',
    category: 'Tech & SaaS',
    wilaya: 'Oran',
    pitch:
      'Connecteur unifié pour synchroniser boutiques en ligne et transporteurs locaux avec alertes SMS automatisées.',
    priceDzd: 9500,
    keywords: ['api', 'automatisation', 'plateforme', 'cloud', 'digital'],
  },
  {
    id: 'ts-03',
    title: 'CRM médical & prise de rendez-vous pour cabinets',
    brandSuggestion: 'Shifa Desk',
    category: 'Tech & SaaS',
    wilaya: 'Annaba',
    pitch:
      'Application cloud de gestion des patients, ordonnances numériques et rappels automatiques de consultation.',
    priceDzd: 8500,
    keywords: ['application', 'crm', 'cloud', 'plateforme', 'analytics'],
  },
  {
    id: 'ts-04',
    title: 'Hébergement web haute disponibilité & noms de domaine .dz',
    brandSuggestion: 'Casbah Host',
    category: 'Tech & SaaS',
    wilaya: 'Alger',
    pitch:
      'Serveurs NVMe optimisés, certificats SSL automatiques et support technique francophone/arabophone 7j/7.',
    priceDzd: 6200,
    keywords: ['hébergement', 'cloud', 'ia', 'erp', 'code'],
  },

  // 13-16: Restauration
  {
    id: 'rs-01',
    title: 'Box repas équilibrés livrés au bureau chaque midi',
    brandSuggestion: 'Mida Fit',
    category: 'Restauration',
    wilaya: 'Alger',
    pitch:
      'Abonnements hebdomadaires de plats cuisinés frais, macros détaillées et livraison ponctuelle en zone d’affaires.',
    priceDzd: 2400,
    keywords: ['repas', 'menu', 'box', 'livraison repas', 'cuisine'],
  },
  {
    id: 'rs-02',
    title: 'Pâtisserie traditionnelle & coffrets d’événements sur mesure',
    brandSuggestion: 'Maison El Bahdja',
    category: 'Restauration',
    wilaya: 'Tlemcen',
    pitch:
      'Makrout, baklawa et mkhabez artisanaux préparés à la commande pour mariages, fiançailles et cadeaux d’entreprise.',
    priceDzd: 5500,
    keywords: ['pâtisserie', 'traiteur', 'menu', 'box', 'cuisine'],
  },
  {
    id: 'rs-03',
    title: 'Torréfaction artisanale & abonnements café de spécialité',
    brandSuggestion: 'Qahwa Studio',
    category: 'Restauration',
    wilaya: 'Béjaïa',
    pitch:
      'Grains torréfiés chaque semaine à la demande avec moulin adapté et fiches de dégustation pour particuliers et cafés.',
    priceDzd: 2900,
    keywords: ['café', 'gastronomie', 'menu', 'box', 'restaurant'],
  },
  {
    id: 'rs-04',
    title: 'Traiteur d’entreprise & pauses café séminaires',
    brandSuggestion: 'Table Nomade',
    category: 'Restauration',
    wilaya: 'Oran',
    pitch:
      'Menus salés et sucrés livrés prêts à servir pour conférences, formations et réceptions professionnelles.',
    priceDzd: 14500,
    keywords: ['traiteur', 'menu', 'repas', 'gastronomie', 'restaurant'],
  },

  // 17-20: Éducation
  {
    id: 'ed-01',
    title: 'Plateforme de révision interactive BAC & BEM en direct',
    brandSuggestion: 'Najah Academy',
    category: 'Éducation',
    wilaya: 'Constantine',
    pitch:
      'Cours structurés en vidéo, annales corrigées et séances hebdomadaires avec professeurs certifiés.',
    priceDzd: 4500,
    keywords: ['bac', 'bem', 'cours', 'e-learning', 'étudiant'],
  },
  {
    id: 'ed-02',
    title: 'Bootcamp intensif Développement Web & IA appliquée',
    brandSuggestion: 'DzCode School',
    category: 'Éducation',
    wilaya: 'Alger',
    pitch:
      'Formation pratique de 12 semaines encadrée par des ingénieurs seniors avec projets réels et certificat de fin de parcours.',
    priceDzd: 28000,
    keywords: ['bootcamp', 'formation', 'certificat', 'atelier', 'mentorat'],
  },
  {
    id: 'ed-03',
    title: 'École en ligne d’anglais professionnel et préparation IELTS',
    brandSuggestion: 'SpeakDZ',
    category: 'Éducation',
    wilaya: 'Oran',
    pitch:
      'Groupes réduits par niveau, simulations d’examen oral et coaching personnalisé pour carrières internationales.',
    priceDzd: 7200,
    keywords: ['langue', 'cours', 'formation', 'école', 'certificat'],
  },
  {
    id: 'ed-04',
    title: 'Ateliers STEM & robotique éducative pour jeunes 9–16 ans',
    brandSuggestion: 'FutureMakers DZ',
    category: 'Éducation',
    wilaya: 'Sétif',
    pitch:
      'Initiation ludique à l’électronique, l’impression 3D et la programmation par blocs chaque samedi.',
    priceDzd: 5800,
    keywords: ['atelier', 'apprentissage', 'école', 'formation', 'tutorat'],
  },
];

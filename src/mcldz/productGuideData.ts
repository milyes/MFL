export interface ProductFeature {
  id: string;
  title: string;
  category: string;
  summary: string;
  details: string[];
}

export interface ManualStep {
  stepNumber: number;
  id: string;
  title: string;
  section: string;
  objective: string;
  instructions: string[];
  tips: string[];
  shortcuts?: string[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: 'Général' | 'Paiements & DZ' | 'Exports & Code' | 'Abonnement & SMS';
}

export interface KeyboardShortcutItem {
  keyCombo: string;
  context: string;
  action: string;
}

export const PRODUCT_EXPLANATION = {
  name: 'MCL_MILYES · Forge Studio DZ',
  version: 'AI23N-v2.3 (Édition Algérie)',
  tagline: 'Suite tout-en-un de conception, déploiement et monétisation de produits web pour le marché algérien',
  summary: `MCL_MILYES (Forge Studio DZ) est une plateforme professionnelle d'ingénierie logicielle conçue spécialement pour l'écosystème numérique algérien. Elle permet aux entrepreneurs, développeurs et agences de concevoir des sites web transactionnels, de les personnaliser en direct (HTML5/CSS/JS), d'y injecter des modules d'intelligence artificielle adaptés à l'Algérie (Darija, calculs 58 wilayas, détection de cartes CIB/Edahabia) et de déployer instantanément des livrables autonomes aux formats standard (.HTML), binaires protégés (.BIN) et archives applicatives exécutables (.PKG).`,
  
  targetAudience: [
    {
      title: 'Entrepreneurs & E-Commerçants DZ',
      description: 'Lancer une boutique ou un service en quelques minutes avec tarification DZD, livraison inter-wilayas et encaissement CIB/Edahabia conforme.',
    },
    {
      title: 'Agences Web & Studios Digitaux',
      description: 'Produire des maquettes interactives haute fidélité, générer en lot des sites clients via mcl_batch_deploy et packager des livrables clé en main.',
    },
    {
      title: 'Développeurs & Intégrateurs Freelance',
      description: 'Bénéficier d\'un environnement de code complet sans dépendances lourdes, avec assainissement de sécurité (XSS) et tests unitaires intégrés.',
    },
    {
      title: 'Startups & Porteurs de Projets SaaS',
      description: 'Modéliser des modèles d\'affaires récurrents avec recharges par carte d\'abonnement, SMS transactionnels et formulaires de capture de leads qualifiés.',
    },
  ],

  corePillars: [
    {
      id: 'pillar-forge',
      title: '1. Forge Principale & Moteur Hybride Local / Gemini IA',
      category: 'Génération',
      summary: 'Générateur de sites web complets combinant un modèle local déterministe hors-ligne et l\'IA générative Gemini.',
      details: [
        'Analyse sémantique automatique du prompt en 5 catégories business (Tech & SaaS, E-Commerce, Services, Restauration, Éducation).',
        'Recommandation intelligente de prix de référence en DZD selon le secteur d\'activité.',
        'Calcul de score de confiance lexicale et extraction de mots-clés d\'affaires.',
        'Génération d\'un balisage HTML5 complet avec feuille de style CSS scoped et scripts interactifs sans librairies externes.',
      ],
    },
    {
      id: 'pillar-studio',
      title: '2. Studio Éditeur Webapp (HTML5 / CSS / JS)',
      category: 'Développement',
      summary: 'Environnement de programmation web complet intégré avec aperçu en temps réel et injection dynamique.',
      details: [
        'Édition directe et synchronisée du code HTML structurel, des styles CSS3 et des scripts JavaScript Vanilla.',
        'Aperçu iframe confiné avec sandbox de sécurité (sandbox="allow-scripts").',
        'Boutons d\'application directe vers la Forge Principale ou de publication sur le serveur local.',
        'Raccourcis de productivité clavier (Ctrl+Entrée, Échap, Tab 2 espaces).',
      ],
    },
    {
      id: 'pillar-ai',
      title: '3. Modules IA Innovation & Concierge Darija',
      category: 'Intelligence Artificielle',
      summary: 'Catalogue de composants IA autonomes prêts à l\'emploi pour le marché national algérien.',
      details: [
        'IA Darija NLP : Traducteur et convertisseur de messages commerciaux en Darija algérien, Français et Anglais.',
        'Bouclier IA Anti-Fraude CIB / Edahabia : Contrôle préalable Luhn et identification des BIN SATIM et Algérie Poste.',
        'Optimiseur Tarifaire 58 Wilayas : Calcul automatique des frais de livraison Centre, Est, Ouest et Grand Sud.',
        'Concierge Commercial IA : Widget conversationnel HTML5 autonome orienté conversion client.',
        'Synthétiseur de modules sur mesure : Création de nouveaux composants via Gemini ou le compilateur local.',
      ],
    },
    {
      id: 'pillar-super-prompts',
      title: '4. Super Liste Commandes & Prompts Produits Haut Niveau',
      category: 'Architecture',
      summary: 'Référentiel de commandes exécutives pour orienter l\'IA vers des architectures produit haut de gamme.',
      details: [
        'Catalogue de commandes normalisées classées par niveau stratégique (Exécutif, Architecture, Commerce DZ, Croissance).',
        'Interpolation automatique de la marque, de la wilaya cible et du forfait en DZD.',
        'Génération de commandes CLI prêtes pour le point d\'entrée /prompt.',
        'Exports multiformats des commandes sélectionnées en Markdown (.MD), JSON et packs d\'exécution (.PKG).',
      ],
    },
    {
      id: 'pillar-cib-sms',
      title: '5. Passerelle Paiements CIB, Edahabia, SMS Crédit & Carte Abonnement',
      category: 'Fintech Algérie',
      summary: 'Suite complète de simulation et d\'encaissement adaptée aux moyens de paiement réels en Algérie.',
      details: [
        'Cartes bancaires CIB SATIM (préfixes 6280, 4021, 4539) et Edahabia Algérie Poste (628058, 6036).',
        'Paiement par micro-crédit SMS sur les 3 réseaux télécoms nationaux : Mobilis (6600), Djezzy (7700), Ooredoo (5500).',
        'Validation par code OTP simulant le protocole 3D Secure national.',
        'Système de cartes de recharge d\'abonnement à code PIN (14 à 16 chiffres) avec formules 30, 90 et 365 jours.',
      ],
    },
    {
      id: 'pillar-batch-pkg',
      title: '6. Déploiement Batch & Packaging Universel AI23N (.BIN / .PKG)',
      category: 'Déploiement',
      summary: 'Usine logicielle de génération de masse et de conditionnement binaire pour distribution client.',
      details: [
        'Déploiement simultané jusqu\'à 20 projets sectoriels algériens via mcl_batch_deploy.',
        'Génération de fichiers binaires .BIN avec en-tête de sécurité AI23N certifié.',
        'Archives complètes .PKG comprenant le manifeste JSON, le runtime de lancement, la page web et le certificat.',
        'Publication persistante sur disque dans le dossier data/builds/ accessible par URL sécurisée.',
      ],
    },
    {
      id: 'pillar-crm-sms',
      title: '7. Leads CRM, Journaux d\'Activité & Notifications SMS Automatisées',
      category: 'Gestion Commerciale',
      summary: 'Tableau de bord de suivi commercial avec envoi de SMS directs aux clients algériens.',
      details: [
        'Capture automatique des commandes et demandes clients dans une base de données locale persistée (leads.json).',
        'Tableaux de bord analytiques Recharts : tendances journalières, part des canaux de paiement et répartition géographique par wilaya.',
        'Portefeuille de crédits SMS intégrable permettant d\'envoyer des notifications SMS instantanées vers les numéros +213.',
        'Export des données clients au format CSV tableur ou JSON complet pour audit comptable.',
      ],
    },
  ],

  algeriaOptimizations: [
    {
      title: 'Couverture Intégrale des 58 Wilayas',
      description: 'Intégration native des 58 wilayas officielles (de 01 Adrar à 58 El Meniaa) avec zones géographiques (Centre, Est, Ouest, Sud) et frais de transport réels.',
    },
    {
      title: 'Conformité Bancaire SATIM & Poste DZ',
      description: 'Vérification algorithmique par clé Luhn, reconnaissance automatique du BIN de carte et masquage PCI des coordonnées bancaires dans les journaux.',
    },
    {
      title: 'Support Télécom National (+213)',
      description: 'Détection automatique et normalisation des numéros mobiles algériens pour les 3 opérateurs : Mobilis (06), Djezzy (07) et Ooredoo (05).',
    },
    {
      title: 'Autonomie Complète Hors-Ligne',
      description: 'L\'ensemble des sites et outils générés fonctionnent en mode Vanilla pur (zéro CDN requis), garantissant un fonctionnement fluide même avec un débit Internet réduit.',
    },
  ],
};

export const USER_MANUAL_STEPS: ManualStep[] = [
  {
    stepNumber: 1,
    id: 'step-forge',
    title: 'Créer et configurer un projet web dans la Forge',
    section: 'Forge Principale',
    objective: 'Générer une page commerciale HTML5 complète et adaptée au marché algérien.',
    instructions: [
      'Accédez à la section « Forge Principale » depuis le menu de navigation de gauche.',
      'Saisissez le « Nom de marque » de votre entreprise ou projet (ex: Fatora Cloud, Atlas Craft DZ).',
      'Sélectionnez la « Wilaya / Zone » d\'intervention parmi les 58 wilayas d\'Algérie ou choisissez « Alger · 58 Wilayas » pour une couverture nationale.',
      'Rédigez la description de votre offre dans le champ « Description du projet ». Vous pouvez aussi sélectionner une des 20 idées préconfigurées dans le menu déroulant.',
      'Vérifiez la catégorie sectorielle détectée automatiquement (ou forcez-la au besoin : Tech & SaaS, E-Commerce, Services, Restauration, Éducation).',
      'Ajustez le « Tarif de référence en DZD » et choisissez la forme d\'emblème vectoriel SVG (Hexagone, Croissant, Orbite, Bouclier).',
      'Choisissez le mode de génération : « Modèle Local » (déterministe, instantané et hors-ligne) ou « IA Gemini » (rédige un pitch marketing enrichi).',
      'Cliquez sur « Compiler (Local) » ou « Générer (Gemini) » (raccourci : Ctrl+Entrée).',
    ],
    tips: [
      'La Forge applique systématiquement un filtre anti-XSS sur vos textes pour garantir une sécurité absolue.',
      'Vous pouvez tester l\'interactivité de la page directement dans l\'onglet « Aperçu Live » situé sur la colonne de droite.',
    ],
    shortcuts: ['Ctrl + Entrée : Lancer la compilation', 'Échap : Réinitialiser les messages d\'erreur'],
  },
  {
    stepNumber: 2,
    id: 'step-studio',
    title: 'Personnaliser le code dans le Studio Éditeur Webapp',
    section: 'Studio Éditeur Webapp',
    objective: 'Modifier le balisage HTML, les styles CSS et le comportement JavaScript Vanilla de votre page.',
    instructions: [
      'Cliquez sur « Studio Éditor Webapp » dans le menu latéral (ou cliquez sur « Ouvrir Studio » depuis un module).',
      'Le Studio charge automatiquement le code actuellement compilé dans la Forge Principale.',
      'Naviguez entre les 3 éditeurs spécialisés : « Structure HTML », « Styles CSS » et « Scripts JS ».',
      'Modifiez les textes, ajustez les couleurs avec la palette sectorielle ou ajoutez vos propres blocs interactifs.',
      'L\'aperçu se rafraîchit en direct dans l\'iframe sécurisée sous le formulaire de code.',
      'Pour enregistrer vos modifications dans la Forge, cliquez sur « Appliquer à la Forge Principale ».',
      'Pour télécharger le fichier complet prêt à héberger, cliquez sur « Télécharger .HTML ».',
    ],
    tips: [
      'Vous pouvez injecter des extraits prédéfinis (Hero, Grille de prix, Témoignages) en un clic grâce au menu déroulant de snippets.',
      'La touche Tabulation insère 2 espaces sans quitter le champ de texte.',
    ],
    shortcuts: ['Ctrl + Entrée : Appliquer et actualiser l\'aperçu', 'Échap : Annuler les modifications non enregistrées'],
  },
  {
    stepNumber: 3,
    id: 'step-ai-modules',
    title: 'Activer et injecter les Modules IA Innovation',
    section: 'Modules IA Innovation',
    objective: 'Ajouter des fonctionnalités intelligentes prêtes pour l\'Algérie (Traduction Darija, simulateur de prix, bouclier anti-fraude).',
    instructions: [
      'Rendez-vous dans la section « Modules IA Innovation ».',
      'Consultez le catalogue des modules natifs AI23N :',
      '  • IA-MOD-01 : Traducteur & Assistant Darija / FR / EN',
      '  • IA-MOD-02 : Bouclier Anti-Fraude CIB / Edahabia',
      '  • IA-MOD-03 : Optimiseur Tarifaire DZD & Frais 58 Wilayas',
      '  • IA-MOD-04 : Concierge Commercial Conversationnel',
      '  • IA-MOD-05 : Générateur SEO & JSON-LD Algérie',
      '  • IA-MOD-06 : Catalogue Express & Panier DZD',
      'Cochez ou décochez les modules selon les besoins de votre projet.',
      'Pour créer un module personnalisé, saisissez votre consigne dans le synthétiseur supérieur et cliquez sur « Générer Module ».',
      'Prévisualisez le résultat dans l\'onglet « Aperçu AI23N HTML » puis cliquez sur « Appliquer à la Forge ».',
    ],
    tips: [
      'Les modules s\'intègrent harmonieusement sans alourdir la page : ils ne requièrent aucune dépendance logicielle extérieure.',
      'Vous pouvez exporter un runtime exécutable autonome dans l\'onglet « Runtime Exec ».',
    ],
    shortcuts: ['Ctrl + Entrée : Synthétiser un nouveau module IA'],
  },
  {
    stepNumber: 4,
    id: 'step-super-prompts',
    title: 'Exploiter la Super Liste de Prompts Produits Exécutifs',
    section: 'Super Liste Prompts IA',
    objective: 'Générer des architectures de solutions complètes grâce à des invites produits calibrées pour l\'Algérie.',
    instructions: [
      'Ouvrez l\'onglet « Super Liste Prompts IA ».',
      'Parcourez les 12 commandes exécutives (CMD-01 à CMD-12) filtrables par niveau stratégique (Exécutif, Architecture, Commerce DZ, Croissance).',
      'Sélectionnez une commande dans la liste de gauche pour afficher son inspecteur technique détaillé à droite.',
      'Personnalisez les paramètres contextuels : nom de marque, wilaya et tarif DZD souhaité.',
      'La commande CLI `/prompt` et le texte du master prompt sont immédiatement recalculés.',
      'Cliquez sur « Lancer dans la Forge » pour compiler instantanément le site correspondant.',
      'Vous pouvez cocher plusieurs commandes et cliquer sur « Exporter .MD », « Exporter .JSON » ou « Pack .PKG » pour générer un lot complet.',
    ],
    tips: [
      'Chaque commande produit est livrée avec exactement 3 livrables concrets et une commande d\'exécution reproductible.',
    ],
    shortcuts: ['Ctrl + C sur le bouton de copie pour récupérer le prompt en presse-papier'],
  },
  {
    stepNumber: 5,
    id: 'step-cib-checkout',
    title: 'Simuler des paiements CIB, Edahabia, SMS Crédit & Recharge',
    section: 'Paiements CIB · SMS · Recharge',
    objective: 'Tester l\'encaissement sécurisé et enregistrer des transactions valides dans le système.',
    instructions: [
      'Accédez à la section « Paiements CIB · SMS · Recharge ».',
      'Sélectionnez l\'un des 3 modes de règlement :',
      '  1. « Carte CIB / Edahabia » : Saisissez un numéro de carte à 16 chiffres (utilisez les boutons de remplissage test pour une carte CIB ou Edahabia valide). Le contrôle Luhn vérifie la validité mathématique du numéro en direct.',
      '  2. « Paiement SMS Crédit » : Choisissez un palier (500, 1 000, 2 000 ou 5 000 DZD), renseignez un numéro mobile algérien (+213 5/6/7) et validez le code court opérateur (Mobilis 6600, Djezzy 7700, Ooredoo 5500).',
      '  3. « Recharge Carte Abonnement » : Sélectionnez une formule (30, 90 ou 365 jours) et saisissez un code PIN à 14-16 chiffres.',
      'Cliquez sur le bouton de validation du règlement.',
      'La transaction est immédiatement validée et ajoutée au registre des leads et au journal comptable.',
    ],
    tips: [
      'Le composant affiche en temps réel une carte bancaire virtuelle aux couleurs du réseau détecté (CIB SATIM ou Edahabia).',
      'Les numéros de cartes sont toujours masqués sous la forme 6280 **** **** 0008 pour respecter les normes de confidentialité.',
    ],
  },
  {
    stepNumber: 6,
    id: 'step-leads-sms',
    title: 'Gérer les prospects et envoyer des notifications SMS instantanées',
    section: 'Leads & Journaux',
    objective: 'Analyser l\'activité commerciale et notifier directement les clients par SMS.',
    instructions: [
      'Ouvrez la section « Leads & Journaux ».',
      'Consultez les graphiques analytiques Recharts interactifs :',
      '  • Tendance journalière des entrées sur 7, 14 ou 30 jours (par montant DZD ou par volume).',
      '  • Graphique en anneau (PieChart) montrant la répartition des méthodes d\'encaissement.',
      '  • Répartition géographique par wilaya (BarChart) identifiant vos régions les plus actives.',
      'Filtrez la liste des leads par recherche textuelle, par secteur d\'activité ou par wilaya (filtre des 58 wilayas).',
      'Pour notifier un lead par SMS : cliquez sur le bouton « SMS » sur la ligne du client ou ouvrez le gestionnaire « Crédits SMS » en haut de page.',
      'Sélectionnez un modèle de message (confirmation de commande, expédition colis 58 wilayas ou relance) et cliquez sur « Envoyer SMS ».',
      'Pour exporter l\'ensemble des données : cliquez sur « CSV » (pour tableur Excel) ou « JSON complet ».',
    ],
    tips: [
      'Activez l\'option « Auto-SMS nouveaux leads » dans la modale SMS pour que chaque nouveau client reçoive automatiquement une confirmation.',
    ],
  },
  {
    stepNumber: 7,
    id: 'step-subscription',
    title: 'Renouveler sa licence Forge Studio DZ par Carte ou Voucher',
    section: 'Abonnement & Vouchers',
    objective: 'Prolonger la durée de validité de sa licence et obtenir des crédits SMS bonus.',
    instructions: [
      'Cliquez sur le bouton « Abonnement Forge » situé en bas de la barre latérale gauche (ou sur « Renouveler par Carte / Voucher » dans la passerelle de paiement).',
      'La modale de renouvellement affiche votre formule active et le nombre de jours restants.',
      'Pour utiliser un voucher promo, cliquez sur l\'un des codes rapides proposés (ex: FORGE-PRO-30, DZ58-PACK-90, MILYES-VIP-365, FORGE-SMS-BOOST).',
      'Pour utiliser une carte physique de recharge, saisissez le code PIN à 14 ou 16 chiffres (ou cliquez sur « Générer PIN carte test » pour un essai).',
      'Vérifiez vos coordonnées d\'abonné et cliquez sur « Activer et renouveler ».',
      'Votre date d\'expiration est prolongée immédiatement et les crédits SMS bonus sont crédités sur votre portefeuille.',
    ],
    tips: [
      'Chaque renouvellement génère une entrée officielle dans l\'historique des transactions et conserve la traçabilité complète de vos licences.',
    ],
  },
  {
    stepNumber: 8,
    id: 'step-batch-pkg',
    title: 'Déployer en lot et exporter les packages AI23N (.BIN / .PKG)',
    section: 'Déploiement Batch & Export',
    objective: 'Générer des lots complets de sites web et conditionner des archives exécutables pour vos clients.',
    instructions: [
      'Rendez-vous dans la section « Déploiement Batch ».',
      'Choisissez le périmètre de génération : « Toutes les catégories » (20 sites complets) ou un secteur précis.',
      'Configurez les options communes : inclusion du widget CIB et style d\'emblème vectoriel SVG.',
      'Cliquez sur « Lancer le déploiement réel ».',
      'Le système compile chaque site individuellement, crée l\'archive binaire .BIN et sauvegarde les fichiers dans le répertoire `data/builds/`.',
      'Pour distribuer un site à un client final : cliquez sur le bouton « .PKG » pour télécharger une archive autonome prête à exécuter sans installation préalable.',
      'Vous pouvez aussi tester l\'exécution locale via le bouton « AI23N BUILD HTML Exec.pkg /prompt ».',
    ],
    tips: [
      'Les fichiers .BIN respectent le format binaire certifié MCL_MILYES débutant par l\'en-tête hexadécimal 41 49 32 33 4E.',
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Général',
    question: 'Qu\'est-ce que MCL_MILYES et Forge Studio DZ ?',
    answer: 'MCL_MILYES est une suite logicielle algérienne conçue pour générer, éditer, tester et déployer des applications web commerciales autonomes adaptées au marché algérien (monnaie en DZD, couverture des 58 wilayas, passerelle CIB/Edahabia et télécoms +213). Forge Studio DZ en est l\'environnement graphique interactif.',
  },
  {
    id: 'faq-2',
    category: 'Paiements & DZ',
    question: 'Comment sont gérées les cartes CIB SATIM et Edahabia ?',
    answer: 'La passerelle intègre un analyseur de préfixes BIN officiel (6280, 4021, 4539 pour CIB SATIM ; 628058 et 6036 pour Edahabia Algérie Poste) couplé à l\'algorithme de Luhn pour valider la clé de contrôle. Toutes les coordonnées sont masquées avant journalisation afin de respecter les standards de sécurité bancaire.',
  },
  {
    id: 'faq-3',
    category: 'Paiements & DZ',
    question: 'Comment fonctionne la couverture des 58 wilayas d\'Algérie ?',
    answer: 'L\'ensemble des modules de l\'application utilise le référentiel officiel des 58 wilayas (01 Adrar jusqu\'à 58 El Meniaa). Les sélecteurs permettent de cibler une wilaya spécifique ou l\'option nationale « Alger · 58 Wilayas ». Les frais de transport sont automatiquement ajustés selon la région géographique (Centre 400 DZD, Est/Ouest 600-650 DZD, Sud 850-1450 DZD).',
  },
  {
    id: 'faq-4',
    category: 'Abonnement & SMS',
    question: 'Comment acheter et utiliser les crédits SMS pour les leads ?',
    answer: 'Dans la fenêtre « Crédits SMS Leads », vous pouvez acquérir des packs de 100, 500 ou 2 000 SMS payables par CIB, Edahabia, SMS crédit ou carte d\'abonnement. Ces crédits permettent d\'envoyer des notifications instantanées personnalisées (confirmation de commande, avis d\'expédition) aux numéros mobiles algériens valides (+213 5/6/7).',
  },
  {
    id: 'faq-5',
    category: 'Abonnement & SMS',
    question: 'Comment renouveler un abonnement avec un voucher ou une carte recharge ?',
    answer: 'Ouvrez la fenêtre de renouvellement depuis la barre latérale ou la passerelle de paiement. Saisissez votre code voucher (ex: FORGE-PRO-30, DZ58-PACK-90, MILYES-VIP-365) ou un code PIN de carte de recharge à 14-16 chiffres. La validation prolonge immédiatement votre licence et octroie des crédits SMS bonus.',
  },
  {
    id: 'faq-6',
    category: 'Exports & Code',
    question: 'Que contiennent les formats de livraison .HTML, .BIN et .PKG ?',
    answer: 'Le fichier .HTML est une page autonome complète (HTML5/CSS3/JS Vanilla) hébergeable sur n\'importe quel serveur web standard. Le fichier .BIN est une archive binaire protégée avec en-tête certifié AI23N. Le package .PKG est un conteneur exécutable complet comprenant la page web, le runtime de lancement, le manifeste technique et le certificat d\'authenticité.',
  },
  {
    id: 'faq-7',
    category: 'Exports & Code',
    question: 'L\'application peut-elle fonctionner sans connexion Internet (offline) ?',
    answer: 'Oui ! Tous les composants compilés en mode « Modèle Local », le Studio Éditeur, les calculs de wilayas, les contrôles Luhn et les aperçus interactifs fonctionnent à 100% en local et hors-ligne sans dépendre d\'un serveur distant. Seule la synthèse via le modèle Gemini IA requiert un accès Internet avec clé API configurée.',
  },
  {
    id: 'faq-8',
    category: 'Général',
    question: 'Comment fonctionne le mode AutoScroll Show ?',
    answer: 'AutoScroll Show est un mode cinématique de présentation automatique. Lorsqu\'il est activé via le bouton dédié ou la commande CLI « autoscrollshow », la prévisualisation du site défile de manière fluide vers le bas, marque une pause de 2 secondes au pied de page pour laisser lire les détails, puis remonte vers le haut et boucle indéfiniment. Les contrôles de vitesse (0.8x à 2.5x) et de pause permettent des démonstrations clients fluides et sans manipulation manuelle.',
  },
];

export const KEYBOARD_SHORTCUTS: KeyboardShortcutItem[] = [
  {
    keyCombo: 'Ctrl + Entrée (ou Cmd + Entrée)',
    context: 'Forge, Studio Éditeur, Modules IA & Super Prompts',
    action: 'Compiler le projet, appliquer les modifications de code ou synthétiser une invite.',
  },
  {
    keyCombo: 'Échap (Escape)',
    context: 'Toutes les vues & fenêtres modales',
    action: 'Fermer la boîte de dialogue active ou annuler les modifications de code non appliquées.',
  },
  {
    keyCombo: 'autoscrollshow (CLI) ou Bouton Dédié',
    context: 'Console CLI & Aperçu Live (Forge & Studio)',
    action: 'Lancer ou mettre en pause le défilement automatique cinématique (AutoScroll Show) sur l\'aperçu.',
  },
  {
    keyCombo: 'Ctrl + S (ou Cmd + S)',
    context: 'Studio Éditeur & Forge',
    action: 'Télécharger immédiatement le fichier index.html généré.',
  },
  {
    keyCombo: 'Tabulation (Tab)',
    context: 'Éditeurs de code source',
    action: 'Insérer une indentation de 2 espaces sans quitter la zone de saisie.',
  },
];

export function exportProductExplanationMarkdown(): string {
  const lines: string[] = [
    `# ${PRODUCT_EXPLANATION.name}`,
    `**Version** : ${PRODUCT_EXPLANATION.version} | ${PRODUCT_EXPLANATION.tagline}`,
    '',
    '## Présentation Générale',
    PRODUCT_EXPLANATION.summary,
    '',
    '## Public Cible & Cas d\'Usage',
  ];

  for (const audience of PRODUCT_EXPLANATION.targetAudience) {
    lines.push(`### ${audience.title}`);
    lines.push(audience.description);
    lines.push('');
  }

  lines.push('## Piliers et Fonctionnalités Clés');
  for (const pillar of PRODUCT_EXPLANATION.corePillars) {
    lines.push(`### ${pillar.title}`);
    lines.push(pillar.summary);
    lines.push('Détails :');
    for (const d of pillar.details) {
      lines.push(`- ${d}`);
    }
    lines.push('');
  }

  lines.push('## Optimisations Spécifiques au Marché Algérien');
  for (const opt of PRODUCT_EXPLANATION.algeriaOptimizations) {
    lines.push(`- **${opt.title}** : ${opt.description}`);
  }

  return lines.join('\n');
}

export function exportUserManualMarkdown(): string {
  const lines: string[] = [
    '# Manuel d\'Utilisateur — Forge Studio DZ (MCL_MILYES)',
    'Guide pas-à-pas pour la création, l\'édition, la monétisation et le déploiement de projets web en Algérie.',
    '',
    '## Sommaire des Étapes',
  ];

  for (const step of USER_MANUAL_STEPS) {
    lines.push(`${step.stepNumber}. [${step.title}](#etape-${step.stepNumber}) — *${step.section}*`);
  }
  lines.push('');

  for (const step of USER_MANUAL_STEPS) {
    lines.push(`## Étape ${step.stepNumber} : ${step.title} {#etape-${step.stepNumber}}`);
    lines.push(`**Section** : ${step.section} | **Objectif** : ${step.objective}`);
    lines.push('');
    lines.push('### Instructions pas-à-pas :');
    for (const inst of step.instructions) {
      lines.push(`- ${inst}`);
    }
    lines.push('');
    if (step.tips.length > 0) {
      lines.push('### Conseils & Bonnes Pratiques :');
      for (const tip of step.tips) {
        lines.push(`> 💡 ${tip}`);
      }
      lines.push('');
    }
  }

  lines.push('## Raccourcis Clavier & Commandes Rapides');
  for (const sc of KEYBOARD_SHORTCUTS) {
    lines.push(`- \`${sc.keyCombo}\` : ${sc.action} *(${sc.context})*`);
  }
  lines.push('');

  lines.push('## Foire Aux Questions (FAQ)');
  for (const faq of FAQ_ITEMS) {
    lines.push(`### ${faq.question}`);
    lines.push(faq.answer);
    lines.push('');
  }

  return lines.join('\n');
}

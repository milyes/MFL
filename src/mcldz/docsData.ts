export const REPO_TREE_TEXT = `MCL_MILYES/
├── AI_AUTO.py                # CLI mince & lanceur d'orchestration
├── CHANGELOG.md              # Historique des versions (v1.0 -> v2.3)
├── README (2).md             # Notes complémentaires
├── README.MD                 # Description & guide de démarrage
├── SECURITY.md               # Modèle de menaces & validations
├── docs/
│   ├── architecture.md       # Schéma système & flux de données
│   └── data-formats.md       # Spécifications JSON & schémas
├── index.html                # Point d'entrée web standalone
├── mcl_batch_deploy.py       # Déploiement en lot multi-projets
├── src/mcldz/
│   ├── __init__.py           # Version, produit, certification
│   ├── analyzer.py           # detect_category, extraction mots-clés
│   ├── cib.py                # Formulaire & validation CIB / Edahabia
│   ├── colors.py             # Palette terminal & contraste
│   ├── config.py             # Constantes centralisées (DZD, BIN CIB/Edahabia)
│   ├── error_handler.py      # Gestionnaire d'erreurs typées & récupération
│   ├── forge.py              # Orchestrateur principal du pipeline
│   ├── generator.py          # HTML : IA Gemini + template autonome
│   ├── ideas.py              # 20 idées business + 5 catégories DZ
│   ├── logger.py             # Journaux d'événements + leads JSON/CSV
│   ├── logo.py               # Générateur SVG vectoriel déterministe
│   ├── security.py           # sanitize, validate_phone (+213 / 05-06-07)
│   └── server.py             # Serveur HTTP API & preview
└── tests/
    ├── __init__.py           # Package de tests
    ├── test_analyzer.py      # 10 tests unitaires
    ├── test_cib.py           # 7 tests unitaires
    ├── test_error_handler.py # 6 tests unitaires
    ├── test_generator.py     # 10 tests unitaires
    ├── test_logger.py        # 5 tests unitaires
    ├── test_logo.py          # 5 tests unitaires
    └── test_security.py      # 11 tests unitaires`;

export const DOCS_SECTIONS = [
  {
    id: 'architecture',
    title: 'docs/architecture.md',
    subtitle: 'Flux de traitement du pipeline MCLDZ',
    content: `# Architecture Système — MCL_MILYES

1. Entrée utilisateur (CLI AI_AUTO.py ou Studio Web)
   └─ Prompt libre ou sélection depuis le catalogue de 20 idées (ideas.ts).

2. Couche Sécurité (security.ts)
   └─ Suppression des balises <script>, échappement HTML strict, validation des URLs http/https et normalisation téléphonique algérienne (+213 5/6/7).

3. Analyseur Sectoriel (analyzer.ts)
   └─ Calcul de score pondéré sur 5 catégories (E-Commerce, Services, Tech & SaaS, Restauration, Éducation), extraction de mots-clés et tarification DZD suggérée.

4. Synthèse Visuelle & Paiement (logo.ts + cib.ts)
   └─ Génération d'un emblème SVG sans script et assemblage optionnel du bloc de règlement CIB / Edahabia avec contrôle Luhn et détection BIN.

5. Générateur & Export (generator.ts)
   └─ Mode Modèle Local déterministe ou enrichissement serveur Gemini (gemini-4-hydrogen) produisant un artefact HTML5 autonome ou une archive binaire .bin (en-tête AI23N).`,
  },
  {
    id: 'security',
    title: 'SECURITY.md',
    subtitle: 'Modèle de menaces & contrôles appliqués',
    content: `# Modèle de menaces — MCL_MILYES

Surface d'attaque identifiée :
- Injection XSS dans les champs marque, description ou titre générés en HTML/SVG.
- Numéros de téléphone malformés ou chaînes hors gabarit dans les formulaires CIB/Edahabia.
- Exposition de clés API côté navigateur lors de la génération IA.
- Données de cartes bancaires non masquées dans les journaux JSON.

Mesures de mitigation vérifiées :
1. Échappement systématique (&, <, >, ", ', /) via sanitize() avant toute interpolation HTML/SVG.
2. Validation stricte des couleurs hexadécimales (#RRGGBB) dans logo.ts et cib.ts.
3. Masquage immédiat des numéros de carte (maskCardNumber) avant stockage des leads : seuls les 4 premiers et 4 derniers chiffres sont conservés.
4. Appels @google/genai isolés exclusivement côté serveur Express (/api/forge/ai-html).
5. Rendu d'aperçu isolé dans une iframe sandbox sans allow-same-origin.`,
  },
  {
    id: 'data-formats',
    title: 'docs/data-formats.md',
    subtitle: 'Spécifications JSON des leads et journaux',
    content: `{
  "schema": "mcldz.export.v2",
  "lead": {
    "id": "lead-1764140000000-a1b2c",
    "createdAt": "2026-11-26T12:00:00.000Z",
    "fullName": "Yacine Benali",
    "phone": "+213 5 54 12 88 90",
    "operator": "Ooredoo",
    "wilaya": "Alger",
    "category": "Tech & SaaS",
    "projectTitle": "Fatora Cloud",
    "amountDzd": 7900,
    "paymentMethod": "CIB",
    "status": "Validé"
  },
  "log": {
    "id": "log-1764140000000-x9y8",
    "timestamp": "2026-11-26T12:00:00.000Z",
    "module": "forge",
    "level": "OK",
    "message": "Page HTML5 compilée (4280 octets)"
  }
}`,
  },
  {
    id: 'changelog',
    title: 'CHANGELOG.md',
    subtitle: 'Historique des versions MCL_MILYES',
    content: `# Historique des versions

## v2.3.0 (Courante)
- Intégration du module AI23N Export .BIN (en-tête binaire AI23N v2.3).
- Orchestration unifiée du pipeline forge.ts avec chronométrage par étape.
- Suite complète de 48 tests unitaires exécutables (Security 11, Analyzer 10, Generator 10, Logger 5, Logo 5, CIB 7).
- Support serveur Gemini (gemini-4-hydrogen) pour la génération de pages HTML5 sur mesure.

## v2.1.0
- Ajout du détecteur de réseau Edahabia (Algérie Poste) et validation Luhn dans cib.ts.
- Extension du catalogue à 20 idées réparties sur 5 catégories algériennes.

## v1.0.0
- Architecture initiale mcldz : CLI, analyseur lexical, générateur SVG et export JSON.`,
  },
];

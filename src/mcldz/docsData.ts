import { buildAi23nExecHtml } from './generator';

export interface DocSectionItem {
  id: string;
  title: string;
  downloadName: string;
  kind: 'markdown' | 'html';
  subtitle: string;
  content: string;
}

export const REPO_TREE_TEXT = `MCL_MILYES/
├── AI_AUTO.py                # CLI mince & lanceur d'orchestration
├── CHANGELOG.md              # Historique des versions (v1.0 -> v2.3)
├── README (2).md             # Guide rapide & commandes CLI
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

export const STANDALONE_INDEX_HTML = buildAi23nExecHtml({
  appName: 'Ubuntu Intelligence · MCL_MILYES',
  version: 'AI23N-v2.3',
  activeBrand: 'Fatora Cloud',
  activeCategory: 'Tech & SaaS',
  activePriceDzd: 7900,
});

export const DOCS_SECTIONS: DocSectionItem[] = [
  {
    id: 'readme',
    title: 'README.MD',
    downloadName: 'README.md',
    kind: 'markdown',
    subtitle: 'Présentation générale et modules MCL_MILYES',
    content: `# MCL_MILYES — Forge Studio DZ

Atelier modulaire de génération de projets commerciaux algériens (**mcldz**), incluant analyseur lexical sectoriel, générateur de pages HTML5 autonomes, studio de logos vectoriels SVG, passerelle simulée **CIB / Edahabia**, déploiement en lot (\`mcl_batch_deploy\`) et export binaire exécutable **AI23N**.

## Modules inclus
- **Forge Principale** : Orchestration complète + génération IA Gemini (\`gemini-4-hydrogen\`) ou Modèle Local.
- **Déploiement Batch** : Compilation en lot des 20 opportunités DZ sur disque (\`data/builds/\`).
- **Passerelle CIB / Edahabia** : Contrôle Luhn, préfixes BIN et normalisation téléphonique \`+213\`.
- **Leads & Journaux** : Persistance disque JSON + tendances Recharts sur 7/14/30 jours.
- **Suite de Tests** : 54 tests unitaires exécutables (\`security\`, \`analyzer\`, \`generator\`, \`logger\`, \`logo\`, \`cib\`, \`error_handler\`).`,
  },
  {
    id: 'readme-2',
    title: 'README (2).md',
    downloadName: 'README (2).md',
    kind: 'markdown',
    subtitle: 'Aide-mémoire CLI & commandes AI23N Exec',
    content: `# Guide rapide CLI & AI23N Exec — MCL_MILYES

## Commandes console intégrées
- \`help\` : Affiche les commandes disponibles dans la console Forge ou AI23N.
- \`status\` : Retourne la version active du noyau, la catégorie détectée et les modules prêts.
- \`ideas\` : Liste un aperçu du catalogue des 20 idées DZ.
- \`forge <description>\` : Met à jour le prompt et recompile immédiatement le pipeline HTML5.
- \`bin\` : Compile et télécharge l'archive binaire \`ai23n-runtime.bin\` (en-tête \`41 49 32 33 4E 00 02 03\`).
- \`clear\` : Efface le terminal.`,
  },
  {
    id: 'architecture',
    title: 'docs/architecture.md',
    downloadName: 'architecture.md',
    kind: 'markdown',
    subtitle: 'Flux de traitement du pipeline MCLDZ',
    content: `# Architecture Système — MCL_MILYES

1. **Entrée utilisateur** (\`ForgeView\`, \`BatchDeployView\` ou console CLI)
   - Prompt libre ou sélection depuis le catalogue de 20 idées (\`ideas.ts\`).

2. **Couche Sécurité** (\`security.ts\`)
   - Suppression des balises \`<script>\`, échappement HTML strict, validation URL et normalisation téléphonique algérienne (\`+213 5/6/7\`).

3. **Analyseur Sectoriel** (\`analyzer.ts\`)
   - Score pondéré sur 5 catégories (\`E-Commerce\`, \`Services\`, \`Tech & SaaS\`, \`Restauration\`, \`Éducation\`), extraction de mots-clés et tarif DZD suggéré.

4. **Synthèse Visuelle & Paiement** (\`logo.ts\` + \`cib.ts\`)
   - Emblème SVG sans script et widget CIB / Edahabia avec validation Luhn et détection BIN.

5. **Générateur & Export** (\`generator.ts\`, \`error_handler.ts\`)
   - Mode Modèle Local déterministe ou IA Gemini (\`gemini-4-hydrogen\`), encapsulation \`McldzError\` et export \`index.html\` / \`.bin\` (\`AI23N\`).`,
  },
  {
    id: 'security',
    title: 'SECURITY.md',
    downloadName: 'SECURITY.md',
    kind: 'markdown',
    subtitle: 'Modèle de menaces & contrôles appliqués',
    content: `# Modèle de menaces — MCL_MILYES

## Surface d'attaque identifiée
- Injection XSS dans les champs marque, description ou titre générés en HTML/SVG.
- Numéros de téléphone hors gabarit dans les formulaires CIB/Edahabia.
- Exposition de clés API côté navigateur lors de la génération IA.
- Données de cartes bancaires non masquées dans les journaux JSON.
- Traversée de répertoire sur les routes de builds persistés.

## Mesures de mitigation vérifiées
1. Échappement systématique via \`sanitize()\` avant toute interpolation HTML/SVG.
2. Validation stricte des couleurs hexadécimales (\`#RRGGBB\`) dans \`logo.ts\` et \`cib.ts\`.
3. Masquage immédiat des numéros de carte (\`maskCardNumber\`) avant stockage.
4. Appels \`@google/genai\` isolés côté serveur Express (\`/api/forge/ai-html\`).
5. Confinement de chemin via \`path.resolve\` et aperçus confinés dans une iframe \`sandbox="allow-scripts"\`.`,
  },
  {
    id: 'data-formats',
    title: 'docs/data-formats.md',
    downloadName: 'data-formats.md',
    kind: 'markdown',
    subtitle: 'Spécifications JSON des leads et journaux',
    content: `# Spécifications des formats JSON — MCL_MILYES

\`\`\`json
{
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
}
\`\`\``,
  },
  {
    id: 'changelog',
    title: 'CHANGELOG.md',
    downloadName: 'CHANGELOG.md',
    kind: 'markdown',
    subtitle: 'Historique des versions MCL_MILYES',
    content: `# Historique des versions

## v2.3.0 (Courante)
- Export Manager BIN & AI23N Build HTML Exec (en-tête binaire \`AI23N v2.3\`).
- Déploiement batch (\`mcl_batch_deploy\`) et gestionnaire d'erreurs (\`error_handler\`).
- Persistance disque réelle (\`data/\`), graphiques Recharts et suite complète de 54 tests unitaires.

## v2.1.0
- Détecteur de réseau Edahabia (Algérie Poste) et validation Luhn dans \`cib\`.
- Extension du catalogue à 20 idées réparties sur 5 catégories algériennes.

## v1.0.0
- Architecture initiale \`mcldz\` : CLI, analyseur lexical, générateur SVG et export JSON.`,
  },
  {
    id: 'index-html',
    title: 'index.html',
    downloadName: 'index.html',
    kind: 'html',
    subtitle: 'Exécutable HTML5 standalone (AI23N Runtime)',
    content: STANDALONE_INDEX_HTML,
  },
];

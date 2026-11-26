# MCL_MILYES — Forge Studio DZ

Atelier modulaire de génération de projets commerciaux algériens (**mcldz**), incluant analyseur lexical sectoriel, générateur de pages HTML5 autonomes, studio de logos vectoriels SVG, passerelle simulée **CIB / Edahabia**, déploiement en lot (`mcl_batch_deploy`) et export binaire exécutable **AI23N**.

## Fonctionnalités principales

- **Forge Principale (`forge`)** : Orchestration de bout en bout (assainissement XSS, détection de catégorie, génération de logo SVG, assemblage HTML5 et intégration CIB/Edahabia), avec mode local ou génération IA via Gemini (`gemini-4-hydrogen`).
- **Déploiement Batch (`mcl_batch_deploy`)** : Compilation simultanée des 20 idées du catalogue sur disque (`data/builds/`), export de manifeste JSON et index HTML consolidé.
- **Idées & Analyseur (`ideas`, `analyzer`)** : 20 opportunités réparties sur 5 secteurs algériens (`E-Commerce`, `Services`, `Tech & SaaS`, `Restauration`, `Éducation`) et analyseur de mots-clés en direct.
- **Passerelle CIB / Edahabia (`cib`)** : Validation Luhn, détection automatique du réseau par BIN et normalisation des numéros mobiles algériens (`05/06/07` / `+213`).
- **Leads & Journaux (`logger`)** : Persistance disque (`data/leads.json`, `data/logs.json`), graphiques de tendance Recharts sur 7/14/30 jours et export CSV/JSON.
- **Export Manager BIN & AI23N (`generator`)** : Compilation de l'exécutable HTML5 autonome `AI23N` et empaquetage binaire `.bin` avec en-tête `AI23N\0\x02\x03`.
- **Suite de Tests (`tests`)** : 54 tests unitaires exécutables couvrant les 7 modules du cœur `mcldz`.

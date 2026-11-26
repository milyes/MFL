# Architecture Système — MCL_MILYES

1. **Entrée utilisateur** (`ForgeView`, `BatchDeployView` ou CLI intégrée)
   - Prompt libre ou sélection depuis le catalogue de 20 idées (`ideas.ts`).
2. **Couche Sécurité** (`security.ts`)
   - Suppression des scripts, échappement HTML strict, validation URL et normalisation téléphonique algérienne (`+213 5/6/7`).
3. **Analyseur Sectoriel** (`analyzer.ts`)
   - Score pondéré sur 5 catégories (`E-Commerce`, `Services`, `Tech & SaaS`, `Restauration`, `Éducation`), extraction de mots-clés et tarif DZD conseillé.
4. **Synthèse Visuelle & Paiement** (`logo.ts` + `cib.ts`)
   - Emblème SVG sans script et widget CIB / Edahabia avec validation Luhn et détection BIN.
5. **Générateur & Gestionnaire d'erreurs** (`generator.ts`, `error_handler.ts`)
   - Mode Modèle Local déterministe ou IA Gemini (`gemini-4-hydrogen`), encapsulation `McldzError` et export `.html` / `.bin` (`AI23N`).
6. **Persistance & Journalisation** (`server.ts`, `logger.ts`)
   - Sauvegarde JSON/HTML dans `data/` et suivi analytique Recharts.

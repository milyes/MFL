# Modèle de menaces & sécurité — MCL_MILYES

## Surface d'attaque identifiée
1. Injection XSS dans les noms de marque, descriptions ou champs leads rendus en HTML/SVG.
2. Numéros de téléphone hors gabarit algérien ou données de carte non masquées dans les journaux.
3. Exposition de clés API côté navigateur lors de la génération assistée par IA.
4. Traversée de répertoire lors de la lecture ou de l'écriture des builds sur disque.
5. Exécution non confinée de pages HTML générées ou d'archives `.bin` inspectées.

## Mesures de mitigation appliquées
- **Échappement strict (`security.ts`)** : `sanitize()`, `stripTagsAndScripts()` et `sanitizeUrl()` neutralisent balises, gestionnaires `on*=` et schémas `javascript:` / `data:`.
- **Validation SVG & CIB** : validation stricte des couleurs `#RRGGBB` et masquage immédiat des numéros de carte (`maskCardNumber`).
- **Isolation serveur** : `GEMINI_API_KEY` est utilisée exclusivement côté Express (`/api/forge/ai-html`).
- **Confinement disque** : vérification systématique `resolvedPath.startsWith(baseDir + path.sep)` dans `server.ts`.
- **Bac à sable navigateur** : tous les aperçus `srcDoc` utilisent `sandbox="allow-scripts"` sans `allow-same-origin`, et `/builds/*.html` applique `Content-Security-Policy: sandbox allow-scripts allow-forms`.

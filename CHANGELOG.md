# Historique des versions — MCL_MILYES

## v2.3.0 (Courante)
- Intégration du module **Export Manager BIN & AI23N Build HTML Exec** (signature binaire `AI23N\0\x02\x03` et inspecteur `.bin`).
- Ajout du déploiement en lot (`mcl_batch_deploy`) et du gestionnaire d'erreurs structuré (`error_handler`).
- Persistance réelle sur disque (`data/leads.json`, `data/logs.json`, `data/builds/`, `data/batches/`) et service HTTP sandboxé `/builds/*`.
- Visualisation Recharts des tendances leads & paiements CIB/Edahabia sur 7, 14 et 30 jours.
- Suite complète de 54 tests unitaires exécutables (`security`, `analyzer`, `generator`, `logger`, `logo`, `cib`, `error_handler`).

## v2.1.0
- Détection du réseau **Edahabia** (Algérie Poste) et contrôle Luhn dans `cib`.
- Extension du catalogue à 20 idées réparties sur 5 catégories algériennes.

## v1.0.0
- Architecture initiale `mcldz` : CLI, analyseur lexical, générateur SVG et export JSON.

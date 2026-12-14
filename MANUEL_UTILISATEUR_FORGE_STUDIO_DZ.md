# Manuel d'Utilisateur — Forge Studio DZ (MCL_MILYES)
Guide pas-à-pas pour la création, l'édition, la monétisation et le déploiement de projets web en Algérie.

## Sommaire des Étapes
1. [Créer et configurer un projet web dans la Forge](#etape-1) — *Forge Principale*
2. [Personnaliser le code dans le Studio Éditeur Webapp](#etape-2) — *Studio Éditeur Webapp*
3. [Activer et injecter les Modules IA Innovation](#etape-3) — *Modules IA Innovation*
4. [Exploiter la Super Liste de Prompts Produits Exécutifs](#etape-4) — *Super Liste Prompts IA*
5. [Simuler des paiements CIB, Edahabia, SMS Crédit & Recharge](#etape-5) — *Paiements CIB · SMS · Recharge*
6. [Gérer les prospects et envoyer des notifications SMS instantanées](#etape-6) — *Leads & Journaux*
7. [Renouveler sa licence Forge Studio DZ par Carte ou Voucher](#etape-7) — *Abonnement & Vouchers*
8. [Déployer en lot et exporter les packages AI23N (.BIN / .PKG)](#etape-8) — *Déploiement Batch & Export*

## Étape 1 : Créer et configurer un projet web dans la Forge {#etape-1}
**Section** : Forge Principale | **Objectif** : Générer une page commerciale HTML5 complète et adaptée au marché algérien.

### Instructions pas-à-pas :
- Accédez à la section « Forge Principale » depuis le menu de navigation de gauche.
- Saisissez le « Nom de marque » de votre entreprise ou projet (ex: Fatora Cloud, Atlas Craft DZ).
- Sélectionnez la « Wilaya / Zone » d'intervention parmi les 58 wilayas d'Algérie ou choisissez « Alger · 58 Wilayas » pour une couverture nationale.
- Rédigez la description de votre offre dans le champ « Description du projet ». Vous pouvez aussi sélectionner une des 20 idées préconfigurées dans le menu déroulant.
- Vérifiez la catégorie sectorielle détectée automatiquement (ou forcez-la au besoin : Tech & SaaS, E-Commerce, Services, Restauration, Éducation).
- Ajustez le « Tarif de référence en DZD » et choisissez la forme d'emblème vectoriel SVG (Hexagone, Croissant, Orbite, Bouclier).
- Choisissez le mode de génération : « Modèle Local » (déterministe, instantané et hors-ligne) ou « IA Gemini » (rédige un pitch marketing enrichi).
- Cliquez sur « Compiler (Local) » ou « Générer (Gemini) » (raccourci : Ctrl+Entrée).

### Conseils & Bonnes Pratiques :
> 💡 La Forge applique systématiquement un filtre anti-XSS sur vos textes pour garantir une sécurité absolue.
> 💡 Vous pouvez tester l'interactivité de la page directement dans l'onglet « Aperçu Live » situé sur la colonne de droite.

## Étape 2 : Personnaliser le code dans le Studio Éditeur Webapp {#etape-2}
**Section** : Studio Éditeur Webapp | **Objectif** : Modifier le balisage HTML, les styles CSS et le comportement JavaScript Vanilla de votre page.

### Instructions pas-à-pas :
- Cliquez sur « Studio Éditor Webapp » dans le menu latéral (ou cliquez sur « Ouvrir Studio » depuis un module).
- Le Studio charge automatiquement le code actuellement compilé dans la Forge Principale.
- Naviguez entre les 3 éditeurs spécialisés : « Structure HTML », « Styles CSS » et « Scripts JS ».
- Modifiez les textes, ajustez les couleurs avec la palette sectorielle ou ajoutez vos propres blocs interactifs.
- L'aperçu se rafraîchit en direct dans l'iframe sécurisée sous le formulaire de code.
- Pour enregistrer vos modifications dans la Forge, cliquez sur « Appliquer à la Forge Principale ».
- Pour télécharger le fichier complet prêt à héberger, cliquez sur « Télécharger .HTML ».

### Conseils & Bonnes Pratiques :
> 💡 Vous pouvez injecter des extraits prédéfinis (Hero, Grille de prix, Témoignages) en un clic grâce au menu déroulant de snippets.
> 💡 La touche Tabulation insère 2 espaces sans quitter le champ de texte.

## Étape 3 : Activer et injecter les Modules IA Innovation {#etape-3}
**Section** : Modules IA Innovation | **Objectif** : Ajouter des fonctionnalités intelligentes prêtes pour l'Algérie (Traduction Darija, simulateur de prix, bouclier anti-fraude).

### Instructions pas-à-pas :
- Rendez-vous dans la section « Modules IA Innovation ».
- Consultez le catalogue des modules natifs AI23N :
-   • IA-MOD-01 : Traducteur & Assistant Darija / FR / EN
-   • IA-MOD-02 : Bouclier Anti-Fraude CIB / Edahabia
-   • IA-MOD-03 : Optimiseur Tarifaire DZD & Frais 58 Wilayas
-   • IA-MOD-04 : Concierge Commercial Conversationnel
-   • IA-MOD-05 : Générateur SEO & JSON-LD Algérie
-   • IA-MOD-06 : Catalogue Express & Panier DZD
- Cochez ou décochez les modules selon les besoins de votre projet.
- Pour créer un module personnalisé, saisissez votre consigne dans le synthétiseur supérieur et cliquez sur « Générer Module ».
- Prévisualisez le résultat dans l'onglet « Aperçu AI23N HTML » puis cliquez sur « Appliquer à la Forge ».

### Conseils & Bonnes Pratiques :
> 💡 Les modules s'intègrent harmonieusement sans alourdir la page : ils ne requièrent aucune dépendance logicielle extérieure.
> 💡 Vous pouvez exporter un runtime exécutable autonome dans l'onglet « Runtime Exec ».

## Étape 4 : Exploiter la Super Liste de Prompts Produits Exécutifs {#etape-4}
**Section** : Super Liste Prompts IA | **Objectif** : Générer des architectures de solutions complètes grâce à des invites produits calibrées pour l'Algérie.

### Instructions pas-à-pas :
- Ouvrez l'onglet « Super Liste Prompts IA ».
- Parcourez les 12 commandes exécutives (CMD-01 à CMD-12) filtrables par niveau stratégique (Exécutif, Architecture, Commerce DZ, Croissance).
- Sélectionnez une commande dans la liste de gauche pour afficher son inspecteur technique détaillé à droite.
- Personnalisez les paramètres contextuels : nom de marque, wilaya et tarif DZD souhaité.
- La commande CLI `/prompt` et le texte du master prompt sont immédiatement recalculés.
- Cliquez sur « Lancer dans la Forge » pour compiler instantanément le site correspondant.
- Vous pouvez cocher plusieurs commandes et cliquer sur « Exporter .MD », « Exporter .JSON » ou « Pack .PKG » pour générer un lot complet.

### Conseils & Bonnes Pratiques :
> 💡 Chaque commande produit est livrée avec exactement 3 livrables concrets et une commande d'exécution reproductible.

## Étape 5 : Simuler des paiements CIB, Edahabia, SMS Crédit & Recharge {#etape-5}
**Section** : Paiements CIB · SMS · Recharge | **Objectif** : Tester l'encaissement sécurisé et enregistrer des transactions valides dans le système.

### Instructions pas-à-pas :
- Accédez à la section « Paiements CIB · SMS · Recharge ».
- Sélectionnez l'un des 3 modes de règlement :
-   1. « Carte CIB / Edahabia » : Saisissez un numéro de carte à 16 chiffres (utilisez les boutons de remplissage test pour une carte CIB ou Edahabia valide). Le contrôle Luhn vérifie la validité mathématique du numéro en direct.
-   2. « Paiement SMS Crédit » : Choisissez un palier (500, 1 000, 2 000 ou 5 000 DZD), renseignez un numéro mobile algérien (+213 5/6/7) et validez le code court opérateur (Mobilis 6600, Djezzy 7700, Ooredoo 5500).
-   3. « Recharge Carte Abonnement » : Sélectionnez une formule (30, 90 ou 365 jours) et saisissez un code PIN à 14-16 chiffres.
- Cliquez sur le bouton de validation du règlement.
- La transaction est immédiatement validée et ajoutée au registre des leads et au journal comptable.

### Conseils & Bonnes Pratiques :
> 💡 Le composant affiche en temps réel une carte bancaire virtuelle aux couleurs du réseau détecté (CIB SATIM ou Edahabia).
> 💡 Les numéros de cartes sont toujours masqués sous la forme 6280 **** **** 0008 pour respecter les normes de confidentialité.

## Étape 6 : Gérer les prospects et envoyer des notifications SMS instantanées {#etape-6}
**Section** : Leads & Journaux | **Objectif** : Analyser l'activité commerciale et notifier directement les clients par SMS.

### Instructions pas-à-pas :
- Ouvrez la section « Leads & Journaux ».
- Consultez les graphiques analytiques Recharts interactifs :
-   • Tendance journalière des entrées sur 7, 14 ou 30 jours (par montant DZD ou par volume).
-   • Graphique en anneau (PieChart) montrant la répartition des méthodes d'encaissement.
-   • Répartition géographique par wilaya (BarChart) identifiant vos régions les plus actives.
- Filtrez la liste des leads par recherche textuelle, par secteur d'activité ou par wilaya (filtre des 58 wilayas).
- Pour notifier un lead par SMS : cliquez sur le bouton « SMS » sur la ligne du client ou ouvrez le gestionnaire « Crédits SMS » en haut de page.
- Sélectionnez un modèle de message (confirmation de commande, expédition colis 58 wilayas ou relance) et cliquez sur « Envoyer SMS ».
- Pour exporter l'ensemble des données : cliquez sur « CSV » (pour tableur Excel) ou « JSON complet ».

### Conseils & Bonnes Pratiques :
> 💡 Activez l'option « Auto-SMS nouveaux leads » dans la modale SMS pour que chaque nouveau client reçoive automatiquement une confirmation.

## Étape 7 : Renouveler sa licence Forge Studio DZ par Carte ou Voucher {#etape-7}
**Section** : Abonnement & Vouchers | **Objectif** : Prolonger la durée de validité de sa licence et obtenir des crédits SMS bonus.

### Instructions pas-à-pas :
- Cliquez sur le bouton « Abonnement Forge » situé en bas de la barre latérale gauche (ou sur « Renouveler par Carte / Voucher » dans la passerelle de paiement).
- La modale de renouvellement affiche votre formule active et le nombre de jours restants.
- Pour utiliser un voucher promo, cliquez sur l'un des codes rapides proposés (ex: FORGE-PRO-30, DZ58-PACK-90, MILYES-VIP-365, FORGE-SMS-BOOST).
- Pour utiliser une carte physique de recharge, saisissez le code PIN à 14 ou 16 chiffres (ou cliquez sur « Générer PIN carte test » pour un essai).
- Vérifiez vos coordonnées d'abonné et cliquez sur « Activer et renouveler ».
- Votre date d'expiration est prolongée immédiatement et les crédits SMS bonus sont crédités sur votre portefeuille.

### Conseils & Bonnes Pratiques :
> 💡 Chaque renouvellement génère une entrée officielle dans l'historique des transactions et conserve la traçabilité complète de vos licences.

## Étape 8 : Déployer en lot et exporter les packages AI23N (.BIN / .PKG) {#etape-8}
**Section** : Déploiement Batch & Export | **Objectif** : Générer des lots complets de sites web et conditionner des archives exécutables pour vos clients.

### Instructions pas-à-pas :
- Rendez-vous dans la section « Déploiement Batch ».
- Choisissez le périmètre de génération : « Toutes les catégories » (20 sites complets) ou un secteur précis.
- Configurez les options communes : inclusion du widget CIB et style d'emblème vectoriel SVG.
- Cliquez sur « Lancer le déploiement réel ».
- Le système compile chaque site individuellement, crée l'archive binaire .BIN et sauvegarde les fichiers dans le répertoire `data/builds/`.
- Pour distribuer un site à un client final : cliquez sur le bouton « .PKG » pour télécharger une archive autonome prête à exécuter sans installation préalable.
- Vous pouvez aussi tester l'exécution locale via le bouton « AI23N BUILD HTML Exec.pkg /prompt ».

### Conseils & Bonnes Pratiques :
> 💡 Les fichiers .BIN respectent le format binaire certifié MCL_MILYES débutant par l'en-tête hexadécimal 41 49 32 33 4E.

## Raccourcis Clavier & Commandes Rapides
- `Ctrl + Entrée (ou Cmd + Entrée)` : Compiler le projet, appliquer les modifications de code ou synthétiser une invite. *(Forge, Studio Éditeur, Modules IA & Super Prompts)*
- `Échap (Escape)` : Fermer la boîte de dialogue active ou annuler les modifications de code non appliquées. *(Toutes les vues & fenêtres modales)*
- `autoscrollshow (CLI) ou Bouton Dédié` : Lancer ou mettre en pause le défilement automatique cinématique (AutoScroll Show) sur l'aperçu. *(Console CLI & Aperçu Live (Forge & Studio))*
- `Ctrl + S (ou Cmd + S)` : Télécharger immédiatement le fichier index.html généré. *(Studio Éditeur & Forge)*
- `Tabulation (Tab)` : Insérer une indentation de 2 espaces sans quitter la zone de saisie. *(Éditeurs de code source)*

## Foire Aux Questions (FAQ)
### Qu'est-ce que MCL_MILYES et Forge Studio DZ ?
MCL_MILYES est une suite logicielle algérienne conçue pour générer, éditer, tester et déployer des applications web commerciales autonomes adaptées au marché algérien (monnaie en DZD, couverture des 58 wilayas, passerelle CIB/Edahabia et télécoms +213). Forge Studio DZ en est l'environnement graphique interactif.

### Comment sont gérées les cartes CIB SATIM et Edahabia ?
La passerelle intègre un analyseur de préfixes BIN officiel (6280, 4021, 4539 pour CIB SATIM ; 628058 et 6036 pour Edahabia Algérie Poste) couplé à l'algorithme de Luhn pour valider la clé de contrôle. Toutes les coordonnées sont masquées avant journalisation afin de respecter les standards de sécurité bancaire.

### Comment fonctionne la couverture des 58 wilayas d'Algérie ?
L'ensemble des modules de l'application utilise le référentiel officiel des 58 wilayas (01 Adrar jusqu'à 58 El Meniaa). Les sélecteurs permettent de cibler une wilaya spécifique ou l'option nationale « Alger · 58 Wilayas ». Les frais de transport sont automatiquement ajustés selon la région géographique (Centre 400 DZD, Est/Ouest 600-650 DZD, Sud 850-1450 DZD).

### Comment acheter et utiliser les crédits SMS pour les leads ?
Dans la fenêtre « Crédits SMS Leads », vous pouvez acquérir des packs de 100, 500 ou 2 000 SMS payables par CIB, Edahabia, SMS crédit ou carte d'abonnement. Ces crédits permettent d'envoyer des notifications instantanées personnalisées (confirmation de commande, avis d'expédition) aux numéros mobiles algériens valides (+213 5/6/7).

### Comment renouveler un abonnement avec un voucher ou une carte recharge ?
Ouvrez la fenêtre de renouvellement depuis la barre latérale ou la passerelle de paiement. Saisissez votre code voucher (ex: FORGE-PRO-30, DZ58-PACK-90, MILYES-VIP-365) ou un code PIN de carte de recharge à 14-16 chiffres. La validation prolonge immédiatement votre licence et octroie des crédits SMS bonus.

### Que contiennent les formats de livraison .HTML, .BIN et .PKG ?
Le fichier .HTML est une page autonome complète (HTML5/CSS3/JS Vanilla) hébergeable sur n'importe quel serveur web standard. Le fichier .BIN est une archive binaire protégée avec en-tête certifié AI23N. Le package .PKG est un conteneur exécutable complet comprenant la page web, le runtime de lancement, le manifeste technique et le certificat d'authenticité.

### L'application peut-elle fonctionner sans connexion Internet (offline) ?
Oui ! Tous les composants compilés en mode « Modèle Local », le Studio Éditeur, les calculs de wilayas, les contrôles Luhn et les aperçus interactifs fonctionnent à 100% en local et hors-ligne sans dépendre d'un serveur distant. Seule la synthèse via le modèle Gemini IA requiert un accès Internet avec clé API configurée.

### Comment fonctionne le mode AutoScroll Show ?
AutoScroll Show est un mode cinématique de présentation automatique. Lorsqu'il est activé via le bouton dédié ou la commande CLI « autoscrollshow », la prévisualisation du site défile de manière fluide vers le bas, marque une pause de 2 secondes au pied de page pour laisser lire les détails, puis remonte vers le haut et boucle indéfiniment. Les contrôles de vitesse (0.8x à 2.5x) et de pause permettent des démonstrations clients fluides et sans manipulation manuelle.

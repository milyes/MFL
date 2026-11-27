
NETSECUREPRO IA — AI23N-EXEC.pkg
GUIDE CLIENT — 100% LOCAL
RÈGLE D'OR : NOUS NE STOCKONS RIEN. VOUS STOCKEZ VOTRE COPIE.


Bonjour,

Vous avez reçu votre copie personnelle :
    - AI23N-EXEC.pkg — votre conteneur
    - CERTIFICAT.txt — votre preuve de livraison

CE QUE VOUS AVEZ REÇU

- Un fichier unique, 100% local, sans cloud obligatoire.
- Votre copie vous appartient. Nous ne stockons pas vos données.
- Vos leads restent chez vous, dans votre fichier leads.
- Aucun numéro de carte, aucune expiration, aucun CVV
  n'est jamais envoyé ni enregistré par ce système.
  Seul votre lead (nom / téléphone / message) est enregistré.

COMMENT VÉRIFIER VOTRE COPIE (2 minutes)

1. Ouvrez un terminal dans le dossier reçu.
2. Tapez :
     sha256sum AI23N-EXEC.pkg
3. Comparez le résultat avec le SHA256 écrit dans CERTIFICAT.txt.

    - Si c'est IDENTIQUE : votre copie est authentique, 0 perte, 0 modification.
    - Si c'est DIFFÉRENT : n'utilisez pas ce fichier, contactez-nous.

COMMENT LANCER EN LOCAL

1. Dépaqueter (1 fois) :
     python3 -c "import struct; d=open('AI23N-EXEC.pkg','rb').read(); n=int.from_bytes(d[8:12],'big'); open('BIN.html','wb').write(d[12+27:12+27+n])"
2. Servir en local :
     python3 -m http.server 8082 --bind 127.0.0.1
3. Ouvrir :
     http://127.0.0.1:8082/BIN.html

Aucune installation cloud, aucun compte, aucun Docker.
Fonctionne même sans internet, en mode avion.

VOS DONNÉES

- Vous êtes propriétaire de votre copie et de vos leads.
- Nous ne conservons que le certificat (SHA + date) comme preuve de livraison.
- Si notre serveur s'arrête, votre copie continue de fonctionner.
- Si vous changez de poste, copiez simplement votre dossier, vérifiez le SHA, relancez.

GARANTIE

Nous certifions que le fichier livré correspond au SHA256 indiqué
dans CERTIFICAT.txt à la date indiquée.
Cette certification garantit l'authenticité du fichier livré.
Elle ne constitue pas une garantie anti-hacking absolue.

SUPPORT

Pour toute vérification, envoyez-nous votre SHA256 et la date
de votre CERTIFICAT.txt. Nous comparerons avec notre preuve de livraison.

NETSECUREPRO IA — AI23N
100% local. Le client garde sa copie. Nous offrons l'innovation.


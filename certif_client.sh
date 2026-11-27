#!/bin/sh
# SERVICE CLIENTS — CERTIFICATION AI23N + SHA256 — 0 dépendance
set -eu
PKG=${1:-prompt/EXEC.pkg}
CLIENT=${2:-"CLIENT"}
OUT=${3:-prompt/CERTIFICAT.txt}
SHA=$(sha256sum "$PKG" | cut -d' ' -f1)
SIZE=$(wc -c < "$PKG")
DATE=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
cat > "$OUT" <<CERT

NETSECUREPRO IA — CERTIFICAT AI23N
SERVICE CLIENTS — 100% LOCAL

Client : $CLIENT
Fichier : $PKG
Taille : $SIZE octets
SHA256 : $SHA
Date (UTC) : $DATE
MAGIC : AI23N 00 02 03
Garantie : 0 API / 0 Cloud / 0 dépendance
Copie : LE CLIENT GARDE SA COPIE
Vérification : sha256sum $PKG
  -> doit afficher exactement le SHA ci-dessus
  -> si différent, copie modifiée / non certifiée

CERT
echo "CERTIFICAT: $OUT"
cat "$OUT"

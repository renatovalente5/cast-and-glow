#!/bin/sh
# Constrói as três propostas num só site: A na raiz, B e C em /propostas/b/ e /propostas/c/
# (os ficheiros partilhados — letras, imagens, CSS, JS e os dados da loja — ficam só na A; a B e a C usam-nos de lá).
#   sh scripts/construir.sh                                                 pré-visualização local (http://127.0.0.1:8999)
#   sh scripts/construir.sh /cast-and-glow https://renatovalente5.github.io  o GitHub Pages
set -e
cd "$(dirname "$0")/.."
B="${1:-}"
S="${2:-http://127.0.0.1:8999}"
V="$(date +%s | tail -c 7)"
P="{\"a\":\"$B\",\"b\":\"$B/propostas/b\",\"c\":\"$B/propostas/c\"}"
node src/build.mjs --variante=a --base="$B" --base-img="$B" --site="$S" --propostas="$P" --saida=_site --versao="$V"
node src/build.mjs --variante=b --base="$B/propostas/b" --base-img="$B" --site="$S" --propostas="$P" --saida=_site/propostas/b --versao="$V"
node src/build.mjs --variante=c --base="$B/propostas/c" --base-img="$B" --site="$S" --propostas="$P" --saida=_site/propostas/c --versao="$V"

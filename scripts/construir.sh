#!/bin/sh
# Constrói as três propostas num só site: A na raiz, B e C em /propostas/b/ e /propostas/c/
# (os ficheiros partilhados — letras, imagens, CSS, JS e os dados da loja — ficam só na A; a B e a C usam-nos de lá).
#   sh scripts/construir.sh                                                 pré-visualização local (http://127.0.0.1:8999)
#   sh scripts/construir.sh "" <SITE_URL>                                   o Worker da Cloudflare, na raiz (o CI lê o SITE_URL)
set -e
cd "$(dirname "$0")/.."
B="${1:-}"
S="${2:-http://127.0.0.1:8999}"
V="$(date +%s | tail -c 7)"
# A barrinha de baixo só mostra as propostas enviadas à cliente. A 28 nov 2026 o Renato mandou enviar só a A e a B:
# a C continua construída em /propostas/c/, mas sem ligação. Para a mostrar outra vez, juntar ,"c":"$B/propostas/c".
P="{\"a\":\"$B\",\"b\":\"$B/propostas/b\"}"
node src/build.mjs --variante=a --base="$B" --base-img="$B" --site="$S" --propostas="$P" --saida=_site --versao="$V"
node src/build.mjs --variante=b --base="$B/propostas/b" --base-img="$B" --site="$S" --propostas="$P" --saida=_site/propostas/b --versao="$V"
node src/build.mjs --variante=c --base="$B/propostas/c" --base-img="$B" --site="$S" --propostas="$P" --saida=_site/propostas/c --versao="$V"

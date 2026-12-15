# Cast & Glow Studio — loja online

Site da **Cast & Glow Studio** (@studiocastandglow, Susana Estêvão; antes Atelier Susana Estêvão): velas artesanais
em cera de soja, peças em jesmonite, flores em cera e lembranças para eventos, feitas e embaladas à mão.

- Pré-visualização: Worker da Cloudflare só de ficheiros (`cast-and-glow-site`, desde 14 dez 2026), na raiz do endereço
  workers.dev da variável `SITE_URL` do repositório (noindex; o pagamento ainda não está ligado).
  Três sites para a cliente escolher, cada um com o seu cabeçalho, rodapé, início, loja e ficha: A «Cera» na raiz,
  B «Chama» em `/propostas/b/`, C «Estúdio» em `/propostas/c/` (o conteúdo, as regras e o carrinho são os mesmos).
  À cliente só foram a A e a B (28 nov 2026): a C continua construída, mas fora da barrinha das propostas
  (`scripts/construir.sh`, a variável P).
- Conteúdo: `content/marca.json` (contactos, entrega, Natal), `content/produtos.json` (categorias, 23 peças: as 13 do
  catálogo de Natal 2026 com preço, as outras sob consulta) e `media/fotos/` (fotografias do Instagram da marca).
- Regras dos preços e das escolhas: `assets/js/regras.js` (o gerador e o carrinho no browser usam o mesmo ficheiro).

```sh
python3 scripts/imagens.py     # versões web das fotografias (só quando mudar media/fotos/)
sh scripts/construir.sh        # gera _site/ com as três propostas (local: node scripts/servir.mjs → http://127.0.0.1:8999)
node scripts/testar.mjs        # testes do conteúdo, dos preços e das páginas construídas
```

// O esqueleto de todas as páginas: <head>, o cabeçalho e o rodapé da proposta, a gaveta do carrinho e a barrinha
// para trocar de proposta (só na pré-visualização).
import { CFG, MARCA, esc, url, asset, absoluto, absolutoAsset, icone } from './util.mjs';

export const PROPOSTAS = { a: 'Cera', b: 'Chama', c: 'Estúdio' };

function propostas(caminho) {
  if (!CFG.previa || !CFG.propostas) return '';
  const links = Object.entries(CFG.propostas).map(([v, base]) => {
    const atual = v === CFG.variante;
    return `<a href="${base}${caminho}"${atual ? ' aria-current="true"' : ''}><strong>${v.toUpperCase()}</strong> ${esc(PROPOSTAS[v])}</a>`;
  }).join('');
  return `<aside class="propostas" aria-label="As três propostas do site" data-fixo-fim><span>Site</span>${links}</aside>`;
}

/** A gaveta do carrinho (igual nas três; cada proposta veste-a no seu CSS). */
function gaveta() {
  return `<dialog class="gaveta" data-gaveta aria-labelledby="gaveta-titulo">
  <div class="gaveta__caixa">
    <header class="gaveta__topo">
      <h2 id="gaveta-titulo">O seu carrinho</h2>
      <button class="gaveta__fechar" type="button" data-fechar-gaveta>${icone('fechar')}<span class="sr">Fechar o carrinho</span></button>
    </header>
    <div class="gaveta__linhas" data-linhas-gaveta><p class="vazio">A carregar…</p></div>
    <footer class="gaveta__base" data-base-gaveta hidden>
      <p class="gaveta__total"><span>Subtotal</span><strong data-subtotal-gaveta></strong></p>
      <p class="gaveta__nota">Os portes aparecem no passo seguinte.</p>
      <a class="botao botao--acao botao--largo" href="${url('/finalizar/')}">Finalizar a encomenda</a>
      <a class="gaveta__ver" href="${url('/carrinho/')}">Ver o carrinho</a>
    </footer>
  </div>
</dialog>
<div class="aviso-carrinho" data-aviso role="status" aria-live="polite"></div>`;
}

export function documento(v, pg) {
  const nome = MARCA.nome;
  const titulo = pg.inicio ? `${nome} · Velas artesanais e jesmonite, feitas à mão` : `${pg.titulo} · ${nome}`;
  const descricao = pg.descricao || MARCA.descricao;
  const imagem = pg.imagem || absolutoAsset(`/assets/marca/partilha-${CFG.variante}.jpg`);
  const imagemTam = pg.imagem ? '' : '\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">';
  const indexar = !CFG.previa && pg.indexar !== false;
  const ld = (pg.ld || []).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n');
  const q = `?v=${CFG.versao}`;
  return `<!doctype html>
<html lang="pt-PT" class="v-${CFG.variante}" data-base="${esc(CFG.base)}" data-base-img="${esc(CFG.baseImg)}" data-versao="${esc(CFG.versao)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
${indexar ? `<link rel="canonical" href="${absoluto(pg.caminho)}">` : '<meta name="robots" content="noindex, nofollow">'}
<meta property="og:type" content="${pg.ogTipo || 'website'}">
<meta property="og:locale" content="pt_PT">
<meta property="og:site_name" content="${esc(nome)}">
<meta property="og:title" content="${esc(pg.inicio ? nome : pg.titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:url" content="${absoluto(pg.caminho)}">
<meta property="og:image" content="${imagem}">${imagemTam}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${v.tema}">
<link rel="icon" href="${asset('/assets/marca/favicon.ico')}" sizes="32x32">
<link rel="icon" href="${asset('/assets/marca/icone-192.png')}" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="${asset('/assets/marca/icone-180.png')}">
${v.fontes.map((f) => `<link rel="preload" href="${asset('/assets/fontes/' + f)}" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="${asset('/assets/fontes/fontes.css')}${q}">
<link rel="stylesheet" href="${asset('/assets/css/comum.css')}${q}">
<link rel="stylesheet" href="${asset(`/assets/css/${CFG.variante}.css`)}${q}">
<script type="module" src="${asset('/assets/js/site.js')}${q}"></script>
${ld}
</head>
<body class="pg-${esc(pg.id)}${pg.classe ? ' ' + pg.classe : ''}" data-pagina="${esc(pg.id)}">
<a class="saltar" href="#conteudo">Saltar para o conteúdo</a>
${v.cabecalho(pg)}
<main id="conteudo">
${pg.corpo}
</main>
${v.rodape(pg)}
${gaveta()}
${propostas(pg.caminho)}
</body>
</html>
`;
}

/** Os dados estruturados da página inicial (o negócio e o site). */
export function ldInicio() {
  return [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: MARCA.nome, alternateName: MARCA.curto, url: absoluto('/') },
    {
      '@context': 'https://schema.org', '@type': 'Store', name: MARCA.nome, url: absoluto('/'),
      logo: absolutoAsset('/assets/marca/icone-512.png'), image: absolutoAsset(`/assets/marca/partilha-${CFG.variante}.jpg`),
      email: MARCA.email, slogan: MARCA.lema, description: MARCA.descricao,
      sameAs: [`https://www.instagram.com/${MARCA.instagram}/`],
    },
  ];
}

// Proposta C «Estúdio»: branca, moderna, como uma galeria. Letra SUSE em tudo. No computador, uma coluna lateral fixa
// com o monograma, o nome e o menu (o conteúdo corre à direita); no telemóvel, uma barra em cima e o menu numa folha
// que sobe de baixo. Início em mosaico de fotografias; loja em filas por categoria; ficha com as fotografias em grelha.
import {
  MARCA, CATEGORIAS, esc, url, icone, foto, nomeMarca, monograma, instagramUrl, waUrl, WA_GERAL, mailto, ANO,
  produtosDe, categoriaDe, urlProduto, urlCategoria, precoCartao, destaquesNatal, PRODUTOS,
} from './util.mjs';
import {
  formPeca, notasPeca, factoPeca, precoPeca, dadosProduto, vizinhos, eventos, sobre, comoEncomendar, carrinho,
  finalizar, obrigado, naoEncontrada, NATAL_ATE,
} from './comum.mjs';
import { paginasDeTexto } from './textos.mjs';
import { ldInicio } from './layout.mjs';
import { restaurarLugar } from './lugar.mjs';
import { livroReclamacoes } from '../legal-comum/index.mjs';
import { assinatura } from './assinatura-r-digital.mjs';

const NAV = [['/', 'Início'], ['/loja/', 'Loja'], ['/eventos/', 'Eventos'], ['/sobre/', 'Sobre'], ['/contactos/', 'Contactos']];
const atual = (pg, c) => {
  if (c === '/') return pg.caminho === '/';
  if (c === '/loja/') return pg.caminho.startsWith('/loja/') || pg.id === 'produto';
  return pg.caminho.startsWith(c);
};

function cabecalho(pg) {
  const ligacoes = (sub) => NAV.map(([c, t]) => `<a class="c-nav__ligacao" href="${url(c)}"${atual(pg, c) ? ' aria-current="page"' : ''}>${t}</a>${c === '/loja/' && sub ? `<div class="c-nav__sub">${CATEGORIAS.map((k) => `<a href="${urlCategoria(k.id)}"${pg.caminho === `/loja/${k.id}/` || (pg.id === 'produto' && pg.categoria === k.id) ? ' aria-current="page"' : ''}>${esc(k.nome)}</a>`).join('')}</div>` : ''}`).join('');
  return `<header class="c-lado" data-topo>
  <div class="c-lado__barra">
    <a class="c-lado__marca" href="${url('/')}" aria-label="Cast &amp; Glow Studio, início">${monograma('c-lado__mono')}${nomeMarca('c-lado__nome')}</a>
    <nav class="c-nav" aria-label="Principal">${ligacoes(true)}</nav>
    <div class="c-lado__acoes">
      <button class="c-saco" type="button" data-abrir-carrinho aria-haspopup="dialog">${icone('saco')}<span class="c-saco__txt">Carrinho</span><span class="conta" data-conta hidden>0</span></button>
      <button class="c-menu-botao" type="button" data-menu aria-expanded="false" aria-controls="menu-c">Menu</button>
    </div>
    <div class="c-lado__redes">
      <a href="${instagramUrl()}" target="_blank" rel="noopener" aria-label="Instagram da Cast &amp; Glow">${icone('instagram')}</a>
      <a href="${esc(waUrl(WA_GERAL))}" target="_blank" rel="noopener" aria-label="WhatsApp da Cast &amp; Glow">${icone('whatsapp')}</a>
    </div>
  </div>
  <div class="c-folha" id="menu-c" data-painel-menu hidden>
    <button class="c-folha__fundo" type="button" data-fechar-menu tabindex="-1" aria-hidden="true"></button>
    <div class="c-folha__caixa">
      <div class="c-folha__puxador" aria-hidden="true"></div>
      <nav class="c-folha__nav" aria-label="Menu">${NAV.map(([c, t]) => `<a href="${url(c)}"${atual(pg, c) ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
      <div class="c-folha__cats">${CATEGORIAS.map((k) => `<a href="${urlCategoria(k.id)}">${esc(k.nome)}</a>`).join('')}</div>
      <button class="c-folha__fechar" type="button" data-fechar-menu>Fechar</button>
    </div>
  </div>
</header>`;
}

function rodape() {
  return `<footer class="c-rodape"><div class="c-rodape__caixa">
  <div class="c-rodape__topo">
    <div class="c-rodape__marca">
      ${nomeMarca('c-rodape__nome')}
      <p>${esc(MARCA.frase)}</p>
    </div>
    <nav class="c-rodape__col" aria-label="Loja"><h2>Loja</h2>${CATEGORIAS.map((c) => `<a href="${urlCategoria(c.id)}">${esc(c.nome)}</a>`).join('')}</nav>
    <nav class="c-rodape__col" aria-label="Ajuda"><h2>Ajuda</h2><a href="${url('/como-encomendar/')}">Como encomendar</a><a href="${url('/envios-e-devolucoes/')}">Envios e devoluções</a><a href="${url('/eventos/')}">Eventos</a><a href="${url('/contactos/')}">Contactos</a></nav>
    <div class="c-rodape__col"><h2>Fale comigo</h2><a href="${esc(waUrl(WA_GERAL))}" target="_blank" rel="noopener">WhatsApp</a><a href="${esc(mailto())}">${esc(MARCA.email)}</a><a href="${instagramUrl()}" target="_blank" rel="noopener">@${esc(MARCA.instagram)}</a></div>
  </div>
  <div class="c-rodape__base">
    <p>© ${ANO} ${esc(MARCA.nome)}</p>
    <nav aria-label="Informação legal"><a href="${url('/termos/')}">Termos e condições</a><a href="${url('/privacidade/')}">Privacidade</a>${livroReclamacoes()}</nav>
  </div>
  ${assinatura()}
</div></footer>`;
}

// ——— peças ———
function cartao(p, { prioridade = false, sizes = '(min-width: 1300px) 300px, (min-width: 700px) 30vw, 46vw' } = {}) {
  return `<li class="c-cartao">
  <div class="c-cartao__foto">${foto(p.fotos[0], { alt: p.alts?.[0] || p.nome, sizes, prioridade })}</div>
  <div class="c-cartao__info">
    <h3 class="c-cartao__nome"><a href="${urlProduto(p)}">${esc(p.nome)}</a></h3>
    <p class="c-cartao__preco">${esc(precoCartao(p))}</p>
  </div>
</li>`;
}

function segmentos(catId) {
  const itens = [[null, 'Tudo'], ...CATEGORIAS.map((c) => [c.id, c.nome])];
  return `<nav class="c-segmentos" data-separadores aria-label="Categorias da loja"><div class="c-segmentos__pista" data-fila-separadores>${itens.map(([id, nome]) => `<a href="${urlCategoria(id)}"${id === catId ? ' aria-current="page"' : ''}>${esc(nome)}</a>`).join('')}</div></nav>`;
}

const fila = (titulo, href, lista, { ver = 'Ver tudo', nota = '' } = {}) => `<section class="c-fila">
  <div class="c-fila__cab"><div><h2>${esc(titulo)}</h2>${nota ? `<p>${nota}</p>` : ''}</div>${href ? `<a class="c-ver" href="${href}">${ver}${icone('seta', 'icone icone--p')}</a>` : ''}</div>
  <ul class="c-fila__lista" role="list">${lista.map((p) => cartao(p, { sizes: '(min-width: 1300px) 260px, (min-width: 700px) 28vw, 58vw' })).join('')}</ul>
</section>`;

// ——— páginas ———
function inicio() {
  const tiles = [
    ['bouquet-natal', 'Flores em cera', urlCategoria('flores'), 'Bouquet de Natal em flores de cera vermelhas e azuis', 'c-mosaico__t--grande'],
    ['base-presentes', 'Natal 2026', urlCategoria('natal'), 'Vela Base de Presentes numa mesa de Natal', 'c-mosaico__t--alta'],
    ['vela-cafe', 'Velas', urlCategoria('velas'), 'Vela numa caneca com paus de canela', ''],
    ['vaso-menina', 'Decoração', urlCategoria('decoracao'), 'Vaso em jesmonite em forma de menina', ''],
  ];
  return {
    caminho: '/', id: 'inicio', inicio: true, titulo: MARCA.nome, ld: ldInicio(),
    corpo: `<section class="c-capa">
  <div class="c-capa__texto">
    <p class="c-capa__linha">${esc(MARCA.lema)}</p>
    <h1>Velas, flores em cera e jesmonite, feitas à mão.</h1>
  </div>
  <ul class="c-mosaico" role="list">${tiles.map(([f, nome, href, alt, cl], i) => `<li class="c-mosaico__t ${cl}">
    ${foto(f, { alt, sizes: i === 0 ? '(min-width: 1100px) 520px, 92vw' : '(min-width: 1100px) 300px, 46vw', prioridade: i < 2 })}
    <a class="c-mosaico__rotulo" href="${href}">${esc(nome)}${icone('seta', 'icone icone--p')}</a>
  </li>`).join('')}</ul>
</section>
<div class="c-seccao">${fila('Natal 2026', urlCategoria('natal'), destaquesNatal().slice(0, 8), { ver: `Ver as ${produtosDe('natal').length}`, nota: `Encomendas até ${esc(NATAL_ATE)} para chegar antes do Natal.` })}</div>
<section class="c-seccao c-eventos">
  <div class="c-eventos__foto">${foto('evento-chupas-flor', { alt: 'Flores de cera em pauzinhos, embrulhadas em tule com um bilhete', sizes: '(min-width: 1100px) 460px, 92vw' })}</div>
  <div class="c-eventos__texto">
    <h2>Lembranças para a sua festa</h2>
    <p>Batizados, casamentos, chás de bebé, professores e empresas: velas e flores de cera com o nome, a data e as cores que escolher.</p>
    <a class="botao botao--acao" href="${url('/eventos/')}#orcamento">Pedir um orçamento</a>
  </div>
</section>`,
  };
}

function loja(catId = null) {
  const c = catId ? categoriaDe(catId) : null;
  const corpoTudo = CATEGORIAS.map((k) => fila(k.titulo, urlCategoria(k.id), produtosDe(k.id), { ver: `Ver as ${produtosDe(k.id).length}` })).join('');
  const corpoCat = `<ul class="c-grelha" role="list">${produtosDe(catId).map((p, i) => cartao(p, { prioridade: i < 2 })).join('')}</ul>`;
  return {
    caminho: catId ? `/loja/${catId}/` : '/loja/', id: 'loja', titulo: c ? c.titulo : 'Loja', classe: 'pg-loja',
    descricao: c ? `${c.titulo} da Cast & Glow Studio: ${c.frase}` : 'A loja da Cast & Glow Studio: velas artesanais em cera de soja, a coleção de Natal 2026, flores em cera e peças em jesmonite, feitas à mão.',
    corpo: `<section class="c-loja-topo">
  <h1>${esc(c ? c.titulo : 'Loja')}</h1>
  <p>${esc(c ? c.frase : 'Velas, flores em cera e peças em jesmonite, feitas e embaladas à mão.')}</p>
  ${segmentos(catId)}
  ${restaurarLugar()}
</section>
<div class="c-seccao c-loja">${catId ? corpoCat : corpoTudo}</div>`,
  };
}

function produto(p) {
  const d = dadosProduto(p);
  const c = categoriaDe(p.categoria);
  const fotos = p.fotos.map((f, i) => [f, p.alts?.[i] || p.nome]);
  const mais = vizinhos(p, 6);
  return {
    ...d, categoria: p.categoria,
    corpo: `<div class="c-migalhas">${d.migalhas}</div>
<section class="c-ficha">
  <div class="c-fotos c-fotos--${Math.min(fotos.length, 3)}" data-fotos>
    <div class="c-fotos__fila" data-fotos-fila>${fotos.map(([f, alt], i) => `<figure class="c-fotos__foto">${foto(f, { alt, sizes: i === 0 ? '(min-width: 1100px) 560px, 92vw' : '(min-width: 1100px) 280px, 92vw', prioridade: i === 0 })}</figure>`).join('')}</div>
    ${fotos.length > 1 ? `<div class="c-fotos__conta" aria-hidden="true"><span data-fotos-atual>1</span> / ${fotos.length}</div>` : ''}
  </div>
  <div class="c-ficha__info">
    <p class="c-ficha__cat"><a href="${urlCategoria(c.id)}">${esc(c.id === 'natal' ? 'Natal 2026' : c.nome)}</a></p>
    <h1>${esc(p.nome)}</h1>
    ${precoPeca(p)}
    <p class="c-ficha__desc">${esc(p.descricao)}</p>
    ${factoPeca(p)}
    ${formPeca(p)}
    ${notasPeca(p)}
  </div>
</section>
${mais.length ? `<div class="c-seccao">${fila(p.categoria === 'natal' ? 'Mais da coleção de Natal' : `Mais em ${c.nome.toLowerCase()}`, urlCategoria(c.id), mais)}</div>` : ''}`,
  };
}

export const variante = {
  nome: 'Estúdio',
  tema: '#FFFFFF',
  fontes: ['suse-300-800-normal.woff2'],
  cabecalho,
  rodape,
  paginas: () => [
    inicio(),
    loja(),
    ...CATEGORIAS.map((c) => loja(c.id)),
    ...PRODUTOS.map((p) => produto(p)),
    eventos(), sobre(), comoEncomendar(), carrinho(), finalizar(), obrigado(), naoEncontrada(),
    ...paginasDeTexto(),
  ],
};

// Proposta B «Chama»: escura e quente, como uma sala à luz das velas. O dourado do logótipo é a cor das ações; o
// nome «CAST & GLOW» em marfim (como a marca o usa sobre o vermelho). Títulos em Brygada 1918 (serifa clássica e
// firme, da família das capitais do logótipo), texto e preços em Work Sans. Cabeçalho com o logótipo ao centro,
// «Menu» à esquerda e o saco à direita; capa com fotografia emoldurada; loja com a coluna das categorias; ficha com
// as fotografias empilhadas e a informação presa ao lado.
import {
  MARCA, CATEGORIAS, esc, url, icone, foto, nomeMarca, logotipo, monograma, instagramUrl, waUrl, WA_GERAL, mailto, ANO,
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

const MENU = [['/', 'Início'], ['/loja/', 'Loja'], ...CATEGORIAS.map((c) => [`/loja/${c.id}/`, c.nome]), ['/eventos/', 'Eventos'], ['/sobre/', 'Sobre'], ['/contactos/', 'Contactos']];

function cabecalho(pg) {
  const sobreCapa = pg.id === 'inicio';
  return `<header class="b-topo${sobreCapa ? ' b-topo--capa' : ''}" data-topo>
  <div class="b-topo__barra">
    <button class="b-topo__menu" type="button" data-menu aria-expanded="false" aria-controls="menu-b">${icone('menu')}<span>Menu</span></button>
    <a class="b-topo__marca" href="${url('/')}" aria-label="Cast &amp; Glow Studio, início">${nomeMarca('b-topo__nome', { claro: true })}</a>
    <button class="b-topo__saco" type="button" data-abrir-carrinho aria-haspopup="dialog">${icone('saco')}<span class="b-topo__saco-txt">Carrinho</span><span class="conta" data-conta hidden>0</span></button>
  </div>
  <div class="b-menu" id="menu-b" data-painel-menu hidden>
    <div class="b-menu__painel">
      <div class="b-menu__topo"><button class="b-topo__menu" type="button" data-fechar-menu>${icone('fechar')}<span>Fechar</span></button></div>
      <nav class="b-menu__nav" aria-label="Menu">${MENU.map(([c, t]) => `<a href="${url(c)}"${pg.caminho === c ? ' aria-current="page"' : ''}${c.startsWith('/loja/') && c !== '/loja/' ? ' class="b-menu__sub"' : ''}>${esc(t)}</a>`).join('')}</nav>
      <div class="b-menu__base">
        <a href="${esc(waUrl(WA_GERAL))}" target="_blank" rel="noopener">${icone('whatsapp')}<span>WhatsApp</span></a>
        <a href="${instagramUrl()}" target="_blank" rel="noopener">${icone('instagram')}<span>Instagram</span></a>
      </div>
    </div>
    <button class="b-menu__fundo" type="button" data-fechar-menu tabindex="-1" aria-hidden="true"></button>
  </div>
</header>`;
}

function rodape() {
  return `<footer class="b-rodape">
  <div class="contentor b-rodape__marca">
    <a href="${url('/')}" aria-label="Cast &amp; Glow Studio, início">${logotipo('b-rodape__logo', { claro: true, largura: 170 })}</a>
    <p>${esc(MARCA.slogan)}</p>
    <div class="b-redes">
      <a href="${instagramUrl()}" target="_blank" rel="noopener" aria-label="Instagram da Cast &amp; Glow">${icone('instagram')}</a>
      <a href="${esc(waUrl(WA_GERAL))}" target="_blank" rel="noopener" aria-label="WhatsApp da Cast &amp; Glow">${icone('whatsapp')}</a>
      <a href="${esc(mailto())}" aria-label="Email da Cast &amp; Glow">${icone('email')}</a>
    </div>
  </div>
  <div class="contentor b-rodape__cols">
    <nav aria-label="Loja"><h2>Loja</h2>${CATEGORIAS.map((c) => `<a href="${urlCategoria(c.id)}">${esc(c.nome)}</a>`).join('')}<a href="${url('/eventos/')}">Eventos</a></nav>
    <nav aria-label="Ajuda"><h2>Ajuda</h2><a href="${url('/como-encomendar/')}">Como encomendar</a><a href="${url('/envios-e-devolucoes/')}">Envios e devoluções</a><a href="${url('/sobre/')}">Sobre</a><a href="${url('/contactos/')}">Contactos</a></nav>
    <div><h2>Encomendas</h2><p>Pagamento no site: MB WAY, Multibanco ou cartão.</p><p>CTT para todo o país, ou entrega em mão.</p><p>Feito e embalado à mão em Portugal.</p></div>
  </div>
  <div class="contentor b-rodape__base">
    <p>© ${ANO} ${esc(MARCA.nome)}</p>
    <nav aria-label="Informação legal"><a href="${url('/termos/')}">Termos e condições</a><a href="${url('/privacidade/')}">Privacidade</a>${livroReclamacoes()}</nav>
  </div>
  ${assinatura({ tom: 'preto' })}
</footer>`;
}

// ——— peças ———
function cartao(p, { prioridade = false, sizes = '(min-width: 1100px) 300px, (min-width: 700px) 30vw, 46vw' } = {}) {
  return `<li class="b-cartao">
  <div class="b-cartao__foto">${foto(p.fotos[0], { alt: p.alts?.[0] || p.nome, sizes, prioridade })}</div>
  <div class="b-cartao__info">
    <h3 class="b-cartao__nome"><a href="${urlProduto(p)}">${esc(p.nome)}</a></h3>
    <p class="b-cartao__preco">${esc(precoCartao(p))}</p>
  </div>
</li>`;
}

function colunaCategorias(catId) {
  const itens = [[null, 'Tudo', PRODUTOS.length], ...CATEGORIAS.map((c) => [c.id, c.nome, produtosDe(c.id).length])];
  return `<nav class="b-cats" data-separadores aria-label="Categorias da loja"><div class="b-cats__lista" data-fila-separadores>${itens.map(([id, nome, n]) => `<a href="${urlCategoria(id)}"${id === catId ? ' aria-current="page"' : ''}><span>${esc(nome)}</span><small>${n}</small></a>`).join('')}</div></nav>`;
}

// ——— páginas ———
function inicio() {
  const natal = destaquesNatal().slice(0, 4);
  const oficios = [
    ['Velas', 'Em cera de soja 100% natural, com ou sem aroma.', 'vela-copo-flores', 'Duas velas em copo com flores de cera', urlCategoria('velas')],
    ['Jesmonite', 'Peças decorativas leves, duráveis e feitas à mão.', 'vaso-menina', 'Vaso em jesmonite em forma de menina', urlCategoria('decoracao')],
    ['Eventos', 'Lembranças com o nome, a data e as cores da festa.', 'evento-bebe', 'Velas em forma de ursinhos para um chá de bebé', url('/eventos/')],
  ];
  return {
    caminho: '/', id: 'inicio', inicio: true, titulo: MARCA.nome, ld: ldInicio(),
    corpo: `<section class="b-capa"><div class="contentor b-capa__grelha">
  <div class="b-capa__texto">
    <p class="b-capa__linha">Coleção de Natal 2026</p>
    <h1>Cast with intention. Glow with emotion.</h1>
    <p class="b-capa__frase">Velas em cera de soja e peças em jesmonite, feitas à mão em Portugal, para ambientes que inspiram.</p>
    <div class="b-capa__botoes"><a class="botao botao--acao" href="${urlCategoria('natal')}">Ver a coleção</a><a class="botao botao--linha" href="${urlCategoria()}">Toda a loja</a></div>
  </div>
  <figure class="b-capa__foto">${foto('vela-caixa', { alt: 'Vela numa caixa de oferta com laço dourado', sizes: '(min-width: 960px) 480px, 88vw', prioridade: true })}</figure>
</div></section>
<section class="seccao b-natal"><div class="contentor">
  <div class="b-seccao__cab">
    <h2>Para a mesa de Natal</h2>
    <p>Encomendas até ${esc(NATAL_ATE)} para chegar antes do Natal.</p>
  </div>
  <ul class="b-grelha b-grelha--4" role="list">${natal.map((p, i) => cartao(p, { sizes: '(min-width: 1100px) 290px, (min-width: 700px) 23vw, 46vw' })).join('')}</ul>
  <p class="b-centro"><a class="botao botao--linha" href="${urlCategoria('natal')}">Ver as ${produtosDe('natal').length} peças de Natal</a></p>
</div></section>
<section class="seccao b-oficios"><div class="contentor">
  <h2 class="b-titulo">Velas, jesmonite e eventos</h2>
  <ul class="b-oficios__lista" role="list">${oficios.map(([nome, frase, f, alt, href]) => `<li class="b-oficio">
    <div class="b-oficio__foto">${foto(f, { alt, sizes: '(min-width: 900px) 380px, 90vw' })}</div>
    <h3><a href="${href}">${esc(nome)}</a></h3>
    <p>${esc(frase)}</p>
  </li>`).join('')}</ul>
</div></section>
<section class="seccao b-citacao"><div class="contentor b-citacao__caixa">
  ${monograma('b-citacao__mono')}
  <blockquote><p>«A magia pode estar no cenário, mas a autenticidade está em cada detalhe.»</p><cite>Susana Estêvão, Cast &amp; Glow Studio</cite></blockquote>
  <a class="b-ligacao" href="${url('/sobre/')}">A história${icone('seta', 'icone icone--p')}</a>
</div></section>`,
  };
}

function loja(catId = null) {
  const c = catId ? categoriaDe(catId) : null;
  const lista = produtosDe(catId);
  return {
    caminho: catId ? `/loja/${catId}/` : '/loja/', id: 'loja', titulo: c ? c.titulo : 'Loja', classe: 'pg-loja',
    descricao: c ? `${c.titulo} da Cast & Glow Studio: ${c.frase}` : 'A loja da Cast & Glow Studio: velas artesanais em cera de soja, a coleção de Natal 2026, flores em cera e peças em jesmonite, feitas à mão.',
    corpo: `<section class="b-loja-topo"><div class="contentor">
  <h1>${esc(c ? c.titulo : 'Loja')}</h1>
  <p>${esc(c ? c.frase : 'Velas, flores em cera e peças em jesmonite, feitas e embaladas à mão.')}</p>
</div></section>
<section class="seccao b-loja"><div class="contentor b-loja__grelha">
  ${colunaCategorias(catId)}
  ${restaurarLugar()}
  <ul class="b-grelha" role="list">${lista.map((p, i) => cartao(p, { prioridade: i < 2 })).join('')}</ul>
</div></section>`,
  };
}

function produto(p) {
  const d = dadosProduto(p);
  const c = categoriaDe(p.categoria);
  const fotos = p.fotos.map((f, i) => [f, p.alts?.[i] || p.nome]);
  const mais = vizinhos(p, 4);
  return {
    ...d, categoria: p.categoria,
    corpo: `<div class="contentor">${d.migalhas}</div>
<section class="b-ficha"><div class="contentor b-ficha__grelha">
  <div class="b-fotos${fotos.length > 1 ? ' b-fotos--varias' : ''}" data-fotos>
    <div class="b-fotos__fila" data-fotos-fila>${fotos.map(([f, alt], i) => `<figure class="b-fotos__foto">${foto(f, { alt, sizes: '(min-width: 960px) 600px, 92vw', prioridade: i === 0 })}</figure>`).join('')}</div>
    ${fotos.length > 1 ? `<div class="b-fotos__pontos" aria-hidden="true">${fotos.map((_, i) => `<i${i ? '' : ' class="ativo"'}></i>`).join('')}</div>` : ''}
  </div>
  <div class="b-ficha__info">
    <p class="b-ficha__cat"><a href="${urlCategoria(c.id)}">${esc(c.id === 'natal' ? 'Coleção de Natal 2026' : c.nome)}</a></p>
    <h1>${esc(p.nome)}</h1>
    ${precoPeca(p)}
    <p class="b-ficha__desc">${esc(p.descricao)}</p>
    ${factoPeca(p)}
    ${formPeca(p)}
    ${notasPeca(p)}
  </div>
</div></section>
${mais.length ? `<section class="seccao b-mais"><div class="contentor">
  <h2 class="b-titulo">${p.categoria === 'natal' ? 'Também para o Natal' : `Mais em ${esc(c.nome.toLowerCase())}`}</h2>
  <ul class="b-grelha b-grelha--4" role="list">${mais.map((x) => cartao(x, { sizes: '(min-width: 1100px) 290px, (min-width: 700px) 23vw, 46vw' })).join('')}</ul>
</div></section>` : ''}`,
  };
}

export const variante = {
  nome: 'Chama',
  tema: '#15110E',
  fontes: ['brygada-1918-400-700-normal.woff2', 'work-sans-400-700-normal.woff2'],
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

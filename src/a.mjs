// Proposta A «Cera»: clara, marfim com o dourado do logótipo. Títulos em Belleza (sem serifa com o requinte do
// nome «CAST & GLOW»), texto e preços em Afacad. Cabeçalho direito com o menu ao meio; capa em duas colunas com um
// mosaico de três fotografias; loja em grelha com pastilhas; ficha com as miniaturas por baixo da fotografia.
import {
  MARCA, CATEGORIAS, esc, url, icone, foto, nomeMarca, logotipo, instagramUrl, waUrl, WA_GERAL, mailto, ANO,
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

const NAV = [['/loja/', 'Loja'], ['/loja/natal/', 'Natal'], ['/eventos/', 'Eventos'], ['/sobre/', 'Sobre']];
const atual = (pg, c) => {
  if (c === '/loja/') return pg.caminho === '/loja/' || (pg.caminho.startsWith('/loja/') && !pg.caminho.startsWith('/loja/natal/')) || (pg.id === 'produto' && pg.categoria !== 'natal') ? ' aria-current="page"' : '';
  if (c === '/loja/natal/') return pg.caminho.startsWith('/loja/natal/') || (pg.id === 'produto' && pg.categoria === 'natal') ? ' aria-current="page"' : '';
  return pg.caminho.startsWith(c) ? ' aria-current="page"' : '';
};

function cabecalho(pg) {
  return `<header class="a-topo" data-topo>
  <div class="contentor a-topo__barra">
    <a class="a-topo__marca" href="${url('/')}" aria-label="Cast &amp; Glow Studio, início">${nomeMarca('a-topo__nome')}</a>
    <nav class="a-topo__nav" aria-label="Principal">${NAV.map(([c, t]) => `<a href="${url(c)}"${atual(pg, c)}>${t}</a>`).join('')}</nav>
    <div class="a-topo__acoes">
      <button class="a-topo__botao" type="button" data-abrir-carrinho aria-haspopup="dialog">${icone('saco')}<span class="sr">Carrinho</span><span class="conta" data-conta hidden>0</span></button>
      <button class="a-topo__botao a-topo__menu" type="button" data-menu aria-expanded="false" aria-controls="menu-a">${icone('menu')}<span class="sr">Abrir o menu</span></button>
    </div>
  </div>
  <div class="a-menu" id="menu-a" data-painel-menu hidden>
    <div class="contentor a-menu__topo">${nomeMarca('a-topo__nome')}<button class="a-topo__botao" type="button" data-fechar-menu>${icone('fechar')}<span class="sr">Fechar o menu</span></button></div>
    <nav class="contentor a-menu__nav" aria-label="Menu">
      ${[['/', 'Início'], ...NAV, ['/contactos/', 'Contactos']].map(([c, t]) => `<a href="${url(c)}"${c === '/' ? (pg.caminho === '/' ? ' aria-current="page"' : '') : atual(pg, c)}>${t}</a>`).join('')}
    </nav>
    <div class="contentor a-menu__base">
      <a href="${instagramUrl()}" target="_blank" rel="noopener">${icone('instagram')}<span>@${esc(MARCA.instagram)}</span></a>
      <a href="${esc(waUrl(WA_GERAL))}" target="_blank" rel="noopener">${icone('whatsapp')}<span>WhatsApp</span></a>
    </div>
  </div>
</header>`;
}

function rodape() {
  return `<footer class="a-rodape">
  <div class="contentor a-rodape__grelha">
    <div class="a-rodape__marca">
      <a href="${url('/')}" class="a-rodape__logo" aria-label="Cast &amp; Glow Studio, início">${logotipo('a-rodape__img', { largura: 150 })}</a>
      <p>${esc(MARCA.lema)}.</p>
      <div class="a-redes">
        <a href="${instagramUrl()}" target="_blank" rel="noopener" aria-label="Instagram da Cast &amp; Glow">${icone('instagram')}</a>
        <a href="${esc(waUrl(WA_GERAL))}" target="_blank" rel="noopener" aria-label="WhatsApp da Cast &amp; Glow">${icone('whatsapp')}</a>
        <a href="${esc(mailto())}" aria-label="Email da Cast &amp; Glow">${icone('email')}</a>
      </div>
    </div>
    <nav class="a-rodape__col" aria-label="Loja"><h2>Loja</h2>
      ${CATEGORIAS.map((c) => `<a href="${urlCategoria(c.id)}">${esc(c.nome)}</a>`).join('')}
    </nav>
    <nav class="a-rodape__col" aria-label="Ajuda"><h2>Ajuda</h2>
      <a href="${url('/como-encomendar/')}">Como encomendar</a>
      <a href="${url('/envios-e-devolucoes/')}">Envios e devoluções</a>
      <a href="${url('/sobre/')}">Sobre</a>
      <a href="${url('/contactos/')}">Contactos</a>
    </nav>
    <div class="a-rodape__col a-rodape__enc"><h2>Encomendas</h2>
      <p>${icone('cartao', 'icone icone--p')}<span>Pagamento no site: MB WAY, Multibanco ou cartão</span></p>
      <p>${icone('camiao', 'icone icone--p')}<span>CTT para todo o país, ou em mão</span></p>
      <p>${icone('presente', 'icone icone--p')}<span><a href="${url('/eventos/')}">Lembranças para eventos</a></span></p>
    </div>
  </div>
  <div class="contentor a-rodape__base">
    <p>© ${ANO} ${esc(MARCA.nome)}</p>
    <nav aria-label="Informação legal"><a href="${url('/termos/')}">Termos e condições</a><a href="${url('/privacidade/')}">Privacidade</a>${livroReclamacoes()}</nav>
  </div>
  ${assinatura()}
</footer>`;
}

// ——— peças ———
function cartao(p, { prioridade = false, sizes = '(min-width: 1100px) 280px, (min-width: 700px) 30vw, 46vw' } = {}) {
  return `<li class="a-cartao">
  <div class="a-cartao__foto">${foto(p.fotos[0], { alt: p.alts?.[0] || p.nome, sizes, prioridade })}</div>
  <h3 class="a-cartao__nome"><a href="${urlProduto(p)}">${esc(p.nome)}</a></h3>
  <p class="a-cartao__preco">${esc(precoCartao(p))}</p>
</li>`;
}

function separadores(catId) {
  const itens = [[null, 'Tudo'], ...CATEGORIAS.map((c) => [c.id, c.nome])];
  return `<nav class="a-separadores" data-separadores aria-label="Categorias da loja"><div class="a-separadores__fila" data-fila-separadores>${itens.map(([id, nome]) => `<a href="${urlCategoria(id)}"${id === catId ? ' aria-current="page"' : ''}>${esc(nome)}</a>`).join('')}</div></nav>`;
}

// ——— páginas ———
function inicio() {
  const natal = destaquesNatal().slice(0, 8);
  const categorias = [
    ['velas', 'Velas', 'vela-caixa', 'Vela numa caixa transparente com laço dourado', urlCategoria('velas')],
    ['flores', 'Flores em cera', 'caixa-flores', 'Caixa com flores de cera em tons de rosa', urlCategoria('flores')],
    ['decoracao', 'Decoração', 'vaso-menina', 'Vaso em jesmonite em forma de menina', urlCategoria('decoracao')],
    ['eventos', 'Lembranças para eventos', 'evento-bebe', 'Velas em forma de ursinhos para um chá de bebé', url('/eventos/')],
  ];
  return {
    caminho: '/', id: 'inicio', inicio: true, titulo: MARCA.nome, ld: ldInicio(),
    corpo: `<section class="a-capa"><div class="contentor a-capa__grelha">
  <div class="a-capa__texto">
    <p class="a-capa__linha">${esc(MARCA.linha)}</p>
    <h1>Ambientes que inspiram.</h1>
    <p class="a-capa__frase">Velas artesanais em cera de soja 100% natural e peças em jesmonite, feitas e embaladas à mão em Portugal.</p>
    <div class="a-capa__botoes"><a class="botao botao--acao" href="${urlCategoria('natal')}">Coleção de Natal</a><a class="botao botao--linha" href="${urlCategoria()}">Ver a loja</a></div>
  </div>
  <div class="a-capa__mosaico">
    <figure class="a-capa__f a-capa__f--alta">${foto('base-presentes', { alt: 'Vela Base de Presentes numa mesa de Natal', sizes: '(min-width: 960px) 300px, 50vw', prioridade: true })}</figure>
    <figure class="a-capa__f">${foto('bouquet-natal', { alt: 'Bouquet de Natal em flores de cera', sizes: '(min-width: 960px) 260px, 45vw', prioridade: true })}</figure>
    <figure class="a-capa__f">${foto('soldadinho', { alt: 'Vela Soldadinho ao lado de uma moldura com o logótipo', sizes: '(min-width: 960px) 260px, 45vw' })}</figure>
  </div>
</div></section>
<section class="seccao a-natal"><div class="contentor">
  <div class="a-seccao__cab">
    <div><h2>Coleção de Natal 2026</h2><p>Encomendas até ${esc(NATAL_ATE)} para chegar antes do Natal.</p></div>
    <a class="a-ver" href="${urlCategoria('natal')}">Ver as ${produtosDe('natal').length} peças${icone('seta', 'icone icone--p')}</a>
  </div>
  <div class="a-fila" data-fila>
    <button class="a-fila__seta a-fila__seta--esq" type="button" data-fila-ant aria-label="Anteriores">${icone('setaEsq')}</button>
    <ul class="a-fila__lista" data-fila-lista role="list">${natal.map((p) => cartao(p, { sizes: '(min-width: 1100px) 270px, (min-width: 700px) 30vw, 62vw' })).join('')}</ul>
    <button class="a-fila__seta a-fila__seta--dir" type="button" data-fila-seg aria-label="Seguintes">${icone('seta')}</button>
  </div>
</div></section>
<section class="seccao a-cats"><div class="contentor">
  <h2 class="a-titulo">Para casa e para oferecer</h2>
  <ul class="a-cats__lista" role="list">${categorias.map(([id, nome, f, alt, href]) => `<li class="a-cat">
    <div class="a-cat__foto">${foto(f, { alt, sizes: '(min-width: 1100px) 280px, (min-width: 700px) 24vw, 46vw' })}</div>
    <h3><a href="${href}">${esc(nome)}</a></h3>
  </li>`).join('')}</ul>
</div></section>
<section class="seccao a-quem"><div class="contentor a-quem__caixa">
  <div class="a-quem__foto">${foto('maos-flores', { alt: 'As mãos da Susana a montar um vaso de flores de cera', sizes: '(min-width: 900px) 260px, 40vw' })}</div>
  <div class="a-quem__texto">
    <p class="a-quem__linha">Antes, Atelier Susana Estêvão</p>
    <h2>Feito pelas mesmas mãos.</h2>
    <p>Cada vela e cada peça é feita e embalada à mão pela Susana, com a atenção aos pequenos detalhes de sempre.</p>
    <a class="a-ver" href="${url('/sobre/')}">A história da Cast &amp; Glow${icone('seta', 'icone icone--p')}</a>
  </div>
</div></section>`,
  };
}

function loja(catId = null) {
  const c = catId ? categoriaDe(catId) : null;
  const lista = produtosDe(catId);
  return {
    caminho: catId ? `/loja/${catId}/` : '/loja/', id: 'loja', titulo: c ? c.titulo : 'Loja', classe: 'pg-loja',
    descricao: c ? `${c.titulo} da Cast & Glow Studio: ${c.frase}` : 'A loja da Cast & Glow Studio: velas artesanais em cera de soja, a coleção de Natal 2026, flores em cera e peças em jesmonite, feitas à mão.',
    corpo: `<section class="a-loja-topo"><div class="contentor">
  <h1>${esc(c ? c.titulo : 'Loja')}</h1>
  <p class="a-loja-topo__frase">${esc(c ? c.frase : 'Velas, flores em cera e peças em jesmonite, feitas e embaladas à mão.')}</p>
</div></section>
<div class="contentor">${separadores(catId)}</div>
${restaurarLugar()}
<section class="seccao a-loja"><div class="contentor">
  <ul class="a-grelha" role="list">${lista.map((p, i) => cartao(p, { prioridade: i < 2 })).join('')}</ul>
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
<section class="a-ficha"><div class="contentor a-ficha__grelha">
  <div class="a-galeria" data-galeria>
    <div class="a-galeria__principal">${fotos.map(([f, alt], i) => `<figure class="a-galeria__foto${i ? '' : ' ativa'}" data-galeria-foto="${i}"${i ? ' hidden' : ''}>${foto(f, { alt, sizes: '(min-width: 960px) 560px, 100vw', prioridade: i === 0 })}</figure>`).join('')}</div>
    ${fotos.length > 1 ? `<div class="a-galeria__minis" role="group" aria-label="Fotografias">${fotos.map(([f, alt], i) => `<button type="button" class="a-galeria__mini" data-galeria-mini="${i}" aria-current="${i === 0}" aria-label="Fotografia ${i + 1} de ${fotos.length}">${foto(f, { alt: '', sizes: '88px' })}</button>`).join('')}</div>` : ''}
  </div>
  <div class="a-ficha__info">
    <p class="a-ficha__cat"><a href="${urlCategoria(c.id)}">${esc(c.id === 'natal' ? 'Natal 2026' : c.nome)}</a></p>
    <h1>${esc(p.nome)}</h1>
    ${precoPeca(p)}
    <p class="a-ficha__desc">${esc(p.descricao)}</p>
    ${factoPeca(p)}
    ${formPeca(p)}
    ${notasPeca(p)}
  </div>
</div></section>
${mais.length ? `<section class="seccao a-mais"><div class="contentor">
  <h2 class="a-titulo">${p.categoria === 'natal' ? 'Mais da coleção de Natal' : `Mais em ${esc(c.nome.toLowerCase())}`}</h2>
  <ul class="a-grelha a-grelha--4" role="list">${mais.map((x) => cartao(x)).join('')}</ul>
</div></section>` : ''}`,
  };
}

export const variante = {
  nome: 'Cera',
  tema: '#FAF7F2',
  fontes: ['belleza-400-normal.woff2', 'afacad-400-700-normal.woff2'],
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

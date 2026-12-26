// Cast & Glow Studio — o que mexe nas três propostas: o cabeçalho, o menu, o carrinho (gaveta e página), as escolhas
// de cada peça com o preço ao vivo, as galerias, as filas, as categorias que não voltam ao topo, o finalizar
// (pré-visualização: o pagamento ainda não está ligado), o pedido de orçamento e a barrinha das propostas.
import { euro, conferir, precoUnitario, resumo, idLinha, escolhasIniciais, LIMITE_QTD, portesDe } from './regras.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const raiz = document.documentElement;
const BASE = raiz.dataset.base || '';
const BASE_IMG = raiz.dataset.baseImg || '';
const VERSAO = raiz.dataset.versao || '1';
const CHAVE = 'castandglow-carrinho-v1';
const CHAVE_LUGAR = 'cg-lugar';
const menosMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ── os dados da loja (preços, escolhas e fotografias), pedidos uma vez ──
let lojaPromessa = null;
const loja = () => (lojaPromessa ||= fetch(`${BASE_IMG}/assets/dados/loja.json?v=${VERSAO}`).then((r) => r.json()).then((d) => {
  d.porSlug = Object.fromEntries(d.produtos.map((p) => [p.slug, p]));
  return d;
}));

// ── o carrinho no browser (localStorage) ──
const lerCarrinho = () => { try { const v = JSON.parse(localStorage.getItem(CHAVE) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const gravarCarrinho = (linhas) => { try { localStorage.setItem(CHAVE, JSON.stringify(linhas)); } catch { /* sem armazenamento: fica só nesta página */ } atualizarConta(); };
const totalPecas = (linhas = lerCarrinho()) => linhas.reduce((s, l) => s + (Number(l.qtd) || 0), 0);
function atualizarConta() {
  const n = totalPecas();
  for (const c of $$('[data-conta]')) { c.textContent = String(n); c.hidden = n === 0; }
  for (const b of $$('[data-abrir-carrinho]')) b.setAttribute('aria-label', n ? `Carrinho, ${n} ${n === 1 ? 'peça' : 'peças'}` : 'Carrinho, vazio');
}

/** As linhas do carrinho com o produto e o preço (as que já não existem ou mudaram de escolhas saem). */
function linhasValidas(d, linhas = lerCarrinho()) {
  const boas = [];
  for (const l of linhas) {
    const p = d.porSlug[l.slug];
    if (!p) continue;
    const c = conferir(p, l.escolhas);
    if (!c.ok) continue;
    const qtd = Math.min(LIMITE_QTD, Math.max(1, Math.round(Number(l.qtd) || 1)));
    const unit = precoUnitario(p, c.escolhas);
    boas.push({ ...l, qtd, escolhas: c.escolhas, p, unit, total: unit * qtd });
  }
  return boas;
}

let avisoTempo = null;
function aviso(texto) {
  const a = $('[data-aviso]');
  if (!a) return;
  a.textContent = texto;
  a.classList.add('visivel');
  clearTimeout(avisoTempo);
  avisoTempo = setTimeout(() => a.classList.remove('visivel'), 2600);
}

const vazioHtml = () => `<div class="vazio"><p>O carrinho está vazio.</p><a class="botao botao--acao" href="${BASE}/loja/">Ver a loja</a></div>`;
function linhaHtml(d, l) {
  const r = resumo(l.p, l.escolhas, d);
  const url = `${BASE}/produto/${l.slug}/`;
  return `<div class="linha-carrinho" data-linha="${esc(l.id)}">
  <a class="linha-carrinho__foto" href="${url}" tabindex="-1" aria-hidden="true"><img src="${BASE_IMG}/assets/img/${esc(l.p.foto)}-400.webp" alt="" width="76" height="95" loading="lazy"></a>
  <div>
    <a class="linha-carrinho__nome" href="${url}">${esc(l.p.nome)}</a>
    ${r.length ? `<p class="linha-carrinho__resumo">${r.map(esc).join(' · ')}</p>` : ''}
    <div class="linha-carrinho__fim">
      <div class="qtd" data-qtd>
        <button type="button" data-menos aria-label="Menos uma: ${esc(l.p.nome)}"><svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button>
        <input type="number" inputmode="numeric" min="1" max="${LIMITE_QTD}" value="${l.qtd}" aria-label="Quantidade de ${esc(l.p.nome)}">
        <button type="button" data-mais aria-label="Mais uma: ${esc(l.p.nome)}"><svg class="icone" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button>
      </div>
      <span class="linha-carrinho__preco">${euro(l.total)}</span>
    </div>
    <button type="button" class="linha-carrinho__remover" data-remover>Remover</button>
  </div>
</div>`;
}

async function desenharCarrinhos() {
  const d = await loja();
  const linhas = linhasValidas(d);
  gravarCarrinho(linhas.map(({ id, slug, qtd, escolhas }) => ({ id, slug, qtd, escolhas })));
  const subtotal = linhas.reduce((s, l) => s + l.total, 0);
  const html = linhas.length ? linhas.map((l) => linhaHtml(d, l)).join('') : vazioHtml();
  const g = $('[data-linhas-gaveta]');
  if (g) { g.innerHTML = html; $('[data-base-gaveta]').hidden = !linhas.length; $('[data-subtotal-gaveta]').textContent = euro(subtotal); }
  const pg = $('[data-linhas-pagina]');
  if (pg) { pg.innerHTML = html; $('[data-resumo-carrinho]').hidden = !linhas.length; $('[data-subtotal-pagina]').textContent = euro(subtotal); }
  if ($('[data-finalizar]')) desenharFinalizar(d, linhas, subtotal);
}

function mexerNaLinha(ev) {
  const el = ev.target.closest('[data-linha]');
  if (!el) return;
  const linhas = lerCarrinho();
  const l = linhas.find((x) => x.id === el.dataset.linha);
  if (!l) return;
  if (ev.type === 'click') {
    if (ev.target.closest('[data-remover]')) {
      gravarCarrinho(linhas.filter((x) => x !== l));
      desenharCarrinhos();
      aviso('Peça removida do carrinho.');
      return;
    }
    if (ev.target.closest('[data-menos]')) l.qtd = Math.max(1, (Number(l.qtd) || 1) - 1);
    else if (ev.target.closest('[data-mais]')) l.qtd = Math.min(LIMITE_QTD, (Number(l.qtd) || 1) + 1);
    else return;
  } else if (ev.type === 'change' && ev.target.matches('input')) {
    l.qtd = Math.min(LIMITE_QTD, Math.max(1, Math.round(Number(ev.target.value) || 1)));
  } else return;
  gravarCarrinho(linhas);
  const foco = ev.target.closest('[data-menos], [data-mais]') ? `[data-linha="${CSS.escape(l.id)}"] ${ev.target.closest('[data-menos]') ? '[data-menos]' : '[data-mais]'}` : null;
  const onde = ev.target.closest('[data-linhas-gaveta]') ? '[data-linhas-gaveta]' : '[data-linhas-pagina]';
  desenharCarrinhos().then(() => { if (foco) $(`${onde} ${foco}`)?.focus(); });
}
for (const s of ['[data-linhas-gaveta]', '[data-linhas-pagina]']) {
  const c = $(s);
  if (c) { c.addEventListener('click', mexerNaLinha); c.addEventListener('change', mexerNaLinha); }
}

// ── a gaveta ──
const gaveta = $('[data-gaveta]');
let ultimoFoco = null;
function abrirGaveta() {
  if (!gaveta) return;
  if (location.pathname.endsWith('/carrinho/') || location.pathname.endsWith('/finalizar/')) { $('[data-linhas-pagina], [data-finalizar]')?.scrollIntoView({ behavior: menosMovimento() ? 'auto' : 'smooth' }); return; }
  ultimoFoco = document.activeElement;
  desenharCarrinhos();
  if (typeof gaveta.showModal === 'function') gaveta.showModal(); else gaveta.setAttribute('open', '');
  raiz.classList.add('menu-aberto');
}
function fecharGaveta() {
  if (!gaveta?.open) return;
  gaveta.close();
}
if (gaveta) {
  gaveta.addEventListener('close', () => { raiz.classList.remove('menu-aberto'); ultimoFoco?.focus?.(); });
  gaveta.addEventListener('click', (e) => { if (e.target === gaveta) fecharGaveta(); });
  $$('[data-fechar-gaveta]', gaveta).forEach((b) => b.addEventListener('click', fecharGaveta));
}
$$('[data-abrir-carrinho]').forEach((b) => b.addEventListener('click', abrirGaveta));
atualizarConta();
if ($('[data-linhas-pagina]') || $('[data-finalizar]')) desenharCarrinhos();
addEventListener('storage', (ev) => { if (ev.key === CHAVE) { atualizarConta(); if (gaveta?.open || $('[data-linhas-pagina]') || $('[data-finalizar]')) desenharCarrinhos(); } });
addEventListener('pageshow', (ev) => { if (ev.persisted) { atualizarConta(); if ($('[data-linhas-pagina]') || $('[data-finalizar]')) desenharCarrinhos(); } });

// ── o cabeçalho ao descer ──
const topo = $('[data-topo]');
if (topo) {
  const ver = () => topo.classList.toggle('rolou', scrollY > 8);
  ver();
  addEventListener('scroll', ver, { passive: true });
}

// ── o menu do telemóvel ──
const painel = $('[data-painel-menu]');
const abridores = $$('[data-menu]');
if (painel && abridores.length) {
  let quem = null;
  const fechar = (devolver = true) => {
    painel.hidden = true;
    raiz.classList.remove('menu-aberto');
    abridores.forEach((b) => b.setAttribute('aria-expanded', 'false'));
    if (devolver) quem?.focus();
  };
  abridores.forEach((b) => b.addEventListener('click', () => {
    if (!painel.hidden) { fechar(); return; }
    quem = b;
    painel.hidden = false;
    raiz.classList.add('menu-aberto');
    b.setAttribute('aria-expanded', 'true');
    painel.querySelector('nav a, [data-fechar-menu]:not([tabindex="-1"])')?.focus();
  }));
  $$('[data-fechar-menu]', painel).forEach((b) => b.addEventListener('click', () => fechar()));
  $$('a', painel).forEach((a) => a.addEventListener('click', () => fechar(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !painel.hidden) fechar(); });
  // prender o Tab dentro do menu aberto
  painel.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const f = $$('a, button:not([tabindex="-1"])', painel).filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  });
}

// ── a ficha: escolhas, preço ao vivo, quantidade, juntar ao carrinho ──
const form = $('[data-peca]');
if (form) {
  const slug = form.dataset.peca;
  const erro = $('[data-erro]', form);
  const qtdInput = $('input[name="qtd"]', form);
  let produto = null;
  const escolhas = () => {
    const e = {};
    for (const k of ['cor', 'pintado', 'aroma']) { const r = $(`input[name="${k}"]:checked`, form); if (r) e[k] = r.value; }
    const f = $('select[name="figura"]', form); if (f) e.figura = f.value;
    const caixa = $$('select[name^="caixa-"]', form); if (caixa.length) e.caixa = caixa.map((s) => s.value);
    return e;
  };
  const qtd = () => Math.min(LIMITE_QTD, Math.max(1, Math.round(Number(qtdInput.value) || 1)));
  const atualizar = () => {
    if (!produto) return;
    const unit = precoUnitario(produto, escolhas());
    if (unit == null) return;
    $$('[data-preco-peca]').forEach((el) => { el.textContent = euro(unit); });
    $$('[data-total-peca]', form).forEach((el) => { el.textContent = euro(unit * qtd()); });
  };
  loja().then((d) => { produto = d.porSlug[slug]; atualizar(); });
  form.addEventListener('change', () => { if (erro) erro.hidden = true; atualizar(); });
  qtdInput.addEventListener('input', atualizar);
  qtdInput.addEventListener('change', () => { qtdInput.value = String(qtd()); atualizar(); });
  $('[data-menos]', form)?.addEventListener('click', () => { qtdInput.value = String(Math.max(1, qtd() - 1)); atualizar(); });
  $('[data-mais]', form)?.addEventListener('click', () => { qtdInput.value = String(Math.min(LIMITE_QTD, qtd() + 1)); atualizar(); });
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const d = await loja();
    const p = d.porSlug[slug];
    const c = conferir(p, escolhas());
    if (!c.ok) { erro.textContent = c.erros.join(' '); erro.hidden = false; return; }
    const linhas = lerCarrinho();
    const id = idLinha(slug, c.escolhas);
    const ja = linhas.find((l) => l.id === id);
    if (ja) ja.qtd = Math.min(LIMITE_QTD, (Number(ja.qtd) || 0) + qtd());
    else linhas.push({ id, slug, qtd: qtd(), escolhas: c.escolhas });
    gravarCarrinho(linhas);
    aviso(`${p.nome} está no carrinho.`);
    abrirGaveta();
  });
}

// ── galerias: miniaturas (A) e fotografias que deslizam (B, C) ──
const galeria = $('[data-galeria]');
if (galeria) {
  const fotos = $$('[data-galeria-foto]', galeria);
  const minis = $$('[data-galeria-mini]', galeria);
  minis.forEach((m, i) => m.addEventListener('click', () => {
    fotos.forEach((f, k) => { f.hidden = k !== i; });
    minis.forEach((x, k) => x.setAttribute('aria-current', String(k === i)));
  }));
}
for (const caixa of $$('[data-fotos]')) {
  const fila = $('[data-fotos-fila]', caixa);
  const pontos = $$('.b-fotos__pontos i', caixa);
  const atual = $('[data-fotos-atual]', caixa);
  if (!fila || (!pontos.length && !atual)) continue;
  let pedido = 0;
  fila.addEventListener('scroll', () => {
    cancelAnimationFrame(pedido);
    pedido = requestAnimationFrame(() => {
      if (fila.scrollWidth <= fila.clientWidth + 2) return;
      const i = Math.round(fila.scrollLeft / fila.clientWidth);
      pontos.forEach((p, k) => p.classList.toggle('ativo', k === i));
      if (atual) atual.textContent = String(i + 1);
    });
  }, { passive: true });
}

// ── as filas do início (A): setas no computador ──
for (const fila of $$('[data-fila]')) {
  const lista = $('[data-fila-lista]', fila);
  const ant = $('[data-fila-ant]', fila);
  const seg = $('[data-fila-seg]', fila);
  if (!lista || !ant || !seg) continue;
  const passo = () => Math.max(lista.clientWidth * 0.8, 200);
  const ver = () => { ant.disabled = lista.scrollLeft < 4; seg.disabled = lista.scrollLeft + lista.clientWidth >= lista.scrollWidth - 4; };
  ant.addEventListener('click', () => lista.scrollBy({ left: -passo(), behavior: menosMovimento() ? 'auto' : 'smooth' }));
  seg.addEventListener('click', () => lista.scrollBy({ left: passo(), behavior: menosMovimento() ? 'auto' : 'smooth' }));
  lista.addEventListener('scroll', ver, { passive: true });
  addEventListener('resize', ver);
  ver();
}

// ── as categorias da loja não voltam ao topo: guarda-se onde estava a fila antes de ir ──
for (const sep of $$('[data-separadores]')) {
  const fila = $('[data-fila-separadores]', sep);
  // no telemóvel, a categoria aberta fica à vista na fila (menos quando se veio de outra categoria)
  if (fila && !raiz.hasAttribute('data-lugar-da-loja')) {
    const a = $('[aria-current="page"]', fila);
    if (a && fila.scrollWidth > fila.clientWidth) fila.scrollLeft = Math.max(0, a.offsetLeft - (fila.clientWidth - a.offsetWidth) / 2);
  }
  sep.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const destino = new URL(a.href, location.href);
    if (destino.origin !== location.origin || destino.pathname === location.pathname) return;
    try { sessionStorage.setItem(CHAVE_LUGAR, JSON.stringify({ para: destino.pathname, topo: sep.getBoundingClientRect().top, esq: fila ? fila.scrollLeft : 0, t: Date.now() })); } catch { /* sem sessão: abre no topo */ }
  });
}

// ── finalizar (pré-visualização: o pagamento ainda não está ligado) ──
function desenharFinalizar(d, linhas, subtotal) {
  const caixa = $('[data-finalizar]');
  if (!linhas.length) {
    caixa.innerHTML = vazioHtml();
    return;
  }
  const lista = $('[data-resumo-finalizar]');
  lista.innerHTML = linhas.map((l) => `<li><span>${l.qtd} × ${esc(l.p.nome)}${resumo(l.p, l.escolhas, d).length ? `<small>${resumo(l.p, l.escolhas, d).map(esc).join(' · ')}</small>` : ''}</span><span>${euro(l.total)}</span></li>`).join('');
  const entrega = $('input[name="entrega"]:checked', caixa)?.value || 'ctt';
  const portes = portesDe(d.entrega, entrega);
  const opcao = d.entrega.opcoes.find((o) => o.id === entrega);
  $('[data-f-subtotal]').textContent = euro(subtotal);
  $('[data-f-portes]').textContent = opcao?.consulta ? 'Sob consulta' : portes == null ? 'Por confirmar' : portes ? euro(portes) : 'Grátis';
  const total = subtotal + (portes || 0);
  $('[data-f-total]').textContent = `${euro(total)}${portes == null ? ' + portes' : ''}`;
  $('[data-f-total-botao]').textContent = euro(total);
}
const formFinalizar = $('[data-form-finalizar]');
if (formFinalizar) {
  const morada = $('[data-morada-campos]');
  const avisoFora = $('[data-aviso-fora]');
  const verEntrega = () => {
    const r = $('input[name="entrega"]:checked', formFinalizar);
    const com = r?.dataset.morada === 'sim';
    morada.hidden = !com;
    $$('input', morada).forEach((i) => { i.required = com; });
    avisoFora.hidden = r?.value !== 'fora';
  };
  formFinalizar.addEventListener('change', (e) => {
    if (e.target.name === 'entrega') { verEntrega(); desenharCarrinhos(); }
    if (e.target.matches('input')) e.target.removeAttribute('aria-invalid');
  });
  const cp = $('#f-cp');
  cp?.addEventListener('input', () => {
    const v = cp.value.replace(/\D/g, '').slice(0, 7);
    cp.value = v.length > 4 ? `${v.slice(0, 4)}-${v.slice(4)}` : v;
  });
  verEntrega();
  const janela = $('[data-janela-previa]');
  const erroGeral = $('[data-erro-geral]');
  $('[data-pagar]')?.addEventListener('click', () => {
    erroGeral.hidden = true;
    const campos = $$('input[required]', formFinalizar).filter((i) => i.offsetParent !== null || !i.closest('[hidden]'));
    let primeiro = null;
    for (const i of campos) {
      let ok = i.value.trim() !== '';
      if (ok && i.type === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value.trim());
      if (ok && i.name === 'cp' && $('input[name="entrega"]:checked', formFinalizar)?.value === 'ctt') ok = /^\d{4}-\d{3}$/.test(i.value.trim());
      i.setAttribute('aria-invalid', String(!ok));
      if (!ok && !primeiro) primeiro = i;
    }
    if (primeiro) {
      erroGeral.textContent = 'Falta preencher alguns dados (marcados a vermelho).';
      erroGeral.hidden = false;
      primeiro.focus();
      return;
    }
    const meio = $('input[name="pagamento"]:checked', formFinalizar);
    $('[data-previa-meio]').textContent = meio?.closest('.meio')?.querySelector('strong')?.textContent || 'MB WAY';
    if (typeof janela.showModal === 'function') janela.showModal(); else janela.setAttribute('open', '');
  });
  $('[data-fechar-janela]')?.addEventListener('click', () => janela.close());
  $('[data-previa-obrigado]')?.addEventListener('click', () => gravarCarrinho([]));
}

// ── o pedido de orçamento (eventos): a mensagem já escrita para o WhatsApp ou para o email ──
const orc = $('[data-orcamento]');
if (orc) {
  const wa = $('[data-orcamento-wa]', orc);
  const mail = $('[data-orcamento-email]', orc);
  const numero = new URL(wa.href).pathname.replace(/\D/g, '');
  const email = mail.href.replace(/^mailto:/, '').split('?')[0];
  const texto = () => {
    const v = (n) => (orc.elements[n]?.value || '').trim();
    const data = v('data') ? new Date(`${v('data')}T12:00:00`).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    const linhas = ['Olá! Gostava de um orçamento para lembranças.', `• Ocasião: ${v('ocasiao')}`];
    if (data) linhas.push(`• Data: ${data}`);
    if (v('quantidade')) linhas.push(`• Quantidade: ${v('quantidade')}`);
    if (v('mensagem')) linhas.push(`• Ideia: ${v('mensagem')}`);
    if (v('nome')) linhas.push(`O meu nome é ${v('nome')}.`);
    return linhas.join('\n');
  };
  const atualizar = () => {
    const t = texto();
    wa.href = `https://wa.me/${numero}?text=${encodeURIComponent(t)}`;
    mail.href = `mailto:${email}?subject=${encodeURIComponent('Orçamento de lembranças')}&body=${encodeURIComponent(t)}`;
  };
  orc.addEventListener('input', atualizar);
  orc.addEventListener('change', atualizar);
  atualizar();
}

// ── a barrinha das propostas sai quando a última linha do rodapé lhe chega (a página acaba no rodapé) ──
const barra = $('[data-fixo-fim]');
const ultimaLinha = $('footer [class$="__base"], footer [class*="__base "]');
if (barra && ultimaLinha) {
  const ver = () => {
    const r = ultimaLinha.getBoundingClientRect();
    barra.classList.toggle('no-fim', r.top < innerHeight);
  };
  ver();
  addEventListener('scroll', ver, { passive: true });
  addEventListener('resize', ver);
  if ('ResizeObserver' in window) new ResizeObserver(ver).observe(document.body);
}

export { escolhasIniciais };

/* ——— assinatura-r-digital 1.3.1: vem de ~/Websites/_ferramentas/assinatura-r-digital; atualiza-se com o instalar.mjs de lá ——— */
/* No iPhone, por trás da barra do Safari via-se a cor da página, e a faixa parecia cortada. O Safari pinta essa zona com a cor do que estiver fixo no
   fundo do ecrã, mas não a lê enquanto a página ressalta no fim: por isso a cor entra mal o rodapé lá chega, numa tira de 12 px, e já está certa quando
   a faixa aparece. Por baixo da faixa vai mais um bocado da mesma cor, que só se vê no ressalto. Noutros programas do iPhone, sem essa zona, a tira só
   entra quando a faixa a tapa. O fundo da página não se muda, porque o Safari usa-o também na faixa da hora. Num rodapé em cartão não faz nada.
   Em todos os aparelhos, o <html> tem a classe assinatura-rd-rodape enquanto o rodapé está no ecrã, e assinatura-rd-vista enquanto está a faixa: com a
   primeira sai a barra de compra, com a segunda desviam-se os botões. O ponto e vírgula do princípio separa-o do que o site tiver antes. */
;(function () {
  var html = document.documentElement, faixa = document.querySelector('.assinatura-rd'), rodape, cedo, tira, cauda, fechada = false, posta = false, pressa = 0, toques, dedo, onde = 0, quando = 0, impulso = 0, largou = 0, calma;
  if (!faixa || !window.IntersectionObserver) return;
  rodape = faixa.closest('footer') || faixa;
  function diz(quem, classe) { new IntersectionObserver(function (es) { html.classList.toggle(classe, es[es.length - 1].isIntersecting); }).observe(quem); }
  diz(rodape, 'assinatura-rd-rodape'); diz(faixa, 'assinatura-rd-vista');
  if (!window.CSS || !CSS.supports('-webkit-touch-callout', 'none')) return;
  cedo = /iPhone.+Version\/(2[6-9]|[3-9]\d)\./.test(navigator.userAgent); // o Safari com a barra por cima da página: desde o iOS 26
  // a cor da faixa tal como se vê: o véu dela por cima do que tiver atrás
  function cor() {
    var soma = [0, 0, 0], falta = 1, e, c, n, k, i;
    for (e = faixa; falta > .001; e = e && e.parentElement) {
      c = e ? getComputedStyle(e).backgroundColor : 'rgb(255, 255, 255)';
      n = (c.match(/[\d.]+(?:e-?\d+)?/g) || []).map(Number); k = /^rgb/.test(c) ? 1 : /^color\(srgb /.test(c) ? 255 : 0;
      if (!k || n.length < 3) return '';
      if (n.length < 4) n[3] = 1;
      for (i = 0; i < 3; i++) soma[i] += n[i] * k * n[3] * falta;
      falta *= 1 - n[3];
    }
    return 'rgb(' + soma.map(Math.round).join(', ') + ')';
  }
  // entra na página e sai dela (display), e não só da vista: o Safari só torna a ler quando uma peça fixa entra ou sai
  function por(c) { tira.style.backgroundColor = c; tira.style.display = c ? 'block' : 'none'; }
  function ver() {
    // a faixa tem de fechar a página, de lado a lado. No Safari a tira entra já com 48 px de rodapé: com menos, via-se por baixo dos cantos redondos
    var f = faixa.getBoundingClientRect(), chao = rodape.getBoundingClientRect().top, c,
      fecha = f.bottom + scrollY >= html.scrollHeight - 1 && f.width >= html.clientWidth - 1,
      quer = fecha && (posta && pressa > 0 || (cedo ? chao - pressa * 120 : f.top) <= innerHeight - (cedo ? 48 : 12) + .5); // depois de entrar, fica enquanto a página descer: há notícias mal medidas, e a cor piscava
    if (fecha === fechada && quer === posta) return;
    c = fecha ? cor() : '';
    cauda.style.color = c; cauda.style.display = c ? 'block' : 'none'; // a cauda está sempre posta: a meio de um impulso, o Safari já não a mostrava a tempo
    if (quer !== posta) {
      html.classList.toggle('assinatura-rd-rodape', quer || chao < innerHeight); // já, e não quando o observador avisar: a barra de compra tem de largar o sítio antes de o Safari ler
      por(quer ? c : '');
    }
    fechada = fecha; posta = quer;
  }
  function peca(nome) { var e = document.createElement('i'); e.className = 'assinatura-rd__' + nome; e.setAttribute('aria-hidden', 'true'); return faixa.appendChild(e); }
  tira = peca('tira'); cauda = peca('cauda'); por(''); cauda.style.display = 'none';
  new IntersectionObserver(ver, { threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1] }).observe(rodape);
  addEventListener('resize', ver);
  // Enquanto encolhe a barra dele, o Safari só diz por onde vai a página de 100 em 100 ms. Num rodapé curto, com um impulso forte, a primeira notícia já
  // vinha do ressalto, tarde demais para ele ler. Por isso conta-se com a pressa do dedo, em px por ms: se o rodapé lá chega antes da notícia seguinte,
  // a cor entra já. Se afinal a página parar antes, sai. Logo depois de levantar o dedo vale a pressa dele: as primeiras notícias ainda vêm atrasadas
  function corre(v) { pressa = Math.max(0, Math.min(v, 12)); ver(); clearTimeout(calma); calma = setTimeout(function () { pressa = 0; if (!toques) dedo = false; ver(); }, 200); }
  addEventListener('scroll', function () {
    var t = performance.now(), v = (scrollY - onde) / Math.max(16, Math.min(t - quando, 100));
    onde = scrollY; quando = t;
    if (dedo && v) corre(t - largou < 200 ? Math.max(v, impulso) : v); else ver();
  }, { passive: true });
  if (cedo) ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (nome, i) {
    addEventListener(nome, function (e) {
      var a;
      if (i < 1) { toques = []; dedo = true; impulso = 0; }
      if (i < 2) { toques = (toques || []).concat([[e.timeStamp, e.touches[0].screenY]]).slice(-4); return; }
      a = toques; toques = null; largou = performance.now();
      if (i < 3 && a && a[1]) impulso = (a[0][1] - a[a.length - 1][1]) / Math.max(16, e.timeStamp - a[0][0]);
      dedo = impulso > .3; // um toque num link não é impulso: o salto que se segue é da própria página
      if (dedo) corre(impulso);
    }, { passive: true });
  });
  // acabou de sair o que estava fixo por cima (a barra de compra, o aviso dos cookies): a tira torna a entrar, para o Safari a ler
  addEventListener('transitionend', function (e) {
    if (posta && e.target.nodeType === 1 && getComputedStyle(e.target).position === 'fixed') { por(''); tira.getBoundingClientRect(); por(cor()); }
  });
})();
/* ——— fim da assinatura-r-digital ——— */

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

/* ——— assinatura-r-digital 1.5.0: vem de ~/Websites/_ferramentas/assinatura-r-digital; atualiza-se com o instalar.mjs de lá ——— */
/* No iPhone, por trás da barra do Safari vê-se a página até ao fundo do ecrã; por baixo do fim dela, só a cor de fundo da página: a faixa parecia cortada.
   Ao chegar devagar, o fundo da página passa a ser o da faixa, e a cor de sempre fica por cima dele, numa imagem lisa: à vista não muda nada, e por baixo
   da faixa a cor segue. Mas o Safari mostra o fundo em tudo o que ainda não pintou, e mudá-lo obriga-o a pintar tudo: num impulso, o ecrã ficava escuro 0,1 s.
   Por isso, num impulso até ao fim, e com a página parada nele, a cor vem de uma tira fixa de 12 px, que o Safari estica até ao fundo do ecrã.
   Nos outros programas do iPhone, e com ele deitado, em que os lados também mostram o fundo, há só a tira, que entra quando a faixa a tapa. Por baixo da
   faixa vai mais um bocado da mesma cor, que só se vê no ressalto. Num rodapé em cartão não faz nada.
   Em todos os aparelhos, o <html> tem a classe assinatura-rd-rodape enquanto o rodapé está no ecrã, e assinatura-rd-vista enquanto está a faixa: com a
   primeira sai a barra de compra, com a segunda desviam-se os botões. O ponto e vírgula do princípio separa-o do que o site tiver antes. */
;(function () {
  var html = document.documentElement, body = document.body, faixa = document.querySelector('.assinatura-rd'), rodape, safari, tira, cauda, cimo, pagina = '', escrito, fechada = false, posta = false, dentro = false,
    suja = false, olhou = -1e3, prazo = 0, vez, desce = false, calmo = true, pressa = 0, sobe = 0, toques, andou, dedo, passos = [[0, 0]], seguidas = 0, impulso = 0, partida = 0, tocou = 0, entrada = 0, vem, calma,
    capa, menu, corDoMenu, atento, quadro, espera;
  if (!faixa || !window.IntersectionObserver) return;
  rodape = faixa.closest('footer') || faixa;
  function diz(quem, classe) { new IntersectionObserver(function (es) { html.classList.toggle(classe, es[es.length - 1].isIntersecting); }).observe(quem); }
  diz(faixa, 'assinatura-rd-vista');
  if (!window.CSS || !CSS.supports('-webkit-touch-callout', 'none')) return diz(rodape, 'assinatura-rd-rodape'); // no iPhone é o ver() que a põe
  safari = /iPhone.+Version\/(2[6-9]|[3-9]\d)\./.test(navigator.userAgent); // o Safari com a barra por cima da página: desde o iOS 26
  // a cor de um elemento tal como se vê: o véu dele por cima do que tiver atrás
  function cor(e) {
    var soma = [0, 0, 0], falta = 1, c, n, k, i;
    for (; falta > .001; e = e && e.parentElement) {
      c = e === body && pagina || (e ? getComputedStyle(e).backgroundColor : 'rgb(255, 255, 255)');
      n = (c.match(/[\d.]+(?:e-?\d+)?/g) || []).map(Number); k = /^rgb/.test(c) ? 1 : /^color\(srgb /.test(c) ? 255 : 0;
      if (!k || n.length < 3) return '';
      if (n.length < 4) n[3] = 1;
      for (i = 0; i < 3; i++) soma[i] += n[i] * k * n[3] * falta;
      falta *= 1 - n[3];
    }
    return 'rgb(' + soma.map(Math.round).join(', ') + ')';
  }
  // o que está preso a uma altura do ecrã, de lado a lado: é a meio dela que o Safari lê
  function largo(e) { return e.offsetWidth >= innerWidth * .9; }
  function preso(e) { return largo(e) && /fixed|sticky/.test(getComputedStyle(e).position); }
  function presoEm(y) { for (var e = document.elementFromPoint(innerWidth / 2, y); e; e = e.parentElement) if (e !== tira && preso(e)) return e; }
  // A faixa da hora é ele que a pinta, com a cor do que estiver preso no cimo. Mas se essa cor for meio transparente, ou se houver desfoque, entra nela a do
  // fundo da página: enquanto essa for a da faixa, uma peça que não se vê, por cima do cabeçalho, dá-lhe a cor que lá estava. Por baixo de um menu aberto, não.
  // Num cabeçalho sem cor nenhuma ele não a pinta (vê-se a página a passar), e a peça não entra
  function doCimo() {
    var e = document.elementFromPoint(innerWidth / 2, 4), z = 'auto', turva, c, s;
    if (!presoEm(4)) e = [].find.call(document.querySelectorAll('header'), function (h) { var r = h.getBoundingClientRect(); return preso(h) && r.top < 4 && r.bottom > 4; }); // não se deixa tocar
    for (;; e = e.parentElement) {
      if (!e || e === body) return;
      s = getComputedStyle(e);
      if ((s.backdropFilter || s.webkitBackdropFilter || 'none') !== 'none') turva = true;
      else if (!c && largo(e) && !/, 0\)$/.test(s.backgroundColor)) c = e;
      if ((turva || c) && preso(e)) break;
    }
    if (!turva && /^rgb\(/.test(getComputedStyle(c).backgroundColor)) return;
    cimo.style.backgroundColor = cor(turva ? body : c);
    for (; e; e = e.parentElement) if ((s = getComputedStyle(e).zIndex) !== 'auto') z = s;
    cimo.style.zIndex = z; cimo.style.display = 'block';
  }
  // Por baixo do fim da página o Safari mostra a cor do <body> por cima da do <html>, e às imagens não liga: por isso a cor de sempre passa a imagem, no
  // <html>, que fica atrás de tudo
  function fundo(c) {
    var i = getComputedStyle(html).backgroundImage, d = c && cor(body), h = html.style, b = body.style;
    if (!c === !pagina || c && !d) return;
    cimo.style.display = 'none';
    if (c) { doCimo(); escrito = [h.backgroundColor, h.backgroundImage, b.backgroundColor]; }
    pagina = d;
    h.backgroundColor = c || escrito[0]; b.backgroundColor = c ? 'transparent' : escrito[2];
    h.backgroundImage = c ? (i === 'none' ? '' : i + ', ') + 'linear-gradient(' + d + ', ' + d + ')' : escrito[1];
  }
  // A tira entra na página e sai dela (display), e não só da vista: o Safari só torna a ler o que está fixo na borda de baixo quando uma peça fixa entra ou sai
  function por(c) {
    tira.style.display = 'none';
    if (!c) return;
    tira.getBoundingClientRect(); tira.style.backgroundColor = c; tira.style.display = 'block';
  }
  function presa() { return !!presoEm(innerHeight - 4); }
  // Uma barra de compra ou um aviso que saem a deslizar continuam a existir, e o Safari guardava a cor deles por trás da barra dele. Com o sítio livre, e fora
  // do ressalto (onde não lê), a tira entra um instante com a cor do que lá está a passar e sai: ele larga a cor, e torna a ver-se a página. Se ela for a
  // caminho do fim num impulso, espera: a tira vai entrar para ficar, e faz o mesmo
  function larga() {
    cancelAnimationFrame(vez); if (!posta) por(''); prazo = performance.now() + 2000;
    vez = requestAnimationFrame(function tenta() {
      if (!dentro || posta) return;
      if (presa() || pressa > 4 && entrada < 1 / 0 || scrollY > html.scrollHeight - innerHeight + .5) { if (performance.now() < prazo) vez = requestAnimationFrame(tenta); return; }
      por(cor([faixa, rodape].filter(function (e) { return e.getBoundingClientRect().top < innerHeight + 30; })[0] || body));
      vez = requestAnimationFrame(function () { if (posta) return; por(''); suja = presa(); if (suja) vez = requestAnimationFrame(tenta); });
    });
  }
  // De pé, no Safari, de onde vem a cor: 1 do fundo da página, 2 da tira, 0 de lado nenhum. Até 4 px por ms é o fundo, que só muda com o rodapé a entrar (ou
  // um pouco antes, se ele for baixo): o que aparece por pintar enquanto o Safari pinta tudo outra vez já é o rodapé, e não a página clara
  function sitio(falta, vista, ressalta) {
    var ja = posta ? 2 : pagina ? 1 : 0, livre = scrollY > 0 || !scrollY && (calmo || desce); // em cima, ao puxar a página para baixo, também se vê o fundo
    if (ressalta) return ja || 1; // aqui o Safari não lê a tira: não se troca nada
    if (calmo) return falta > 160 ? 0 : falta > 1 && livre ? 1 : 2;
    if (desce) return ja || (pressa > 4 ? performance.now() > entrada ? 2 : 0 : vista || falta < pressa * 150 + 130 ? 1 : 0);
    // a subir devagar, já é o fundo; num impulso, é a tira até o fim da página sair de trás da barra
    return !ja || falta > 160 ? 0 : livre && sobe < (posta ? .5 : 2) ? 1 : falta < 120 ? 2 : 0;
  }
  function ver() {
    var f = faixa.getBoundingClientRect(), topo = rodape.getBoundingClientRect().top, alto = html.scrollHeight, dePe = safari && innerHeight > innerWidth, t = performance.now(), tapada = f.top <= innerHeight - 11.5, c,
      fecha = f.bottom + scrollY >= alto - 1 && f.width >= html.clientWidth - 1, // a faixa tem de fechar a página, de lado a lado
      lugar = !fecha ? 0 : dePe ? sitio(f.bottom - innerHeight, topo - pressa * 40 < innerHeight, scrollY > alto - innerHeight + .5) : tapada ? 2 : 0, quer = lugar > 1,
      entra = dePe && quer || topo - pressa * 120 < innerHeight && (dentro || !dePe || pressa <= 4 || entrada === 1 / 0); // com a tira a caminho, é quando ela entrar
    if (safari && !suja && (entra !== dentro || t - olhou > 250)) { olhou = t; suja = presa(); }
    if (entra !== dentro) { // já, e não quando o observador avisar: a barra de compra tem de largar o sítio antes de o Safari ler
      html.classList.toggle('assinatura-rd-rodape', dentro = entra);
      if (suja && entra) larga();
    }
    c = fecha ? cor(faixa) : '';
    fundo(lugar === 1 ? c : '');
    if (fecha !== fechada || quer !== posta) { cauda.style.color = c; cauda.style.display = c ? 'block' : 'none'; } // a cauda está sempre posta: a meio de um impulso, o Safari já não a mostrava a tempo
    fechada = fecha;
    if (quer === posta) return;
    posta = quer; por(quer ? c : '');
    if (safari && !quer) { suja = presa(); if (suja && dentro) larga(); }
  }
  function peca(nome, onde) { var e = document.createElement('i'); e.className = 'assinatura-rd__' + nome; e.setAttribute('aria-hidden', 'true'); e.style.display = 'none'; return onde.appendChild(e); }
  tira = peca('tira', faixa); cauda = peca('cauda', faixa); cimo = peca('cimo', body);
  new IntersectionObserver(ver, { threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1] }).observe(rodape);
  addEventListener('resize', ver);
  // Num impulso forte, o Safari só diz por onde vai a página de 100 em 100 ms, ou menos vezes ainda: a primeira notícia já vinha do fim. Por isso conta-se com a
  // pressa e faz-se a conta às horas: um impulso a tantos px por ms ainda anda 499 vezes isso, sempre a abrandar. A tira entra com o rodapé, mas nunca mais de
  // 0,2 s nem menos de 0,11 s antes de a página chegar ao fim. Se afinal ela parar antes, volta tudo atrás; acabado de largar o dedo espera-se mais, que com o
  // telemóvel ocupado ela pode demorar a mexer-se
  function corre(v, largou) {
    var t = performance.now(), x, fim;
    function hora(d) { return d <= 0 ? t : d < x ? t + Math.log(x / (x - d)) * 499 : 1 / 0; } // a que horas já terá andado d px
    calmo = false; pressa = Math.max(0, Math.min(v, 12)); sobe = Math.max(0, -v); x = pressa * 499; fim = hora(faixa.getBoundingClientRect().bottom - innerHeight);
    entrada = Math.max(fim - 200, Math.min(fim - 110, hora(rodape.getBoundingClientRect().top - innerHeight)));
    ver(); clearTimeout(vem); clearTimeout(calma);
    if (entrada > t && entrada < t + 300) vem = setTimeout(ver, entrada - t + 5); // mais do que isto sem notícias é a página que ainda não arrancou
    calma = setTimeout(function () { clearTimeout(vem); calmo = true; pressa = sobe = 0; ver(); }, Math.abs(v) > 1 ? largou ? 1000 : 400 : 200);
  }
  // Sem dedo há pouco tempo, é a própria página que anda: ao deslizar, com um link do menu, avisa a cada desenho; um salto de uma vez só não tem pressa.
  // A pressa mede-se em 60 ms, ou na última notícia se vier de mais longe: entre duas seguidas, um atraso do telemóvel fazia-a parecer metade, ou o dobro.
  // Depois de um impulso do dedo há uma conta mais segura, que não depende das horas: por cada 499 px andados perdeu 1 px por ms. Vale a maior das duas
  addEventListener('scroll', function () {
    var t = performance.now(), u = passos[passos.length - 1], d = scrollY - u[1], w = impulso - (scrollY - partida) / 499, a, v;
    passos = passos.filter(function (x) { return x === u || t - x[0] < 60 && (u[1] - x[1]) * d > 0; }).concat([[t, scrollY]]);
    a = passos[0]; v = (scrollY - a[1]) / Math.max(16, Math.min(t - a[0], calmo ? 100 : 400)); // parada, não se sabe quando arrancou
    if (d && !toques && u[1] >= 0 && u[1] <= html.scrollHeight - innerHeight) desce = d > 0; // o regresso de um ressalto não conta
    if (!toques && t - Math.max(u[0], tocou) > 1500) dedo = false;
    seguidas = t - u[0] < 40 ? seguidas + 1 : 0;
    if (d && (dedo || seguidas > 1)) corre(w * impulso > 0 && w / v > 1 ? w : v); else ver();
  }, { passive: true });
  if (safari) ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (nome, i) {
    addEventListener(nome, function (e) {
      var y = i < 2 ? e.touches[0].clientY : 0, d, a; // o clientY, que é a posição do dedo no ecrã: o pageY e o screenY andam com a página
      if (i < 1) { toques = []; andou = false; dedo = true; impulso = 0; }
      if (i < 2) {
        toques = (toques || []).concat([[e.timeStamp, y]]).slice(-6); d = toques[0][1] - y;
        if (Math.abs(d) <= 10) return; // um dedo a tremer
        andou = true; desce = d > 0;
      }
      a = (toques || []).filter(function (x) { return e.timeStamp - x[0] < 100; }); if (i > 1) toques = null; tocou = performance.now(); partida = scrollY;
      dedo = i < 2 || i < 3 && andou; // um toque num link não é impulso: o salto que se segue é da própria página
      impulso = dedo && a[1] ? (a[0][1] - a[a.length - 1][1]) / Math.max(16, e.timeStamp - a[0][0]) : 0;
      if (andou) corre(impulso, i > 1);
    }, { passive: true });
  });
  // Um menu que vai de cima a baixo do ecrã fica com a cor que o Safari já tiver para a borda de baixo, em vez de lhe dar a dele: aberto no fim da página, ficava
  // por baixo dele uma barra da cor da faixa. E se só mudar de sítio ou de opacidade, sem entrar na página nem sair dela, o Safari nem torna a ler. Por isso,
  // depois de cada toque olha-se para a borda e, no desenho em que o menu lá chega, entra por cima dele uma peça da cor dele, que não se vê nem se deixa tocar:
  // a essa o Safari lê-a sempre. Quando o menu já não se vê, a peça sai, e ele torna a ler o que lá estava.
  // O visto() diz se um menu chega à borda, a meio dela, e se tem mais do que tanto de opacidade. O elementFromPoint não chega para isso: num <dialog>, também dá
  // com o véu que ele põe à volta, e não dá com um menu que, ao fechar, já não se deixa tocar
  function visto(e, tanto) {
    var r = e.getBoundingClientRect(), s = getComputedStyle(e), x = innerWidth / 2, y = innerHeight - 4;
    if (r.left > x || r.right < x || r.top > y || r.bottom < y || s.visibility !== 'visible') return;
    if (s.clipPath !== 'none' && s.pointerEvents !== 'none' && !e.contains(document.elementFromPoint(x, y))) return; // um que se feche em círculo larga a borda antes de sair
    for (y = 1; e; e = e.parentElement) y *= getComputedStyle(e).opacity;
    return y > tanto;
  }
  function alto(e) { return e.offsetHeight > innerHeight * .8; }
  function tapa() {
    for (var e = document.elementFromPoint(innerWidth / 2, innerHeight - 4), c, s; e; e = e.parentElement) {
      s = getComputedStyle(e);
      if (!c && e.offsetWidth > innerWidth / 2 && /^rgb\(|^color\([^/]+$|[,/] 0?\.9\d*\)$/.test(s.backgroundColor)) c = e; // um véu, que deixa ver a página, não conta
      // preso ao ecrã, ou pendurado de um cabeçalho que o está; uma secção que pare a meio da página (sticky, da altura do ecrã) não é um menu
      if (c && (s.position === 'fixed' || s.position === 'sticky' && !alto(e) && alto(c))) return (alto(e) || alto(c)) && visto(c, .5) && { menu: c, cor: cor(c) };
    }
  }
  // Por cima de um <dialog> só fica o que está dentro dele (um popover também ficaria, mas o Safari não o lê). O estilo vai aqui, para o do menu não lhe chegar
  function cobre(c) {
    corDoMenu = c;
    if (capa) capa.remove();
    if (!c) return;
    capa = peca('capa', menu.closest('dialog') || body);
    capa.style.cssText = ['all:initial', 'position:fixed', 'inset:auto 0 0', 'z-index:2147483647', 'height:12px', 'pointer-events:none', '-webkit-background-clip:text', 'background-clip:text', 'background-color:' + c, ''].join('!important;');
  }
  function olha() {
    var t = tapa();
    if (t && t.cor) { if (t.menu !== menu || t.cor !== corDoMenu) { menu = t.menu; cobre(t.cor); } } else if (menu && !visto(menu, .05)) { menu = null; cobre(''); }
    clearTimeout(espera); cancelAnimationFrame(quadro);
    if (performance.now() < atento) quadro = requestAnimationFrame(olha); else if (menu) espera = setTimeout(olha, 150); // com ele aberto, para o caso de se fechar sem um toque
  }
  if (safari) addEventListener('click', function () { atento = performance.now() + 1500; cancelAnimationFrame(quadro); quadro = requestAnimationFrame(olha); }, true);
  // acabou de sair o que estava fixo por cima: o Safari tem de tornar a ler
  addEventListener('transitionend', function (e) {
    var q = e.target;
    if (q.nodeType !== 1 || getComputedStyle(q).position !== 'fixed') return;
    if (posta) por(cor(faixa));
    else if (safari && q.offsetWidth >= innerWidth * .9 && q.getBoundingClientRect().top > innerHeight / 2) { suja = true; larga(); }
  });
})();
/* ——— fim da assinatura-r-digital ——— */

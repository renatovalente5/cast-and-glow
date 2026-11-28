// As regras da loja, iguais no gerador (Node) e no carrinho (browser): o preço de uma peça com as escolhas feitas,
// o que se pode escolher em cada peça, e o resumo de uma linha do carrinho. Sem DOM nem rede.
//   preço = preço base + 2 € quando a peça leva detalhes pintados à mão (o que o catálogo de Natal 2026 diz)

export const LIMITE_QTD = 20;

export const euro = (v) => (typeof v === 'number' && Number.isFinite(v)
  ? v.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 }).replace(/ /g, ' ')
  : '');

/** A peça tem preço publicado e compra-se no site (as outras são «sob consulta»). */
export const compravel = (p) => !!p && typeof p.preco === 'number' && Number.isFinite(p.preco) && p.preco > 0;

/** As escolhas por omissão de uma peça (a primeira de cada lista). */
export function escolhasIniciais(p) {
  const o = p.opcoes || {};
  const e = {};
  if (o.cor) e.cor = o.cor[0];
  if (o.pintado) e.pintado = o.pintado.escolhas[0][0];
  if (o.aroma) e.aroma = o.aroma[0];
  if (o.figura) e.figura = o.figura[0];
  if (o.caixa) e.caixa = Array.from({ length: o.caixa.quantas }, (_, i) => o.caixa.figuras[i % o.caixa.figuras.length]);
  return e;
}

/** Confere as escolhas contra o que a peça permite. Devolve { ok, erros, escolhas } (escolhas limpas). */
export function conferir(p, escolhas = {}) {
  const o = p?.opcoes || {};
  const erros = [];
  const limpas = {};
  if (!compravel(p)) erros.push('Esta peça não se compra no site.');
  if (o.cor) {
    if (o.cor.includes(escolhas.cor)) limpas.cor = escolhas.cor; else erros.push('Escolha a cor.');
  }
  if (o.pintado) {
    if (o.pintado.escolhas.some(([id]) => id === escolhas.pintado)) limpas.pintado = escolhas.pintado; else erros.push('Escolha os detalhes.');
  }
  if (o.aroma) {
    if (o.aroma.includes(escolhas.aroma)) limpas.aroma = escolhas.aroma; else erros.push('Escolha o aroma.');
  }
  if (o.figura) {
    if (o.figura.includes(escolhas.figura)) limpas.figura = escolhas.figura; else erros.push('Escolha a figura.');
  }
  if (o.caixa) {
    const c = Array.isArray(escolhas.caixa) ? escolhas.caixa : [];
    if (c.length === o.caixa.quantas && c.every((f) => o.caixa.figuras.includes(f))) limpas.caixa = c.slice();
    else erros.push(`Escolha as ${o.caixa.quantas} figuras da caixa.`);
  }
  return { ok: erros.length === 0, erros, escolhas: limpas };
}

/** O preço de uma unidade com estas escolhas (null se a peça não tem preço). */
export function precoUnitario(p, escolhas = {}) {
  if (!compravel(p)) return null;
  let v = p.preco;
  const pint = p.opcoes?.pintado;
  if (pint && escolhas.pintado && escolhas.pintado !== pint.escolhas[0][0]) v += pint.preco;
  return Math.round(v * 100) / 100;
}

/** As escolhas em palavras, para o carrinho e para a mensagem: ['Vermelho', 'Com detalhes pintados à mão', …]. */
export function resumo(p, escolhas = {}, dic = {}) {
  const o = p?.opcoes || {};
  const r = [];
  if (o.cor && escolhas.cor) r.push(dic.cores?.[escolhas.cor]?.rotulo || escolhas.cor);
  if (o.pintado && escolhas.pintado && escolhas.pintado !== o.pintado.escolhas[0][0]) {
    const e = o.pintado.escolhas.find(([id]) => id === escolhas.pintado);
    if (e) r.push(e[1]);
  }
  if (o.figura && escolhas.figura) r.push(`Figura: ${dic.figuras?.[escolhas.figura] || escolhas.figura}`);
  if (o.caixa && Array.isArray(escolhas.caixa)) r.push(`Figuras: ${escolhas.caixa.map((f) => dic.figuras?.[f] || f).join(', ')}`);
  if (o.aroma && escolhas.aroma) r.push(escolhas.aroma === 'sem-aroma' ? 'Sem aroma' : `Aroma ${dic.aromas?.[escolhas.aroma] || escolhas.aroma}`);
  return r;
}

/** A chave de uma linha do carrinho: a mesma peça com as mesmas escolhas soma-se na mesma linha. */
export function idLinha(slug, escolhas = {}) {
  const partes = Object.keys(escolhas).sort().map((k) => `${k}=${Array.isArray(escolhas[k]) ? escolhas[k].join('+') : escolhas[k]}`);
  return [slug, ...partes].join('|');
}

/** Os portes de uma opção de entrega (null = por confirmar ou sob consulta). */
export function portesDe(entrega, id) {
  const o = (entrega?.opcoes || []).find((x) => x.id === id);
  if (!o) return null;
  return typeof o.portes === 'number' ? o.portes : null;
}

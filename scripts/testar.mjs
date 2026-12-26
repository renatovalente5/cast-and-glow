// Testes do conteúdo, das regras dos preços e do site construído (correr depois de sh scripts/construir.sh):
//   node scripts/testar.mjs
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { precoUnitario, conferir, escolhasIniciais, compravel, resumo, idLinha } from '../assets/js/regras.js';
import { conferirAssinatura } from '../src/assinatura-r-digital.mjs';

const raiz = new URL('..', import.meta.url).pathname;
const ler = (f) => JSON.parse(readFileSync(join(raiz, f), 'utf8'));
const loja = ler('content/produtos.json');
const imagens = ler('content/imagens.json');
const marca = ler('content/marca.json');
let falhas = 0, n = 0;
const ok = (cond, msg) => { n++; if (!cond) { falhas++; console.error('FALHA:', msg); } };

// ——— conteúdo ———
const slugs = new Set();
for (const p of loja.produtos) {
  ok(!slugs.has(p.slug), `slug repetido ${p.slug}`); slugs.add(p.slug);
  ok(/^[a-z0-9-]+$/.test(p.slug), `slug com caracteres estranhos: ${p.slug}`);
  ok(loja.categorias.some((c) => c.id === p.categoria), `${p.slug}: categoria ${p.categoria} não existe`);
  ok(p.fotos?.length > 0, `${p.slug}: sem fotografias`);
  for (const f of p.fotos || []) ok(!!imagens[f], `${p.slug}: fotografia ${f} não está em content/imagens.json`);
  ok((p.alts || []).length === (p.fotos || []).length, `${p.slug}: um texto alternativo por fotografia`);
  ok(p.descricao && p.descricao.length < 200, `${p.slug}: descrição em falta ou comprida`);
  const o = p.opcoes || {};
  for (const c of o.cor || []) ok(!!loja.cores[c], `${p.slug}: cor ${c} sem nome`);
  for (const a of o.aroma || []) ok(!!loja.aromas[a], `${p.slug}: aroma ${a} sem nome`);
  for (const f of [...(o.figura || []), ...(o.caixa?.figuras || [])]) ok(!!loja.figuras[f], `${p.slug}: figura ${f} sem nome`);
  if (p.categoria === 'natal') ok(compravel(p), `${p.slug}: as peças de Natal têm preço (catálogo de 19 nov 2026)`);
  if (compravel(p)) {
    const e = escolhasIniciais(p);
    ok(conferir(p, e).ok, `${p.slug}: as escolhas iniciais são válidas`);
    ok(precoUnitario(p, e) === p.preco, `${p.slug}: preço inicial = preço base`);
  }
}
for (const c of loja.categorias) ok(loja.produtos.some((p) => p.categoria === c.id), `categoria ${c.id} vazia`);
for (const c of loja.categorias) ok(!!imagens[c.foto], `categoria ${c.id}: fotografia ${c.foto}`);

// ——— regras dos preços (o catálogo de Natal 2026: «com detalhes pintados à mão acresce 2€») ———
const P = (s) => loja.produtos.find((p) => p.slug === s);
ok(precoUnitario(P('vela-base-de-presentes'), { cor: 'verde', pintado: 'pintado', aroma: 'sem-aroma' }) === 22, 'base de presentes pintada = 22 €');
ok(precoUnitario(P('velas-pilar-arvore-de-natal'), { cor: 'branco', pintado: 'prateado', aroma: 'christmas-market' }) === 7, 'vela pilar prateada = 7 €');
ok(precoUnitario(P('caixa-de-oferta'), { caixa: ['rena', 'arvore', 'sino'], aroma: 'christmas-market' }) === 20, 'caixa de oferta = 20 €');
ok(!conferir(P('caixa-de-oferta'), { caixa: ['rena', 'arvore'], aroma: 'christmas-market' }).ok, 'caixa com 2 figuras é recusada');
ok(!conferir(P('arvore-de-natal'), { cor: 'vermelho', aroma: 'christmas-market' }).ok, 'árvore vermelha não existe no catálogo');
ok(precoUnitario(P('vaso-menina'), {}) === null, 'peças sob consulta não têm preço');
ok(resumo(P('boneco-de-neve'), { cor: 'branco', pintado: 'dourado', aroma: 'sem-aroma' }, loja).join(' · ') === 'Branco · Com detalhes dourados pintados à mão · Sem aroma', 'resumo do boneco de neve dourado');
ok(idLinha('x', { b: 1, a: [2, 3] }) === 'x|a=2+3|b=1', 'chave da linha do carrinho');
ok(marca.natal.ate === '2026-12-15', 'Natal: encomendas até 15 de dezembro');

// ——— o site construído ———
const site = join(raiz, '_site');
if (existsSync(site)) {
  const paginas = [];
  const andar = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (f === 'assets') continue; if (statSync(p).isDirectory()) andar(p); else if (f.endsWith('.html')) paginas.push(p); } };
  andar(site);
  ok(paginas.length >= 120, `três propostas construídas (${paginas.length} páginas)`);
  for (const f of paginas) {
    const h = readFileSync(f, 'utf8');
    const rel = f.replace(site, '');
    ok((h.match(/<h1[\s>]/g) || []).length === 1, `${rel}: um só <h1>`);
    ok(h.includes('name="robots" content="noindex'), `${rel}: a pré-visualização é noindex`);
    const og = h.match(/property="og:image" content="([^"]+)"/)?.[1];
    ok(!!og, `${rel}: tem og:image`);
    if (og) { const local = og.replace(/^https?:\/\/[^/]+/, ''); ok(existsSync(join(site, local)), `${rel}: og:image existe (${local})`); }
    for (const m of h.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)) {
      const u = m[1];
      const alvo = join(site, u.endsWith('/') ? u + 'index.html' : u);
      ok(existsSync(alvo), `${rel}: ligação partida ${m[1]}`);
    }
    ok(!/wa\.me\/351910490939[^"]*"[^>]*>[^<]*910\s?490\s?939/.test(h), `${rel}: o WhatsApp não mostra o número`);
    ok(!/<footer[\s\S]*NIF[\s\S]*<\/footer>/.test(h), `${rel}: o rodapé não leva o NIF`);
    ok(!conferirAssinatura(h).length, `${rel}: ${conferirAssinatura(h).join('; ')}`);
  }
  ok(existsSync(join(site, 'assets/dados/loja.json')), 'os dados da loja para o carrinho existem');
}
console.log(`${n} verificações, ${falhas} falhas`);
process.exit(falhas ? 1 : 0);

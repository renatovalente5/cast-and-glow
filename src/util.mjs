// Peças pequenas que os três sites usam: o conteúdo, caminhos, escapar texto, imagens, ícones e as ligações de
// contacto (WhatsApp só como ligação, sem mostrar o número — regra do Renato).
import { readFileSync } from 'node:fs';
import { euro, compravel } from '../assets/js/regras.js';

const raiz = new URL('..', import.meta.url);
const ler = (f) => JSON.parse(readFileSync(new URL(f, raiz), 'utf8'));

export const MARCA = ler('content/marca.json');
export const LOJA = ler('content/produtos.json');
export const IMAGENS = ler('content/imagens.json');
export const PRODUTOS = LOJA.produtos;
export const CATEGORIAS = LOJA.categorias;
export { euro, compravel };
export const ANO = 2026;

// A configuração da construção (src/build.mjs preenche-a a partir da linha de comandos).
export const CFG = { variante: 'a', base: '', baseImg: '', site: 'http://127.0.0.1:8999', propostas: null, previa: true, versao: '1' };

export const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Ligação dentro desta proposta: url('/loja/') → '/cast-and-glow/propostas/b/loja/'. */
export const url = (caminho = '/') => `${CFG.base}${caminho}`;
/** Ficheiro partilhado pelas três propostas (fica na A). */
export const asset = (caminho) => `${CFG.baseImg}${caminho}`;
export const absoluto = (caminho) => `${CFG.site}${CFG.base}${caminho}`;
export const absolutoAsset = (caminho) => `${CFG.site}${CFG.baseImg}${caminho}`;

/** O que a marca ainda não disse: aparece assim na pré-visualização (e um teste impede que vá para o ar). */
export const porConfirmar = (o) => `<span class="por-confirmar">[por confirmar: ${esc(o)}]</span>`;

// ——— contactos ———
export const waUrl = (texto) => `https://wa.me/${MARCA.whatsapp}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;
export const WA_GERAL = 'Olá! Vi o site da Cast & Glow e tenho uma pergunta.';
export const waPedir = (p) => `Olá! Gostava de saber o preço e o prazo de: ${p.nome}.`;
export const mailto = (assunto, corpo) => `mailto:${MARCA.email}${assunto ? `?subject=${encodeURIComponent(assunto)}${corpo ? `&body=${encodeURIComponent(corpo)}` : ''}` : ''}`;
export const instagramUrl = () => `https://www.instagram.com/${MARCA.instagram}/`;
export const igDM = () => `https://ig.me/m/${MARCA.instagram}`;

// ——— loja ———
export const categoriaDe = (id) => CATEGORIAS.find((c) => c.id === id);
export const produtosDe = (id) => PRODUTOS.filter((p) => !id || p.categoria === id);
export const produtoDe = (slug) => PRODUTOS.find((p) => p.slug === slug);
export const urlProduto = (p) => url(`/produto/${p.slug}/`);
export const urlCategoria = (id) => url(id ? `/loja/${id}/` : '/loja/');
export const destaquesNatal = () => produtosDe('natal').slice().sort((a, b) => (a.destaque || 99) - (b.destaque || 99));
export const precoTexto = (p) => (compravel(p) ? euro(p.preco) : 'Preço sob consulta');
/** «desde 20,00 €» quando os detalhes pintados mudam o preço; senão só o preço. */
export const precoCartao = (p) => (compravel(p) ? `${p.opcoes?.pintado ? 'desde ' : ''}${euro(p.preco)}` : 'Sob consulta');

// ——— imagens ———
/** <img> responsivo de uma fotografia de media/fotos/ (webp nas larguras de content/imagens.json). */
export function foto(nome, { alt = '', sizes = '100vw', classe = '', prioridade = false, atributos = '' } = {}) {
  const m = IMAGENS[nome];
  if (!m) throw new Error(`Imagem desconhecida: ${nome} (correr scripts/imagens.py)`);
  const srcset = m.larguras.map((w) => `${asset(`/assets/img/${nome}-${w}.webp`)} ${w}w`).join(', ');
  const media = m.larguras.find((w) => w >= 800) || m.larguras.at(-1);
  return `<img${classe ? ` class="${classe}"` : ''} src="${asset(`/assets/img/${nome}-${media}.webp`)}" srcset="${srcset}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(alt)}"${prioridade ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${atributos ? ' ' + atributos : ''}>`;
}
export const jpgDe = (nome) => absolutoAsset(`/assets/img/${nome}-${IMAGENS[nome].larguras.at(-1)}.jpg`);
export const miniatura = (nome) => asset(`/assets/img/${nome}-400.webp`);

// ——— a marca ———
/** O nome «CAST & GLOW» tirado do logótipo (para os cabeçalhos; o logótipo inteiro não se lê pequeno). */
export const nomeMarca = (classe, { claro = false } = {}) => {
  const f = claro ? 'nome-claro' : 'nome';
  return `<img class="${classe}" src="${asset(`/assets/marca/${f}-480.png`)}" srcset="${asset(`/assets/marca/${f}-480.png`)} 1x, ${asset(`/assets/marca/${f}.png`)} 2x" width="480" height="43" alt="Cast &amp; Glow Studio">`;
};
export const logotipo = (classe, { claro = false, largura = 240 } = {}) => {
  const f = claro ? 'logo-claro' : 'logo';
  const alt = Math.round(largura * 611 / 862);
  return `<img class="${classe}" src="${asset(`/assets/marca/${f}-240.png`)}" srcset="${asset(`/assets/marca/${f}-240.png`)} 1x, ${asset(`/assets/marca/${f}-480.png`)} 2x" width="${largura}" height="${alt}" alt="Cast &amp; Glow Studio">`;
};
export const monograma = (classe, alt = '') => `<img class="${classe}" src="${asset('/assets/marca/monograma-128.png')}" srcset="${asset('/assets/marca/monograma-128.png')} 1x, ${asset('/assets/marca/monograma-256.png')} 2x" width="128" height="182" alt="${esc(alt)}">`;

// ——— ícones (traço 1,5; caixa 24) ———
const ICONES = {
  saco: '<path d="M5.5 8.5h13l-1 11.5h-11z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 10V7a3 3 0 0 1 6 0v3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  menu: '<path d="M4 8h16M4 16h16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  fechar: '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  seta: '<path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  setaEsq: '<path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  baixo: '<path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  mais: '<path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  menos: '<path d="M5 12h14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  whatsapp: '<path d="M3.5 20.5l1.3-4.1A8.4 8.4 0 1 1 8 19.6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M9.2 8.3c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3-.1.5.6 1.1 1.5 2 2.6 2.6.2.1.4.1.5-.1l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.3.3.5v.5c0 .3-.1.6-.4.8-.6.4-1.4.6-2.2.4-2.6-.7-4.7-2.8-5.4-5.4-.2-.7 0-1.5.4-2.1z" fill="currentColor"/>',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor"/>',
  email: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M4.5 7l7.5 6 7.5-6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
  chama: '<path d="M12 3.5c.6 2.6 4.5 4.6 4.5 9a4.5 4.5 0 0 1-9 0c0-2.4 1.4-3.6 2.3-4.8.3 1.3.9 2.1 1.7 2.5-.2-2.6-.1-4.6.5-6.7z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 20.5v-2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  presente: '<rect x="4" y="9" width="16" height="11" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3.5 9h17M12 9v11M12 9c-1.5-3.5-5-4-5-1.6C7 9 12 9 12 9zm0 0c1.5-3.5 5-4 5-1.6C17 9 12 9 12 9z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
  camiao: '<path d="M3.5 6.5h10v9h-10zM13.5 9.5h3.5l3 3v3h-6.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="7" cy="17" r="1.8" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="16.5" cy="17" r="1.8" fill="none" stroke="currentColor" stroke-width="1.5"/>',
  mao: '<path d="M8 12.5V6.8a1.3 1.3 0 0 1 2.6 0v4.7m0-.5V5.3a1.3 1.3 0 0 1 2.6 0V11m0-.3V6.3a1.3 1.3 0 0 1 2.6 0v6.2m0-3.3a1.3 1.3 0 0 1 2.6 0v4.3c0 3.9-2.7 6.5-6.3 6.5-2.6 0-4.1-1.1-5.4-3.3l-1.8-3.1a1.2 1.2 0 0 1 2-1.3L8 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  folha: '<path d="M5 19c0-8 5-13.5 14-14-.5 9-6 14-14 14zM5 19l7-7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  calendario: '<rect x="3.5" y="5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  cartao: '<rect x="3.5" y="6" width="17" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3.5 10h17" stroke="currentColor" stroke-width="1.5"/>',
  certo: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  info: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 11v5.5M12 7.6v.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
};
export const icone = (nome, classe = 'icone') => `<svg class="${classe}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">${ICONES[nome]}</svg>`;

/** Data «2026-12-15» → «15 de dezembro». */
export function dataLegivel(iso) {
  const M = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m ? `${Number(m[3])} de ${M[Number(m[2]) - 1]}` : '';
}

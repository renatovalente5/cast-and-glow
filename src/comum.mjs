// O que as três propostas partilham: o conteúdo das páginas (o que diz e o que se escolhe), o carrinho e o
// finalizar. A ARRUMAÇÃO do início, da loja e da ficha é de cada proposta (a.mjs, b.mjs, c.mjs); estas peças
// são vestidas pelo CSS de cada uma.
import {
  MARCA, LOJA, CFG, esc, url, icone, foto, jpgDe, porConfirmar, waUrl, waPedir, mailto, instagramUrl, euro,
  compravel, categoriaDe, urlProduto, urlCategoria, absoluto, dataLegivel,
} from './util.mjs';
import { escolhasIniciais, precoUnitario, LIMITE_QTD } from '../assets/js/regras.js';
import { BOTAO_ENCOMENDA } from '../legal-comum/index.mjs';

export const NATAL_ATE = dataLegivel(MARCA.natal.ate);

export const migalhas = (itens) => `<nav class="migalhas" aria-label="Está aqui"><ol>${itens.map(([t, h], i) => (i === itens.length - 1
  ? `<li><span aria-current="page">${esc(t)}</span></li>`
  : `<li><a href="${h}">${esc(t)}</a></li>`)).join('')}</ol></nav>`;

export const cabecaPagina = (titulo, frase, { classe = '' } = {}) => `<section class="pagina-topo${classe ? ' ' + classe : ''}"><div class="contentor">
  <h1>${esc(titulo)}</h1>${frase ? `<p class="pagina-topo__frase">${frase}</p>` : ''}
</div></section>`;

// ═════════════════════════════ A FICHA DA PEÇA ═════════════════════════════
const factoDe = (p) => ({
  natal: 'Em cera de soja 100% natural, feita e embalada à mão.',
  velas: 'Em cera de soja 100% natural, feita e embalada à mão.',
  flores: 'Moldada em cera e montada à mão, flor a flor.',
  decoracao: 'Feita à mão, peça a peça.',
}[p.categoria]);

/** O grupo de pastilhas de uma escolha (cor, detalhes, aroma). */
function pastilhas(nome, legenda, itens, marcado, { cores = false } = {}) {
  return `<fieldset class="peca__grupo" data-grupo="${nome}">
  <legend class="peca__legenda">${esc(legenda)}</legend>
  <div class="peca__pastilhas">${itens.map(([v, rotulo, extra]) => `<label class="pastilha${cores ? ' pastilha--cor' : ''}">
    <input type="radio" name="${nome}" value="${esc(v)}"${v === marcado ? ' checked' : ''}>
    ${cores ? `<span class="pastilha__amostra" style="--c:${extra.hex}${extra.acento ? `;--a:${extra.acento}` : ''}" aria-hidden="true"></span>` : ''}<span>${esc(rotulo)}</span>${!cores && extra ? `<small class="pastilha__extra">${esc(extra)}</small>` : ''}
  </label>`).join('')}</div>
</fieldset>`;
}

/** As escolhas, a quantidade e o botão de juntar ao carrinho (ou o pedido de preço nas peças sob consulta). */
export function formPeca(p) {
  if (!compravel(p)) return pedirPreco(p);
  const o = p.opcoes || {};
  const e = escolhasIniciais(p);
  const grupos = [];
  if (o.cor) grupos.push(pastilhas('cor', 'Cor', o.cor.map((c) => [c, LOJA.cores[c].rotulo, LOJA.cores[c]]), e.cor, { cores: true }));
  if (o.pintado) grupos.push(pastilhas('pintado', 'Detalhes', o.pintado.escolhas.map(([v, r], i) => [v, r, i ? `+${euro(o.pintado.preco)}` : '']), e.pintado));
  if (o.figura) {
    grupos.push(`<div class="peca__grupo"><label class="peca__legenda" for="f-figura-${p.slug}">Figura</label>
  <div class="campo-select"><select id="f-figura-${p.slug}" name="figura">${o.figura.map((f) => `<option value="${f}"${f === e.figura ? ' selected' : ''}>${esc(LOJA.figuras[f])}</option>`).join('')}</select>${icone('baixo', 'icone campo-select__seta')}</div></div>`);
  }
  if (o.caixa) {
    grupos.push(`<fieldset class="peca__grupo" data-grupo="caixa"><legend class="peca__legenda">As ${o.caixa.quantas} figuras da caixa</legend>
  <div class="peca__caixa">${e.caixa.map((f0, i) => `<div class="campo-select"><label class="sr" for="f-caixa-${i + 1}">${i + 1}.ª vela</label><select id="f-caixa-${i + 1}" name="caixa-${i + 1}" aria-label="${i + 1}.ª vela">${o.caixa.figuras.map((f) => `<option value="${f}"${f === f0 ? ' selected' : ''}>${esc(LOJA.figuras[f])}</option>`).join('')}</select>${icone('baixo', 'icone campo-select__seta')}</div>`).join('')}</div>
  <p class="peca__ajuda">As três vão com detalhes pintados à mão.</p>
</fieldset>`);
  }
  if (o.aroma) grupos.push(pastilhas('aroma', 'Aroma', o.aroma.map((a) => [a, LOJA.aromas[a], '']), e.aroma));
  const base = precoUnitario(p, e);
  return `<form class="peca" data-peca="${esc(p.slug)}" novalidate>
  ${grupos.join('\n  ')}
  <div class="peca__comprar">
    <div class="qtd" data-qtd>
      <button type="button" data-menos aria-label="Menos uma">${icone('menos')}</button>
      <label class="sr" for="f-qtd-${p.slug}">Quantidade</label>
      <input id="f-qtd-${p.slug}" name="qtd" type="number" inputmode="numeric" min="1" max="${LIMITE_QTD}" value="1">
      <button type="button" data-mais aria-label="Mais uma">${icone('mais')}</button>
    </div>
    <button class="botao botao--acao peca__juntar" type="submit" aria-label="Adicionar ao carrinho">${icone('saco')}<span class="peca__juntar-txt">Adicionar<span aria-hidden="true"> · </span></span><span data-total-peca>${euro(base)}</span></button>
  </div>
  <p class="peca__erro" data-erro role="alert" hidden></p>
</form>`;
}

/** Peças sem preço publicado: pede-se o preço por mensagem (WhatsApp, com o nome da peça já escrito, ou email). */
export function pedirPreco(p) {
  return `<div class="pedir">
  <p class="pedir__texto">Peça feita por encomenda. Diga-me o que procura e respondo com o preço e o prazo.</p>
  <div class="pedir__botoes">
    <a class="botao botao--acao" href="${esc(waUrl(waPedir(p)))}" target="_blank" rel="noopener">${icone('whatsapp')}<span>Pedir o preço no WhatsApp</span></a>
    <a class="botao botao--linha" href="${esc(mailto(`Preço: ${p.nome}`, waPedir(p)))}">${icone('email')}<span>Por email</span></a>
  </div>
</div>`;
}

/** As duas linhas por baixo do botão: o prazo do Natal (ou o feito por encomenda) e a entrega. */
export function notasPeca(p) {
  const linhas = [];
  if (p.categoria === 'natal') linhas.push(`${icone('calendario')}<span>Encomendas até ${esc(NATAL_ATE)} para chegar antes do Natal.</span>`);
  linhas.push(`${icone('camiao')}<span>Envio pelos CTT ou entrega em mão. <a href="${url('/envios-e-devolucoes/')}">Envios e devoluções</a></span>`);
  return `<ul class="peca__notas" role="list">${linhas.map((l) => `<li>${l}</li>`).join('')}</ul>`;
}

export const factoPeca = (p) => `<p class="peca__facto">${esc(factoDe(p))}</p>`;
export const precoPeca = (p) => (compravel(p)
  ? `<p class="peca__preco"><span data-preco-peca>${euro(precoUnitario(p, escolhasIniciais(p)))}</span></p>`
  : '<p class="peca__preco peca__preco--consulta">Preço sob consulta</p>');

/** Os dados comuns da página de uma peça (o corpo é da proposta). */
export function dadosProduto(p) {
  const c = categoriaDe(p.categoria);
  const ld = [{
    '@context': 'https://schema.org', '@type': 'Product', name: p.nome, description: p.descricao,
    image: p.fotos.map((f) => jpgDe(f)), brand: { '@type': 'Brand', name: MARCA.nome }, category: c.nome,
    ...(compravel(p) ? { offers: { '@type': 'Offer', priceCurrency: 'EUR', price: p.preco.toFixed(2), availability: 'https://schema.org/MadeToOrder', url: absoluto(`/produto/${p.slug}/`) } } : {}),
  }, {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Loja', item: absoluto('/loja/') },
      { '@type': 'ListItem', position: 2, name: c.nome, item: absoluto(`/loja/${c.id}/`) },
      { '@type': 'ListItem', position: 3, name: p.nome, item: absoluto(`/produto/${p.slug}/`) },
    ],
  }];
  return {
    caminho: `/produto/${p.slug}/`, id: 'produto', titulo: p.nome, classe: 'pg-produto', ogTipo: 'product',
    descricao: `${p.nome}${compravel(p) ? ` · ${euro(p.preco)}` : ''}. ${p.descricao} ${factoDe(p)}`,
    imagem: jpgDe(p.fotos[0]), ld,
    migalhas: migalhas([['Loja', urlCategoria()], [c.nome, urlCategoria(c.id)], [p.nome, '']]),
  };
}

/** As outras peças da mesma categoria (para o fim da ficha). */
export const vizinhos = (p, n = 4) => {
  const todos = LOJA.produtos.filter((x) => x.categoria === p.categoria && x.slug !== p.slug);
  const i = LOJA.produtos.indexOf(p);
  return todos.sort((a, b) => Math.abs(LOJA.produtos.indexOf(a) - i) - Math.abs(LOJA.produtos.indexOf(b) - i)).slice(0, n);
};

// ═════════════════════════════ EVENTOS ═════════════════════════════
export const OCASIOES = [
  { id: 'bebe', nome: 'Chá de bebé e nascimento', frase: 'Ursinhos, estrelas e corações, com aroma a bebé.', foto: 'evento-bebe', alt: 'Velas em forma de ursinhos e de um carrinho de bebé' },
  { id: 'festas', nome: 'Batizados, comunhões e casamentos', frase: 'Velas embrulhadas em tule, com um cartão com o nome e a data.', foto: 'evento-copos-tule', alt: 'Velas em copo embrulhadas em tule, com um cartão' },
  { id: 'professores', nome: 'Professores', frase: 'Flores de cera com um bilhete de agradecimento, para o fim do ano.', foto: 'evento-chupas-flor', alt: 'Flores de cera em pauzinhos, embrulhadas em tule com um bilhete' },
  { id: 'empresas', nome: 'Empresas e Natal', frase: 'Lembranças para os jantares e eventos de Natal da empresa.', foto: 'presepios-caixas', alt: 'Velas Presépio alinhadas, ao lado das caixas de oferta' },
];

export function eventos() {
  const opcoes = [...OCASIOES.map((o) => o.nome), 'Aniversário', 'Outra ocasião'];
  return {
    caminho: '/eventos/', id: 'eventos', titulo: 'Lembranças para eventos', classe: 'pg-eventos',
    descricao: 'Lembranças feitas à mão para batizados, casamentos, chás de bebé, aniversários, professores e eventos de empresa. Peça um orçamento à Cast & Glow.',
    imagem: jpgDe('evento-bebe'),
    corpo: `${cabecaPagina('Lembranças para eventos', 'Velas e pequenas peças feitas à medida da sua festa, com o nome, a data e as cores que escolher.')}
<section class="seccao seccao--primeira"><div class="contentor">
  <ul class="ocasioes" role="list">${OCASIOES.map((o) => `<li class="ocasiao">
    <div class="ocasiao__foto">${foto(o.foto, { alt: o.alt, sizes: '(min-width: 1100px) 280px, (min-width: 700px) 45vw, 90vw' })}</div>
    <h2 class="ocasiao__nome">${esc(o.nome)}</h2>
    <p class="ocasiao__frase">${esc(o.frase)}</p>
  </li>`).join('')}</ul>
</div></section>
<section class="seccao orcamento" id="orcamento"><div class="contentor orcamento__grelha">
  <div class="orcamento__texto">
    <h2>Pedir um orçamento</h2>
    <p>Diga-me a ocasião, a data e quantas lembranças precisa. Respondo com ideias, o preço e o prazo.</p>
  </div>
  <form class="orcamento__form" data-orcamento novalidate>
    <div class="campo"><label for="o-ocasiao">Ocasião</label><div class="campo-select"><select id="o-ocasiao" name="ocasiao">${opcoes.map((o) => `<option>${esc(o)}</option>`).join('')}</select>${icone('baixo', 'icone campo-select__seta')}</div></div>
    <div class="campos-2">
      <div class="campo"><label for="o-data">Data do evento</label><input id="o-data" name="data" type="date"></div>
      <div class="campo"><label for="o-qtd">Quantas lembranças</label><input id="o-qtd" name="quantidade" type="number" inputmode="numeric" min="1" placeholder="Ex.: 40"></div>
    </div>
    <div class="campo"><label for="o-nome">O seu nome</label><input id="o-nome" name="nome" autocomplete="name"></div>
    <div class="campo"><label for="o-msg">O que tem em mente <span class="opcional">(opcional)</span></label><textarea id="o-msg" name="mensagem" rows="3" placeholder="Cores, nomes, um tema…"></textarea></div>
    <div class="orcamento__botoes">
      <a class="botao botao--acao" data-orcamento-wa href="${esc(waUrl('Olá! Gostava de um orçamento para lembranças de um evento.'))}" target="_blank" rel="noopener">${icone('whatsapp')}<span>Enviar pelo WhatsApp</span></a>
      <a class="botao botao--linha" data-orcamento-email href="${esc(mailto('Orçamento de lembranças', 'Olá! Gostava de um orçamento para lembranças de um evento.'))}">${icone('email')}<span>Enviar por email</span></a>
    </div>
  </form>
</div></section>`,
  };
}

// ═════════════════════════════ SOBRE ═════════════════════════════
export function sobre() {
  return {
    caminho: '/sobre/', id: 'sobre', titulo: 'Sobre a Cast & Glow', classe: 'pg-sobre',
    descricao: 'A Cast & Glow Studio nasceu em 2026 do Atelier Susana Estêvão: velas artesanais em cera de soja, peças em jesmonite e flores em cera, feitas e embaladas à mão em Portugal.',
    imagem: jpgDe('maos-flores'),
    corpo: `<section class="sobre"><div class="contentor sobre__grelha">
  <div class="sobre__foto">${foto('maos-flores', { alt: 'As mãos da Susana a montar um vaso de flores de cera', sizes: '(min-width: 900px) 420px, 90vw', prioridade: true })}</div>
  <div class="sobre__texto">
    <h1>A Cast & Glow</h1>
    <p class="sobre__frase">Velas, jesmonite e flores em cera, feitas pelas mesmas mãos.</p>
    <p>A Cast & Glow Studio nasceu em junho de 2026, da evolução do Atelier Susana Estêvão. Mudaram o nome e a imagem; a essência ficou a mesma.</p>
    <p>Cada vela, cada peça em jesmonite e cada lembrança continua a ser feita pela Susana, com o mesmo cuidado e a mesma atenção aos pequenos detalhes. Tudo é produzido e embalado à mão, em Portugal.</p>
    <ul class="sobre__factos" role="list">
      <li>${icone('chama')}<span>Cera de soja 100% natural</span></li>
      <li>${icone('mao')}<span>Feito e embalado à mão</span></li>
      <li>${icone('presente')}<span>Lembranças para eventos</span></li>
    </ul>
    <blockquote class="sobre__citacao"><p>«A magia pode estar no cenário, mas a autenticidade está em cada detalhe.»</p><cite>Susana Estêvão</cite></blockquote>
    <div class="sobre__botoes"><a class="botao botao--acao" href="${urlCategoria()}">Ver a loja</a><a class="botao botao--linha" href="${url('/contactos/')}">Contactos</a></div>
  </div>
</div></section>`,
  };
}

// ═════════════════════════════ COMO ENCOMENDAR ═════════════════════════════
export function comoEncomendar() {
  const meios = MARCA.pagamentos;
  const passos = [
    ['Escolha', 'Em cada peça escolhe a cor, os detalhes e o aroma, e junta-a ao carrinho.'],
    ['Pague no site', `Com ${meios.slice(0, -1).join(', ')} ou ${meios.at(-1)}. Recebe logo a confirmação por email.`],
    ['Feito à mão', 'Cada peça é feita e embalada à mão, com o mesmo cuidado de sempre.'],
    ['Entrega', 'Segue pelos CTT para todo o país, ou entregamos em mão.'],
  ];
  const perguntas = [
    ['Até quando posso encomendar para o Natal?', `Até ${esc(NATAL_ATE)}, para a encomenda chegar antes do Natal.`],
    ['As velas têm aroma?', 'As velas de Natal levam o aroma Christmas Market, ou vão sem aroma, como preferir.'],
    ['De que são feitas as velas?', 'De cera de soja 100% natural.'],
    ['Faz peças personalizadas?', `Sim: cores, detalhes pintados à mão e lembranças com o nome e a data para eventos. Veja os <a href="${url('/eventos/')}">eventos</a> ou fale comigo.`],
    ['Envia para fora de Portugal?', 'Sim. Os portes dependem do país: fale comigo antes de encomendar e digo-lhe o valor.'],
    ['Quanto tempo demora?', MARCA.prazo ? esc(MARCA.prazo) : porConfirmar('prazo de produção')],
  ];
  return {
    caminho: '/como-encomendar/', id: 'como', titulo: 'Como encomendar', classe: 'pg-como',
    descricao: 'Como encomendar na Cast & Glow: escolha a cor, os detalhes e o aroma, pague no site com MB WAY, Multibanco ou cartão, e receba pelos CTT ou em mão.',
    corpo: `${cabecaPagina('Como encomendar', 'Da escolha à entrega, em quatro passos.')}
<section class="seccao seccao--primeira"><div class="contentor texto-medio">
  <ol class="passos" role="list">${passos.map(([t, x], i) => `<li class="passos__item"><span class="passos__n">${i + 1}</span><div><h2>${t}</h2><p>${x}</p></div></li>`).join('')}</ol>
  <div class="perguntas">
    <h2>Perguntas frequentes</h2>
    ${perguntas.map(([q, r]) => `<details class="pergunta"><summary>${q}${icone('baixo', 'icone pergunta__seta')}</summary><p>${r}</p></details>`).join('')}
  </div>
</div></section>`,
  };
}

// ═════════════════════════════ CARRINHO, FINALIZAR, OBRIGADO ═════════════════════════════
export function carrinho() {
  return {
    caminho: '/carrinho/', id: 'carrinho', titulo: 'Carrinho', classe: 'pg-carrinho', indexar: false,
    corpo: `${cabecaPagina('O seu carrinho', '')}
<section class="seccao seccao--primeira"><div class="contentor carrinho" data-carrinho-pagina>
  <div class="carrinho__linhas" data-linhas-pagina><p class="vazio">A carregar…</p></div>
  <aside class="carrinho__resumo" data-resumo-carrinho hidden>
    <div class="resumo-caixa">
      <p class="resumo-caixa__total"><span>Subtotal</span><strong data-subtotal-pagina></strong></p>
      <p class="resumo-caixa__nota">Os portes aparecem no passo seguinte.</p>
      <a class="botao botao--acao botao--largo" href="${url('/finalizar/')}">Finalizar a encomenda</a>
    </div>
  </aside>
</div></section>`,
  };
}

export function finalizar() {
  const op = MARCA.entrega.opcoes;
  const meios = [['mbway', 'MB WAY', 'Recebe o pedido no telemóvel.'], ['multibanco', 'Multibanco', 'Recebe a entidade e a referência.'], ['cartao', 'Cartão', 'Visa, Mastercard, Apple Pay ou Google Pay.']];
  const portesTexto = (o) => (o.consulta ? 'Sob consulta' : typeof o.portes === 'number' ? (o.portes ? euro(o.portes) : 'Grátis') : 'Por confirmar');
  return {
    caminho: '/finalizar/', id: 'finalizar', titulo: 'Finalizar a encomenda', classe: 'pg-finalizar', indexar: false,
    corpo: `${cabecaPagina('Finalizar a encomenda', '')}
<section class="seccao seccao--primeira"><div class="contentor finalizar" data-finalizar>
  <form class="finalizar__form" data-form-finalizar novalidate>
    <fieldset class="bloco">
      <legend>Os seus dados</legend>
      <div class="campo"><label for="f-nome">Nome</label><input id="f-nome" name="nome" autocomplete="name" required></div>
      <div class="campos-2">
        <div class="campo"><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email" required></div>
        <div class="campo"><label for="f-tel">Telemóvel</label><input id="f-tel" name="telemovel" type="tel" autocomplete="tel" inputmode="tel" required></div>
      </div>
    </fieldset>
    <fieldset class="bloco">
      <legend>Entrega</legend>
      <div class="meios">${op.map((o, i) => `<label class="meio"><input type="radio" name="entrega" value="${o.id}"${i === 0 ? ' checked' : ''} data-morada="${o.morada ? 'sim' : 'nao'}"><span><strong>${esc(o.nome)}</strong><small>${esc(o.nota)}</small></span><em class="meio__preco">${portesTexto(o)}</em></label>`).join('')}</div>
      <div data-morada-campos>
        <div class="campo"><label for="f-morada">Morada</label><input id="f-morada" name="morada" autocomplete="street-address" required></div>
        <div class="campos-2">
          <div class="campo"><label for="f-cp">Código postal</label><input id="f-cp" name="cp" autocomplete="postal-code" inputmode="numeric" placeholder="0000-000" maxlength="8" required></div>
          <div class="campo"><label for="f-local">Localidade</label><input id="f-local" name="localidade" autocomplete="address-level2" required></div>
        </div>
      </div>
      <p class="aviso-fora" data-aviso-fora hidden>${icone('info')}<span>Para outros países, os portes dependem do destino. <a href="${esc(waUrl('Olá! Queria encomendar para fora de Portugal. Quanto são os portes?'))}" target="_blank" rel="noopener">Fale comigo</a> antes de pagar e digo-lhe o valor.</span></p>
    </fieldset>
    <fieldset class="bloco">
      <legend>Fatura <span class="opcional">(opcional)</span></legend>
      <div class="campo"><label for="f-nif">NIF</label><input id="f-nif" name="nif" inputmode="numeric" autocomplete="off" maxlength="9"></div>
    </fieldset>
    <fieldset class="bloco">
      <legend>Uma nota <span class="opcional">(opcional)</span></legend>
      <div class="campo"><label class="sr" for="f-nota">Nota para a encomenda</label><textarea id="f-nota" name="nota" rows="2" maxlength="300" placeholder="Ex.: é para oferecer, a data de entrega que prefere…"></textarea></div>
    </fieldset>
    <fieldset class="bloco">
      <legend>Pagamento</legend>
      <div class="meios">${meios.map(([v, t, x], i) => `<label class="meio"><input type="radio" name="pagamento" value="${v}"${i === 0 ? ' checked' : ''}><span><strong>${t}</strong><small>${x}</small></span></label>`).join('')}</div>
    </fieldset>
  </form>
  <aside class="finalizar__resumo">
    <div class="resumo-caixa">
      <h2>A sua encomenda</h2>
      <ul class="resumo-caixa__linhas" data-resumo-finalizar role="list"></ul>
      <p class="resumo-caixa__linha"><span>Subtotal</span><span data-f-subtotal></span></p>
      <p class="resumo-caixa__linha"><span>Portes</span><span data-f-portes></span></p>
      <p class="resumo-caixa__total"><span>Total</span><strong data-f-total></strong></p>
      <p class="resumo-caixa__nota">Peças feitas e embaladas à mão. ${MARCA.prazo ? esc(MARCA.prazo) : porConfirmar('prazo de produção e de envio')}</p>
      <button class="botao botao--acao botao--largo" type="button" data-pagar>${BOTAO_ENCOMENDA} <span data-f-total-botao></span></button>
      <p class="resumo-caixa__nota">Ao encomendar aceita os <a href="${url('/termos/')}">termos e condições</a>.</p>
      <p class="peca__erro" data-erro-geral role="alert" hidden></p>
    </div>
  </aside>
</div></section>
<dialog class="janela" data-janela-previa aria-labelledby="previa-titulo">
  <h2 id="previa-titulo">Esta é uma pré-visualização</h2>
  <p>Na loja a sério, aqui abria o pagamento por <strong data-previa-meio>MB WAY</strong> e a encomenda ficava feita. Por agora nada é pago nem enviado.</p>
  <div class="janela__botoes">
    <a class="botao botao--acao" href="${url('/obrigado/')}" data-previa-obrigado>Ver a página de encomenda feita</a>
    <button class="botao botao--linha" type="button" data-fechar-janela>Voltar</button>
  </div>
</dialog>`,
  };
}

export function obrigado() {
  return {
    caminho: '/obrigado/', id: 'obrigado', titulo: 'Obrigada pela encomenda', classe: 'pg-obrigado', indexar: false,
    corpo: `<section class="pagina-topo pagina-topo--centro"><div class="contentor texto-medio">
  <span class="obrigado__icone">${icone('chama')}</span>
  <h1>Obrigada pela sua encomenda!</h1>
  <p class="pagina-topo__frase">Enviei a confirmação para o seu email. A partir daqui:</p>
  <ol class="passos passos--curtos" role="list">
    <li class="passos__item"><span class="passos__n">1</span><div><h2>Feita à mão</h2><p>Começo a sua encomenda pela ordem de chegada.</p></div></li>
    <li class="passos__item"><span class="passos__n">2</span><div><h2>Embalada com cuidado</h2><p>Cada peça vai protegida e pronta a oferecer.</p></div></li>
    <li class="passos__item"><span class="passos__n">3</span><div><h2>A caminho</h2><p>Segue pelos CTT, ou combinamos a entrega em mão.</p></div></li>
  </ol>
  <p class="nota-previa">Pré-visualização: esta é a página que aparece depois de pagar.</p>
  <a class="botao botao--linha" href="${urlCategoria()}">Voltar à loja</a>
</div></section>`,
  };
}

export function naoEncontrada() {
  return {
    caminho: '/404.html', id: '404', titulo: 'Página não encontrada', indexar: false, classe: 'pg-404',
    corpo: `<section class="pagina-topo pagina-topo--centro"><div class="contentor texto-medio">
  <h1>Esta página não existe</h1>
  <p class="pagina-topo__frase">Talvez a peça tenha mudado de sítio. Veja a loja ou volte ao início.</p>
  <div class="botoes-centro"><a class="botao botao--acao" href="${urlCategoria()}">Ver a loja</a><a class="botao botao--linha" href="${url('/')}">Início</a></div>
</div></section>`,
  };
}

/** Os dados da loja para o carrinho no browser (preços, escolhas, fotografias): assets/dados/loja.json. */
export function dadosLoja() {
  return {
    produtos: LOJA.produtos.filter(compravel).map((p) => ({ slug: p.slug, nome: p.nome, categoria: p.categoria, preco: p.preco, opcoes: p.opcoes || {}, foto: p.fotos[0] })),
    cores: LOJA.cores, aromas: LOJA.aromas, figuras: LOJA.figuras,
    entrega: MARCA.entrega, natal: MARCA.natal,
  };
}

export { instagramUrl, CFG };

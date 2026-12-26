// Contactos e páginas legais. Os dados de quem vende vêm de content/marca.json (o que ainda não foi dito aparece
// «[por confirmar: …]» na pré-visualização); os textos da lei vêm da legal-comum.
// Regras do Renato: a identificação NÃO vai no rodapé (vai aqui: Contactos, Termos, Privacidade); o Livro de
// Reclamações só no rodapé, discreto; o WhatsApp é só a ligação, sem o número; as legais fora do Google (noindex).
import {
  LIVRE_RESOLUCAO, SEM_LIVRE_RESOLUCAO_PERSONALIZADO, FORMULARIO_LIVRE_RESOLUCAO, BOTAO_ENCOMENDA,
  textoGarantia, ralHtml, destinatariosHtml, direitosHtml, LIVRO_URL,
} from '../legal-comum/index.mjs';
import { MARCA, url, esc, icone, porConfirmar, waUrl, WA_GERAL, instagramUrl, mailto } from './util.mjs';
import { NATAL_ATE } from './comum.mjs';

const valor = (v, falta) => (typeof v === 'string' && v.trim() ? esc(v.trim()) : porConfirmar(falta));
const identificacao = (e) => `<ul class="identificacao" role="list">
  <li><span>Nome</span> ${valor(e.nome, 'nome ou firma')}</li>
  <li><span>NIF</span> ${valor(e.nif, 'NIF')}</li>
  <li><span>Morada</span> ${valor(e.morada, 'morada')}</li>
  <li><span>Email</span> <a href="mailto:${esc(MARCA.email)}">${esc(MARCA.email)}</a></li>
</ul>`;
const paragrafos = (t) => t.split('\n\n').map((x) => `<p>${esc(x)}</p>`).join('');

function texto(caminho, titulo, frase, html, descricao, { indexar = true } = {}) {
  return {
    caminho, titulo, descricao: descricao || frase, indexar, id: 'texto', classe: 'pg-texto',
    corpo: `<section class="pagina-topo"><div class="contentor texto-medio"><h1>${esc(titulo)}</h1>${frase ? `<p class="pagina-topo__frase">${frase}</p>` : ''}</div></section>
<section class="seccao seccao--primeira"><div class="contentor texto-medio"><div class="texto">${html}</div></div></section>`,
  };
}

export function paginasDeTexto() {
  const e = MARCA.empresa;
  const meios = MARCA.pagamentos;
  const meiosTexto = `${meios.slice(0, -1).join(', ')} ou ${meios.at(-1)}`;
  const emailLig = `<a href="mailto:${esc(MARCA.email)}">${esc(MARCA.email)}</a>`;

  const contactos = {
    caminho: '/contactos/', id: 'contactos', titulo: 'Contactos', classe: 'pg-contactos',
    descricao: 'Fale com a Cast & Glow Studio: encomendas, peças personalizadas e lembranças para eventos, pelo WhatsApp, por email ou no Instagram.',
    corpo: `<section class="pagina-topo"><div class="contentor texto-medio">
  <h1>Contactos</h1>
  <p class="pagina-topo__frase">Para uma encomenda especial, uma dúvida sobre uma peça ou um evento, fale comigo. Respondo assim que possível.</p>
  <div class="cartoes-contacto">
    <a class="cartao-contacto" href="${esc(waUrl(WA_GERAL))}" target="_blank" rel="noopener"><span class="cartao-contacto__icone">${icone('whatsapp')}</span><span><strong>WhatsApp</strong>Enviar uma mensagem</span>${icone('seta', 'icone cartao-contacto__seta')}</a>
    <a class="cartao-contacto" href="${esc(mailto())}"><span class="cartao-contacto__icone">${icone('email')}</span><span><strong>Email</strong>${esc(MARCA.email)}</span>${icone('seta', 'icone cartao-contacto__seta')}</a>
    <a class="cartao-contacto" href="${instagramUrl()}" target="_blank" rel="noopener"><span class="cartao-contacto__icone">${icone('instagram')}</span><span><strong>Instagram</strong>@${esc(MARCA.instagram)}</span>${icone('seta', 'icone cartao-contacto__seta')}</a>
  </div>
</div></section>
<section class="seccao seccao--primeira"><div class="contentor texto-medio"><div class="texto"><h2>Quem vende</h2>${identificacao(e)}</div></div></section>`,
  };

  return [
    contactos,
    texto('/envios-e-devolucoes/', 'Envios e devoluções', 'Envio pelos CTT para todo o país, ou entrega em mão.', `
<h2>Envio</h2>
<ul>
  <li>Portugal, pelos CTT: ${porConfirmar('valor dos portes')}. Os portes aparecem antes de pagar.</li>
  <li>Entrega em mão: sem portes; combinamos o local e a hora. ${porConfirmar('a zona da entrega em mão')}</li>
  <li>Outros países: sob consulta. Fale comigo antes de encomendar e digo-lhe o valor.</li>
</ul>
<h2>Prazos</h2>
<p>As peças são feitas e embaladas à mão. ${MARCA.prazo ? esc(MARCA.prazo) : porConfirmar('prazo de produção e de envio')} Para o Natal, encomende até ${esc(NATAL_ATE)}.</p>
<h2>Devoluções</h2>
<p>${esc(LIVRE_RESOLUCAO)}</p>
<p>${esc(SEM_LIVRE_RESOLUCAO_PERSONALIZADO)}</p>
<h2>Se chegar com defeito ou diferente do que pediu</h2>
<p>Diga-me logo, com uma fotografia, e resolvemos.</p>
${paragrafos(textoGarantia({ feitoAMao: true }))}
<h2>Como pedir</h2>
<p>Por <a href="${esc(waUrl('Olá! Queria falar sobre uma devolução.'))}" target="_blank" rel="noopener">WhatsApp</a> ou por email para ${emailLig}. Também pode usar este formulário:</p>
<pre>${esc(FORMULARIO_LIVRE_RESOLUCAO)}</pre>`, 'Envios, prazos e devoluções na Cast & Glow Studio.', { indexar: false }),

    texto('/termos/', 'Termos e condições', 'As condições das compras na loja online da Cast & Glow Studio.', `
<h2>1. Quem vende</h2>
${identificacao(e)}
<h2>2. Como se faz a encomenda</h2>
<ol>
  <li>Escolhe as peças e, em cada uma, a cor, os detalhes e o aroma, e junta-as ao carrinho.</li>
  <li>Antes de pagar, vê o resumo com as peças, as escolhas, os preços com IVA e os portes, e pode corrigir qualquer erro.</li>
  <li>A encomenda fica feita quando carrega em «${esc(BOTAO_ENCOMENDA)}» e paga por ${esc(meiosTexto)}.</li>
  <li>Recebe logo a confirmação por email, com estas condições.</li>
  <li>O contrato é feito em português. Guardamos a encomenda durante 10 anos e pode pedir-nos uma cópia a qualquer momento.</li>
</ol>
<h2>3. Preços e pagamento</h2>
<p>Os preços incluem IVA ${porConfirmar('se há IVA a cobrar (regime da atividade)')}. Os portes aparecem antes de pagar. Com Multibanco, a encomenda só avança depois de a referência ser paga.</p>
<h2>4. Peças feitas à mão</h2>
<p>Cada peça é feita à mão: pode haver pequenas diferenças de cor e de acabamento entre uma peça e a fotografia, ou entre duas peças iguais. Os detalhes pintados à mão são feitos um a um.</p>
<h2>5. Prazos e entrega</h2>
<p>${MARCA.prazo ? esc(MARCA.prazo) : porConfirmar('prazo de produção e de envio')} Enviamos pelos CTT para todo o país, entregamos em mão quando combinado e, com portes sob consulta, enviamos para outros países.</p>
<h2>6. Direito de livre resolução</h2>
<p>${esc(LIVRE_RESOLUCAO)}</p>
<p>${esc(SEM_LIVRE_RESOLUCAO_PERSONALIZADO)}</p>
<h2>7. Garantia</h2>
${paragrafos(textoGarantia({ feitoAMao: true }))}
<h2>8. Segurança das velas</h2>
<p>Nunca deixe uma vela acesa sem vigilância, longe de crianças, de animais e de objetos que ardam. ${porConfirmar('os avisos do rótulo das velas e do aroma')}</p>
<h2>9. Litígios e reclamações</h2>
${ralHtml({ ambito: 'nacional' })}
<p>Pode também usar o <a href="${LIVRO_URL}" rel="noopener">Livro de Reclamações Eletrónico</a>.</p>`,
    'Termos e condições da loja online da Cast & Glow Studio.', { indexar: false }),

    texto('/privacidade/', 'Política de privacidade', 'Que dados pedimos, para quê, e os seus direitos.', `
<h2>Quem trata os dados</h2>
${identificacao(e)}
<h2>Que dados e para quê</h2>
<ul>
  <li><strong>Encomendas:</strong> nome, email, telemóvel, NIF (se o der) e morada, para fazer, enviar e faturar a encomenda (execução do contrato e obrigações fiscais). Guardamos as encomendas 10 anos, como a lei fiscal obriga.</li>
  <li><strong>Mensagens e pedidos de orçamento:</strong> o que nos escreve no WhatsApp, por email ou no Instagram, para responder. Guardamos estas mensagens enquanto fizerem falta para isso.</li>
  <li><strong>Carrinho:</strong> fica guardado só no seu browser (armazenamento local), para não o perder entre páginas. Não usamos cookies nem estatísticas.</li>
</ul>
<h2>A quem os damos</h2>
${destinatariosHtml({ alojamento: 'cloudflare', email: 'outro', emailNome: 'O fornecedor do email castandglow.pt', whatsapp: true, instagram: true }, { formato: 'lista' })}
<p>${porConfirmar('quem processa os pagamentos (MB WAY, Multibanco e cartão)')}</p>
<h2>Os seus direitos</h2>
${direitosHtml({ email: MARCA.email })}`,
    'Política de privacidade da Cast & Glow Studio.', { indexar: false }),
  ];
}

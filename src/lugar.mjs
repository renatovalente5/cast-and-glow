// As categorias da loja são páginas (/loja/, /loja/natal/…). Ao trocar de categoria a página NÃO volta ao topo
// (regra do Renato, LF Mobile 13 nov 2026): o site.js guarda onde estava a fila das categorias e este script, em
// linha logo a seguir à fila, põe a página no mesmo sítio antes da primeira pintura. Repete-se quando as letras e as
// imagens chegam (mudam a altura por cima), até a pessoa mexer.
export const CHAVE_LUGAR = 'cg-lugar';

export const restaurarLugar = () => `<script>(function(){try{var k='${CHAVE_LUGAR}',d=JSON.parse(sessionStorage.getItem(k)||'null');sessionStorage.removeItem(k);if(!d||d.para!==location.pathname||Date.now()-d.t>15000)return;var f=document.querySelector('[data-separadores]');if(!f)return;document.documentElement.setAttribute('data-lugar-da-loja','');var parou=false,ir=function(){if(parou)return;var r=f.getBoundingClientRect();window.scrollTo({top:r.top+window.scrollY-d.topo,left:0,behavior:'instant'});var l=f.querySelector('[data-fila-separadores]');if(l)l.scrollLeft=d.esq||0;};ir();['wheel','touchstart','keydown','mousedown'].forEach(function(e){addEventListener(e,function(){parou=true},{once:true,passive:true,capture:true})});document.addEventListener('DOMContentLoaded',ir);addEventListener('load',ir);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(ir);}catch(e){}})();</script>`;

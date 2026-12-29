/* ===== COLE SEUS CÓDIGOS SÓ AQUI =====
 Este arquivo é público no site: use apenas IDs de afiliado, nunca senhas ou tokens.
 Cada campo (menos Amazon e Magalu) aceita:
  a) "parametro=valor" exatamente como aparece num link gerado no painel; ou
  b) um deeplink com {url}, ex.: "https://rede.exemplo/click?id=123&url={url}"
 Vazio = link limpo. Sempre teste no painel se o clique foi contado. */
const AFFILIATES={
 AMAZON_TAG:'',              // associados.amazon.com.br: seu ID, ex. "seutag-20"
 MERCADO_LIVRE_TAG:'',       // Programa de Afiliados do Mercado Livre: gerador de links
 KABUM_AFFILIATE_PARAM:'',   // painel do programa ou rede de afiliados da KaBuM!
 SHOPEE_AFFILIATE_ID:'',     // affiliate.shopee.com.br: links gerados no painel
 ALIEXPRESS_TRACKING_ID:'',  // portals.aliexpress.com: gerador de links
 MAGALU_STORE_NAME:'',       // Parceiro Magalu: o nome em magazinevoce.com.br/magazineNOME
 PICHAU_PARAM:'', TERABYTE_PARAM:''
};
const CAMPOS={amz:'AMAZON_TAG',ml:'MERCADO_LIVRE_TAG',kbm:'KABUM_AFFILIATE_PARAM',shp:'SHOPEE_AFFILIATE_ID',ali:'ALIEXPRESS_TRACKING_ID',mag:'MAGALU_STORE_NAME',pch:'PICHAU_PARAM',tb:'TERABYTE_PARAM'};
function gerarLinkAfiliado(urlOriginal,loja){
 const v=(AFFILIATES[CAMPOS[loja]]||'').trim();
 if(!v)return urlOriginal;
 if(v.includes('{url}'))return v.replace('{url}',encodeURIComponent(urlOriginal));
 const u=new URL(urlOriginal);
 if(loja==='mag'){ // a loja Parceiro Magalu usa outro domínio
  if(u.hostname!=='www.magazineluiza.com.br')return urlOriginal;
  return `https://www.magazinevoce.com.br/magazine${encodeURIComponent(v)}${u.pathname}${u.search}`}
 if(loja==='amz')u.searchParams.set('tag',v);
 else if(v.includes('='))new URLSearchParams(v).forEach((val,k)=>u.searchParams.set(k,val));
 return u.toString();
}
if(typeof module!=='undefined')module.exports={gerarLinkAfiliado};

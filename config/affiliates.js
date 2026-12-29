/* ===== AFILIADOS: por enquanto, só Mercado Livre =====
 Arquivo público no site: nunca coloque senha ou token.
 Jeito recomendado: gere o link no painel de Afiliados do Mercado Livre e
 cole em ML_LINKS, ligando a URL do produto ao seu link de afiliado. */
const ML_LINKS={
 // 'https://www.mercadolivre.com.br/produto-exemplo/p/MLB000': 'https://meli.la/SEUCODIGO',
};
const AFFILIATES={
 MERCADO_LIVRE_TAG:'', // opcional: "parametro=valor" copiado de um link seu, ou deeplink com {url}
 // opcionais, inativos até entrarem em ATIVAS
 AMAZON_TAG:'',KABUM_AFFILIATE_PARAM:'',SHOPEE_AFFILIATE_ID:'',ALIEXPRESS_TRACKING_ID:'',MAGALU_STORE_NAME:''
};
const ATIVAS=['ml']; // ex.: acrescente 'amz'
const CAMPOS={ml:'MERCADO_LIVRE_TAG',amz:'AMAZON_TAG',kbm:'KABUM_AFFILIATE_PARAM',shp:'SHOPEE_AFFILIATE_ID',ali:'ALIEXPRESS_TRACKING_ID',mag:'MAGALU_STORE_NAME'};
function gerarLinkAfiliado(url,loja){
 if(!ATIVAS.includes(loja))return url;
 if(loja==='ml'&&ML_LINKS[url])return ML_LINKS[url];
 const v=(AFFILIATES[CAMPOS[loja]]||'').trim();
 if(!v||url.startsWith('https://meli.la/'))return url; // link curto do painel fica intacto
 if(v.includes('{url}'))return v.replace('{url}',encodeURIComponent(url));
 try{const u=new URL(url);
  if(loja==='amz')u.searchParams.set('tag',v);else if(v.includes('='))new URLSearchParams(v).forEach((x,k)=>u.searchParams.set(k,x));
  return u.toString()}catch{return url}
}
if(typeof module!=='undefined')module.exports={gerarLinkAfiliado};

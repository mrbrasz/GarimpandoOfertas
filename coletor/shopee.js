// Ofertas reais (com foto) pela API oficial de Afiliados da Shopee. Exige SHOPEE_APP_ID e SHOPEE_SECRET.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {SHOPEE_APP_ID:id,SHOPEE_SECRET:secret,MIN_DESCONTO=20}=process.env;
const file=path.join(__dirname,'../data/ofertas.json');
// termo buscado -> categoria do site. Edite à vontade.
const BUSCAS={'air fryer':'ele','cadeira de escritorio':'mov','jogo de panelas':'casa','fone bluetooth':'per','smartphone':'cel','ssd':'hw'};
async function buscar(q){
 const body=JSON.stringify({query:`{productOfferV2(keyword:${JSON.stringify(q)},limit:10){nodes{itemId productName imageUrl priceMin priceDiscountRate offerLink}}}`});
 const ts=Math.floor(Date.now()/1000),sig=crypto.createHash('sha256').update(id+ts+body+secret).digest('hex');
 const r=await (await fetch('https://open-api.affiliate.shopee.com.br/graphql',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`SHA256 Credential=${id}, Timestamp=${ts}, Signature=${sig}`},body,signal:AbortSignal.timeout(20000)})).json();
 if(r.errors)throw new Error(r.errors[0].message);
 return r.data.productOfferV2.nodes}
(async()=>{
 if(!id||!secret)return console.log('Sem credenciais da Shopee, nada a fazer.');
 const atual=JSON.parse(fs.readFileSync(file)),antes=new Map(atual.map(o=>[o.id,o])),novas=new Map();
 for(const [q,cat] of Object.entries(BUSCAS))for(const n of await buscar(q)){
  const v=+n.priceMin,off=+n.priceDiscountRate,pid=+n.itemId;
  if(!v||off<+MIN_DESCONTO||off>=100||!/^https:\/\//.test(n.imageUrl)||!/^https:\/\//.test(n.offerLink)||/"/.test(n.imageUrl+n.offerLink))continue;
  const o=antes.get(pid);
  novas.set(pid,{id:pid,real:true,name:n.productName.replace(/[<>"]/g,''),cat,offers:{shp:v},old:Math.round(v/(1-off/100)*100)/100,img:n.imageUrl,urls:{shp:n.offerLink},motivoDesconto:`${off}% de desconto informado pela Shopee`,posted:o?.offers.shp===v?o.posted:Date.now(),status:'ok'})}
 const lista=[...atual.filter(o=>!(o.real&&o.offers.shp)),...novas.values()];
 fs.writeFileSync(file,JSON.stringify(lista,null,1));console.log(novas.size+' ofertas da Shopee');
})().catch(e=>{console.error(e.message);process.exit(1)});

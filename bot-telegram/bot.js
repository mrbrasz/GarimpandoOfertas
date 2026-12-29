// Node 20.6+. Uso: node --env-file=.env bot.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const {gerarLinkAfiliado}=require('../config/affiliates.js');
const {BOT_TOKEN,CHAT_ID,SITE_URL,ENVIAR_DEMO,INTERVALO_MIN=10,MIN_DESCONTO=25,DATA_URL,UMA_VEZ}=process.env;
const enviados=path.join(__dirname,'enviados.json');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const brl=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
// mesma fonte de dados do site, relida a cada ciclo
async function fonte(){
 const base=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/mockData.js'),'utf8')+';({STORES,PRODUCTS,DEMO})');
 if(!DATA_URL)return base;
 const r=await fetch(DATA_URL,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw new Error('DATA_URL '+r.status);
 return {STORES:base.STORES,PRODUCTS:Object.values(await r.json()||{}),DEMO:false}}
async function api(metodo,body){
 const r=await (await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${metodo}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(20000)})).json();
 if(!r.ok)throw new Error(r.description)}
async function ciclo(){
 const {STORES,PRODUCTS,DEMO}=await fonte(),simular=!BOT_TOKEN||!CHAT_ID||(DEMO&&ENVIAR_DEMO!=='1');
 const ja=new Set(fs.existsSync(enviados)?JSON.parse(fs.readFileSync(enviados)):[]);
 for(const p of PRODUCTS){
  const [loja,preco]=Object.entries(p.offers).sort((a,b)=>a[1]-b[1])[0],off=Math.round((1-preco/p.old)*100);
  const id=`${p.id}:${loja}:${preco}`; // novo preço = nova oferta
  if((p.status||'ok')!=='ok'||off<+MIN_DESCONTO||ja.has(id))continue;
  const texto=`${DEMO?'<b>[TESTE, oferta fictícia]</b>\n':''}<b>${esc(p.name)}</b>\n${STORES[loja][0]}, ${off}% de desconto\n<s>${brl(p.old)}</s>\n<b>${brl(preco)}</b>${p.motivoDesconto?`\n${esc(p.motivoDesconto)}`:''}${p.coupon?`\nCupom: <code>${esc(p.coupon)}</code>`:''}`;
  if(!p.urls?.[loja])continue; // só envia com link direto
  const url=gerarLinkAfiliado(p.urls[loja],loja);
  if(simular){console.log('SIMULAÇÃO\n'+texto+'\n'+url+'\n');continue}
  // foto: URL completa, ou caminho relativo somado a SITE_URL
  const foto=/^https?:/.test(p.img)?p.img:p.img&&SITE_URL?new URL(p.img,SITE_URL).href:'';
  const base={chat_id:CHAT_ID,parse_mode:'HTML',reply_markup:{inline_keyboard:[[{text:'🛒 Pegar Oferta',url}]]}};
  try{
   if(foto)await api('sendPhoto',{...base,photo:foto,caption:texto});
   else await api('sendMessage',{...base,text:texto});
   ja.add(id);fs.writeFileSync(enviados,JSON.stringify([...ja]));
  }catch(e){console.error(p.name,e.message)}
  await new Promise(r=>setTimeout(r,3500)); // respeita o limite de envio
 }
 if(!simular&&UMA_VEZ!=='1')setTimeout(rodar,INTERVALO_MIN*60000);
}
const rodar=()=>ciclo().catch(e=>{console.error(e.message);setTimeout(rodar,60000)});
rodar();

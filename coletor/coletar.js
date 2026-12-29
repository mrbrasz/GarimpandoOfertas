// Lê um feed JSON autorizado (FEED_URL) e atualiza data/ofertas.json
const fs=require('fs'),path=require('path');
const file=path.join(__dirname,'../data/ofertas.json');
(async()=>{
 if(!process.env.FEED_URL)return console.log('Defina FEED_URL.');
 const r=await fetch(process.env.FEED_URL,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw new Error('Feed '+r.status);
 const novos=Object.values(await r.json()).filter(o=>Number.isInteger(o.id)&&o.name&&o.offers&&!/[<>"]/.test([o.name,o.coupon,o.motivoDesconto,o.img,...Object.values(o.urls||{})].join(" ")));
 const atual=new Map(JSON.parse(fs.readFileSync(file)).map(o=>[o.id,o]));
 novos.forEach(o=>atual.set(o.id,o));
 fs.writeFileSync(file,JSON.stringify([...atual.values()],null,1));
 console.log(novos.length+' ofertas lidas');
})().catch(e=>{console.error(e.message);process.exit(1)});

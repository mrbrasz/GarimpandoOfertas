const $=s=>document.querySelector(s),brl=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
let cat='all',limit=8,tab='home',last=Date.now(),chart,pick={},vs=[14,15,36];
const byId=id=>PRODUCTS.find(p=>p.id==id),link=(s,p)=>p.urls?.[s]?gerarLinkAfiliado(p.urls[s],s):'';
const ICON={cpu:'cpu',gpu:'monitor',mobo:'circuit-board',ram:'memory-stick',psu:'plug',ssd:'hard-drive',case:'box',phone:'smartphone',tablet:'tablet',per:'mouse',ele:'utensils',mov:'armchair'};
// ilustração local por tipo, usada sem foto ou se a foto falhar
const SHAPE={gpu:'<rect x="30" y="70" width="140" height="60" rx="8"/><circle cx="70" cy="100" r="22"/><circle cx="130" cy="100" r="22"/>',cpu:'<rect x="55" y="55" width="90" height="90" rx="6"/><rect x="75" y="75" width="50" height="50"/>',phone:'<rect x="65" y="30" width="70" height="140" rx="12"/><path d="M88 42h24"/>',monitor:'<rect x="30" y="50" width="140" height="85" rx="6"/><path d="M100 135v25M70 160h60"/>',x:'<path d="M100 40l55 30v60l-55 30-55-30V70zM45 70l55 30 55-30M100 100v60"/>'};
const art=p=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><g fill="none" stroke="#40555f" stroke-width="5">${SHAPE[p.type]||SHAPE.x}</g><text x="100" y="190" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#40555f">${p.name.replace(/&/g,'e').replace(/</g,'').slice(0,30)}</text></svg>`);
const pic=p=>`<img src="${p.img||art(p)}" alt="${p.name}" data-img="${p.id}" loading="lazy">`;
const icons=()=>window.lucide?.createIcons();
// erro de imagem não borbulha: captura no documento
document.addEventListener('error',e=>{const id=e.target.dataset?.img;if(id&&!e.target.src.startsWith('data:'))e.target.src=art(byId(id))},true);
const tip='Desempenho estimado dividido pelo menor preço atual, comparado ao melhor item do mesmo tipo (100).';
// Histórico simulado de 90 dias
const seed=p=>{const b=Calc.best(p)[1];p.hist=Array.from({length:90},(_,i)=>Math.round(b*(1+.12*(1-i/89)+.06*Math.sin(i/7+p.id))));p.hist[89]=b};
PRODUCTS.forEach(seed);
const store={get:k=>{try{return +localStorage.getItem(k)||0}catch{return 0}},set:(k,v)=>{try{localStorage.setItem(k,v);return true}catch{return false}}};
const thumb=p=>`<span class="thumb">${pic(p)}</span>`;
const st=p=>{try{if(localStorage.getItem('esg'+p.id))return 'esgotado'}catch{}return p.status||'ok'};
const LABEL={ok:'Disponível',esgotado:'Esgotado',expirado:'Expirado'};
function when(t){const d=new Date(t);if(!t||isNaN(d))return '';const m=Math.max(0,(Date.now()-d)/60000|0),hm=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}),y=new Date();y.setDate(y.getDate()-1);
 const txt=d.toDateString()===y.toDateString()&&m>=60?`ontem às ${hm}`:m<60?`há ${m} min`:m<1440?`há ${m/60|0} ${m<120?'hora':'horas'}`:d.toLocaleDateString('pt-BR');
 return `<time title="${d.toLocaleDateString('pt-BR')} às ${hm}">${txt}</time>`}
const meta=(s,t)=>`<div class="row meta"><span class="status ${s}">${LABEL[s]}</span><small>${when(t)}</small></div>`;
function go(s,p){const l=link(s,p)?s:Object.keys(p.urls||{})[0];return l?`<a class="cta" target="_blank" rel="noopener" href="${link(l,p)}">${l===s?'Ir para a Loja':'Ver na '+STORES[l][0]}</a>`:'<button disabled>Link direto não cadastrado</button>'}
function card(p){const[s,v]=Calc.best(p),x=st(p),on=x==='ok',alvo=store.get('alvo'+p.id),seals=on?[!p.real&&v<=Math.min(...p.hist)&&'Menor em 90d',p.coupon&&'Cupom ativo'].filter(Boolean):[];
 return `<article class="card ${on?'':'off'} ${on&&alvo&&v<=alvo?'hit':''}">${meta(x,p.posted)}<div class="img">${pic(p)}</div>
 <span class="store" data-s="${s}">${STORES[s][0]}</span><strong>${p.name}</strong><div class="row"><s>${brl(p.old)}</s><b>-${Calc.off(p)}%</b></div>
 <div class="row">${seals.map(t=>`<span class="badge">${t}</span>`).join('')}</div><div class="price">${brl(v)}</div><small class="why">${p.motivoDesconto||''}</small>${alvo?`<small>Preço alvo: ${brl(alvo)}</small>`:''}
 ${on&&p.coupon?`<button data-copy="${p.coupon}">Copiar cupom ${p.coupon}</button>`:''}
 ${p.specs.perf?`<details><summary>Custo-benefício: <b>${Calc.score(p,PRODUCTS)}/100</b></summary><small>${tip}</small></details>`:''}
 ${on?go(s,p):''}
 <button data-cmp="${p.id}">${on?'Comparar':'Ver alternativas e histórico'}</button>
 ${p.status&&p.status!=='ok'?'':`<button class="quiet" data-report="${p.id}">${on?'Marcar como esgotada':'Desfazer marcação'}</button>`}</article>`}
const coupon=([s,c,d,,t,x='ok'])=>`<article class="card ${x==='ok'?'':'off'}">${meta(x,t)}<span class="store" data-s="${s}">${STORES[s][0]}</span><strong>${d}</strong><small>Cupom de exemplo</small>${x==='ok'?`<button data-copy="${c}">Copiar ${c}</button>`:''}</article>`;
function filters(){return{q:$('#q').value.trim().toLowerCase(),lojas:[...document.querySelectorAll('[name=loja]:checked')].map(e=>e.value),all:$('[name=st][value=all]').checked,min:+$('#min').value,max:+$('#max').value,off:+$('#off').value,cup:$('#cup').checked}}
function list(){const f=filters(),o=$('#sort').value;
 const hit=(name,s)=>!f.q||name.toLowerCase().includes(f.q)||STORES[s][0].toLowerCase().includes(f.q);
 if(cat==='cup'){const r=COUPONS.filter(c=>(f.all||(c[5]||'ok')==='ok')&&(!f.lojas.length||f.lojas.includes(c[0]))&&hit(c[2],c[0]));return `<div class="grid">${r.map(coupon).join('')||'Nenhum cupom com esses filtros.'}</div>`}
 // com lojas marcadas, o card usa só as ofertas delas
 const real=PRODUCTS.some(p=>p.real);
 const r=PRODUCTS.filter(p=>!real||p.real).map(p=>f.lojas.length?{...p,offers:Object.fromEntries(Object.entries(p.offers).filter(([s])=>f.lojas.includes(s)))}:p).filter(p=>{if(!Object.keys(p.offers).length)return false;const[s,v]=Calc.best(p);
  return (cat==='all'||p.cat===cat)&&hit(p.name,s)&&(f.all||st(p)==='ok')&&v>=f.min&&(!f.max||v<=f.max)&&Calc.off(p)>=f.off&&(!f.cup||p.coupon)})
  .sort((a,b)=>o==='price'?Calc.best(a)[1]-Calc.best(b)[1]:o==='off'?Calc.off(b)-Calc.off(a):new Date(b.posted||0)-new Date(a.posted||0));
 return `<div class="grid">${r.slice(0,limit).map(card).join('')||'Nenhuma oferta com esses filtros.'}</div>${r.length>limit?`<p><button data-more>Carregar mais (${r.length-limit})</button></p>`:''}`}
function chips(){const f=filters(),c=[];if(f.q)c.push(['q',`Busca: ${f.q}`]);if(cat!=='all')c.push(['cat',CATS[cat]]);f.lojas.forEach(s=>c.push(['loja:'+s,STORES[s][0]]));if(f.all)c.push(['st','Incluindo esgotadas']);if(f.min)c.push(['min',`Mín. ${brl(f.min)}`]);if(f.max)c.push(['max',`Máx. ${brl(f.max)}`]);if(f.off)c.push(['off',`${f.off}%+`]);if(f.cup)c.push(['cup','Com cupom']);return c}
function unset(k){if(k==='cat')cat='all';else if(k.startsWith('loja:'))$(`[name=loja][value=${k.slice(5)}]`).checked=false;else if(k==='st')$('[name=st][value=ok]').checked=true;else if(k==='cup')$('#cup').checked=false;else $('#'+k).value=k==='off'?0:''}
const sel=(attr,items,val)=>`<select ${attr}><option value="">Escolher</option>${items.map(p=>`<option value="${p.id}" ${p.id==val?'selected':''}>${p.name}, ${brl(Calc.best(p)[1])}</option>`).join('')}</select>`;
const head=(t,d)=>`<h2>${t}</h2><p class="lead">${d}</p>`;
function versus(){const all=PRODUCTS.filter(p=>p.type==='phone'),items=vs.map(byId).filter(Boolean),price=p=>Calc.best(p)[1];
 // [categoria, critério, valor, 1 = maior vence | -1 = menor vence, unidade]
 const s=k=>p=>p.specs[k];
 const R=[['Desempenho','Índice do SoC',s('perf'),1,''],['Tela','Taxa de atualização',s('Taxa (Hz)'),1,' Hz'],['Câmeras','Resolução principal',s('Câmera principal (MP)'),1,' MP'],['Câmeras','Resolução frontal',s('Frontal (MP)'),1,' MP'],['Bateria','Capacidade',s('Bateria (mAh)'),1,' mAh'],['Bateria','Carregamento',s('Carga (W)'),1,' W'],['Recursos','Proteção IP',p=>+String(p.specs['Proteção IP']||'').slice(2)||undefined,1,''],['Custo-benefício','Nota no preço atual',p=>Calc.score(p,PRODUCTS),1,'/100'],['Custo-benefício','Preço atual',price,-1,'']];
 const wins=(p,[,,f,d])=>items.length>1&&items.every(o=>o===p||(f(p)-f(o))*d>0);
 const won=p=>R.filter(r=>wins(p,r)),rank=[...items].sort((a,b)=>won(b).length-won(a).length),top=rank[0];
 let verdict='Escolha ao menos dois celulares.';
 if(items.length>1){const tie=won(top).length===won(rank[1]).length;const lost=R.filter(r=>items.some(o=>(r[2](o)-r[2](top))*r[3]>0));
  verdict=(tie?'<b>Empate em número de critérios.</b> ':`<b>${top.name} leva a melhor</b> (${won(top).length} de ${R.length} critérios). `)+items.map(p=>`${p.name} vence em ${won(p).map(r=>`${r[1].toLowerCase()} (${r[2]===price?brl(price(p)):r[2](p)+r[4]})`).join(', ')||'nenhum critério isolado'}.`).join(' ')+(tie?'':` O líder perde em ${lost.map(r=>r[1].toLowerCase()).join(', ')||'nada'}.`)}
 return head('Comparar celulares','Coloque até 4 aparelhos lado a lado. Resolução em MP não garante foto melhor.')+`<div class="grid">${vs.map((id,i)=>{const p=byId(id);return `<div class="card">${sel(`data-vs="${i}" aria-label="Celular ${i+1}"`,all,id)}${p?`<div class="img">${pic(p)}</div><strong>${p.name}</strong><div class="price">${brl(price(p))}</div><small>${p.specs.SoC||''}</small>`:''}${vs.length>2?`<button data-rmvs="${i}">Remover</button>`:''}</div>`}).join('')}</div>${vs.length<4?'<p><button data-addvs>Adicionar aparelho</button></p>':''}
 <div class="card"><h3>Veredito</h3><p>${verdict}</p></div><div class="card scroll"><table><tr><th>Critério</th>${items.map(p=>`<th>${p.name}</th>`).join('')}</tr>${R.map((r,i)=>`${i&&R[i-1][0]===r[0]?'':`<tr><th colspan="${items.length+1}" class="cat">${r[0]}</th></tr>`}<tr><td>${r[1]}</td>${items.map(p=>`<td class="${wins(p,r)?'win':''}">${r[2]===price?brl(price(p)):(r[2](p)??'-')+r[4]}${wins(p,r)?' <span class="badge">vence</span>':''}</td>`).join('')}</tr>`).join('')}</table></div>`}
const bar=(n,v,max,on)=>`<div class="bar-row ${on?'me':''}"><span>${n}</span><i style="width:${Math.round(v/max*60)}%"></i><b>${v}</b></div>`;
const WHY={cpu:p=>`${p.specs.Núcleos} núcleos, ${p.specs.TDP} W. O índice reflete arquitetura (IPC) e clock, não só a contagem de núcleos.`,gpu:p=>`${p.specs.VRAM} GB de VRAM, barramento de ${p.specs.Barramento} bits, ${(p.specs.perf/p.specs.TDP*100).toFixed(0)} pontos por 100 W. Mais VRAM ajuda em 1440p e 4K.`};
function charts(x){return ['cpu','gpu'].map(t=>{const l=PRODUCTS.filter(p=>p.type===t).sort((a,b)=>b.specs.perf-a.specs.perf);return `<div class="card"><h3>${t==='cpu'?'Processadores':'Placas de vídeo'}: desempenho estimado</h3>${l.map(p=>bar(p.name,p.specs.perf,l[0].specs.perf,p===x[t])).join('')}${x[t]?`<p>${WHY[t](x[t])}</p>`:'<small>Escolha um modelo para ver o porquê.</small>'}</div>`}).join('')+(x.cpu&&x.gpu?`<div class="card"><h3>Sinergia em 1080p (FPS estimado)</h3>${Calc.fps(x.cpu,x.gpu).map(([g,f])=>bar(g,f[0],450)).join('')}</div>`:'')}
const CORE={cpu:'Processador',gpu:'Placa de vídeo',mobo:'Placa-mãe',ram:'Memória RAM',ssd:'SSD principal',hdd:'Armazenamento extra',psu:'Fonte',case:'Gabinete',cooler:'Cooler'};
const EXTRA={teclado:'Teclado',mouse:'Mouse',headset:'Headset ou fone',mic:'Microfone',webcam:'Webcam',mousepad:'Mousepad',som:'Caixa de som',controle:'Controle',cadeira:'Cadeira',mesa:'Mesa',nobreak:'No-break ou filtro',hub:'Hub USB'};
let mons=1;
const chosen=keys=>keys.map(k=>byId(pick[k])).filter(Boolean),sum=l=>l.reduce((n,p)=>n+Calc.best(p)[1],0);
const coreKeys=()=>Object.keys(CORE),extraKeys=()=>[...Array.from({length:mons},(_,i)=>'monitor'+i),...Object.keys(EXTRA)];
const slot=(k,n,t)=>{const p=byId(pick[k]);return `<div class="card"><b>${n}</b>${p?thumb(p):''}${sel(`data-part="${k}" aria-label="${n}"`,PRODUCTS.filter(x=>x.type===t&&st(x)==='ok'),pick[k])}</div>`};
function builder(){const x=Object.fromEntries(coreKeys().map(k=>[k,byId(pick[k])])),{errors,watts}=Calc.compat(x),a=chosen(coreKeys()),b=chosen(extraKeys());
 let info='<p>Escolha CPU e placa de vídeo para estimar gargalo e FPS.</p>';
 if(x.cpu&&x.gpu)info=`<p>${Calc.bottleneck(x.cpu,x.gpu)}</p><p>Produtividade: ${Calc.productivity(x.cpu,x.gpu,x.ram)}%</p><table><tr><th>FPS estimado</th><th>1080p</th><th>1440p</th><th>4K</th></tr>${Calc.fps(x.cpu,x.gpu).map(([g,f])=>`<tr><td>${g}</td>${f.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</table>`;
 return head('Montar PC','Escolha as peças em ordem; o resumo mostra custo, energia e compatibilidade.')+`<div class="pc"><div><h3>1. Núcleo do PC</h3><div class="grid">${Object.entries(CORE).map(([k,n])=>slot(k,n,k)).join('')}</div>
 <h3>2. Periféricos e extras (opcionais)</h3><div class="grid">${Array.from({length:mons},(_,i)=>slot('monitor'+i,'Monitor '+(i+1),'monitor')).join('')}${Object.entries(EXTRA).map(([k,n])=>slot(k,n,k)).join('')}</div>${mons<4?'<p><button data-addmon>Adicionar monitor</button></p>':''}${charts(x)}</div>
 <aside class="card summary"><b>Resumo: ${a.length} de ${coreKeys().length} itens do núcleo</b><progress max="${coreKeys().length}" value="${a.length}"></progress><span>Peças: ${brl(sum(a))}</span><span>Periféricos: ${brl(sum(b))}</span><div class="price">${brl(sum([...a,...b]))}</div><span>Fonte recomendada: ${watts} W</span><small>CPU e GPU, mais 100 W, com 30% de folga.</small>
 ${errors.map(e=>`<p class="bad">${e}</p>`).join('')||'<p class="ok">Sem conflito de soquete, RAM ou fonte entre os itens escolhidos.</p>'}${info}<small>Gargalo e FPS são estimativas ilustrativas.</small>${a.length+b.length?'<button class="cta" data-share>Compartilhar Setup</button><div id="share"></div>':''}</aside></div>`}
function share(){const l=chosen([...coreKeys(),...extraKeys()]);const txt=`*Meu setup no Garimpando Ofertas* (preços de exemplo)\n${l.map(p=>`- ${p.name}: ${brl(Calc.best(p)[1])}`).join('\n')}\n*Total: ${brl(sum(l))}*`;
 $('#share').innerHTML=`<textarea rows="8" readonly>${txt}</textarea><button id="cp">Copiar texto</button>`;$('#cp').dataset.copy=txt}
function render(){const offers=tab==='home';
 $('#tabs').innerHTML=Object.entries({home:'Ofertas',vs:'Comparar',pc:'Montar PC'}).map(([k,n])=>`<button data-tab="${k}" class="${k===tab?'on':''}">${n}</button>`).join('');
 $('#side').hidden=$('#tools').hidden=$('#chips').hidden=!offers;document.querySelector('.layout').classList.toggle('wide',!offers);
 const inc=$('[name=st][value=all]').checked;
 $('#cats').innerHTML=Object.entries(CATS).map(([k,n])=>`<button type="button" data-cat="${k}" class="${k===cat?'on':''}">${n} <small>${k==='cup'?COUPONS.filter(c=>inc||(c[5]||'ok')==='ok').length:PRODUCTS.filter(p=>(!PRODUCTS.some(x=>x.real)||p.real)&&(k==='all'||p.cat===k)&&(inc||st(p)==='ok')).length}</small></button>`).join('');
 $('#chips').innerHTML=chips().map(([k,n])=>`<button data-chip="${k}" aria-label="Remover ${n}">${n} ×</button>`).join('');
 $('#view').innerHTML=tab==='vs'?versus():tab==='pc'?builder():list();icons()}
function compare(id){const p=byId(id),o=Object.entries(p.offers).sort((a,b)=>a[1]-b[1]),h=p.hist,v=o[0][1],avg=h.reduce((a,b)=>a+b)/h.length;
 const m=$('#modal');m.innerHTML=`<div class="row">${thumb(p)}<h2>${p.name}</h2></div><p class="why"><b>Como chegar neste preço:</b> ${p.motivoDesconto||'não informado'}</p>${p.coupon?`<button data-copy="${p.coupon}">Copiar cupom ${p.coupon}</button>`:''}<table>${o.map(([s,x],i)=>`<tr><td>${STORES[s][0]}</td><td class="${i?'':'ok'}">${brl(x)}${i?'':' (mais barato)'}</td><td>${link(s,p)?`<a class="cta" target="_blank" rel="noopener" href="${link(s,p)}">Ver</a>`:'sem link'}</td></tr>`).join('')}</table>
 <p><b>${v<=Math.min(...h)?'Menor preço histórico':v<avg*.97?'Bom preço':'Preço médio'}</b> nos últimos 90 dias</p><div class="row"><label>Preço alvo (R$) <input id="alvo" type="number" min="0" value="${store.get('alvo'+p.id)||''}"></label><button data-save="${p.id}">Salvar neste aparelho</button></div><div class="row"><button data-days="30">30 dias</button><button data-days="90">90 dias</button></div><canvas></canvas><form method="dialog"><button>Fechar</button></form>`;
 m.showModal();icons();const draw=n=>{chart?.destroy();if(window.Chart)chart=new Chart(m.querySelector('canvas'),{type:'line',data:{labels:h.slice(-n).map((_,i)=>`${n-1-i}d`),datasets:[{label:'Menor preço (R$)',data:h.slice(-n),borderColor:'#e0a100',pointRadius:0}]}})};
 m.onclick=e=>e.target.dataset.days&&draw(+e.target.dataset.days);draw(90)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.tab||d.go){tab=d.tab||d.go;render()}
 if(d.cat){cat=d.cat;limit=8;render()}
 if(d.chip){unset(d.chip);render()}
 if('clear' in d){$('#filters').reset();$('#q').value='';cat='all';limit=8;render()}
 if('drawer' in d)$('#side').classList.toggle('open');
 if('more' in d){limit+=8;render()}
 if(d.report){try{const k='esg'+d.report;localStorage.getItem(k)?localStorage.removeItem(k):localStorage.setItem(k,'1')}catch{b.textContent='Não foi possível salvar';return}render()}
 if(d.cmp)compare(d.cmp);
 if('share' in d)share();if('new' in d)form();if('addmon' in d){mons++;render()}if('addvs' in d){vs.push(0);render()}if(d.rmvs){vs.splice(+d.rmvs,1);render()}
 if(d.save){b.textContent=store.set('alvo'+d.save,$('#alvo').value)?'Salvo!':'Não foi possível salvar';render()}
 if(d.copy){const done=ok=>b.textContent=ok?'Copiado!':'Copie manualmente: '+d.copy;navigator.clipboard?.writeText(d.copy).then(()=>done(1),()=>done(0))??done(0)}});
document.addEventListener('change',e=>{const d=e.target.dataset;if(d.part){pick[d.part]=e.target.value;render()}if(d.vs){vs[d.vs]=+e.target.value;if(d.vs==='0'){const t=byId(vs[0])?.type;vs=vs.map((id,i)=>!i||byId(id)?.type===t?id:0)}render()}if(e.target.id==='sort')render()});
$('#filters').addEventListener('input',()=>{limit=8;render()});
$('#q').addEventListener('input',()=>{tab='home';limit=8;render()});
$('#filters').addEventListener('submit',e=>e.preventDefault());
$('#theme').onclick=()=>{const r=document.documentElement;r.dataset.theme=r.dataset.theme==='light'?'dark':'light'};
// DATA_URL (ex.: https://SEU-BANCO/ofertas.json): atualiza a lista em silêncio
const CONFIG={intervalo:60000,DATA_URL:'https://garimpandoofertas-5c237-default-rtdb.firebaseio.com/ofertas.json'};
const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
// insere ou atualiza por id, sem apagar o catálogo
function merge(l){let changed=false;Object.values(l||{}).forEach(o=>{if(!o?.id||!o.offers||!o.name)return;const i=PRODUCTS.findIndex(p=>p.id===o.id),old=PRODUCTS[i];
 const n={cat:'all',type:'x',icon:'',specs:{},coupon:'',img:'',urls:{},posted:Date.now(),status:'ok',old:Calc.best(o)[1],...old,...o};n.hist=old?.hist||[Calc.best(n)[1]];
 if(JSON.stringify(n)!==JSON.stringify(old)){i<0?PRODUCTS.push(n):PRODUCTS[i]=n;changed=true}});return changed}
const extras=()=>{try{return JSON.parse(localStorage.getItem('extras'))||[]}catch{return[]}};
async function refresh(){let changed=merge(extras());
 for(const u of ['data/ofertas.json',CONFIG.DATA_URL])if(u)try{const r=await fetch(u,{cache:'no-store'});if(r.ok)changed=merge(await r.json())||changed}catch{}
 if(changed&&tab==='home'&&!$('#modal').open)render()}
function form(){const m=$('#modal'),opt=o=>Object.entries(o).map(([k,v])=>`<option value="${k}">${v[0]?.length>1?v[0]:v}</option>`).join('');
 m.innerHTML=`<h2>Adicionar oferta de teste</h2><p>Fica salva só neste aparelho.</p><form id="new" method="dialog" class="stack"><input name="name" placeholder="Nome do produto" required><select name="loja">${opt(STORES).replace('value="ml"','value="ml" selected')}</select><select name="cat">${opt(Object.fromEntries(Object.entries(CATS).filter(([k])=>k!=='all'&&k!=='cup')))}</select><input name="preco" type="number" min="1" step="0.01" placeholder="Preço atual" required><input name="old" type="number" min="1" step="0.01" placeholder="Preço antigo"><input name="img" type="url" pattern="https://.*" placeholder="https://link-da-foto"><input name="url" type="url" pattern="https://.*" placeholder="https://link-do-produto"><button class="cta">Salvar</button></form><form method="dialog"><button>Fechar</button></form>`;m.showModal()}
document.addEventListener('submit',e=>{if(e.target.id!=='new')return;e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),v=+f.preco;
 const o={id:Date.now(),name:esc(f.name),cat:f.cat,offers:{[f.loja]:v},old:+f.old||v,urls:f.url.startsWith('https://')?{[f.loja]:esc(f.url)}:{},img:f.img.startsWith('https://')?esc(f.img):'',posted:Date.now(),motivoDesconto:'Cadastrada manualmente'};
 try{localStorage.setItem('extras',JSON.stringify([...extras(),o]))}catch{}merge([o]);$('#modal').close();tab='home';render()});
$('#qx').onclick=()=>{$('#q').value='';render()};
$('#sug').innerHTML=PRODUCTS.map(p=>`<option value="${p.name.replace(/"/g,'&quot;')}">`).join('');
render();refresh();setInterval(refresh,CONFIG.intervalo);

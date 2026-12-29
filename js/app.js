const $=s=>document.querySelector(s),brl=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
let cat='all',limit=8,tab='home',last=Date.now(),chart,pick={},vs=[4,5];
const byId=id=>PRODUCTS.find(p=>p.id==id),link=(s,p)=>gerarLinkAfiliado(STORES[s][1]+encodeURIComponent(p.name),s);
const ICON={cpu:'cpu',gpu:'monitor',mobo:'circuit-board',ram:'memory-stick',psu:'plug',ssd:'hard-drive',case:'box',phone:'smartphone',tablet:'tablet',per:'mouse',ele:'utensils',mov:'armchair'};
const fb=p=>`<span class="fb"><i data-lucide="${ICON[p.type]||ICON[p.cat]||'package'}"></i>${p.name}</span>`;
const icons=()=>window.lucide?.createIcons();
// erro de imagem não borbulha: captura no documento
document.addEventListener('error',e=>{const id=e.target.dataset?.img;if(id){e.target.outerHTML=fb(byId(id));icons()}},true);
const tip='Desempenho estimado dividido pelo menor preço atual, comparado ao melhor item do mesmo tipo (100).';
// Histórico simulado de 90 dias
const seed=p=>{const b=Calc.best(p)[1];p.hist=Array.from({length:90},(_,i)=>Math.round(b*(1+.12*(1-i/89)+.06*Math.sin(i/7+p.id))));p.hist[89]=b};
PRODUCTS.forEach(seed);
const store={get:k=>{try{return +localStorage.getItem(k)||0}catch{return 0}},set:(k,v)=>{try{localStorage.setItem(k,v);return true}catch{return false}}};
const thumb=p=>`<span class="thumb">${p.img?`<img src="${p.img}" alt="${p.name}" data-img="${p.id}">`:fb(p)}</span>`;
const st=p=>{try{if(localStorage.getItem('esg'+p.id))return 'esgotado'}catch{}return p.status||'ok'};
const LABEL={ok:'Disponível',esgotado:'Esgotado',expirado:'Expirado'};
function when(t){const d=new Date(t);if(!t||isNaN(d))return '';const m=Math.max(0,(Date.now()-d)/60000|0),hm=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}),y=new Date();y.setDate(y.getDate()-1);
 const txt=d.toDateString()===y.toDateString()&&m>=60?`ontem às ${hm}`:m<60?`há ${m} min`:m<1440?`há ${m/60|0} ${m<120?'hora':'horas'}`:d.toLocaleDateString('pt-BR');
 return `<time title="${d.toLocaleDateString('pt-BR')} às ${hm}">${txt}</time>`}
const meta=(s,t)=>`<div class="row meta"><span class="status ${s}">${LABEL[s]}</span><small>${when(t)}</small></div>`;
function card(p){const[s,v]=Calc.best(p),x=st(p),on=x==='ok',alvo=store.get('alvo'+p.id),seals=on?[v<=Math.min(...p.hist)&&'Menor em 90d',p.coupon&&'Cupom ativo'].filter(Boolean):[];
 return `<article class="card ${on?'':'off'} ${on&&alvo&&v<=alvo?'hit':''}">${meta(x,p.posted)}<div class="img">${p.img?`<img src="${p.img}" alt="${p.name}" data-img="${p.id}">`:fb(p)}</div>
 <span class="store" data-s="${s}">${STORES[s][0]}</span><strong>${p.name}</strong><div class="row"><s>${brl(p.old)}</s><b>-${Calc.off(p)}%</b></div>
 <div class="row">${seals.map(t=>`<span class="badge">${t}</span>`).join('')}</div><div class="price">${brl(v)}</div>${alvo?`<small>Preço alvo: ${brl(alvo)}</small>`:''}
 ${on&&p.coupon?`<button data-copy="${p.coupon}">Copiar cupom ${p.coupon}</button>`:''}
 ${p.specs.perf?`<details><summary>Custo-benefício: <b>${Calc.score(p,PRODUCTS)}/100</b></summary><small>${tip}</small></details>`:''}
 ${on?`<a class="cta" href="${link(s,p)}" target="_blank" rel="noopener">Ir para a Loja</a>`:''}
 <button data-cmp="${p.id}">${on?'Comparar':'Ver alternativas e histórico'}</button>
 ${p.status&&p.status!=='ok'?'':`<button class="quiet" data-report="${p.id}">${on?'Marcar como esgotada':'Desfazer marcação'}</button>`}</article>`}
const coupon=([s,c,d,,t,x='ok'])=>`<article class="card ${x==='ok'?'':'off'}">${meta(x,t)}<span class="store" data-s="${s}">${STORES[s][0]}</span><strong>${d}</strong><small>Cupom de exemplo</small>${x==='ok'?`<button data-copy="${c}">Copiar ${c}</button>`:''}</article>`;
function filters(){return{q:$('#q').value.trim().toLowerCase(),lojas:[...document.querySelectorAll('[name=loja]:checked')].map(e=>e.value),all:$('[name=st][value=all]').checked,min:+$('#min').value,max:+$('#max').value,off:+$('#off').value,cup:$('#cup').checked}}
function list(){const f=filters(),o=$('#sort').value;
 const hit=(name,s)=>!f.q||name.toLowerCase().includes(f.q)||STORES[s][0].toLowerCase().includes(f.q);
 if(cat==='cup'){const r=COUPONS.filter(c=>(f.all||(c[5]||'ok')==='ok')&&(!f.lojas.length||f.lojas.includes(c[0]))&&hit(c[2],c[0]));return `<div class="grid">${r.map(coupon).join('')||'Nenhum cupom com esses filtros.'}</div>`}
 // com lojas marcadas, o card usa só as ofertas delas
 const r=PRODUCTS.map(p=>f.lojas.length?{...p,offers:Object.fromEntries(Object.entries(p.offers).filter(([s])=>f.lojas.includes(s)))}:p).filter(p=>{if(!Object.keys(p.offers).length)return false;const[s,v]=Calc.best(p);
  return (cat==='all'||p.cat===cat)&&hit(p.name,s)&&(f.all||st(p)==='ok')&&v>=f.min&&(!f.max||v<=f.max)&&Calc.off(p)>=f.off&&(!f.cup||p.coupon)})
  .sort((a,b)=>o==='price'?Calc.best(a)[1]-Calc.best(b)[1]:o==='off'?Calc.off(b)-Calc.off(a):new Date(b.posted||0)-new Date(a.posted||0));
 const clean=cat==='all'&&!chips().length;
 const top=clean?['ele','mov','per','cel','hw'].map(c=>r.filter(p=>p.cat===c&&st(p)==='ok')[0]).filter(Boolean):[];
 return `${top.length?`<h2>Destaques Recentes</h2><div class="grid">${top.map(card).join('')}</div><h2>Todas as ofertas</h2>`:''}<div class="grid">${r.slice(0,limit).map(card).join('')||'Nenhuma oferta com esses filtros.'}</div>${r.length>limit?`<p><button data-more>Carregar mais (${r.length-limit})</button></p>`:''}`}
function chips(){const f=filters(),c=[];if(f.q)c.push(['q',`Busca: ${f.q}`]);if(cat!=='all')c.push(['cat',CATS[cat]]);f.lojas.forEach(s=>c.push(['loja:'+s,STORES[s][0]]));if(f.all)c.push(['st','Incluindo esgotadas']);if(f.min)c.push(['min',`Mín. ${brl(f.min)}`]);if(f.max)c.push(['max',`Máx. ${brl(f.max)}`]);if(f.off)c.push(['off',`${f.off}%+`]);if(f.cup)c.push(['cup','Com cupom']);return c}
function unset(k){if(k==='cat')cat='all';else if(k.startsWith('loja:'))$(`[name=loja][value=${k.slice(5)}]`).checked=false;else if(k==='st')$('[name=st][value=ok]').checked=true;else if(k==='cup')$('#cup').checked=false;else $('#'+k).value=k==='off'?0:''}
const sel=(attr,items,val)=>`<select ${attr}><option value="">Escolher</option>${items.map(p=>`<option value="${p.id}" ${p.id==val?'selected':''}>${p.name}, ${brl(Calc.best(p)[1])}</option>`).join('')}</select>`;
function versus(){const all=PRODUCTS.filter(p=>p.specs.perf),a=byId(vs[0])||all[0],items=vs.map(byId).filter(Boolean);
 const keys=[...new Set(items.flatMap(p=>Object.keys(p.specs)))].filter(k=>k!=='perf');
 return `<h2>Versus</h2><div class="row">${sel('data-vs="0"',all,vs[0])}${sel('data-vs="1"',all.filter(p=>p.type===a.type),vs[1])}</div><div class="scroll"><table><tr><th></th>${items.map(p=>`<th>${thumb(p)}<br>${p.name}</th>`).join('')}</tr>
 ${keys.map(k=>`<tr><th>${k}</th>${items.map(p=>`<td>${p.specs[k]??'-'}${k==='TDP'?' W':''}</td>`).join('')}</tr>`).join('')}
 <tr><th>Preço</th>${items.map(p=>`<td>${brl(Calc.best(p)[1])}</td>`).join('')}</tr><tr><th>Vale a pena?</th>${items.map(p=>`<td><b>${Calc.score(p,PRODUCTS)}/100</b></td>`).join('')}</tr></table></div>${items.length>1?`<p>${resumo(items[0],items[1])}</p>`:''}`}
function resumo(x,y){const g=[],l=[],cmp=(n,a,b)=>a>b?g.push(n):a<b&&l.push(n);
 cmp('desempenho estimado',x.specs.perf,y.specs.perf);cmp('preço',Calc.best(y)[1],Calc.best(x)[1]);if(x.specs.TDP)cmp('consumo',y.specs.TDP,x.specs.TDP);cmp('custo-benefício',Calc.score(x,PRODUCTS),Calc.score(y,PRODUCTS));
 return `${x.name} ganha em ${g.join(', ')||'nenhum critério'}; perde em ${l.join(', ')||'nenhum critério'}.`}
function builder(){const parts={cpu:'Processador',gpu:'Placa de vídeo',mobo:'Placa-mãe',ram:'RAM',psu:'Fonte',ssd:'Armazenamento',case:'Gabinete'};
 const x=Object.fromEntries(Object.keys(parts).map(k=>[k,byId(pick[k])])),{errors,watts}=Calc.compat(x),total=Object.values(x).reduce((n,p)=>n+(p?Calc.best(p)[1]:0),0);
 let h=`<h2>Monte seu PC</h2><div class="grid">${Object.entries(parts).map(([k,n],i)=>`<label class="card"><b>Passo ${i+1}: ${n}</b>${sel(`data-part="${k}"`,PRODUCTS.filter(p=>p.type===k),pick[k])}${x[k]?thumb(x[k]):''}</label>`).join('')}</div>
 <p class="price">Total: ${brl(total)}</p><p>Fonte recomendada: ${watts} W. É o consumo da CPU e da GPU, mais 100 W para o resto, com 30% de folga.</p>${errors.map(e=>`<p class="bad">${e}</p>`).join('')||'<p class="ok">Nenhum conflito entre as peças escolhidas.</p>'}`;
 if(x.cpu&&x.gpu){const pr=Calc.productivity(x.cpu,x.gpu,x.ram);
  h+=`<p>${Calc.bottleneck(x.cpu,x.gpu)}</p><p>Produtividade e edição: ${pr}%</p><meter max="100" value="${pr}"></meter><h3>FPS médio estimado</h3><div class="scroll"><table><tr><th>Jogo</th><th>1080p</th><th>1440p</th><th>4K</th></tr>
  ${Calc.fps(x.cpu,x.gpu).map(([g,f])=>`<tr><td>${g}</td>${f.map(v=>`<td>${v}<meter max="300" value="${v}"></meter></td>`).join('')}</tr>`).join('')}</table></div>`}
 else h+='<p>Escolha CPU e placa de vídeo para ver o desempenho.</p>';
 if(total)h+=`<p><button class="cta" data-share>Compartilhar Setup</button></p><div id="share"></div>`;return h}
function share(){const items=Object.values(pick).map(byId).filter(Boolean);
 const txt=`Meu setup no Garimpando Ofertas (preços de demonstração)\n${items.map(p=>`- ${p.name}: ${brl(Calc.best(p)[1])}`).join('\n')}\nTotal: ${brl(items.reduce((n,p)=>n+Calc.best(p)[1],0))}`;
 $('#share').innerHTML=`<textarea rows="9" readonly>${txt}</textarea><div class="row"><button data-copy>Copiar texto</button><a class="cta" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">WhatsApp</a></div>`;$('#share button').dataset.copy=txt}
function render(){const offers=tab==='home';
 $('#tabs').innerHTML=Object.entries({home:'Ofertas',vs:'Tech & Comparador',pc:'Montar PC'}).map(([k,n])=>`<button data-tab="${k}" class="${k===tab?'on':''}">${n}</button>`).join('');
 $('#side').hidden=$('#tools').hidden=$('#chips').hidden=!offers;document.querySelector('.layout').classList.toggle('wide',!offers);
 const inc=$('[name=st][value=all]').checked;
 $('#cats').innerHTML=Object.entries(CATS).map(([k,n])=>`<button type="button" data-cat="${k}" class="${k===cat?'on':''}">${n} <small>${k==='cup'?COUPONS.filter(c=>inc||(c[5]||'ok')==='ok').length:PRODUCTS.filter(p=>(k==='all'||p.cat===k)&&(inc||st(p)==='ok')).length}</small></button>`).join('');
 $('#chips').innerHTML=chips().map(([k,n])=>`<button data-chip="${k}" aria-label="Remover ${n}">${n} ×</button>`).join('');
 $('#view').innerHTML=tab==='vs'?versus():tab==='pc'?builder():list();icons()}
function compare(id){const p=byId(id),o=Object.entries(p.offers).sort((a,b)=>a[1]-b[1]),h=p.hist,v=o[0][1],avg=h.reduce((a,b)=>a+b)/h.length;
 const m=$('#modal');m.innerHTML=`<div class="row">${thumb(p)}<h2>${p.name}</h2></div><table>${o.map(([s,x],i)=>`<tr><td>${STORES[s][0]}</td><td class="${i?'':'ok'}">${brl(x)}${i?'':' (mais barato)'}</td><td><a class="cta" target="_blank" rel="noopener" href="${link(s,p)}">Ver</a></td></tr>`).join('')}</table>
 <p><b>${v<=Math.min(...h)?'Menor preço histórico':v<avg*.97?'Bom preço':'Preço médio'}</b> nos últimos 90 dias</p><div class="row"><label>Preço alvo (R$) <input id="alvo" type="number" min="0" value="${store.get('alvo'+p.id)||''}"></label><button data-save="${p.id}">Salvar neste aparelho</button></div><div class="row"><button data-days="30">30 dias</button><button data-days="90">90 dias</button></div><canvas></canvas><form method="dialog"><button>Fechar</button></form>`;
 m.showModal();icons();const draw=n=>{chart?.destroy();if(window.Chart)chart=new Chart(m.querySelector('canvas'),{type:'line',data:{labels:h.slice(-n).map((_,i)=>`${n-1-i}d`),datasets:[{label:'Menor preço (R$)',data:h.slice(-n),borderColor:'#e0a100',pointRadius:0}]}})};
 m.onclick=e=>e.target.dataset.days&&draw(+e.target.dataset.days);draw(90)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.tab||d.go){tab=d.tab||d.go;render()}
 if(d.cat){cat=d.cat;limit=8;render()}
 if(d.chip){unset(d.chip);render()}
 if('clear' in d){$('#filters').reset();cat='all';limit=8;render()}
 if('drawer' in d)$('#side').classList.toggle('open');
 if('more' in d){limit+=8;render()}
 if(d.report){try{const k='esg'+d.report;localStorage.getItem(k)?localStorage.removeItem(k):localStorage.setItem(k,'1')}catch{b.textContent='Não foi possível salvar';return}render()}
 if(d.cmp)compare(d.cmp);
 if('share' in d)share();
 if(d.save){b.textContent=store.set('alvo'+d.save,$('#alvo').value)?'Salvo!':'Não foi possível salvar';render()}
 if(d.copy){const done=ok=>b.textContent=ok?'Copiado!':'Copie manualmente: '+d.copy;navigator.clipboard?.writeText(d.copy).then(()=>done(1),()=>done(0))??done(0)}});
document.addEventListener('change',e=>{const d=e.target.dataset;if(d.part){pick[d.part]=e.target.value;render()}if(d.vs){vs[d.vs]=+e.target.value;if(d.vs==='0'&&byId(vs[1])?.type!==byId(vs[0])?.type)vs[1]=0;render()}if(e.target.id==='sort')render()});
$('#filters').addEventListener('input',()=>{limit=8;render()});
$('#filters').addEventListener('submit',e=>e.preventDefault());
$('#theme').onclick=()=>{const r=document.documentElement;r.dataset.theme=r.dataset.theme==='light'?'dark':'light'};
// DATA_URL (ex.: https://SEU-BANCO/ofertas.json): atualiza a lista em silêncio
const CONFIG={intervalo:60000,DATA_URL:'https://garimpandoofertas-5c237-default-rtdb.firebaseio.com/ofertas.json'};
async function refresh(){if(CONFIG.DATA_URL)try{const r=await fetch(CONFIG.DATA_URL,{cache:'no-store'});const l=r.ok?Object.values(await r.json()||{}):[];
  if(l.length){PRODUCTS.splice(0,PRODUCTS.length,...l.map(p=>({specs:{},coupon:'',img:'',type:'x',old:Calc.best(p)[1],...p})));PRODUCTS.forEach(p=>p.hist||=[Calc.best(p)[1]]);COUPONS.length=0;vs=PRODUCTS.filter(p=>p.specs.perf).slice(0,2).map(p=>p.id)}}catch{}
 if(tab==='home'&&!$('#modal').open&&!$('#view').contains(document.activeElement))render()}
render();refresh();setInterval(refresh,CONFIG.intervalo);

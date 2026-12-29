const Calc={
 best:p=>Object.entries(p.offers).sort((a,b)=>a[1]-b[1])[0],
 off:p=>Math.max(0,Math.round((1-Calc.best(p)[1]/p.old)*100)),
 // custo-benefício: desempenho por real, relativo ao melhor do mesmo tipo (0 a 100)
 score(p,all){const r=x=>x.specs.perf/Calc.best(x)[1];return Math.round(r(p)/Math.max(...all.filter(x=>x.type===p.type).map(r))*100)},
 compat({cpu,mobo,ram,gpu,psu,case:box,cooler}){const e=[];
  if(gpu?.specs.Comprimento>box?.specs.GPUmax)e.push(`A placa de vídeo (${gpu.specs.Comprimento} mm) não cabe no gabinete (máx. ${box.specs.GPUmax} mm). Confira a medida do modelo exato.`);
  if(cpu?.specs.TDP>cooler?.specs.Suporta)e.push(`O cooler dissipa cerca de ${cooler.specs.Suporta} W, menos que os ${cpu.specs.TDP} W da CPU: ela vai esquentar e reduzir o clock.`);
  if(cpu&&mobo&&cpu.specs.Soquete!==mobo.specs.Soquete)e.push(`Soquete incompatível: a CPU é ${cpu.specs.Soquete} e a placa-mãe é ${mobo.specs.Soquete}, então o processador não encaixa.`);
  if(ram&&mobo&&ram.specs.RAM!==mobo.specs.RAM)e.push(`A placa-mãe só aceita ${mobo.specs.RAM}; o encaixe da outra geração é diferente.`);
  const w=Math.ceil(((cpu?.specs.TDP||0)+(gpu?.specs.TDP||0)+100)*1.3/50)*50;
  if(psu&&psu.specs.Watts<w)e.push(`Fonte fraca: com menos de ${w} W o PC pode desligar sob carga.`);
  return{errors:e,watts:w}},
 // Modelo ilustrativo: troque por benchmarks medidos
 fps(c,g){const games={CS2:[420,520],'Cyberpunk 2077':[150,160],'Monster Hunter Wilds':[110,115]};
  return Object.entries(games).map(([n,[gm,cm]])=>[n,[1,.72,.42].map(k=>Math.round(Math.min(gm*g.specs.perf/100*k,cm*c.specs.perf/100)))])},
 productivity:(c,g,r)=>Math.round(c.specs.perf*.6+g.specs.perf*.25+(r?.specs.RAM==='DDR5'?15:8)),
 bottleneck(c,g){const d=c.specs.perf-g.specs.perf;
  if(d<-20)return `Gargalo da CPU (índice ${-d} pontos abaixo da GPU): o processador pode segurar o FPS, principalmente em 1080p.`;
  if(d>35)return `GPU é o limite (índice ${d} pontos abaixo da CPU): uma placa de vídeo melhor renderia mais, sobretudo em 1440p e 4K.`;
  return `Conjunto equilibrado (diferença de ${Math.abs(d)} pontos): CPU e GPU combinam bem para jogos.`}
};

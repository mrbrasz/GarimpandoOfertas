// Dados FICTÍCIOS. Troque por um feed real mantendo o mesmo formato.
const STORES={ml:['Mercado Livre','https://lista.mercadolivre.com.br/'],amz:['Amazon Brasil','https://www.amazon.com.br/s?k='],kbm:['KaBuM!','https://www.kabum.com.br/busca/'],mag:['Magazine Luiza','https://www.magazineluiza.com.br/busca/'],pch:['Pichau','https://www.pichau.com.br/search?q='],tb:['TerabyteShop','https://www.terabyteshop.com.br/busca?str='],ali:['AliExpress','https://pt.aliexpress.com/wholesale?SearchText='],shp:['Shopee','https://shopee.com.br/search?keyword=']};
const CATS={all:'Todas as Ofertas',ele:'Eletrodomésticos',mov:'Móveis e Decoração',casa:'Casa e Cozinha',per:'Acessórios e Periféricos',cel:'Smartphones e Tablets',hw:'Hardware de PC',cup:'Cupons'};
const COUPONS=[['kbm','EXEMPLO10','10% em hardware'],['amz','EXEMPLOFRETE','Frete grátis'],['shp','EXEMPLO30','R$ 30 acima de R$ 300'],['ali','EXEMPLOUSD','Desconto internacional'],['pch','EXEMPLOPC','5% no Pix']];
// FOTOS: cole aqui id:'URL' ou 'img/arquivo.jpg' (fotos que você tenha direito de usar)
const IMAGES={};
const DEMO=true; // mude para false somente com ofertas reais
// p(id,nome,categoria,tipo,emoji,preçoAntigo,{loja:preço},specs,cupom,img)
const p=(id,name,cat,type,icon,old,offers,specs={},coupon='',img='')=>({id,name,cat,type,icon,old,offers,specs,coupon,img:img||IMAGES[id]||'',t:id});
const PRODUCTS=[
p(1,'Ryzen 5 7600','hw','cpu','',1699,{kbm:1199,amz:1249,pch:1229},{Soquete:'AM5',Núcleos:6,Clock:'5,1 GHz',TDP:65,perf:78}),
p(2,'Core i5-12400F','hw','cpu','',999,{tb:699,kbm:749,ali:680},{Soquete:'LGA1700',Núcleos:6,Clock:'4,4 GHz',TDP:65,perf:62}),
p(3,'Ryzen 7 7800X3D','hw','cpu','',3199,{pch:2399,amz:2499,kbm:2449},{Soquete:'AM5',Núcleos:8,Clock:'5,0 GHz',TDP:120,perf:100}),
p(4,'RTX 4060 8GB','hw','gpu','',2499,{kbm:1899,pch:1949,ml:1999},{Memória:'8 GB',Clock:'2,46 GHz',TDP:115,perf:48},'EXEMPLO10'),
p(5,'RX 7800 XT 16GB','hw','gpu','',4499,{tb:3499,kbm:3599,amz:3699},{Memória:'16 GB',Clock:'2,43 GHz',TDP:263,perf:80}),
p(6,'Placa-mãe B650M','hw','mobo','',1199,{kbm:899,pch:879},{Soquete:'AM5',RAM:'DDR5'}),
p(7,'Placa-mãe B660M DDR4','hw','mobo','',899,{tb:649,ml:699},{Soquete:'LGA1700',RAM:'DDR4'}),
p(8,'RAM 32GB DDR5 6000','hw','ram','',999,{pch:749,amz:799},{RAM:'DDR5'}),
p(9,'RAM 16GB DDR4 3200','hw','ram','',399,{kbm:279,shp:265},{RAM:'DDR4'}),
p(10,'Fonte 650W 80+ Bronze','hw','psu','',499,{kbm:349,tb:369},{Watts:650}),
p(11,'Fonte 450W','hw','psu','',299,{ml:219,shp:229},{Watts:450}),
p(12,'SSD NVMe 1TB','hw','ssd','',599,{amz:389,kbm:399,ali:360}),
p(13,'Gabinete airflow','hw','case','',399,{pch:279,tb:299}),
p(14,'Galaxy A55 256GB','cel','phone','',2699,{amz:1899,mag:1999,ml:1949},{Memória:'8/256 GB',Bateria:'5000 mAh',Tela:'6,6" 120 Hz',Câmera:'50 MP',perf:58}),
p(15,'Poco X6 Pro 256GB','cel','phone','',2599,{ali:1699,shp:1799,ml:1899},{Memória:'8/256 GB',Bateria:'5000 mAh',Tela:'6,67" 120 Hz',Câmera:'64 MP',perf:74},'EXEMPLOUSD'),
p(19,'Galaxy Tab S9 FE 128GB','cel','tablet','',3499,{amz:2199,mag:2299},{}),
p(16,'Mouse sem fio gamer','per','x','',349,{amz:219,kbm:239}),
p(17,'Air fryer 5L','ele','x','',499,{mag:299,amz:329}),
p(18,'Cadeira de escritório','mov','x','',899,{ml:599,mag:649})];

PRODUCTS.push(p(20,'Fone Bluetooth com estojo','per','x','',249,{amz:149,shp:159}),p(21,'Jogo de panelas antiaderentes','casa','x','',399,{mag:229,ml:249},{},'EXEMPLO30'),p(22,'Cafeteira elétrica','casa','x','',219,{amz:139,mag:149}));
// posted: data de entrada (ms ou ISO) | status: 'ok', 'esgotado' ou 'expirado'
const AGO=[12,180,1500,45,300,2900,90,600];
PRODUCTS.forEach((x,i)=>{x.posted=Date.now()-(AGO[i%8]+i)*60000;x.status=x.id===5?'esgotado':'ok'});
COUPONS.forEach((c,i)=>{c[4]=Date.now()-AGO[i]*60000;c[5]=i===3?'expirado':'ok'});
PRODUCTS.find(x=>x.id===5).posted=Date.now()-5*60000;

// peças e periféricos de exemplo: id|nome|tipo|categoria|loja|preço
`23|HD 2TB 7200rpm|hdd|hw|kbm|429
24|Cooler air 120mm|cooler|hw|pch|149
25|Monitor 24" 165Hz|monitor|per|amz|799
26|Monitor 27" QHD|monitor|per|kbm|1399
27|Teclado mecânico ABNT2|teclado|per|ml|199
28|Microfone USB|mic|per|shp|179
29|Webcam Full HD|webcam|per|amz|159
30|Mousepad grande|mousepad|per|shp|49
31|Caixa de som 2.0|som|per|mag|119
32|Controle sem fio|controle|per|ml|249
33|Mesa gamer 120cm|mesa|mov|mag|449
34|No-break 700VA|nobreak|per|kbm|499
35|Hub USB 3.0|hub|per|ali|59`.split('\n').forEach(l=>{const[i,n,t,c,s,v]=l.split('|');const x=p(+i,n,c,t,'',Math.round(v*1.25),{[s]:+v});x.posted=Date.now()-i*3600000;x.status='ok';PRODUCTS.push(x)});
// LINKS DIRETOS verificados em 29/12/2026. Acrescente id:{loja:'URL do produto'}
const LINKS={1:{kbm:'https://www.kabum.com.br/produto/405799'},4:{kbm:'https://www.kabum.com.br/produto/1078258'}};
const byN=id=>PRODUCTS.find(x=>x.id===id);
byN(4).name='RTX 4060 8GB PCYes';byN(16).type='mouse';byN(18).type='cadeira';byN(20).type='headset';
byN(1).img=byN(1).img||'https://images.kabum.com.br/produtos/fotos/405799/processador-amd-ryzen-5-7600-5-2ghz-max-turbo-cache-38mb-am5-6-nucleos-video-integrado-100-100001015box_1673290816_original.jpg';
PRODUCTS.forEach(x=>{x.urls=LINKS[x.id]||{};x.motivoDesconto=x.coupon?`Desconto no Pix + cupom ${x.coupon}`:'Preço à vista no Pix'});

/* Pindorama: languages, themes, measures and scores. */
(function(){
'use strict';
const P=window.P=window.P||{};
/* ---------- language: T('English','Português') gives the one in use */
P.lang='en';const T=P.T=(en,pt)=>P.lang==='pt'?pt:en;
const NF={};const nf=(d,min=0)=>{const k=P.lang+d+min;return NF[k]||(NF[k]=new Intl.NumberFormat(P.lang==='pt'?'pt-BR':'en-US',{maximumFractionDigits:d,minimumFractionDigits:min}))};
P.int=v=>v==null?'–':nf(0).format(Math.round(v));P.num=(v,d=1)=>v==null?'–':nf(d).format(v);P.fix=(v,d)=>v==null?'–':nf(d,d).format(v);
/* 1,234,567 -> 1.23 million / 1,23 milhão */
P.short=v=>{if(v==null)return'–';const a=Math.abs(v),f=(x,en,pt,pts)=>nf(x>=100?0:x>=10?1:2).format(x)+' '+T(en,Math.abs(x)<2?pt:pts);return a>=1e12?f(v/1e12,'trillion','trilhão','trilhões'):a>=1e9?f(v/1e9,'billion','bilhão','bilhões'):a>=1e6?f(v/1e6,'million','milhão','milhões'):a>=1e4?nf(a>=1e5?0:1).format(v/1e3)+T('k',' mil'):nf(a<10?1:0).format(v)};
/* the same in as few letters as possible, for labels on the map */
P.tiny=v=>{if(v==null)return'–';const a=Math.abs(v);return a>=1e9?nf(a>=1e10?0:1).format(v/1e9)+T('B',' bi'):a>=1e6?nf(a>=1e8?0:1).format(v/1e6)+T('M',' mi'):a>=1e3?nf(a>=1e4?0:1).format(v/1e3)+T('k',' mil'):nf(a<10?1:0).format(v)};
P.ord=n=>{if(P.lang==='pt')return P.int(n)+'º';const a=n%100,b=n%10;return P.int(n)+(a>10&&a<14?'th':b===1?'st':b===2?'nd':b===3?'rd':'th')};
const pc=v=>P.num(v,Math.abs(v)<10?1:0)+'%',rs=v=>'R$ '+P.int(v);

/* ---------- colour ramps, light to dark, one hue each */
const R=P.RAMP={economy:['#FFF3CF','#FADF93','#F0C04F','#DB9A22','#B47312','#844E0C','#573206'],farming:['#F1F6D8','#D9E8A4','#B6D368','#8AB73A','#629523','#416F18','#264A10'],production:['#FDEBDD','#F9CBAA','#F1A273','#E07743','#BC5322','#8B3813','#5B210A'],science:['#E0F4F4','#B2E1E2','#79C8CB','#3FA7AE','#1F838C','#0F5F68','#063E46'],culture:['#FBE8F1','#F4C2D9','#E794BA','#D3619A','#B03779','#821F58','#561039'],nature:['#E8F4E0','#C5E3B5','#96CB84','#61AC59','#378A3E','#1D672C','#0D451C'],living:['#ECEBFA','#CFCBF1','#AAA3E3','#8579D0','#6353B5','#463890','#2C2166'],people:['#E4EEF8','#BED6EE','#90B9E0','#5E97CF','#3375B5','#175692','#0A3866'],split:['#8A4A12','#BE7B36','#E2BB87','#E9E8E2','#9CCDC6','#3F9C93','#0A6860']};

/* ---------- themes: id, icon, colour, markers shown, measures */
P.THEMES=[
 {id:'explore',ic:'map',c:'#1E7A4E',n:['Explore','Explorar'],k:['wonder','farm','mineral','energy','port','airport','science','stadium','festival','park','nature'],m:[]},
 {id:'economy',ic:'gold_',c:'#C98A14',n:['Economy','Economia'],k:['port','airport'],m:['gpc','inc','emp','gdp','gini','sector']},
 {id:'production',ic:'prod',c:'#D0622B',n:['Production','Produção'],k:['mineral','energy'],m:['ipc','ish']},
 {id:'farming',ic:'food',c:'#6C9A22',n:['Farming','Agro'],k:['farm'],m:['akm','apc','ash','crop','pas']},
 {id:'science',ic:'science_',c:'#1F838C',n:['Science','Ciência'],k:['science'],m:['enr','ideb','rnd','deg']},
 {id:'culture',ic:'culture',c:'#C24A88',n:['Culture','Cultura'],k:['wonder','festival','stadium'],m:['cul','mus']},
 {id:'nature',ic:'park',c:'#2E8A45',n:['Nature','Natureza'],k:['park','nature'],m:['nat','nch','time','biome','prot','elev']},
 {id:'living',ic:'home_',c:'#6F62C4',n:['Living','Bem-estar'],k:[],m:['hdi','exp','sew','wat','tra','lit']},
 {id:'people',ic:'pop',c:'#3375B5',n:['People','População'],k:[],m:['dens','grow','med','urb','race']}];
P.theme=id=>P.THEMES.find(t=>t.id===id);

/* ---------- measures. num/den give one figure per municipality and, added up, per state */
P.defineMeasures=()=>{
  const D=P.D,V=D.T,pop=m=>V.p26[m],p22=m=>V.p22[m],one=k=>m=>V[k][m],share=(k,w)=>({num:m=>V[k][m]==null||!w(m)?null:V[k][m]*w(m),den:w}),area=m=>V.km[m];
  const M=P.M={
  gpc:{n:['GDP per person','PIB por habitante'],l:['R$ a year, 2023','R$ por ano, 2023'],d:['GDP of 2023 divided by the people counted in the 2022 census','PIB de 2023 dividido pela população do Censo 2022'],num:m=>V.gdp[m]==null?null:V.gdp[m]*1000,den:p22,f:rs,t:P.tiny,b:[12e3,17e3,25e3,35e3,5e4,8e4],s:'IBGE',sc:1},
  inc:{n:['Income of household heads','Renda dos responsáveis'],l:['R$ a month, 2022','R$ por mês, 2022'],...share('inc',p22),av:1,f:rs,t:P.tiny,b:[1200,1500,1900,2300,2800,3500],s:'IBGE, Census 2022',sc:1},
  emp:{n:['People at work in companies','Pessoas ocupadas em empresas'],l:['Per 100 people, 2024','Por 100 habitantes, 2024'],num:one('emp'),den:pop,k:100,f:v=>P.num(v,1),b:[6,9,13,18,25,35],s:'IBGE, CEMPRE 2024',sc:1},
  gdp:{n:['Total GDP','PIB total'],l:['R$ a year, 2023. Not adjusted for size','R$ por ano, 2023. Sem ajuste por tamanho'],num:m=>V.gdp[m]==null?null:V.gdp[m]*1000,f:v=>'R$ '+P.short(v),t:P.tiny,b:[1e8,2e8,4e8,1e9,3e9,1.5e10],s:'IBGE'},
  gini:{n:['Income inequality','Desigualdade de renda'],l:['Gini index, 2010. Higher is more unequal','Índice de Gini, 2010. Maior é mais desigual'],...share('gini',p22),k:.01,av:1,f:v=>P.fix(v,2),b:[.42,.46,.49,.52,.55,.6],s:'Atlas Brasil',low:1},
  sector:{n:['Main sector','Setor principal'],l:['Largest share of value added, 2021','Maior parte do valor adicionado, 2021'],cat:[['Farming','Agropecuária'],['Industry','Indústria'],['Services','Serviços'],['Government','Administração pública']],c:['#7FA82E','#D0622B','#3375B5','#8A7CC9'],get:m=>{const a=V.va.map(q=>q[m]);return a[0]==null?null:a.indexOf(Math.max(...a))},s:'IBGE'},
  ipc:{n:['Industry per person','Indústria por habitante'],l:['R$ a year, 2021','R$ por ano, 2021'],d:['Value added by industry divided by the people of the 2022 census','Valor adicionado da indústria dividido pela população do Censo 2022'],num:m=>V.va[1][m]==null?null:Math.max(0,V.va[1][m])*1000,den:p22,f:rs,t:P.tiny,b:[500,1000,2e3,4500,1e4,25e3],s:'IBGE',sc:1},
  ish:{n:['Industry share','Peso da indústria'],l:['Of the local economy, 2021','Na economia local, 2021'],num:m=>V.va[1][m]==null?null:Math.max(0,V.va[1][m]),den:m=>V.va.reduce((a,q)=>a+Math.max(0,q[m]||0),0),k:100,f:pc,b:[4,6,10,17,28,42],s:'IBGE'},
  akm:{n:['Farm output per km²','Agro por km²'],l:['R$ thousand a year, 2021','Mil R$ por ano, 2021'],d:['Value added by farming divided by the area','Valor adicionado da agropecuária dividido pela área'],num:one('va0'),den:area,f:v=>'R$ '+P.num(v,v<10?1:0)+T('k',' mil'),t:v=>P.num(v,v<10?1:0),b:[15,40,80,150,250,400],s:'IBGE',sc:1},
  apc:{n:['Farm output per person','Agro por habitante'],l:['R$ a year, 2021','R$ por ano, 2021'],d:['Value added by farming divided by the people of the 2022 census','Valor adicionado da agropecuária dividido pela população do Censo 2022'],num:m=>V.va[0][m]==null?null:V.va[0][m]*1000,den:p22,f:rs,t:P.tiny,b:[800,2e3,4e3,8e3,15e3,35e3],s:'IBGE',sc:1},
  ash:{n:['Farming share','Peso do agro'],l:['Of the local economy, 2021','Na economia local, 2021'],num:one('va0'),den:m=>V.va.reduce((a,q)=>a+Math.max(0,q[m]||0),0),k:100,f:pc,b:[3,8,16,26,38,52],s:'IBGE'},
  crop:{n:['Cropland','Lavouras'],l:['Share of the land, 2025','Parte do território, 2025'],...share('crop',area),f:pc,b:[1,5,14,28,45,65],s:'MapBiomas'},
  pas:{n:['Pasture','Pastagem'],l:['Share of the land, 2025','Parte do território, 2025'],...share('pas',area),f:pc,b:[5,14,25,38,52,68],s:'MapBiomas'},
  enr:{n:['University students','Estudantes universitários'],l:['Per 100 people, 2025','Por 100 habitantes, 2025'],d:['Students enrolled in on-site courses. Distance learning is left out','Matrículas em cursos presenciais. A educação a distância fica de fora'],num:one('enr'),den:pop,k:100,f:v=>P.num(v,1),b:[.01,.5,1.2,2.5,4.5,8],s:'INEP',sc:1},
  ideb:{n:['School quality','Qualidade das escolas'],l:['IDEB 2023, public schools, 0 to 10','IDEB 2023, rede pública, de 0 a 10'],...share('ideb',pop),av:1,f:v=>P.fix(v,1),b:[4.2,4.7,5.1,5.5,5.9,6.3],s:'INEP',sc:1},
  rnd:{n:['Research organisations','Organizações de pesquisa'],l:['Per 100,000 people, 2024','Por 100 mil habitantes, 2024'],d:['Companies and other units in research and development','Empresas e outras unidades de pesquisa e desenvolvimento'],num:one('rnd'),den:pop,k:1e5,f:v=>P.num(v,1),b:[.01,2,4,7,12,20],s:'IBGE, CEMPRE 2024',sc:1},
  deg:{n:['Adults with a degree','Adultos com ensino superior'],l:['Aged 25 and over, 2010','Com 25 anos ou mais, 2010'],...share('deg',p22),av:1,f:pc,b:[2.5,3.5,5,7,10,15],s:'Atlas Brasil',sc:1},
  cul:{n:['Cultural organisations','Organizações culturais'],l:['Per 10,000 people, 2024','Por 10 mil habitantes, 2024'],d:['Companies and other units in 15 classes of cultural activity','Empresas e outras unidades em 15 classes de atividade cultural'],num:one('cul'),den:pop,k:1e4,f:v=>P.num(v,1),b:[.5,1.5,2.5,4,6,10],s:'IBGE, CEMPRE 2024',sc:1},
  mus:{n:['Museums','Museus'],l:['Open, per 100,000 people, 2026','Abertos, por 100 mil habitantes, 2026'],num:one('mus'),den:pop,k:1e5,f:v=>P.num(v,1),b:[.01,2,4,8,14,25],s:'Ibram, MuseusBR',sc:1},
  nat:{n:['Native vegetation','Vegetação nativa'],l:['Share of the land, 2025','Parte do território, 2025'],...share('nat25',area),f:pc,b:[12,22,35,50,68,85],s:'MapBiomas',sc:1},
  nch:{n:['Change since 1985','Mudança desde 1985'],l:['Native vegetation, percentage points','Vegetação nativa, em pontos percentuais'],num:m=>(V.nat25[m]-V.nat85[m])*area(m),den:area,f:v=>(v>0?'+':'')+P.num(v,1),b:[-35,-20,-6,2,6,12],r:'split',s:'MapBiomas',neg:1},
  time:{n:['Land cover over the years','Uso da terra ao longo dos anos'],l:['1985 to 2025','De 1985 a 2025'],time:1,s:'MapBiomas'},
  biome:{n:['Biomes','Biomas'],l:['Brazil has six','O Brasil tem seis'],cat:[['Amazon','Amazônia'],['Caatinga','Caatinga'],['Cerrado','Cerrado'],['Atlantic Forest','Mata Atlântica'],['Pampa','Pampa'],['Pantanal','Pantanal']],c:['#1F7A48','#DE7B3C','#D9A92B','#7DB93C','#B9588C','#2E8DC2'],cell:i=>{const b=D.flags[i]>>2&7;return b?b-1:null},s:'IBGE',words:[[-61.5,-5.2,1.5],[-40.2,-8.8,1.1],[-49.6,-15.2,1.3],[-46.6,-22.6,1],[-55.1,-30.6,1],[-57.0,-18.1,.95]]},
  prot:{n:['Protected land','Áreas protegidas'],l:['Parks, reserves and traditional territories','Parques, reservas e territórios tradicionais'],cat:[['Conservation unit','Unidade de conservação'],['Indigenous land','Terra indígena'],['Both','As duas'],['Quilombola area','Área quilombola']],c:['#2E9A5E','#D9822B','#8A56BE','#2F74BD'],cell:i=>{const a=D.uc[i]!==65535,b=D.ti[i]!==65535;return a&&b?2:b?1:a?0:D.ql[i]!==65535?3:null},s:'MMA, FUNAI, INCRA'},
  elev:{n:['Elevation','Altitude'],l:['Metres above sea level','Metros acima do nível do mar'],b:[60,150,300,500,750,1000],r:'economy',cell:i=>{const v=D.elev[i]*20;return[60,150,300,500,750,1000].filter(q=>v>=q).length},f:v=>P.int(v),s:'NASA, GEBCO'},
  hdi:{n:['Human development','Desenvolvimento humano'],l:['Municipal HDI, 2010','IDHM, 2010'],...share('hdi',p22),k:.001,av:1,f:v=>P.fix(v,3),t:v=>P.fix(v,2),b:[.55,.6,.65,.7,.74,.78],s:'Atlas Brasil',sc:1},
  exp:{n:['Life expectancy','Expectativa de vida'],l:['Years at birth, 2010','Anos ao nascer, 2010'],...share('exp',p22),av:1,f:v=>P.fix(v,1),b:[69.5,71,72.5,74,75.5,76.8],s:'Atlas Brasil',sc:1},
  sew:{n:['Sewer network','Rede de esgoto'],l:['Homes connected, 2022','Domicílios ligados, 2022'],...share('sew',p22),f:pc,b:[3,12,30,50,70,88],s:'IBGE, Census 2022',sc:1},
  wat:{n:['Mains water','Água da rede'],l:['Homes supplied, 2022','Domicílios atendidos, 2022'],...share('wat',p22),f:pc,b:[35,50,62,74,85,94],s:'IBGE, Census 2022',sc:1},
  tra:{n:['Rubbish collection','Coleta de lixo'],l:['Homes served, 2022','Domicílios atendidos, 2022'],...share('tra',p22),f:pc,b:[45,58,70,80,90,97],s:'IBGE, Census 2022',sc:1},
  lit:{n:['Literacy','Alfabetização'],l:['People aged 15 and over, 2022','Pessoas de 15 anos ou mais, 2022'],...share('lit',p22),f:pc,b:[75,80,85,90,94,97],s:'IBGE, Census 2022',sc:1},
  dens:{n:['Population density','Densidade populacional'],l:['People per km², 2026','Habitantes por km², 2026'],num:pop,den:area,f:v=>P.num(v,v<10?1:0),t:P.tiny,b:[2,6,15,30,70,300],s:'IBGE'},
  grow:{n:['Population change','Variação da população'],l:['2022 census to 2026 estimate','Do Censo 2022 à estimativa de 2026'],num:m=>V.p22[m]?V.p26[m]-V.p22[m]:null,den:p22,k:100,f:v=>(v>0?'+':'')+P.num(v,1)+'%',b:[-3,-1,0,2,5,8],r:'split',s:'IBGE',neg:1},
  med:{n:['Median age','Idade mediana'],l:['Years, 2022','Anos, 2022'],...share('med',p22),av:1,f:v=>P.fix(v,1),b:[24,27,30,33,36,39],s:'IBGE, Census 2022'},
  urb:{n:['Urban population','População urbana'],l:['Share of people, 2022','Parte dos habitantes, 2022'],...share('urb',p22),f:pc,b:[30,45,60,72,84,94],s:'IBGE, Census 2022'},
  race:{n:['Largest colour or race group','Maior grupo de cor ou raça'],l:['Self-declared, 2022','Autodeclarada, 2022'],cat:[['White','Branca'],['Black','Preta'],['Asian descent','Amarela'],['Brown (parda)','Parda'],['Indigenous','Indígena']],c:['#3F78C4','#6A3FA0','#C9A21A','#D0702C','#2C8F5B'],get:m=>{const a=V.race.map(q=>q[m]);return a[0]==null?null:a.indexOf(Math.max(...a))},s:'IBGE, Census 2022'}};
  V.va0=V.va[0];
  for(const[id,q]of Object.entries(M)){q.id=id;q.th=(P.THEMES.find(t=>t.m.includes(id))||{}).id;q.ramp=q.c||R[q.r||q.th]||R.people;if(q.num){q.get=m=>{const a=q.num(m);if(a==null||a!==a)return null;const b=q.den?q.den(m):1;return b>0?a/b*(q.k||1):null};q.t=q.t||(v=>q.f(v))}}
};
/* share of Brazil's municipalities that have a lower figure, 0 to 100 */
const SC={};P.scores=id=>{if(SC[id])return SC[id];const q=P.M[id],n=P.D.M,v=new Float64Array(n),ix=[];for(let m=0;m<n;m++){const x=q.get(m);v[m]=x==null?NaN:q.low?-x:x;if(x!=null)ix.push(m)}ix.sort((a,b)=>v[a]-v[b]);const s=new Int16Array(n).fill(-1);for(let i=0;i<ix.length;){let j=i;while(j<ix.length&&v[ix[j]]===v[ix[i]])j++;const p=Math.round(100*((i+j-1)/2)/(ix.length-1));for(let k=i;k<j;k++)s[ix[k]]=p;i=j}return SC[id]=s};
/* one score per theme: the average of its measures' scores, ranked again */
const TS={};P.SCORED=['economy','production','farming','science','culture','nature','living'];
P.themeScores=t=>{if(TS[t])return TS[t];const L=P.theme(t).m.filter(k=>P.M[k].sc).map(P.scores),n=P.D.M,v=new Float64Array(n),ix=[];for(let m=0;m<n;m++){let a=0,c=0;for(const s of L)if(s[m]>=0){a+=s[m];c++}v[m]=c>=Math.ceil(L.length/2)?a/c:NaN;if(v[m]===v[m])ix.push(m)}ix.sort((a,b)=>v[a]-v[b]);const s=new Int16Array(n).fill(-1);ix.forEach((m,i)=>s[m]=Math.round(100*i/(ix.length-1)));return TS[t]=s};
/* states: the same sums over their municipalities */
const ST={};P.stateValues=id=>{if(ST[id])return ST[id];const q=P.M[id],D=P.D,a=new Float64Array(27),b=new Float64Array(27);if(!q.num)return ST[id]=null;for(let m=0;m<D.M;m++){const x=q.num(m);if(x==null||x!==x)continue;const u=D.T.u[m];a[u]+=x;b[u]+=q.den?q.den(m):1}const v=[...a].map((x,i)=>q.den?(b[i]?x/b[i]*(q.k||1):null):x),o=[...v.keys()].sort((i,j)=>(v[j]-v[i])*(q.low?-1:1)),r=[];o.forEach((i,k)=>r[i]=k+1);return ST[id]={v,r,s:r.map(k=>Math.round((27-k)/26*100))}};
P.brazil=id=>{const q=P.M[id];if(!q.num)return null;let a=0,b=0;for(let m=0;m<P.D.M;m++){const x=q.num(m);if(x==null||x!==x)continue;a+=x;b+=q.den?q.den(m):1}return q.den?a/b*(q.k||1):a};
P.binOf=(b,v)=>{let i=0;while(i<b.length&&v>=b[i])i++;return i};
P.S5=[20,40,60,80];P.ramp5=r=>[r[0],r[1],r[2],r[4],r[5]];
})();

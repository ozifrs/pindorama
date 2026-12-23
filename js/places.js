/* Pindorama: what is marked on the map. Every marker gets a hexagon of its own, next to its real position. */
(function(){
'use strict';
const P=window.P=window.P||{},T=P.T;
/* groups of markers, as offered in Explore. k: kinds, in the order of the small buttons */
P.GROUPS=[
 {id:'mar',ic:'unesco',c:'#A8571A',n:['Wonders','Maravilhas'],k:['mon','hist','trad']},
 {id:'nat',ic:'park',c:'#1F7A45',n:['Nature','Natureza'],k:['parq','pico','geo']},
 {id:'sab',ic:'univ',c:'#12707F',n:['Culture and science','Cultura e ciência'],k:['mus','univ','cien','fest']},
 {id:'pro',ic:'basket',c:'#A8456B',n:['Flavours and crafts','Sabores e ofícios'],k:['ig']},
 {id:'ene',ic:'bolt',c:'#8A6300',n:['Energy','Energia'],k:['usi','oil']},
 {id:'min',ic:'mine',c:'#6B4A3A',n:['Mines','Minas'],k:['mina','bar']},
 {id:'tra',ic:'airport',c:'#3D5A99',n:['Travel and sport','Viagem e esporte'],k:['aero','port','est']}];
/* kind: icon, singular, plural */
P.KIND={
 mon:['monument',['Wonder','Maravilha'],['Wonders','Maravilhas']],
 hist:['history',['Historic town','Cidade histórica'],['Historic towns','Cidades históricas']],
 trad:['drum',['Living tradition','Tradição viva'],['Living traditions','Tradições vivas']],
 parq:['park',['National park','Parque nacional'],['National parks','Parques nacionais']],
 pico:['peak',['Peak','Pico'],['Peaks','Picos']],
 geo:['trilobite',['Geological site','Sítio geológico'],['Geological sites','Sítios geológicos']],
 mus:['museum',['Museum','Museu'],['Museums','Museus']],
 univ:['univ',['Public university','Universidade pública'],['Universities','Universidades']],
 cien:['science',['Science','Ciência'],['Science','Ciência']],
 fest:['festival',['Festival','Festa'],['Festivals','Festas']],
 ig:['basket',['Product with a name of its own','Produto com nome próprio'],['Named products','Produtos com nome próprio']],
 usi:['hydro',['Power plant','Usina'],['Power plants','Usinas']],
 oil:['rig',['Oil and gas field','Campo de petróleo e gás'],['Oil and gas','Petróleo e gás']],
 mina:['mine',['Mine','Mina'],['Mines','Minas']],
 bar:['taildam',['Mining dam','Barragem de mineração'],['Mining dams','Barragens de mineração']],
 aero:['airport',['Airport','Aeroporto'],['Airports','Aeroportos']],
 port:['port',['Port','Porto'],['Ports','Portos']],
 est:['stadium',['Stadium','Estádio'],['Stadiums','Estádios']],
 rank:['trophy',['Place in the ranking','Lugar no ranking'],['Ranking','Ranking']],
 prod:['basket',['Product','Produto'],['Products','Produtos']]};
for(const g of P.GROUPS)for(const k of g.k)P.KIND[k][3]=g;
P.KIND.rank[3]=P.KIND.prod[3]=P.GROUPS[3];
P.colour=k=>P.KIND[k][3].c;
const PLANT={hydro:'hydro',pch:'mill',cgh:'turbine',solar:'solar',wind:'wind',thermal:'biomass',fossil:'thermal',nuclear:'nuclear',ethanol:'pump',biodiesel:'pump',refinery:'refinery'};
P.iconOf=s=>{switch(s.k){case'mon':return s.un?'unesco':P.D.icons.g[s.ic]?s.ic:/Ponte/.test(s.n)?'bridge':/Teatro/.test(s.n)?'theatre':/Igreja|Catedral|Basílica|Convento|Mosteiro/.test(s.n)?'church':/Museu|MASP/.test(s.n)?'museum':/Mercado|Ver-o-Peso/.test(s.n)?'basket':'monument';case'usi':return PLANT[s.t]||'hydro';case'mina':{const r=P.RES&&P.RES[P.oreOf(s.t)];return r?r.ic:'mine'}case'oil':return s.t==='gas'?'gas':'rig';
 case'fest':return/Boi|Bumba/.test(s.n)?'mask':/Peão|Vaquej/.test(s.n)?'bull':/Junin|São João/.test(s.n)?'campfire':/Rosário|Cong|Marac|Frevo|Carnaval/.test(s.n)?'drum':/Círio|Sírio|Procis|Semana/.test(s.n)?'faith':'festival';case'trad':case'ig':return P.D.icons.g[s.ic]?s.ic:P.KIND[s.k][0];case'cien':return/bservat|Radiotel/.test(s.n+s.kd)?'telescope':/Lançamento|Espaciais|INPE/.test(s.n)?'rocket':'science';case'prod':return s.ic}return P.KIND[s.k][0]};
P.siteName=s=>T(s.ne||s.n,s.n);
/* one line under the name: what it is */
P.siteKind=s=>{const k=P.KIND[s.k][1];if(s.k==='ig')return T(s.e_,s.p);if(s.k==='usi'){const r=P.RES&&P.RES[P.plantOf(s)];return r?P.resName(r):T('Oil refinery','Refinaria de petróleo')}if(s.k==='mina'){const r=P.RES&&P.RES[P.oreOf(s.t)];return T('Mine','Mina')+(r?': '+P.resName(r).toLowerCase():'')}if(s.k==='oil')return s.t==='gas'?T('Gas field','Campo de gás'):T('Oil field','Campo de petróleo');return T(k[0],k[1])};
/* short names for the map */
const SHORT={'Palácio do Congresso Nacional':['Congress','Congresso'],'Pão de Açúcar e paisagens cariocas':['Sugarloaf','Pão de Açúcar'],'Síncrotron Sirius (CNPEM)':['Sirius','Sirius'],'Terminal Marítimo de Ponta da Madeira':['Ponta da Madeira','Ponta da Madeira'],'Governador Bento Munhoz da Rocha Netto':['Foz do Areia','Foz do Areia'],'Governador Ney Aminthas de Barros Braga':['Segredo','Segredo'],'Governador José Richa':['Salto Caxias','Salto Caxias'],'Theodomiro Carneiro Santiago':['Emborcação','Emborcação'],'Luís Eduardo Magalhães':['Lajeado','Lajeado'],'Governador Jayme Canet Junior':['Mauá','Mauá'],'Governador Pedro Viriato Parigot de Souza':['Capivari-Cachoeira','Capivari-Cachoeira'],'Luiz Gonzaga':['Itaparica','Itaparica']};
P.shortName=s=>{let n=P.siteName(s);if(s.short)n=s.short;const q=SHORT[s.n];if(q)n=T(q[0],q[1]);if(s.k==='aero')n=s.ia||P.D.T.n[s.m];if(s.k==='univ')n=s.ac||n;n=n.replace(/ \(.*?\)/g,'').replace(/^(Parque Nacional|Reserva|Monumento) (Marinho )?(da |do |de |das |dos )?/,'').replace(/ National Park$/,'').replace(/^(Catedral|Igreja|Basílica) (Matriz )?(Metropolitana )?(de |da |do )/,'').replace(/^Estádio /,'').replace(/^Porto (de |do |da )/,'').replace(/^(Parques eólicos|Usinas solares|Micro-hidrelétricas|Térmicas a biomassa|Geradores|Barragem|Wind farms|Solar plants|Micro hydro plants|Biomass plants|Generators) (de |of )/,'').replace(/^Mina (de |da |do )?/,'');return n.length>28?n.slice(0,27).trim()+'…':n};

let NEXT=0;
/* sites become marks: those of one kind close together share one */
const join={mus:9,bar:3,geo:1.6,mina:1.6,usi:2.2,ig:.8,hist:0,parq:0,pico:0,trad:.8,mon:.6,univ:2.5,est:1.2};
const add=(D,S)=>{
  const V=D.T,G=[],at=new Map(),key=s=>s.k+':'+s.m;
  for(const s of S){s.i=NEXT++;D.sites.push(s);for(const m of new Set([s.m,...(s.ms||[])]))if(m!=null&&m>=0){let a=D.siteOf.get(m);if(!a)D.siteOf.set(m,a=[]);a.push(s)}}
  for(const s of [...S].sort((a,b)=>b.pr-a.pr||(b.v||0)-(a.v||0))){const k=key(s),L=at.get(k)||[],r=join[s.k]==null?1.2:join[s.k];if(!at.has(k))at.set(k,L);const g=r&&L.find(q=>!!q.small===!!s.x_&&(s.k!=='usi'||q.L[0].t===s.t)&&(s.k!=='mina'||q.L[0].t===s.t)&&Math.hypot(q.x-s.x,q.z-s.z)<r);if(g)g.L.push(s);else{const n={k:s.k,m:s.m,x:s.x,z:s.z,L:[s],pr:s.pr,...(s.x_?{small:1}:{})};L.push(n);G.push(n)}}
  for(const g of G){const s=g.L[0];if(s.k==='mus'||s.k==='bar'||s.k==='geo'||s.st==='listed'||s.k==='ig')g.q=1}
  const far=D.seatAt,free=(x,z,m,wet,r)=>{let b=-1,bd=1e9;const c0=P.cellAt(x,z),R0=c0>>9,C0=c0&511;for(let dr=-r;dr<=r;dr++)for(let dc=-r;dc<=r;dc++){const rr=R0+dr,cc=C0+dc;if(rr<0||rr>511||cc<0||cc>511)continue;const c=rr*512+cc,o=D.own[c];if(o>=D.M&&!wet||far.has(c)||D.siteAt.has(c))continue;const p=P.centre(c),d=Math.hypot(p[0]-x,p[1]-z)+(o===m||wet?0:1.5);if(d<bd){bd=d;b=c}}return b};
  G.sort((a,b)=>b.pr-a.pr||(a.q||0)-(b.q||0));
  G.forEach(g=>{g.i=D.marks.length;D.marks.push(g);const s=g.L[0];for(const q of g.L)q.g=g;
    if(s.k==='mus'||s.st==='listed'||s.k==='bar'||s.k==='geo'||s.x_||s.k==='usi'&&g.pr<1){g.c=P.cellAt(g.x,g.z);if(!D.siteAt.has(g.c)&&!far.has(g.c))D.siteAt.set(g.c,g);g.sp=null;g.sc=1;return}
    if(s.k==='hist'||s.k==='trad'||s.k==='ig'){g.seat=1;g.c=V.cell[g.m];const c=g.c>=0?P.centre(g.c):[V.cx[g.m],V.cz[g.m]];g.x=c[0];g.z=c[1];g.sp=null;g.sc=1;return}
    g.c=s.c!=null&&!far.has(s.c)&&!D.siteAt.has(s.c)?s.c:free(g.x,g.z,g.m,s.k==='oil'||s.k==='port'||s.k==='parq'||s.n==='Atol das Rocas',4);if(g.c<0)g.c=free(g.x,g.z,g.m,true,8);if(g.c<0)g.c=P.cellAt(g.x,g.z);D.siteAt.set(g.c,g);const p=P.centre(g.c);g.x=p[0];g.z=p[1];g.sp=s.sp||null;g.sc=1});
  for(const g of G){const l=D.marksOf.get(g.m);if(l)l.push(g);else D.marksOf.set(g.m,[g])}for(const s of S){const l=D.sitesOf.get(s.m);if(l)l.push(s);else D.sitesOf.set(s.m,[s])}
};
P.places=(D,R)=>{
  const L=R.places,V=D.T;D.marks=[];D.marksOf=new Map();D.sitesOf=new Map();D.caps_=[];D.people=[];
  const S=L.sites.map(s=>({...s}));D.old=new Set(S.filter(s=>s.k==='hist').map(s=>s.m));
  for(const s of S)if(s.pr==null)s.pr=s.k==='hist'?1:0;
  add(D,S);
  P.markName=g=>g.L.length===1?P.siteName(g.L[0]):T(P.KIND[g.k][2][0]+' of '+V.n[g.m],P.KIND[g.k][2][1]+' de '+V.n[g.m]);
  P.markShort=g=>g.L.length===1||g.L[0].pr>1?P.shortName(g.L[0]):T(P.KIND[g.k][2][0],P.KIND[g.k][2][1]);
  /* routes: lines come as steps of a twentieth of a unit */
  D.routes=L.routes;for(const r of D.routes){const l=r.line||[],pts=[];if(l.length){let x=l[0],z=l[1];pts.push([x/20,z/20]);for(let i=2;i<l.length;i+=2){x+=l[i];z+=l[i+1];pts.push([x/20,z/20])}}r.pts=pts}
  D.routesOf=m=>D.routes.filter(r=>r.stops.some(s=>s.m===m));
};
/* the official registers, by columns: museums, mines, dams, power plants, geological sites, oil fields */
P.register=(D,J)=>{const S=[];for(const k in J){const q=J[k],n=q._,L=Array.from({length:n},()=>({k,s:q._s}));for(const c in q){if(c[0]==='_')continue;const v=q[c];if(c.endsWith('?')){const f=c.slice(0,-1),w=typeof v[1]==='string'?v[1].split('|'):v[1];let p=0;v[0].forEach((d,i)=>{p+=d;L[p][f]=w[i]})}else{const w=typeof v==='string'?v.split('|'):v;for(let i=0;i<n;i++)L[i][c]=c==='x'||c==='z'?w[i]/100:w[i]}}
    for(const s of L){if(s.pr==null)s.pr=k==='usi'?s.t==='hydro'?s.v>=3e3?3:s.v>=1e3?2:s.v>=300?1:0:s.t==='wind'||s.t==='solar'?s.v>=1500?2:s.v>=500?1:0:s.t==='fossil'?s.v>=900?2:s.v>=350?1:0:s.t==='thermal'?s.v>=250?1:0:s.t==='ethanol'?s.pd>=5e3?1:0:s.t==='refinery'?1:0:0;if(k==='usi'){if(s.t==='hydro'||s.t==='nuclear')s.sp=s.n==='Itaipu'?'itaipu':s.t==='nuclear'?'nuclear':s.v>=300?'hydro':null;else if(s.pr>0)s.sp={wind:'wind',solar:'solar',fossil:'thermal',thermal:'usina',ethanol:'usina',refinery:'usina'}[s.t]||null;if((s.v||0)<30&&!['ethanol','biodiesel','refinery'].includes(s.t))s.x_=1}S.push(s)}}
  add(D,S)};
})();

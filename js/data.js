/* Pindorama: loads the data files and gives the rest of the app one object, D. What the first view needs comes first; the rest follows by itself or when a page asks for it. */
(function(){
'use strict';
const P=window.P=window.P||{};
const FILES={world:['data/world.json',554],towns:['data/towns.json',1220],states:['data/states.json',10],lines:['data/lines.json',280],places:['data/places.json',230],src:['data/sources.json',22],icons:['data/icons.json',394],
  sprites:['art/sprites.json',5],ground:['art/ground.webp',942],atlas:['art/sprites.webp',730],relief:['art/relief.webp',208],field:['art/field.png',326],ctx:['art/ctx.webp',55]};

/* one small raw-deflate decoder, for browsers without DecompressionStream('deflate-raw') */
function inflate(src,size){
  const out=new Uint8Array(size),LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],
    DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DX=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],OR=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
  let ip=0,op=0,bb=0,bc=0;
  const bits=n=>{while(bc<n){bb|=src[ip++]<<bc;bc+=8}const v=bb&((1<<n)-1);bb>>>=n;bc-=n;return v};
  const tree=l=>{const c=new Uint16Array(16),o=new Uint16Array(16),s=new Uint16Array(l.length);for(const x of l)c[x]++;c[0]=0;for(let i=1;i<16;i++)o[i]=o[i-1]+c[i-1];l.forEach((x,i)=>{if(x)s[o[x]++]=i});return{c,s}};
  const sym=t=>{let code=0,first=0,ix=0;for(let i=1;i<16;i++){code|=bits(1);const n=t.c[i];if(code-n<first)return t.s[ix+(code-first)];ix+=n;first=(first+n)<<1;code<<=1}throw Error('inflate')};
  for(let last=0;!last;){
    last=bits(1);const type=bits(2);
    if(type===0){bb=bc=0;const n=src[ip]|src[ip+1]<<8;ip+=4;out.set(src.subarray(ip,ip+n),op);ip+=n;op+=n;continue}
    let lt,dt;
    if(type===1){const l=[];for(let i=0;i<288;i++)l.push(i<144?8:i<256?9:i<280?7:8);lt=tree(l);dt=tree(Array(30).fill(5))}
    else{const hl=bits(5)+257,hd=bits(5)+1,hc=bits(4)+4,cl=Array(19).fill(0);for(let i=0;i<hc;i++)cl[OR[i]]=bits(3);const ct=tree(cl),l=[];
      while(l.length<hl+hd){const s=sym(ct);if(s<16)l.push(s);else if(s===16){const p=l[l.length-1];for(let n=3+bits(2);n--;)l.push(p)}else for(let n=s===17?3+bits(3):11+bits(7);n--;)l.push(0)}
      lt=tree(l.slice(0,hl));dt=tree(l.slice(hl))}
    for(;;){const s=sym(lt);if(s<256)out[op++]=s;else if(s===256)break;else{const n=LB[s-257]+bits(LX[s-257]),q=sym(dt),d=DB[q]+bits(DX[q]);for(let i=0;i<n;i++,op++)out[op]=out[op-d]}}
  }
  return out;
}
async function unpack(b64,size){
  const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  try{const r=new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')));return new Uint8Array(await r.arrayBuffer())}catch(e){return inflate(u,size)}
}
const image=blob=>new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(blob);i.onload=()=>{ok(i)};i.onerror=()=>no(Error('An image of the map could not be read.'));i.src=u});

/* some files are one packed text */
const text=u=>new TextDecoder().decode(u),open=async J=>J.z?JSON.parse(text(await unpack(J.z[1],J.z[0]))):J,un=a=>unpack(a[1],a[0]);
/* fetch everything the first view needs; progress(kbDone,kbTotal) */
/* what arrived stays here, so that a second try asks only for the rest */
const raw={},got={};
P.load=async function(progress){
  const total=Object.values(FILES).reduce((a,f)=>a+f[1],0),ctl=new Set();let alive=Date.now();
  const tell=()=>{alive=Date.now();progress(Math.min(total,Object.values(got).reduce((a,b)=>a+b,0)),total)};
  /* half a minute without a single byte: the connection died without a word, so ask again */
  const dog=setInterval(()=>{if(Date.now()-alive>30000){alive=Date.now();for(const c of ctl)c.abort()}},2000);
  try{await Promise.all(Object.entries(FILES).map(async([k,[url,kb]])=>{
    for(let t=0;!raw[k];t++){const c=new AbortController();ctl.add(c);
      try{const r=await fetch(url,{signal:c.signal,cache:t?'reload':'default'});if(!r.ok)throw Error(r.status);const parts=[];let n=0;
        if(r.body&&r.body.getReader){const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;got[k]=Math.min(kb,n/1024);tell()}}
        else parts.push(await r.arrayBuffer());
        const b=new Blob(parts,{type:/webp$/.test(url)?'image/webp':/png$/.test(url)?'image/png':'application/json'});
        raw[k]=/\.json$/.test(url)?await open(JSON.parse(await b.text())):await image(b);got[k]=kb;tell()}
      catch(e){got[k]=0;if(t>2)throw Object.assign(Error('Could not load '+url+' ('+e.message+').'),{net:1});await new Promise(z=>setTimeout(z,700*(t+1)))}
      finally{ctl.delete(c)}}
  }))}finally{clearInterval(dog)}
  return build(raw);
};

async function build(R){
  const N=512*512,W=R.world,D=P.D={N,cols:512,rows:512,S:W.S,x0:W.x0,y0:W.y0,epochs:W.epochs,ground:W.ground,biomes:W.biomes,ucn:W.ucn,tin:W.tin,qln:W.qln,src:R.src,img:{ground:R.ground,atlas:R.atlas,relief:R.relief,field:R.field,ctx:R.ctx},sprites:R.sprites,icons:R.icons,lines:R.lines};
  const u16=a=>new Uint16Array(a.buffer,a.byteOffset,a.byteLength>>1);
  const [own,flags,elev,etop,cd,expl,uc,ti,ql,tw,...vis]=await Promise.all([unpack(W.own,2*N),unpack(W.flags,N),unpack(W.elev,N),unpack(W.etop,N),unpack(W.cd,N),unpack(W.expl,N),unpack(W.uc,2*N),unpack(W.ti,2*N),unpack(W.ql,2*N),un(R.towns.data),...W.vis.map(v=>unpack(v,N))]);
  Object.assign(D,{own:u16(own),flags,elev,etop,cd:new Int8Array(cd.buffer,cd.byteOffset,N),expl,uc:u16(uc),ti:u16(ti),ql:u16(ql)});
  const V=[];V[8]=vis[0];for(let k=1;k<9;k++){const a=V[9-k],b=vis[k],c=new Uint8Array(N);for(let i=0;i<N;i++)c[i]=a[i]^b[i];V[8-k]=c}D.vis=V;
  /* municipalities: a table kept by column, one to four bytes a number */
  const K=R.towns,nm=K.n.split('|'),n=D.M=nm.length,T=D.T={n:nm,dem:K.dem.split('|')};let p=0;
  for(const[k,j,b,dec,lo,nul]of K.cols){const v=Array(n),d=10**dec,top=256**b-1;for(let m=0;m<n;m++){let x=0,q=1;for(let s=0;s<b;s++,q*=256)x+=tw[p+s*n+m]*q;v[m]=nul&&x===top?null:dec?Math.round(x+lo)/d:x+lo}p+=b*n;if(j<0)T[k]=v;else(T[k]||(T[k]=[]))[j]=v}
  D.uf=K.uf_names;D.states=R.states.states;D.nation=R.states.national;D.state=Object.fromEntries(D.states.map((s,i)=>[s.uf,Object.assign(s,{i})]));
  /* a state plays the part a region has elsewhere */
  T.me=T.u;D.reg={me:D.uf.map(u=>D.state[u].name),im:K.im,it:K.it};
  /* every town stands on a hexagon: that of its seat or the nearest one of its own; 120 towns smaller than a hexagon borrow one from the neighbour around them */
  const O=D.own,cn=new Int32Array(n),seats=new Set(T.cell.filter(c=>c>=0));for(let i=0;i<N;i++)if(O[i]<n)cn[O[i]]++;
  const close=(m,ok)=>{const c0=P.cellAt(T.x[m],T.z[m]),R=c0>>9,C=c0&511;let b=-1,bd=1e9;for(let r=Math.max(0,R-8);r<=Math.min(511,R+8);r++)for(let c=Math.max(0,C-8);c<=Math.min(511,C+8);c++){const i=r*512+c;if(seats.has(i)||!ok(i))continue;const q=P.centre(i),d=Math.hypot(q[0]-T.x[m],q[1]-T.z[m]);if(d<bd){bd=d;b=i}}return b};
  for(let m=0;m<n;m++)if(T.cell[m]<0){let c=cn[m]?close(m,i=>O[i]===m):-1;if(c<0){c=close(m,i=>O[i]<n&&T.u[O[i]]===T.u[m]&&cn[O[i]]>1);if(c>=0){cn[O[c]]--;O[c]=m;cn[m]++}}if(c>=0){T.cell[m]=c;seats.add(c)}}
  D.cities=[...Array(n).keys()].filter(m=>T.cell[m]>=0).sort((a,b)=>T.p26[b]-T.p26[a]);
  T.cx=T.cell.map((c,i)=>c<0?T.x[i]:P.centre(c)[0]);T.cz=T.cell.map((c,i)=>c<0?T.z[i]:P.centre(c)[1]);D.seatAt=D.cityAt=new Map(D.cities.map(m=>[T.cell[m],m]));
  D.byPop=[...Array(n).keys()].sort((a,b)=>T.p26[b]-T.p26[a]);D.rankOf=new Int32Array(n);D.byPop.forEach((m,i)=>D.rankOf[m]=i+1);D.caps=new Map(D.states.filter(s=>s.cap!=null).map(s=>[s.cap,s]));D.byCode=new Map(T.code.map((c,i)=>[c,i]));
  D.cells=new Int32Array(n);D.stateOf=new Uint8Array(N).fill(255);D.pop=new Uint32Array(N);D.biome=new Uint8Array(N);for(let i=0;i<N;i++){D.biome[i]=D.flags[i]>>2&7;if(D.own[i]<n){D.stateOf[i]=T.u[D.own[i]];D.cells[D.own[i]]++}}
  D.sum=n;D.isl=R.places.isl;D.old2=R.places.old2||'';D.smallAt=new Map();D.districts=[];D.villages=[];D.districtsOf=Array.from({length:n},()=>[]);D.villagesOf=Array.from({length:n},()=>[]);
  D.siteAt=new Map();D.siteOf=new Map();D.sites=[];if(P.places)P.places(D,R);
  return D;
}
/* numbers of variable length: seven bits a byte, the highest one says that more follow */
P.reader=u=>{let p=0;const f=()=>{let v=0,k=1;for(;;){const b=u[p++];v+=(b&127)*k;if(b<128)return v;k*=128}};f.end=()=>p>=u.length;return f};
const get=async f=>{let r;for(let t=0;;t++){try{r=await fetch('data/'+f);if(!r.ok)throw Error(r.status);return open(await r.json())}catch(e){if(t>1)throw e;await new Promise(z=>setTimeout(z,600*(t+1)))}}};
/* files that come after the first view. Each is asked for once; the promise is kept, and forgotten when it fails so that it can be asked for again */
const jobs={},later=(k,f)=>P[k]=()=>jobs[k]||(jobs[k]=f().catch(e=>{delete jobs[k];throw e}));
/* farm output, mines, caves; and the official registers of places: museums, plants, mines, dams, geological sites */
later('more',async()=>{const D=P.D,[K,J]=await Promise.all([get('riches.json'),get('reg.json')]);for(const k of['fs','fv','mc','ms','mm','cav','arc'])K[k]={bytes:await un(K[k])};P.riches(D,{riches:K});P.register(D,J);P.lateRiches();return D.more=true});
/* by hexagon: people, income, climate, basins, exploration permits; and the names of what the country protects */
later('deep',async()=>{
  const J=await get('deep.json'),D=P.D,M=D.M,[pp,inc,c1,c2,zone,pc,pm,her]=await Promise.all([J.pop,J.inc,...J.clm,J.zone,J.per.c,J.per.m,J.her].map(un)),X={inc,zone,per:{},her:text(her).split('\n'),clm:[]};
  for(let i=0;i<D.N;i++){const v=pp[i]|pp[D.N+i]<<8;D.pop[i]=v<=50000?v:50000+(v-50000)*100}
  /* temperature (fifths of a degree above 8) and rainfall (steps of 20 mm), written as steps from one Brazilian hexagon to the next */
  for(const u of[c1,c2]){const v=new Uint8Array(D.N);let p=0,q=0;for(let i=0;i<D.N;i++)if(D.own[i]<M)v[i]=q=q+u[p++]&255;X.clm.push(v)}
  const a=P.reader(pc),b=P.reader(pm);J.per.k.forEach((k,i)=>{const cells=[],v=new Float32Array(M);let p=0;for(let n=a();n--;)cells.push(p+=a());p=0;for(let n=b();n--;){p+=b();v[p]=b()/10}X.per[k]={pe:J.per.s[i][0],rq:J.per.s[i][1],km:J.per.s[i][2],cells,v,o:[...v.keys()].filter(m=>v[m]>0).sort((x,y)=>v[y]-v[x])}});
  return D.deep=X});
/* addresses of the census in each hexagon, and where the water of each hexagon goes */
later('hexa',async()=>{
  const J=await get('hexa.json'),D=P.D,N=D.N,F=J.flow,X={adr:[]},[n,d,l,r,o,...adr]=await Promise.all([F.n,F.d,F.l,F.r,F.o,...J.adr].map(un));
  for(const u of adr){const f=P.reader(u),v=new Uint32Array(N);let p=0;while(!f.end()){p+=f();v[p]=f()}X.adr.push(v)}
  const f=P.reader(n),nx=new Int32Array(N).fill(-2),ln=new Float32Array(N),rid=new Uint16Array(N),ex=new Float32Array(N),ez=new Float32Array(N),k=o.length,sg=v=>v>127?v-256:v;let i=0;
  for(let q=0;q<k;q++){i+=f();const dr=sg(d[q]),dc=sg(d[k+q]);nx[i]=dr===127?-1:i+dr*512+dc;ln[i]=(l[q]|l[k+q]<<8)/4;rid[i]=r[q]|r[k+q]<<8;const c=P.centre(i);ex[i]=c[0]+((o[q]&15)-7.5)/7.5;ez[i]=c[1]+((o[q]>>4)-7.5)/7.5}
  X.flow={nx,ln,rid,ex,ez,names:[null,...F.names.split('|')]};return D.hexa=X});
/* every mining title with its holder: number, year, kind, mineral, holder, hectares; then the hexagons each one touches */
later('titles',async()=>{
  const I=await get('titles.json'),D=P.D,[tn,tt,th,tw]=await Promise.all([I.n,I.t,I.h,I.w].map(un)),n=I.c,names=text(tn).split('\n'),w=P.reader(th),g=P.reader(tw),t=[],at=new Map();let c0=0;
  for(let i=0;i<n;i++){const h=tt[5*n+i]|tt[6*n+i]<<8,o={no:tt[i]|tt[n+i]<<8|tt[2*n+i]<<16,y:1900+tt[3*n+i],f:tt[4*n+i]>>6,k:I.k[tt[4*n+i]&63]||null,h:h===65535?null:names[h],ha:(tt[7*n+i]|tt[8*n+i]<<8|tt[9*n+i]<<16)/10,L:[]};let p=c0;for(let k=w(),j=0;j<k;j++){p+=w();if(!j)c0=p;const s=g()/100;o.L.push([p,s]);const l=at.get(p);if(l)l.push([o,s]);else at.set(p,[[o,s]])}t.push(o)}
  return D.titles={tit:t,titAt:at}});
/* districts and villages with their people */
later('small',async()=>{
  const J=await get('villages.json'),D=P.D;
  for(const[k,t]of[['d','districts'],['v','villages']]){const[nn,b]=await Promise.all([un(J[k].n),un(J[k].b)]),c=J[k].c,N=text(nn).split('|');D[t]=N.map((n,i)=>({i,n,m:b[i]|b[c+i]<<8,p:b[2*c+i]|b[3*c+i]<<8|b[4*c+i]<<16,x:((b[5*c+i]|b[6*c+i]<<8)-2000)/20,z:((b[7*c+i]|b[8*c+i]<<8)-2000)/20,t:k}));for(const q of D[t])D[t+'Of'][q.m].push(q)}
  for(const d of[...D.districts,...D.villages]){const c=P.cellAt(d.x,d.z);if(c<0||D.seatAt.has(c))continue;let a=D.smallAt.get(c);if(!a)D.smallAt.set(c,a=[]);a.push(d)}return true});
/* geometry on the grid: 1 world unit = centre to corner of a hexagon */
const Q=Math.sqrt(3);
P.centre=i=>{const r=i>>9,c=i&511;return[Q*(c+.5*(r&1)),1.5*r]};
P.cellAt=(x,z)=>{const q=Q/3*x-z/3,r=2/3*z,s=-q-r;let a=Math.round(q),b=Math.round(r),c=Math.round(s);const da=Math.abs(a-q),db=Math.abs(b-r),dc=Math.abs(c-s);if(da>db&&da>dc)a=-b-c;else if(db>dc)b=-a-c;const col=a+((b-(b&1))>>1);return col<0||col>511||b<0||b>511?-1:b*512+col};
P.nb=(i,k)=>{const r=i>>9,c=i&511,o=r&1;const cc=k===0?c+1:k===3?c-1:(k===1||k===5)?c+o:c+o-1,rr=k===0||k===3?r:k<3?r+1:r-1;return cc<0||cc>511||rr<0||rr>511?-1:rr*512+cc};
/* longitude and latitude of a world point (inverse of IBGE's Albers projection, on the GRS80 ellipsoid) */
P.lonlat=(x,z)=>{const D=P.D,a=6378137,f=1/298.257222101,e2=2*f-f*f,e=Math.sqrt(e2),rad=Math.PI/180,X=D.x0+x*D.S-5e6,Y=D.y0-z*D.S-1e7;
  const q=p=>{const s=Math.sin(p);return(1-e2)*(s/(1-e2*s*s)-Math.log((1-e*s)/(1+e*s))/(2*e))},m=p=>{const s=Math.sin(p);return Math.cos(p)/Math.sqrt(1-e2*s*s)};
  const p1=-2*rad,p2=-22*rad,p0=-12*rad,n=(m(p1)**2-m(p2)**2)/(q(p2)-q(p1)),C=m(p1)**2+n*q(p1),r0=a*Math.sqrt(C-n*q(p0))/n,sg=Math.sign(n),rh=Math.hypot(X,r0-Y),th=Math.atan2(sg*X,sg*(r0-Y)),qq=(C-(rh*n/a)**2)/n;
  let p=Math.asin(qq/2);for(let i=0;i<6;i++){const s=Math.sin(p);p+=(1-e2*s*s)**2/(2*Math.cos(p))*(qq/(1-e2)-s/(1-e2*s*s)+Math.log((1-e*s)/(1+e*s))/(2*e))}
  return[-54+th/n/rad,p/rad]};
P.fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
})();

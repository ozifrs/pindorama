/* Pindorama: loads the data files and gives the rest of the app one object, D. */
(function(){
'use strict';
const P=window.P=window.P||{};
const FILES={world:['data/world.json',553],towns:['data/towns.json',1436],states:['data/states.json',10],lines:['data/lines.json',204],sites:['data/sites.json',230],src:['data/sources.json',17],icons:['data/icons.json',122],
  sprites:['art/sprites.json',5],ground:['art/ground.webp',942],atlas:['art/sprites.webp',730],relief:['art/relief.webp',207],field:['art/field.png',326],ctx:['art/ctx.webp',55]};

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

/* fetch everything; progress(kbDone,kbTotal) */
P.load=async function(progress){
  const total=Object.values(FILES).reduce((a,f)=>a+f[1],0),got={},raw={};
  const tell=()=>progress(Math.min(total,Object.values(got).reduce((a,b)=>a+b,0)),total);
  await Promise.all(Object.entries(FILES).map(async([k,[url,kb]])=>{
    let r;for(let t=0;;t++){try{r=await fetch(url);if(!r.ok)throw Error(r.status);break}catch(e){if(t>1)throw Error('Could not load '+url+' ('+e.message+').');await new Promise(z=>setTimeout(z,500*(t+1)))}}
    const parts=[];let n=0;
    if(r.body&&r.body.getReader){const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;got[k]=Math.min(kb,n/1024);tell()}}
    else parts.push(await r.arrayBuffer());
    got[k]=kb;tell();const b=new Blob(parts,{type:/webp$/.test(url)?'image/webp':/png$/.test(url)?'image/png':'application/json'});
    raw[k]=/\.json$/.test(url)?JSON.parse(await b.text()):await image(b);
  }));
  return build(raw);
};

async function build(R){
  const N=512*512,W=R.world,D=P.D={N,cols:512,rows:512,S:W.S,x0:W.x0,y0:W.y0,epochs:W.epochs,ground:W.ground,biomes:W.biomes,ucn:W.ucn,tin:W.tin,qln:W.qln,src:R.src,img:{ground:R.ground,atlas:R.atlas,relief:R.relief,field:R.field,ctx:R.ctx},sprites:R.sprites,icons:R.icons,lines:R.lines};
  const u16=a=>new Uint16Array(a.buffer,a.byteOffset,a.byteLength>>1);
  const [own,flags,elev,etop,cd,expl,uc,ti,ql,...vis]=await Promise.all([unpack(W.own,2*N),unpack(W.flags,N),unpack(W.elev,N),unpack(W.etop,N),unpack(W.cd,N),unpack(W.expl,N),unpack(W.uc,2*N),unpack(W.ti,2*N),unpack(W.ql,2*N),...W.vis.map(v=>unpack(v,N))]);
  Object.assign(D,{own:u16(own),flags,elev,etop,cd:new Int8Array(cd.buffer,cd.byteOffset,N),expl,uc:u16(uc),ti:u16(ti),ql:u16(ql)});
  const V=[];V[8]=vis[0];for(let k=1;k<9;k++){const a=V[9-k],b=vis[k],c=new Uint8Array(N);for(let i=0;i<N;i++)c[i]=a[i]^b[i];V[8-k]=c}D.vis=V;
  /* municipalities */
  const T=D.T=R.towns,n=D.M=T.code.length;T.n5=T.n;D.uf=T.uf_names;D.states=R.states.states;D.nation=R.states.national;D.state=Object.fromEntries(D.states.map((s,i)=>[s.uf,Object.assign(s,{i})]));
  D.cities=[];for(let m=0;m<n;m++)if(T.p26[m]>=6000&&T.cell[m]>=0)D.cities.push(m);D.cities.sort((a,b)=>T.p26[b]-T.p26[a]);
  T.cx=T.cell.map((c,i)=>c<0?T.x[i]:P.centre(c)[0]);T.cz=T.cell.map((c,i)=>c<0?T.z[i]:P.centre(c)[1]);D.cityAt=new Map(D.cities.map(m=>[T.cell[m],m]));D.rankOf=new Int32Array(n);[...Array(n).keys()].sort((a,b)=>T.p26[b]-T.p26[a]).forEach((m,i)=>D.rankOf[m]=i+1);
  D.caps=new Map(D.states.filter(s=>s.cap!=null).map(s=>[s.cap,s]));D.byCode=new Map(T.code.map((c,i)=>[c,i]));
  /* markers */
  const S=R.sites;D.sites=S.sites;D.farm=S.farm;D.minerals=S.minerals;D.energy=S.energy;D.energyFull=S.energyfull;D.uniLeft=S.unileft;D.hist=new Set(S.hist);D.isl=S.isl;D.siteAt=new Map();D.siteOf=new Map();
  D.sites.forEach((s,i)=>{s.i=i;if(s.c!=null)D.siteAt.set(s.c,s);for(const m of new Set([s.m,...(s.ms||[])]))if(m!=null&&m>=0){let a=D.siteOf.get(m);if(!a)D.siteOf.set(m,a=[]);a.push(s)}});
  D.ranks=new Map();const put=(m,o)=>{let a=D.ranks.get(m);if(!a)D.ranks.set(m,a=[]);a.push(o)};
  D.farm.forEach(f=>f.top.forEach(([m,v],i)=>put(m,{f,r:i+1,v})));for(const a of D.ranks.values())a.sort((x,y)=>x.r-y.r);
  D.stateOf=new Uint8Array(N).fill(255);for(let i=0;i<N;i++)if(D.own[i]<n)D.stateOf[i]=T.u[D.own[i]];
  return D;
}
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

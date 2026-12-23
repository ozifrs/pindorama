/* Pindorama: start-up, camera, touch, mouse and keyboard, links and memory. */
(function(){
'use strict';
const P=window.P,UI=P.UI,T=P.T,$=s=>document.querySelector(s),clamp=P.clamp,calm=matchMedia('(prefers-reduced-motion:reduce)');
const A=P.app={theme:'explore',meas:null,mode:'value',area:'city',names:1,off:{},list:null,last:{},playing:false,inset:{t:66,b:80,l:0,r:0}};
let map,lab,D,raf=0,busy=false,fly=null,vel=null,ready=false;const down=new Map();
const ask=()=>{if(!raf&&ready)raf=requestAnimationFrame(frame)};A.touch=ask;

/* ------------------------------------------------ one frame, drawn only when something changed */
function frame(t){
  raf=0;if(!ready||document.hidden)return;let mv=down.size>0;
  if(fly){const k=clamp((t-fly.t)/fly.ms,0,1),e=k<.5?4*k*k*k:1-(-2*k+2)**3/2;fly.go(e);mv=true;if(k>=1){const f=fly.done;fly=null;f()}}
  else if(vel){const dt=clamp(t-vel.t,0,40);vel.t=t;map.cam.x+=vel.x*dt;map.cam.z+=vel.z*dt;map.clampCam();const f=Math.exp(-dt/230);vel.x*=f;vel.z*=f;mv=true;if(Math.hypot(vel.x,vel.z)*map.cam.px<.012)vel=null}
  const job=lab.work(mv?2.5:7);const a=map.render(t,mv),b=lab.draw(t,mv);busy=a||b;miniDraw();if(busy||job||fly||vel)ask()}
function size(){const w=innerWidth,h=innerHeight;map.resize(w,h,Math.min(devicePixelRatio||1,2));if(lab.w!==w||lab.h!==h||lab.d0!==devicePixelRatio){lab.d0=devicePixelRatio;lab.resize(w,h,devicePixelRatio||1)}if(UI.now&&!UI.wide())UI.setStop(UI.stop,true);else UI.insets();$('#sheet').classList.remove('drag');ask()}

/* ------------------------------------------------ camera */
/* the camera that puts world point (x,z) in the middle of the free part of the screen */
function aim(x,z,px){const c={...map.cam};map.cam={x,z,px:clamp(px,map.minPx,map.maxPx)};map.view();const a=map.ground(innerWidth/2,innerHeight/2),m=map.mid(),b=map.ground(m[0],m[1]),r=map.cam={x:x-(b[0]-a[0]),z:z-(b[1]-a[1]),px:map.cam.px};map.clampCam();map.cam=c;map.view();return r}
/* smooth path that zooms out and in again on long trips (van Wijk and Nuij) */
function flyTo(to,ms,done){vel=null;const c={...map.cam},W=innerWidth,w0=W/c.px,w1=W/to.px,dx=to.x-c.x,dz=to.z-c.z,u=Math.hypot(dx,dz),q=1.3,end=()=>{map.cam={...to};map.clampCam();A.save();if(done)done()};
  if(calm.matches||ms===0){fly=null;end();ask();return}let S,at;
  if(u<.5){S=Math.abs(Math.log(w1/w0))/q||.001;at=s=>[1-(1-s/S),w0*Math.exp(Math.sign(w1-w0)*q*s)]}
  else{const b0=(w1*w1-w0*w0+q**4*u*u)/(2*w0*q*q*u),b1=(w1*w1-w0*w0-q**4*u*u)/(2*w1*q*q*u),r0=Math.log(-b0+Math.sqrt(b0*b0+1)),r1=Math.log(-b1+Math.sqrt(b1*b1+1));S=(r1-r0)/q;at=s=>[w0/(q*q)*(Math.cosh(r0)*Math.tanh(q*s+r0)-Math.sinh(r0))/u,w0*Math.cosh(r0)/Math.cosh(q*s+r0)]}
  fly={t:performance.now(),ms:ms||clamp(S*600,380,2600),done:end,go:e=>{const[k,w]=at(e*S);map.cam.x=c.x+dx*k;map.cam.z=c.z+dz*k;map.cam.px=clamp(W/w,map.minPx,map.maxPx);map.view()}};ask()}
const free=()=>{const I=A.inset;return[innerWidth-I.l-I.r,innerHeight-I.t-I.b]};
const homePx=()=>{const[w,h]=free();return Math.min((w-36)/690,(h-20)/670)};
/* all of Brazil. Room for the legend is always kept, so changing the theme never moves the map */
A.home=ms=>{const I=A.inset,b=I.b;if(!UI.now&&!UI.side)I.b=Math.max(b,$('.wv').offsetHeight+(UI.wide()?22:0)+124);const to=aim(405,386,homePx());I.b=b;flyTo(to,ms)};
const near=()=>innerWidth<900?21:26;
/* move only as far as needed to uncover what was tapped */
function uncover(x,z){map.view();const s=map.project(x,z),I=A.inset;if(s&&(s[1]>innerHeight-I.b-46||s[1]<I.t+26||s[0]<I.l+30||s[0]>innerWidth-30))flyTo(aim(x,z,map.cam.px),420)}
/* after the sheet grew: what it is about stays in view */
A.reveal=()=>{if(fly||map.cam.px<4)return;const V=D.T,c=map.sel>=0?[V.cx[map.sel],V.cz[map.sel]]:map.hex>=0?P.centre(map.hex):null;if(c)uncover(c[0],c[1])};
/* tapped: stay where we are when already close, or when a theme is being compared. From a list: go there */
const visit=(x,z,px,tapped)=>{if(tapped&&(map.cam.px>9||A.theme!=='explore'))uncover(x,z);else flyTo(aim(x,z,Math.max(map.cam.px,px)))};
A.goCity=(m,tapped)=>{UI.open('city',m,tapped?{fresh:!UI.now}:{});visit(D.T.cx[m],D.T.cz[m],near(),tapped)};
A.goState=(k,tapped)=>{const s=D.states[k],again=map.selS===k;UI.open('state',k);if(tapped&&!again&&A.theme!=='explore')return;const[w,h]=free();flyTo(aim(s.x,s.z,clamp(Math.min(w/(s.sx*4.4+5),h/(s.sy*4.2+5)),homePx(),15)))};
A.goSite=(i,tapped)=>{const s=D.sites[i];UI.open('site',i);const c=s.c!=null?P.centre(s.c):s.m>=0?[D.T.cx[s.m],D.T.cz[s.m]]:null;if(c)visit(c[0],c[1],near()+4,tapped)};
A.goIsland=i=>{const l=D.isl[i];UI.close();flyTo(aim(l[1],l[2],innerWidth<900?30:36))};
A.fitList=()=>{const L=(A.list||[]).filter(s=>s.c!=null).map(s=>P.centre(s.c));if(!L.length)return;const xs=L.map(c=>c[0]),zs=L.map(c=>c[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...zs),d=Math.max(...zs),[w,h]=free();flyTo(aim((a+b)/2,(c+d)/2,clamp(Math.min((w-60)/(b-a+6),(h-60)/(d-c+6)),map.minPx,9)))};
/* what the open sheet is about: a municipality, a state or a hexagon */
A.select=o=>{map.sel=o.m??-1;map.selS=o.s??-1;map.hex=o.c??-1;ask()};
function zoomAt(x,y,f){map.view();const a=map.ground(x,y);map.cam.px=clamp(map.cam.px*f,map.minPx,map.maxPx);map.view();const b=map.ground(x,y);map.cam.x+=a[0]-b[0];map.cam.z+=a[1]-b[1];map.clampCam();ask()}
const zoomTo=(x,y,f,ms)=>{const c={...map.cam};zoomAt(x,y,f);const to={...map.cam};map.cam=c;map.view();flyTo(to,ms||280)},zoomStep=f=>{const m=map.mid();zoomTo(m[0],m[1],f)};

/* ------------------------------------------------ touch, mouse, keys */
function input(){
  const v=$('#ov');let start=null,last=null,pinch=null,trail=[],wait=0;const pos=e=>[e.clientX,e.clientY],far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  v.addEventListener('pointerdown',e=>{if(e.button>0)return;const shut=!$('#pop').hidden;if(shut)UI.pop();try{v.setPointerCapture(e.pointerId)}catch(_){}const p=pos(e);down.set(e.pointerId,p);if(fly)map.clampCam();fly=null;vel=null;trail=[];$('#toast').hidden=true;
    if(down.size===1){const two=last&&e.timeStamp-last.t<320&&far(p,last.p)<34;if(two)clearTimeout(wait);start={p,t:e.timeStamp,moved:false,two,px:map.cam.px,shut};v.classList.add('drag')}else{clearTimeout(wait);if(start)start.moved=true;pinch=null}});
  v.addEventListener('pointermove',e=>{const old=down.get(e.pointerId),p=pos(e);if(!old){if(e.pointerType==='mouse'&&ready){const o=lab.pick(p[0],p[1]);v.classList.toggle('hot',!!o);hint(p,o)}return}
    if(down.size===1&&start){if(!start.moved&&far(p,start.p)<8)return;const first=!start.moved;start.moved=true;
      if(start.two){zoomAt(start.p[0],start.p[1],start.px*Math.exp((p[1]-start.p[1])*.009)/map.cam.px);down.set(e.pointerId,p);return}
      map.view();const o=first?start.p:old,a=map.ground(o[0],o[1]),b=map.ground(p[0],p[1]),k=160/map.cam.px,dx=clamp(a[0]-b[0],-k,k),dz=clamp(a[1]-b[1],-k*1.4,k*1.4);map.cam.x+=dx;map.cam.z+=dz;map.clampCam();trail.push([e.timeStamp,dx,dz]);if(trail.length>7)trail.shift()}
    down.set(e.pointerId,p);
    if(down.size===2){const[a,b]=[...down.values()],d=far(a,b),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(pinch){map.view();const g=map.ground(pinch.m[0],pinch.m[1]);map.cam.px=clamp(map.cam.px*d/Math.max(20,pinch.d),map.minPx,map.maxPx);map.view();const h=map.ground(m[0],m[1]);map.cam.x+=g[0]-h[0];map.cam.z+=g[1]-h[1];map.clampCam()}pinch={d,m}}
    ask()});
  const up=e=>{if(!down.delete(e.pointerId))return;pinch=null;if(down.size)return;v.classList.remove('drag');const s=start;start=null;
    if(s&&s.shut&&!s.moved)last=null;else if(e.type==='pointerup'&&s&&!s.moved&&e.timeStamp-s.t<700){const p=pos(e);if(s.two){last=null;zoomTo(p[0],p[1],2.2,320)}else{last={t:e.timeStamp,p};const o=lab.pick(p[0],p[1]);if(o)hit(o);else if(e.pointerType==='mouse')ground(p[0],p[1]);else wait=setTimeout(()=>ground(p[0],p[1]),230)}}
    else{last=null;if(s&&s.moved&&!s.two&&trail.length>1&&!calm.matches&&e.timeStamp-trail[trail.length-1][0]<90){const dt=e.timeStamp-trail[0][0],w=trail.slice(1).reduce((a,q)=>[a[0]+q[1],a[1]+q[2]],[0,0]);if(dt>0)vel={x:w[0]/dt,z:w[1]/dt,t:performance.now()}}}
    A.save();ask()};
  v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up);
  v.addEventListener('wheel',e=>{e.preventDefault();fly=null;vel=null;const k=e.deltaMode===1?30:e.deltaMode===2?300:1;zoomAt(e.clientX,e.clientY,Math.exp(-clamp(e.deltaY*k,-160,160)*(e.ctrlKey?.010:.0022)));A.save()},{passive:false});
  for(const n of['gesturestart','gesturechange'])document.addEventListener(n,e=>e.preventDefault());
  $('#zin').onclick=()=>zoomStep(1.8);$('#zout').onclick=()=>zoomStep(1/1.8);$('#home').onclick=()=>{UI.close();A.home()};
  $('#mini').onclick=e=>{const r=$('#mini').getBoundingClientRect(),x=e.clientX?(e.clientX-r.left)/r.width:.5,y=e.clientX?(e.clientY-r.top)/r.height:.5;flyTo(aim(MX+x*MW,MZ+y*MH,map.cam.px))};
  addEventListener('keydown',e=>{const f=/INPUT|SELECT|TEXTAREA/.test(e.target.tagName),k=e.key;if(k==='Escape'){if(!$('#pop').hidden)UI.pop();else{UI.close();v.focus()}return}if(f||e.ctrlKey||e.metaKey||e.altKey)return;if(k==='/'){e.preventDefault();UI.open('search',{},{fresh:1});return}
    const st=80/map.cam.px,mv={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,-st],ArrowDown:[0,st]}[k];if(mv&&!e.target.closest('#sheet,#themes')){e.preventDefault();flyTo({x:map.cam.x+mv[0],z:map.cam.z+mv[1],px:map.cam.px},170)}else if(k==='+'||k==='=')zoomStep(1.6);else if(k==='-')zoomStep(1/1.6);else if(k==='0')A.home();else if(k==='Enter'&&e.target===v){const m=map.mid(),o=lab.pick(m[0],m[1]);if(o)hit(o);else ground(m[0],m[1])}});
  addEventListener('resize',size);addEventListener('hashchange',()=>follow(location.hash));document.addEventListener('visibilitychange',ask)}
/* a name, banner or token was tapped */
function hit(o){if(o.m!=null)A.goCity(o.m,true);else if(o.s)A.goSite(o.s.i,true);else if(o.st!=null)A.goState(o.st,true)}
/* the ground was tapped: a state from far away, a municipality on a theme map, a hexagon close by */
function ground(x,y){map.view();const g=map.ground(x,y),c=P.cellAt(g[0],g[1]),px=map.cam.px,v=c<0?0:D.vis[8][c],ex=A.theme==='explore'||A.meas==='time';if(c<0||v<1||v>20){UI.close();return}
  if(px<(ex?3.35:1.9)||A.area==='state'&&!ex&&px<6){const s=D.stateOf[c];if(s<27)A.goState(s,true);return}
  const m=D.cityAt.get(c),s=D.siteAt.get(c);if(m!=null)A.goCity(m,true);else if(s&&(map.has(s)||A.list&&A.list.includes(s)))A.goSite(s.i,true);else if(!ex&&D.own[c]<D.M)A.goCity(D.own[c],true);else{UI.open('hex',c);uncover(g[0],g[1])}}

/* small text beside a mouse pointer */
const tip=document.createElement('div');tip.id='tip';tip.hidden=true;tip.setAttribute('aria-hidden','true');$('#app').append(tip);$('#ov').addEventListener('pointerleave',()=>tip.hidden=true);$('#ov').addEventListener('pointerdown',()=>tip.hidden=true);
function hint(p,o){let a='',b='';const V=D.T,q=A.meas&&P.M[A.meas],val=m=>q&&q.get?(q.cat?(q.get(m)==null?'':T(...q.cat[q.get(m)])):T(...q.n)+': '+q.f(q.get(m))):P.int(V.p26[m])+T(' people',' habitantes');
  if(o&&o.s){a=P.siteName(o.s);b=o.s.m>=0?V.n[o.s.m]+', '+D.states[V.u[o.s.m]].uf:''}else if(o&&o.m!=null){a=V.n[o.m];b=val(o.m)}else if(o&&o.st!=null){a=D.states[o.st].name;const s=q&&P.stateValues(q.id);b=s&&s.v[o.st]!=null?T(...q.n)+': '+q.f(s.v[o.st]):P.int(D.states[o.st].p26)+T(' people',' habitantes')}
  else{const g=map.ground(p[0],p[1]),c=P.cellAt(g[0],g[1]),v=c<0?0:D.vis[map.year][c];if(v>=1&&v<=20&&D.own[c]<D.M){const m=D.own[c],n=V.n[m]+', '+D.states[V.u[m]].uf;if(q&&!q.time){a=n;b=q.cell?(q.cat&&q.cell(c)!=null?T(...q.cat[q.cell(c)]):''):val(m)}else if(map.cam.px>3){a=UI.groundName(v);b=n}}}
  tip.hidden=!a;if(a){tip.textContent='';const s=document.createElement('b');s.textContent=a;tip.append(s,b);tip.style.left=Math.min(innerWidth-tip.offsetWidth-8,p[0]+16)+'px';tip.style.top=Math.min(innerHeight-60,p[1]+18)+'px'}}

/* ------------------------------------------------ small map on wide screens */
const MX=-45,MZ=10,MW=920,MH=905;let base=null;const mc=$('#mini canvas'),mx=mc.getContext('2d');
function miniBase(){const w=mc.width,h=mc.height,cv=(im,sy,sh)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true}),kx=im.width/1010,ky=sh/1184;x.drawImage(im,(MX+130)*kx,sy+(MZ+92)*ky,MW*kx,MH*ky,0,0,w,h);return x.getImageData(0,0,w,h).data},fh=D.img.field.height/3,sd=cv(D.img.field,2*fh,fh),ct=cv(D.img.ctx,0,D.img.ctx.height);
  base=document.createElement('canvas');base.width=w;base.height=h;const x=base.getContext('2d'),im=x.createImageData(w,h),V=D.vis[map.year],L=map.on[1]?map.lens[1]:null,rgb=P.GC.map(c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]});
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=4*(j*w+i),c=P.cellAt(MX+(i+.5)*MW/w,MZ+(j+.5)*MH/h),v=c<0?0:V[c];let q=sd[k]>126?[0,1,2].map(n=>120+ct[k+n]*.42):[22,82,122];if(v>=1&&v<=20)q=L?(L[4*c+3]?[L[4*c],L[4*c+1],L[4*c+2]]:[204,204,196]):rgb[v];im.data[k]=q[0];im.data[k+1]=q[1];im.data[k+2]=q[2];im.data[k+3]=255}x.putImageData(im,0,0)}
function miniDraw(){if(innerWidth<1240)return;$('#mini').classList.toggle('off',map.cam.px<1.7);if(map.cam.px<1.7)return;const key=map.year+'|'+A.meas+A.mode+A.area;if(!base||base.key!==key){miniBase();base.key=key}mx.drawImage(base,0,0);const w=mc.width,k=w/MW,I=A.inset,c=[[I.l,I.t],[innerWidth,I.t],[innerWidth,innerHeight-I.b],[I.l,innerHeight-I.b]].map(p=>map.ground(p[0],p[1])).map(g=>[(g[0]-MX)*k,(g[1]-MZ)*k]);mx.beginPath();c.forEach((p,i)=>mx[i?'lineTo':'moveTo'](p[0],p[1]));mx.closePath();mx.fillStyle='rgba(246,201,21,.20)';mx.fill();mx.lineWidth=5;mx.strokeStyle='#103D2E';mx.stroke();mx.lineWidth=2.6;mx.strokeStyle='#F6C915';mx.stroke()}

/* ------------------------------------------------ years */
A.setYear=k=>{map.setYear(k);UI.year();ask()};
A.play=on=>{clearInterval(A.timer);A.playing=on;if(on){if(map.year===8)A.setYear(0);A.timer=setInterval(()=>{if(map.year>=8)A.play(false);else A.setYear(map.year+1)},1000)}UI.year()};

/* ------------------------------------------------ links and memory */
let own='';A.route=h=>{own=h?'#'+h:A.meas?'#map-'+A.meas:'';try{if(location.hash!==own)history.replaceState(null,'',own||location.pathname+location.search)}catch(e){}};
function follow(h){h=(h||'').slice(1);if(!h||'#'+h===own)return false;own='#'+h;const[a,...r]=h.split('-'),b=r.join('-'),k=b.replace(/-/g,'_');
  if(a==='city'&&D.byCode.has(+b)){A.goCity(D.byCode.get(+b));return true}if(a==='state'&&D.state[b.toUpperCase()]){A.goState(D.state[b.toUpperCase()].i);return true}if(a==='place'&&D.sites[+b]){A.goSite(+b);return true}
  if(a==='map'&&P.M[b]&&P.M[b].th){UI.setTheme(P.M[b].th,b);A.home();return true}if(a==='product'&&D.farm.some(f=>f.k===k)||a==='mineral'&&(k==='oil'||D.minerals.some(f=>f.k===k))||a==='energy'&&/^(hydro|wind|solar|thermal)$/.test(b)){UI.open(a,k);A.fitList();return true}
  if(a==='sources'){UI.open('about');return true}return false}
const KEY='pindorama-2',keep=()=>({cam:map.cam,theme:A.theme,meas:A.meas,mode:A.mode,area:A.area,lang:P.lang,names:A.names,off:A.off,roads:map.show.roads});
const put=()=>{clearTimeout(A.st);try{localStorage.setItem(KEY,JSON.stringify(keep()))}catch(e){}};A.save=()=>{clearTimeout(A.st);A.st=setTimeout(put,400)};
/* what was changed in the last moment is kept too when the page is closed */
addEventListener('pagehide',()=>ready&&put());document.addEventListener('visibilitychange',()=>document.hidden&&ready&&put());
const recall=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}};
const state=()=>ready?{...keep(),year:map.year,now:UI.now&&UI.now[0]!=='search'?UI.now:null}:undefined;

/* ------------------------------------------------ start */
const say=(t,bad)=>{$('#msg').textContent=t;if(bad)$('#bar').style.display='none'};
async function start(hot){
  const mem=hot&&hot.cam?hot:recall()||{};P.lang=mem.lang||(/^pt/i.test(navigator.language||'')?'pt':'en');document.documentElement.lang=P.lang==='pt'?'pt-BR':'en';
  try{
    say(T('Loading the map','Carregando o mapa'));const n1=v=>P.num(v/1024,1);D=await P.load((a,b)=>{$('#bar i').style.width=100*a/b+'%';say(T(`Loading the map: ${n1(a)} of ${n1(b)} MB`,`Carregando o mapa: ${n1(a)} de ${n1(b)} MB`))});say(T('Placing 85,106 hexagons','Montando 85.106 hexágonos'));await new Promise(r=>setTimeout(r,30));
    P.defineMeasures();if(document.fonts&&document.fonts.load)await Promise.race([Promise.all(['700 14px "Alegreya Sans"','800 14px "Alegreya Sans"','italic 500 14px "Alegreya Sans"','800 14px "Alegreya Sans SC"'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,2500))]).catch(()=>{});
    try{map=A.map=new P.Map3D($('#gl'),D)}catch(e){console.error(e);throw Error(/webgl2/.test(e.message)?T('This browser cannot draw the map, because WebGL 2 is off or missing. Try a current version of Chrome, Safari, Edge or Firefox.','Este navegador não consegue desenhar o mapa, porque o WebGL 2 está desligado ou não existe. Use uma versão atual do Chrome, Safari, Edge ou Firefox.'):T('The map could not be drawn on this device.','Não foi possível desenhar o mapa neste aparelho.'))}
    lab=A.labels=new P.Labels($('#ov'),map,D);map.onrestore=ask;if(mem.names!=null)A.names=mem.names;if(mem.roads!=null)map.show.roads=mem.roads;if(mem.off)A.off={...mem.off};if(mem.mode)A.mode=mem.mode;if(mem.area)A.area=mem.area;
    UI.wire();size();ready=true;const hash=(location.hash||'').length>1,th=P.theme(mem.theme)?mem.theme:'explore';UI.setTheme(th,mem.meas,true);if(hot&&hot.year!=null&&hot.year<8&&A.meas==='time')A.setYear(hot.year);
    map.cam={x:350,z:480,px:map.minPx};map.clampCam();if(!mem.cam)map.cam=aim(360,490,map.minPx);map.clampCam();input();
    const back=mem.cam&&isFinite(mem.cam.px)&&isFinite(mem.cam.x)&&isFinite(mem.cam.z)?mem.cam:null;if(back&&!hash){map.cam={...back};map.clampCam()}
    /* paint the first view behind the title before showing it */
    const t0=performance.now();while((lab.work(30)|map.render(performance.now(),false))&&performance.now()-t0<1500);lab.draw(performance.now(),false);ask();
    requestAnimationFrame(()=>requestAnimationFrame(()=>{$('#load').classList.add('gone');setTimeout(()=>$('#load').remove(),600);
      if(hot&&hot.cam){if(hot.now)UI.open(hot.now[0],hot.now[1],{fresh:1,nofocus:1});ask();return}if(follow(location.hash)||back)return;
      const V=D.T,m=V.n.indexOf('Rio de Janeiro');setTimeout(()=>{if(fly||UI.now||down.size||A.theme!=='explore')return;flyTo(aim(V.cx[m]-3,V.cz[m]-7,innerWidth<900?13.5:17),calm.matches?0:3200,()=>UI.toast(matchMedia('(pointer:coarse)').matches?T('Drag to move, pinch to zoom, tap anything','Arraste para mover, afaste os dedos para aproximar, toque em tudo'):T('Drag to move, scroll to zoom, click anything','Arraste para mover, role para aproximar, clique em tudo')))},1100)}));
  }catch(e){console.error(e);say(e.message||T('The map could not be loaded.','Não foi possível carregar o mapa.'),true)}}
window.claude?.hot?.snapshot?.(state);const h=window.claude?.hot;let begun=false;const go=d=>{if(!begun){begun=true;start(d)}};if(h&&h.ready){h.ready(go);setTimeout(()=>go(h.data),6000)}else go(h?.data);
P.debug={get map(){return map},get lab(){return lab},get still(){return ready&&!fly&&!vel&&!busy&&!lab.job&&!raf},aim,flyTo,hit,ground,follow};
})();

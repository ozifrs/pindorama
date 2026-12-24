/* Pindorama: the map itself (WebGL2).
   The ground is painted once into square tiles and then only shown, so moving the map stays smooth.
   1 world unit = centre to corner of a hexagon (6.204 km); x grows east, z grows south. */
(function(){
'use strict';
const P=window.P=window.P||{},Q=Math.sqrt(3),FOV=30*Math.PI/180,F=1/Math.tan(FOV/2),HK=.00046;   // HK: height units per metre
const X0=-130,Z0=-92,DX=1010,DZ=1184,TS=512,LMAX=8,MAXT=(navigator.deviceMemory||8)<4?44:64;      // the drawn world, tile size, most detailed level, tiles kept

/* ------------------------------------------------------------------ shaders */
const HEAD=`#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp usampler2D; precision highp sampler2DArray;
const vec2 F0=vec2(${X0}.,${Z0}.),FD=vec2(${DX}.,${DZ}.); const float HK=${HK};
const vec2 U[6]=vec2[6](vec2(1.,0.),vec2(.5,.8660254),vec2(-.5,.8660254),vec2(-1.,0.),vec2(-.5,-.8660254),vec2(.5,-.8660254));
ivec2 cellOf(vec2 p){float q=.57735027*p.x-p.y/3.,r=p.y*2./3.;vec3 c=vec3(q,r,-q-r),k=round(c),d=abs(k-c);if(d.x>d.y&&d.x>d.z)k.x=-k.y-k.z;else if(d.y>d.z)k.y=-k.x-k.z;int row=int(k.y);return ivec2(int(k.x)+(row-(row&1))/2,row);}
vec2 ctr(ivec2 c){return vec2(1.7320508*(float(c.x)+.5*float(c.y&1)),1.5*float(c.y));}
ivec2 nbr(ivec2 c,int k){int o=c.y&1;return k==0?ivec2(c.x+1,c.y):k==3?ivec2(c.x-1,c.y):k==1?ivec2(c.x+o,c.y+1):k==2?ivec2(c.x+o-1,c.y+1):k==4?ivec2(c.x+o-1,c.y-1):ivec2(c.x+o,c.y-1);}
ivec2 cl(ivec2 c){return clamp(c,ivec2(0),ivec2(511));}
bool inGrid(ivec2 c){return all(greaterThanEqual(c,ivec2(0)))&&all(lessThan(c,ivec2(512)));}
`;
const HGT=`uniform sampler2D tField;
float hgt(vec2 p){vec2 t=clamp((p-F0)/FD,vec2(.001),vec2(.999));float v=texture(tField,vec2(t.x,(.0012+t.y*.9976)/3.)).r;return v*v*6000.*HK;}
`;
/* paints one tile: colour, and in alpha how much of it is Brazilian land */
const BVS=`#version 300 es
in vec2 a; uniform vec3 uRect; out vec2 vP; void main(){vP=uRect.xy+a*uRect.z;gl_Position=vec4(a*2.-1.,0.,1.);}`;
const BFS=HEAD+`in vec2 vP; out vec4 o;
uniform usampler2D tA,tB,tC; uniform sampler2D tField,tRelief,tCtx; uniform sampler2DArray tG; uniform float uPx;
float h1(vec2 p){uvec2 q=uvec2(ivec2(floor(p))+ivec2(16384));uint n=q.x*1597334677u^q.y*3812015801u;n=(n^(n>>15u))*2246822519u;n^=n>>13u;return float(n>>8u)/16777216.;}
vec2 h2(ivec2 c){vec2 p=vec2(c);return vec2(h1(p+3.),h1(p.yx+vec2(911.,37.)));}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
bool br(uint v){return v>=1u&&v<=20u;} bool dry(uint v){return v>=1u&&v<=19u||v==21u;} bool wetl(uint v){return v==20u||v==22u;}
vec2 GX,GY;
vec3 layer(uint v,ivec2 c,vec2 p){vec2 uv=p*.205+h2(c)*7.;return textureGrad(tG,vec3(uv,float(v)-1.),GX*.205,GY*.205).rgb;}
void main(){
  vec2 p=vP;GX=dFdx(p);GY=dFdy(p);vec2 fuv=clamp((p-F0)/FD,vec2(.0005),vec2(.9995));ivec2 c=cellOf(p);vec2 d=p-ctr(c);
  float an=atan(d.y,d.x)/1.04719755;int k=int(floor(an));k=((k%6)+6)%6;float d1=dot(d,U[k]),d2=dot(d,U[(k+1)%6]),b=max(0.,(d1-.5*d2)/1.2990381),g=max(0.,(d2-.5*d1)/1.2990381);vec3 w=vec3(max(0.,1.-b-g),b,g);w/=w.x+w.y+w.z;
  ivec2 c1=cl(nbr(c,k)),c2=cl(nbr(c,(k+1)%6));c=cl(c);uvec4 A0=texelFetch(tA,c,0),A1=texelFetch(tA,c1,0),A2=texelFetch(tA,c2,0);uvec3 v=uvec3(A0.r,A1.r,A2.r);
  float ed=min(min(p.x+.5,886.-p.x),min(p.y+.5,766.-p.y)),inG=smoothstep(0.,5.,ed),detail=smoothstep(2.5,6.,uPx);
  float sdf=(texture(tField,vec2(fuv.x,(2.001+fuv.y*.998)/3.)).r*255.-128.)/12.,rl=texture(tRelief,fuv).r-.50196;
  float L0=mix(clamp(.5+sdf*.8,0.,1.),dot(w,vec3(dry(v.x),dry(v.y),dry(v.z))),inG),n1=vn(p*1.9),n2=vn(p*5.1+7.),L=L0+((n1-.5)*.30+(n2-.5)*.15*detail)*smoothstep(0.,.25,L0)*smoothstep(1.,.75,L0);
  float aa=max(fwidth(L)*.9,.004),m=smoothstep(.5-aa,.5+aa,L),fe=1.2/uPx,e=.8660254-max(abs(dot(d,U[0])),max(abs(dot(d,U[1])),abs(dot(d,U[2]))));
  bool B=inG>.5&&br(v.x);float cd=mix(sdf/1.6,dot(w,vec3(A0.b,A1.b,A2.b))/4.-32.,inG);
  vec3 lc=vec3(0.),wc=vec3(0.);
  if(L>.44){
    if(B){
      vec3 q=vec3(0.),nn=detail>0.?vec3(vn(p*2.6+h2(c)*31.),vn(p*2.6+h2(c1)*31.),vn(p*2.6+h2(c2)*31.)):vec3(.5);
      vec3 ww=pow(max(w+(nn-.5)*.42,vec3(1e-3)),vec3(mix(3.,5.,detail)))*vec3(v.x>=1u&&v.x<=19u,v.y>=1u&&v.y<=19u,v.z>=1u&&v.z<=19u);float S=ww.x+ww.y+ww.z;
      if(S<=0.)lc=vec3(.50,.58,.36);else{ww/=S;if(ww.x>.004)lc+=ww.x*layer(v.x,c,p);if(ww.y>.004)lc+=ww.y*layer(v.y,c1,p);if(ww.z>.004)lc+=ww.z*layer(v.z,c2,p);}
      float sw=dot(w,vec3(v.x==0u,v.y==0u,v.z==0u));vec3 sand=(v.x==8u||v.y==8u||v.z==8u)?vec3(.55,.52,.38):vec3(.93,.86,.66);
      lc=mix(lc,sand,smoothstep(.66,.53,L)*smoothstep(.02,.12,sw)*.92);lc=mix(lc,vec3(.42,.44,.28),smoothstep(.60,.5,L)*(1.-smoothstep(.02,.12,sw))*.5);
      float hs=rl*mix(2.0,1.15,detail);lc*=1.+hs;lc=mix(lc,lc*vec3(1.04,1.,.93),clamp(hs,0.,1.));
    }else{ /* the neighbours: real colours, softened */
      vec3 x=texture(tCtx,fuv).rgb;float lu=dot(x,vec3(.3,.59,.11));x=mix(vec3(lu),x,1.12);x=pow(max(x,vec3(.001)),vec3(.60));x=mix(x,vec3(.74,.76,.64),.30);
      x*=1.+(vn(p*.9)-.5)*.05+((vn(p*3.1)-.5)*.08+(vn(p*9.)-.5)*.07)*detail;lc=x*(1.+rl*1.25);lc=mix(lc,vec3(.90,.87,.76),smoothstep(.60,.52,L)*.55);
    }
  }
  if(L<.56){
    float dep=texture(tField,vec2(fuv.x,(1.001+fuv.y*.998)/3.)).r,near=max(0.,-cd);
    wc=mix(vec3(.085,.40,.545),vec3(.040,.215,.37),smoothstep(.12,.86,dep));wc=mix(wc,vec3(.14,.59,.66),exp(-near/2.6)*.80*(1.-dep*.6));wc=mix(wc,vec3(.44,.81,.77),smoothstep(.10,.5,L)*.70);
    vec2 wv=vec2(p.x*.9+.35*sin(p.y*1.7),p.y*3.1+.35*sin(p.x*1.3));float sp=vn(wv)*.55+vn(wv*2.3+1.)*.45;wc+=vec3(.075,.10,.10)*smoothstep(.62,.86,sp)*detail;wc*=1.+(vn(p*.12)-.5)*.06;
    float iw=inG*dot(w,vec3(wetl(v.x),wetl(v.y),wetl(v.z)))/max(1e-3,1.-L0);vec3 rc=mix(vec3(.16,.42,.47),vec3(.30,.58,.57),smoothstep(.1,.5,L));wc=mix(wc,rc,clamp(iw,0.,1.));
    float fo=smoothstep(.026,.0,abs(L-(.445+.022*sin(n1*11.))))*(1.-clamp(iw,0.,1.))*detail;wc=mix(wc,vec3(.95,1.,.98),fo*.6*smoothstep(.25,.6,n2));
  }
  vec3 col=mix(wc,lc,m);col*=1.-.14*smoothstep(3.*aa+.012,0.,abs(L-.5));
  uvec4 M=texelFetch(tB,c,0),C=texelFetch(tC,c,0);
  if(B){
    float gl=smoothstep(.012+fe,.012-fe*.2,e)*smoothstep(8.,24.,uPx);col=mix(col,col*.52,gl*mix(.15,.50,m));col+=vec3(.08)*smoothstep(8.,24.,uPx)*m*smoothstep(.10,.02,e)*step(.02,e)*clamp(dot(normalize(d+1e-4),vec2(-.5,-.85)),0.,1.);
    float dm=9.,ds=9.;for(int i=0;i<6;i++){float q=.8660254-dot(d,U[i]);uint t=1u<<uint(i);if((C.a&t)!=0u)dm=min(dm,q);if((M.r&t)!=0u)ds=min(ds,q);}
    col=mix(col,vec3(1.,.985,.9),.42*smoothstep(18.,40.,uPx)*smoothstep(.018+fe,.018,dm));
    float ls=clamp(.50/uPx,.026,.34);
    col=mix(col,col*.55,.75*smoothstep(ls*2.6+fe,ls,ds));col=mix(col,vec3(.98,.98,.92),.78*smoothstep(ls+fe*.7,ls,ds));
  }else if(m>0.&&inG>.5&&C.r!=0u){float dn=9.;for(int i=0;i<6;i++)if((C.r>>uint(i)&1u)==1u)dn=min(dn,.8660254-dot(d,U[i]));float sh=clamp(5./uPx,.55,1.5);col*=1.-.55*smoothstep(sh,0.,dn);}
  float ew=smoothstep(0.,mix(125.,30.,m),min(min(p.x-F0.x,F0.x+FD.x-p.x),min(p.y-F0.y,F0.y+FD.y-p.y)));col=mix(vec3(.050,.235,.385),col,ew);
  o=vec4(clamp(col,0.,1.),m*float(B));
}`;
/* shows the tiles, tints them with the current theme and marks the selection */
const GVS=HEAD+HGT+`in vec2 a; uniform mat4 uVP; uniform vec3 uRect; out vec2 vP,vT; out float vW;
void main(){vT=a;vP=uRect.xy+a*uRect.z;gl_Position=uVP*vec4(vP.x,hgt(vP),vP.y,1.);vW=gl_Position.w;gl_Position.z=0.;}`;
const GFS=HEAD+`in vec2 vP,vT; in float vW; out vec4 o; uniform sampler2D tT,tP,tL0,tL1,tRelief,tFog; uniform usampler2D tB,tC; uniform vec3 uTU,uPU; uniform float uFade,uPx,uOn0,uOn1,uMix,uDist,uHaze,uDim,uFog; uniform int uSel,uSelS; uniform ivec2 uHex;
vec4 lens(sampler2D t,ivec2 c,vec2 u,float near){vec4 q=near>=1.?texelFetch(t,c,0):near<=0.?texture(t,u):mix(texture(t,u),texelFetch(t,c,0),near);return q;}
void main(){
  vec2 ut=uTU.xy+vT*uTU.z,up=uPU.xy+vT*uPU.z;vec4 T=uFade>=1.?texture(tT,ut):mix(texture(tP,up),texture(tT,ut),uFade);vec3 col=T.rgb;vec2 p=vP;ivec2 c=cellOf(p);bool in_=inGrid(c);
  float on=mix(uOn0,uOn1,uMix);
  if(on>0.&&in_){
    float near=smoothstep(2.,4.5,uPx);vec2 u=vec2((p.x/1.7320508+.25)/512.,(p.y/1.5+.5)/512.);vec4 a=uMix<1.&&uOn0>0.?lens(tL0,c,u,near):vec4(0.),b=uMix>0.&&uOn1>0.?lens(tL1,c,u,near):vec4(0.),q=mix(a,b,uMix);
    float lu=dot(col,vec3(.3,.59,.11)),av=dot((uFade>=1.?textureLod(tT,ut,4.5):textureLod(tP,up,4.5)).rgb,vec3(.3,.59,.11)),hp=(lu-av)*.72,rl=texture(tRelief,(p-F0)/FD).r-.50196;
    vec3 none=vec3(.80,.80,.77)*(1.+hp+rl*.5),tint=(q.a>.001?q.rgb/q.a:vec3(0.))*(1.+hp+rl*.42);vec3 z=mix(none,tint,clamp(q.a*1.02,0.,1.));col=mix(col,z,T.a*on);
  }
  if(on>0.)col=mix(col,vec3(dot(col,vec3(.33))),(1.-T.a)*on*.27);
  if(uFog>0.&&in_){float near=smoothstep(2.,4.5,uPx);vec2 u=vec2((p.x/1.7320508+.25)/512.,(p.y/1.5+.5)/512.);float fg=(near>=1.?texelFetch(tFog,c,0).r:mix(texture(tFog,u).r,texelFetch(tFog,c,0).r,near))*uFog*T.a;
    if(fg>0.){float rl=texture(tRelief,(p-F0)/FD).r-.50196,lu=dot(col,vec3(.3,.59,.11));vec3 q=vec3(.90,.885,.80)*(1.+rl*1.7+(lu-.36)*.16);vec2 d=p-ctr(c);uvec4 C=texelFetch(tC,c,0),B=texelFetch(tB,c,0);float dm=9.,ds=9.;for(int i=0;i<6;i++){float w=.8660254-dot(d,U[i]);if((C.a>>uint(i)&1u)==1u)dm=min(dm,w);if((B.r>>uint(i)&1u)==1u)ds=min(ds,w);}
      float w=clamp(.55/uPx,.02,.8);q=mix(q,vec3(.36,.42,.33),(1.-smoothstep(w*.6,w*1.5,dm))*mix(.10,.42,smoothstep(.8,4.,uPx)));w=clamp(1.1/uPx,.04,1.2);q=mix(q,vec3(.12,.30,.22),(1.-smoothstep(w*.6,w*1.4,ds))*.60);col=mix(col,q,fg);}}
  if(in_){vec2 d=p-ctr(c);float fe=1.2/uPx;
    if(uSelS>=0){uvec4 C=texelFetch(tC,c,0);if(int(C.g)!=uSelS)col=mix(col,vec3(dot(col,vec3(.33)))*.8,T.a*uDim*.5);}
    if(uSel>=0&&uPx>2.){uvec4 M=texelFetch(tB,c,0);if(int(M.b)+int(M.a)*256==uSel){float dm=9.;for(int i=0;i<6;i++)if((M.g>>uint(i)&1u)==1u)dm=min(dm,.8660254-dot(d,U[i]));col=mix(col,vec3(1.,.93,.55),.14+.42*smoothstep(.5,.0,dm)*step(dm,8.));col=mix(col,vec3(1.,.98,.85),smoothstep(.05+fe,.05,dm)*step(dm,8.));}}
    if(c==uHex){float e=.8660254-max(abs(dot(d,U[0])),max(abs(dot(d,U[1])),abs(dot(d,U[2]))));col=mix(col,vec3(1.,.96,.65),.20);col=mix(col,vec3(1.,.98,.85),smoothstep(.08+fe,.08,e));}}
  col=mix(col,vec3(.78,.87,.90),clamp((vW/uDist-1.05)*uHaze,0.,.40));o=vec4(col,1.);
}`;
const LVS=HEAD+HGT+`in vec2 p,n; in vec3 s; uniform mat4 uVP; uniform float uPx; uniform vec3 uWid; uniform float uSmall; out float vS,vA,vH,vF; out vec2 vP;
void main(){float px=max(s.y*uWid.x*uPx,uWid.y+uWid.z*s.y),hw=px*.5/uPx,ho=hw+1./uPx;vec2 q=p+n*s.x*ho;vS=s.x*ho/hw;vH=px;vA=s.z;vP=q;vF=mix(1.,smoothstep(.15,.9,s.y*2.2+uPx*.35-.35),uSmall);gl_Position=uVP*vec4(q.x,hgt(q)+.004,q.y,1.);gl_Position.z=0.;}`;
const LFS=HEAD+`in float vS,vA,vH,vF; in vec2 vP; out vec4 o; uniform usampler2D tA; uniform int uKind; uniform float uPx,uA,uT,uEnd; uniform vec3 uC;
void main(){float a=abs(vS),w=fwidth(vS)*1.1+.0001,al=smoothstep(1.+w*.5,1.-w*.5,a)*uA*vF;vec3 c;ivec2 k=cellOf(vP);uint v=inGrid(k)?texelFetch(tA,k,0).r:21u;bool B=v>=1u&&v<=20u;if(vA>uEnd)discard;
  if(uKind==0){c=mix(vec3(.12,.36,.44),vec3(.29,.60,.63),smoothstep(1.,.35,a));if(!B){c=vec3(.36,.52,.57);al*=.60;}if(v==0u||v==20u)al*=.12;}
  else if(uKind==1){c=mix(vec3(.36,.27,.18),vec3(.93,.85,.66),smoothstep(.80,.58,a)*smoothstep(2.,3.4,vH));if(vH<2.)c=vec3(.47,.35,.24);if(!B)al=0.;}
  else if(uKind==2){float t=fract(vA*1.9),h=smoothstep(.0,.06,t)*smoothstep(.56,.50,t);c=vec3(.21,.18,.20);if(vH>2.2)c=mix(c,vec3(.95,.92,.85),h*smoothstep(.62,.40,a));if(!B)al=0.;}
  else if(uKind==3){c=mix(vec3(.30,.27,.24),vec3(1.,.99,.95),smoothstep(.78,.52,a));al*=smoothstep(1.,.70,a)*.55+.45;}
  else if(uKind==4){c=mix(vec3(.17,.22,.08),vec3(1.,.83,.18),smoothstep(.84,.62,a));}
  else if(uKind==8){c=mix(vec3(.05,.12,.09),uC,smoothstep(.80,.60,a));float t=fract(vA*uPx*.030-uT);c=mix(c,vec3(1.),smoothstep(.62,.50,a)*smoothstep(.0,.10,t)*smoothstep(.42,.30,t)*.55);}
  else{float t=fract(vA*uPx*.06);c=mix(vec3(.05,.12,.09),uC,smoothstep(.80,.60,a));al*=smoothstep(.0,.06,t)*smoothstep(.62,.56,t);}
  o=vec4(c*al,al);}`;
const SVS=HEAD+HGT+`in vec2 q; in vec4 i; uniform sampler2D tRect; uniform mat4 uVP; uniform vec2 uView; uniform float uFoc,uGrow,uDist,uHaze; out vec2 vUV; out float vHz;
void main(){int id=int(i.w+.5);vec4 a=texelFetch(tRect,ivec2(id,0),0),b=texelFetch(tRect,ivec2(id,1),0);vec4 c=uVP*vec4(i.x,hgt(i.xy),i.y,1.);float s=uFoc/c.w*i.z*uGrow;vec2 f=(q*b.xy-b.zw)*s;c.xy+=vec2(f.x,-f.y)/uView*2.*c.w;c.z=0.;gl_Position=c;vUV=mix(a.xy,a.zw,q);vHz=clamp((c.w/uDist-1.05)*uHaze,0.,.40);}`;
const SFS=`#version 300 es
precision highp float; in vec2 vUV; in float vHz; out vec4 o; uniform sampler2D tS; uniform float uA;
void main(){vec4 c=texture(tS,vUV,-.45);c.rgb=mix(c.rgb,vec3(.78,.87,.90)*c.a,vHz);o=c*uA;}`;

const rnd=(a,b)=>{let t=Math.imul(a^0x9E3779B9,0x85EBCA6B)^Math.imul((b+0x7F4A7C15)|0,0xC2B2AE35);t^=t>>>15;t=Math.imul(t,0x2545F491);t^=t>>>13;t=Math.imul(t,0x9E3779B1);return((t^t>>>16)>>>0)/4294967296};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
P.rnd=rnd;P.clamp=clamp;P.smooth=smooth;P.lerp=lerp;

class Map3D{
  constructor(canvas,D){
    this.cv=canvas;this.D=D;this.year=8;this.sel=-1;this.selS=-1;this.hex=-1;this.nature=1;this.kinds=new Set();this.show={roads:1,rivers:1};this.paths=[];this.fog=null;this.fogA=0;this.fogOpen=null;this.t=0;
    this.cam={x:399,z:385,px:1};this.vw=390;this.vh=800;this.dpr=1;this.free={t:0,b:0,l:0,r:0};this.chunks=new Map();this.instKey='';this.tiles=new Map();this.ver=0;this.cost=6;this.lensMix=1;this.lens=[null,null];this.on=[0,0];this.lost=false;this.prepare();
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true});canvas.addEventListener('webglcontextrestored',()=>{this.lost=false;this.init();this.onrestore&&this.onrestore()});this.init();
  }
  prepare(){
    const D=this.D,N=D.N,own=D.own,st=D.stateOf,V=D.vis[8],B=this.B=new Uint8Array(4*N),C=this.C=new Uint8Array(4*N);
    for(let i=0;i<N;i++){let s=0,m=0,n=0,q=0;const v=V[i],land=v>=1&&v<=20;
      if(land||v===21)for(let k=0;k<6;k++){const j=P.nb(i,k);if(j<0)continue;const lj=V[j]>=1&&V[j]<=20;if(!land){if(lj)n|=1<<k;continue}if(lj){if(st[j]!==st[i])s|=1<<k;if(own[j]!==own[i]){m|=1<<k;q|=1<<k}}else{m|=1<<k;if(V[j]===21)n|=1<<k}}
      B[4*i]=s;B[4*i+1]=m;B[4*i+2]=own[i]&255;B[4*i+3]=own[i]>>8;C[4*i]=n;C[4*i+1]=st[i]===255?27:st[i];C[4*i+3]=q}
    const w=728,h=852,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(D.img.field,0,0);const g=x.getImageData(0,0,w,h).data;this.hf=new Uint8Array(w*h);for(let i=0;i<this.hf.length;i++)this.hf[i]=g[4*i];
    const S=D.sprites.s;this.sid={};this.srect=Object.keys(S).map((k,i)=>{this.sid[k]=i;return S[k]});this.lineGeo=['rivers','roads','rails','borders'].map((k,i)=>this.ribbon(D.lines[k],D.lines.q,i));this.lineGeo.push(this.ribbon(this.frontier(C),1,4));
  }
  /* the edges of hexagons where Brazil meets another country, joined into long lines */
  frontier(C){const at=new Map(),E=[],key=(x,z)=>Math.round(x*50)*100000+Math.round(z*50);for(let i=0;i<this.D.N;i++){const n=C[4*i],V=this.D.vis[8][i];if(!n||V<1||V>20)continue;const[x,z]=P.centre(i);for(let k=0;k<6;k++)if(n>>k&1){const e={u:0,p:[-30,30].map(a=>{const t=(60*k+a)*Math.PI/180;return[x+Math.cos(t),z+Math.sin(t)]})};E.push(e);e.p.forEach(q=>{const w=key(...q);let a=at.get(w);if(!a)at.set(w,a=[]);a.push(e)})}}
    const out=[],walk=(e,a)=>{const pts=[e.p[a]];let p=e.p[1-a];e.u=1;for(;;){pts.push(p);const n=at.get(key(...p)).find(q=>!q.u);if(!n)break;n.u=1;p=key(...n.p[0])===key(...p)?n.p[1]:n.p[0]}const l=[1,...pts[0]];for(let i=1;i<pts.length;i++)l.push(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);out.push(l)};
    for(const e of E)if(!e.u)for(const a of[0,1])if(!e.u&&at.get(key(...e.p[a])).length===1)walk(e,a);for(const e of E)if(!e.u)walk(e,0);return out}
  ribbon(L,q,kind){
    const V=[],I=[];let n=0;
    for(const l of L){let x=l[1]/q,z=l[2]/q,pts=[[x,z]];for(let i=3;i<l.length;i+=2){x+=l[i]/q;z+=l[i+1]/q;pts.push([x,z])}
      if(kind<2)for(let it=0;it<(kind===0?2:1)&&pts.length>2;it++){const o=[pts[0]];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];if(i)o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25]);if(i<pts.length-2)o.push([a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}o.push(pts[pts.length-1]);pts=o}
      const w=kind===0?clamp(l[0],.1,2):kind===1?(l[0]?1:.62):1;let s=0;
      for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],c=pts[i];let dx=b[0]-a[0],dz=b[1]-a[1];const L_=Math.hypot(dx,dz)||1;dx/=L_;dz/=L_;let k=1;if(i&&i<pts.length-1){const ex=c[0]-a[0],ez=c[1]-a[1],el=Math.hypot(ex,ez)||1;k=Math.min(1.6,1/Math.max(.4,(ex*dx+ez*dz)/el))}if(i)s+=Math.hypot(c[0]-pts[i-1][0],c[1]-pts[i-1][1]);
        V.push(c[0],c[1],-dz*k,dx*k,1,w,s, c[0],c[1],-dz*k,dx*k,-1,w,s);if(i){const u=n+2*i;I.push(u-2,u-1,u,u-1,u+1,u)}}
      n+=2*pts.length}
    return{v:new Float32Array(V),i:new Uint32Array(I)};
  }
  /* ---------- graphics context */
  init(){
    const gl=this.gl=this.cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)throw Error('webgl2');const D=this.D;
    const prog=(vs,fs)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error('shader: '+gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error('link: '+gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name.replace('[0]','');u[a]=gl.getUniformLocation(p,a)}return{p,u,a:k=>gl.getAttribLocation(p,k)}};
    this.pb=prog(BVS,BFS);this.pg=prog(GVS,GFS);this.pl=prog(LVS,LFS);this.ps=prog(SVS,SFS);
    const T2=gl.TEXTURE_2D,NE=gl.NEAREST,LI=gl.LINEAR,LM=gl.LINEAR_MIPMAP_LINEAR,CE=gl.CLAMP_TO_EDGE,tex=this.mk=(t,mn,mg,wr=CE)=>{const x=gl.createTexture();gl.bindTexture(t,x);gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,mn);gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,mg);gl.texParameteri(t,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(t,gl.TEXTURE_WRAP_T,wr);return x};
    gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);const t=this.tx={};
    t.A=tex(T2,NE,NE);this.putA();t.B=tex(T2,NE,NE);gl.texImage2D(T2,0,gl.RGBA8UI,512,512,0,gl.RGBA_INTEGER,gl.UNSIGNED_BYTE,this.B);t.C=tex(T2,NE,NE);gl.texImage2D(T2,0,gl.RGBA8UI,512,512,0,gl.RGBA_INTEGER,gl.UNSIGNED_BYTE,this.C);
    t.L=[0,1].map(i=>{const x=tex(T2,LM,LI);gl.texImage2D(T2,0,gl.RGBA8,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,this.lens[i]||new Uint8Array(512*512*4));gl.generateMipmap(T2);return x});
    t.field=tex(T2,LI,LI);gl.texImage2D(T2,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,D.img.field);t.relief=tex(T2,LM,LI);gl.texImage2D(T2,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,D.img.relief);gl.generateMipmap(T2);t.ctx=tex(T2,LI,LI);gl.texImage2D(T2,0,gl.RGB8,gl.RGB,gl.UNSIGNED_BYTE,D.img.ctx);
    t.atlas=tex(T2,LM,LI);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(T2,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,D.img.atlas);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(T2);
    const A=gl.TEXTURE_2D_ARRAY,ts=(navigator.deviceMemory||8)<4?256:512,sc=document.createElement('canvas');sc.width=sc.height=ts;const cx=sc.getContext('2d',{willReadFrequently:true});t.G=tex(A,LM,LI,gl.REPEAT);gl.texStorage3D(A,Math.log2(ts)+1,gl.RGBA8,ts,ts,20);
    for(let i=0;i<19;i++){cx.drawImage(D.img.ground,(i%4)*512,(i>>2)*512,512,512,0,0,ts,ts);gl.texSubImage3D(A,0,0,0,i,ts,ts,1,gl.RGBA,gl.UNSIGNED_BYTE,cx.getImageData(0,0,ts,ts).data)}gl.generateMipmap(A);
    const n=this.srect.length,r=new Float32Array(n*8),w=D.sprites.w,h=D.sprites.h,pp=D.sprites.ppu;this.srect.forEach((s,i)=>{r.set([(s[0]+.5)/w,(s[1]+.5)/h,(s[0]+s[2]-.5)/w,(s[1]+s[3]-.5)/h],i*4);r.set([s[2]/pp,s[3]/pp,s[4]/pp,s[5]/pp],(n+i)*4)});t.rect=tex(T2,NE,NE);gl.texImage2D(T2,0,gl.RGBA32F,n,2,0,gl.RGBA,gl.FLOAT,r);
    this.an=gl.getExtension('EXT_texture_filter_anisotropic');this.fb=gl.createFramebuffer();this.tiles.clear();this.spare=[];
    const vao=f=>{const v=gl.createVertexArray();gl.bindVertexArray(v);f();gl.bindVertexArray(null);return v},buf=(t,d,u)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,u||gl.STATIC_DRAW);return b},M=this.NG=20,gv=new Float32Array((M+1)**2*2),gi=new Uint16Array(M*M*6);let k=0;for(let j=0;j<=M;j++)for(let i=0;i<=M;i++){gv[k++]=i/M;gv[k++]=j/M}k=0;for(let j=0;j<M;j++)for(let i=0;i<M;i++){const a=j*(M+1)+i;gi.set([a,a+M+1,a+1,a+1,a+M+1,a+M+2],k);k+=6}
    this.vg=vao(()=>{buf(gl.ARRAY_BUFFER,gv);const a=this.pg.a('a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);buf(gl.ELEMENT_ARRAY_BUFFER,gi)});this.vq=vao(()=>{buf(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]));const a=this.pb.a('a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)});
    this.line_=g=>{const b=[];return{n:g.i.length,b,v:vao(()=>{b.push(buf(gl.ARRAY_BUFFER,g.v));[['p',2,0],['n',2,8],['s',3,16]].forEach(([k,c,o])=>{const a=this.pl.a(k);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,c,gl.FLOAT,false,28,o)});b.push(buf(gl.ELEMENT_ARRAY_BUFFER,g.i))})}};this.unline=g=>{gl.deleteVertexArray(g.v);for(const x of g.b)gl.deleteBuffer(x)};this.vl=this.lineGeo.map(this.line_);for(const p of this.paths)p.g=null;t.fog=tex(T2,LI,LI);gl.texImage2D(T2,0,gl.R8,512,512,0,gl.RED,gl.UNSIGNED_BYTE,this.fog||new Uint8Array(512*512));
    this.vs={n:0};this.vs.v=vao(()=>{buf(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]));let a=this.ps.a('q');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);this.vs.b=buf(gl.ARRAY_BUFFER,16,gl.DYNAMIC_DRAW);a=this.ps.a('i');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(a,1)});this.instKey='';
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    /* the coarse picture of the whole continent first; one tile is timed to know how fast this device paints */
    for(let j=0;j<3;j++)for(let i=0;i<2;i++)this.bake(1,i,j);const px=new Uint8Array(4);gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const t0=performance.now();this.bake(6,28,30);gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.bindFramebuffer(gl.FRAMEBUFFER,null);this.cost=Math.max(.5,performance.now()-t0);
  }
  putA(){const gl=this.gl,D=this.D,N=D.N,V=D.vis[this.year],a=new Uint8Array(4*N);for(let i=0;i<N;i++){a[4*i]=V[i];a[4*i+1]=D.flags[i];a[4*i+2]=D.cd[i]+128}gl.bindTexture(gl.TEXTURE_2D,this.tx.A);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8UI,512,512,0,gl.RGBA_INTEGER,gl.UNSIGNED_BYTE,a)}
  setYear(k){if(k===this.year)return;this.year=k;this.putA();this.ver=k===8?0:k+1;this.chunks.clear();this.instKey=''}
  /* theme colours: fn(cell) -> [r,g,b] or null. The old colours fade into the new ones */
  setLens(fn,fade){const D=this.D,V=D.vis[8],L=new Uint8Array(4*D.N),gl=this.gl;if(fn)for(let i=0;i<D.N;i++){if(V[i]<1||V[i]>20)continue;const c=fn(i);if(c){L[4*i]=c[0];L[4*i+1]=c[1];L[4*i+2]=c[2];L[4*i+3]=255}}
    [this.tx.L[0],this.tx.L[1]]=[this.tx.L[1],this.tx.L[0]];this.lens=[this.lens[1],L];this.on=[this.on[1],fn?1:0];gl.bindTexture(gl.TEXTURE_2D,this.tx.L[1]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,L);gl.generateMipmap(gl.TEXTURE_2D);this.lensT=fade?performance.now():-1e9;this.lensMix=fade?0:1}
  /* nature: 1 trees and hills too, 0 only towns and places, -1 no houses either, so that the colour of each hexagon can be seen */
  setShow(kinds,nature,extra){this.extra=!!extra;this.kinds=new Set(kinds);this.nature=nature>0?1:0;this.bare=nature<0;this.chunks.clear();this.instKey=''}
  has(s){return this.kinds.has(s.k)&&(!s.small||this.extra)}
  /* a veil over the municipalities for which open(m) is false */
  setFog(open){const D=this.D,gl=this.gl;this.chunks.clear();this.instKey='';if(!open){this.fogTo=0;this.fogOpen=null;return}const f=this.fog=new Uint8Array(D.N);for(let i=0;i<D.N;i++)f[i]=D.own[i]<D.M&&!open(D.own[i])?255:0;
    for(let i=0;i<D.N;i++)if(D.own[i]>=D.M){let a=0,n=0;for(let k=0;k<6;k++){const j=P.nb(i,k);if(j>=0&&D.own[j]<D.M){a+=f[j];n++}}if(n)f[i]=a/n}
    gl.bindTexture(gl.TEXTURE_2D,this.tx.fog);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,512,512,0,gl.RED,gl.UNSIGNED_BYTE,f);this.fogTo=1;this.fogOpen=open}
  /* lines drawn on top: {pts:[[x,z]..], c:[r,g,b], w: pixels, kind: 8 route | 9 dashed, round, end: length shown} */
  setPaths(L){const gl=this.gl;for(const p of this.paths)if(p.g){this.unline(p.g);p.g=null}this.paths=L||[]}
  sync(){this.gl.finish()}
  isIn(x,z){const c=P.cellAt(x,z);return c>=0&&this.D.own[c]<this.D.M}
  /* the sharpness of the picture, lower while a slow device moves the map */
  scale(d){this.dpr=d;const W=Math.round(this.vw*d),H=Math.round(this.vh*d);if(this.cv.width!==W||this.cv.height!==H){this.cv.width=W;this.cv.height=H}}
  /* ---------- camera */
  height(x,z){const u=clamp((x-X0)/DX,0,.9985)*728-.5,v=clamp((z-Z0)/DZ,0,.998)*852-.5,i=Math.max(0,u|0),j=Math.max(0,v|0),a=Math.max(0,u-i),b=Math.max(0,v-j),f=this.hf,i1=Math.min(727,i+1),j1=Math.min(851,j+1),t=(f[j*728+i]*(1-a)+f[j*728+i1]*a)*(1-b)+(f[j1*728+i]*(1-a)+f[j1*728+i1]*a)*b;return(t/255)**2*6000*HK}
  pitch(px){return lerp(74,51,smooth(Math.log(.5),Math.log(20),Math.log(px)))*Math.PI/180}
  view(){const c=this.cam,p=this.pitch(c.px),d=this.vh/2*F/c.px,h=this.height(c.x,c.z)*smooth(4,14,c.px),s=Math.sin(p),k=Math.cos(p),e=[c.x,h+d*s,c.z+d*k];this.v={e,s,k,d,as:this.vw/this.vh,h};const fx=F/this.v.as,M=this.M||(this.M=new Float32Array(16));
    M[0]=fx;M[1]=M[2]=M[3]=M[4]=0;M[5]=F*k;M[6]=0;M[7]=-s;M[8]=0;M[9]=-F*s;M[10]=0;M[11]=-k;M[12]=-fx*e[0];M[13]=-F*(e[1]*k-e[2]*s);M[14]=0;M[15]=e[1]*s+e[2]*k;return this.v}
  project(x,z,up=0){const M=this.M,y=this.height(x,z)+up,w=M[7]*y+M[11]*z+M[15];if(w<=.01)return null;return[(M[0]*x+M[12])/w*this.vw/2+this.vw/2,this.vh/2-(M[5]*y+M[9]*z+M[13])/w*this.vh/2,w]}
  ground(sx,sy){const v=this.v,nx=(sx/this.vw*2-1)*v.as/F,ny=(1-sy/this.vh*2)/F,dx=nx,dy=-v.s+v.k*ny,dz=-v.k-v.s*ny;let h=v.h,x=0,z=0;for(let i=0;i<5;i++){const t=Math.min((h-v.e[1])/Math.min(dy,-.02),6000);x=v.e[0]+dx*t;z=v.e[2]+dz*t;h=this.height(x,z)}return[x,z]}
  unit(w){return this.vh/2*F/w}
  mid(){const f=this.free;return[f.l+(this.vw-f.l-f.r)/2,f.t+(this.vh-f.t-f.b)/2]}
  /* close by, the middle of the free part of the screen can reach every coast and island; further out the continent moves to the centre */
  clampCam(){const c=this.cam,f=this.free;c.px=clamp(c.px,this.minPx,this.maxPx);this.view();const m=this.mid(),g=this.ground(m[0],m[1]),k=1-smooth(1,3,c.px),hx=k*Math.min(481,(this.vw-f.l-f.r)/2/c.px),hz=k*Math.min(561,(this.vh-f.t-f.b)/2/c.px/this.v.s);c.x+=clamp(g[0],-95+hx,868-hx)-g[0];c.z+=clamp(g[1],-60+hz,1062-hz)-g[1];this.view()}
  resize(w,h,dpr){this.vw=w;this.vh=h;this.dpr=dpr;const W=Math.round(w*dpr),H=Math.round(h*dpr);if(this.cv.width!==W||this.cv.height!==H){this.cv.width=W;this.cv.height=H}this.minPx=Math.min((w-10)/980,(h-150)/1100);this.maxPx=72;this.instKey='';this.clampCam()}
  /* ---------- tiles */
  bake(L,i,j){const gl=this.gl,U=1024/2**L,key=L+'/'+i+'/'+j,old=this.tiles.get(key);let x=this.spare.pop();const T2=gl.TEXTURE_2D;
    if(!x){x=this.mk(T2,gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR);gl.texStorage2D(T2,8,gl.RGBA8,TS,TS);if(this.an)gl.texParameterf(T2,this.an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(this.an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))}
    const u=this.pb.u,t=this.tx;gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,T2,x,0);gl.viewport(0,0,TS,TS);gl.disable(gl.BLEND);gl.useProgram(this.pb.p);this.bind([[T2,t.A],[T2,t.B],[T2,t.C],[T2,t.field],[T2,t.relief],[T2,t.ctx],[gl.TEXTURE_2D_ARRAY,t.G]]);['tA','tB','tC','tField','tRelief','tCtx','tG'].forEach((k,n)=>gl.uniform1i(u[k],n));
    gl.uniform3f(u.uRect,X0+i*U,Z0+j*U,U);gl.uniform1f(u.uPx,TS/U);gl.bindVertexArray(this.vq);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindTexture(T2,x);gl.generateMipmap(T2);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    if(old&&old.prev)this.spare.push(old.prev);this.tiles.set(key,{x,ver:this.ver,t0:performance.now(),prev:old?old.x:null,use:this.n||0,L})}
  /* tiles that cover the screen at the wanted level, nearest to the middle first */
  cover(){const v=this.v,dp=this.cam.px*this.dpr,L=clamp(Math.ceil(Math.log2(dp/.5/1.38)-(this.cost>26?1:0)),1,LMAX),U=1024/2**L,a=this.ground(0,0),b=this.ground(this.vw,0),c=this.ground(0,this.vh),d=this.ground(this.vw,this.vh),z0=Math.min(a[1],b[1])-1.5,z1=Math.max(c[1],d[1])+3.2,j0=Math.max(0,Math.floor((z0-Z0)/U)),j1=Math.min(Math.ceil(DZ/U)-1,Math.floor((z1-Z0)/U)),m=this.mid(),g=this.ground(m[0],m[1]),o=[];
    for(let j=j0;j<=j1;j++){const za=clamp(Z0+j*U,a[1],c[1]),x0=lerp(a[0],c[0],(za-a[1])/(c[1]-a[1]||1)),x1=lerp(b[0],d[0],(za-a[1])/(c[1]-a[1]||1)),i0=Math.max(0,Math.floor((x0-X0-.5)/U)),i1=Math.min(Math.ceil(DX/U)-1,Math.floor((x1-X0+.5)/U));for(let i=i0;i<=i1;i++)o.push([L,i,j,Math.hypot(X0+(i+.5)*U-g[0],(Z0+(j+.5)*U-g[1])*1.1)])}return o}
  /* ---------- little models on the hexagons */
  tree(i,k){const D=this.D,v=D.vis[this.year][i],r=rnd(i,k*7+1),lat=i>>9,el=D.elev[i]*20,s=this.sid;
    switch(v){case 1:return r<.34?s.rain1:r<.67?s.rain2:r<.93?s.rain3:s.babacu;case 2:return lat>470&&el>480?(r<.5?s.arau1:r<.8?s.arau2:s.atl2):r<.46?s.atl1:r<.92?s.atl2:s.ipe;case 3:return r<.4?s.rain2:r<.7?s.buriti:s.wet1;case 4:return r<.36?s.cerr1:r<.68?s.cerr2:r<.93?s.cerr3:r<.97?s.ipe:s.buriti;
      case 5:return r<.36?s.caat1:r<.7?s.caat2:r<.95?s.caat3:s.carnauba;case 7:return r<.45?s.wet1:r<.85?s.wet2:s.buriti;case 8:return s.mangue;case 13:return r<.5?s.euc1:s.euc2;case 17:return s.coffee}
    const b=(D.flags[i]>>2)&7;return b===1?s.rain3:b===2?s.caat2:b===3?s.cerr2:b===4?s.atl2:b===6?s.wet2:s.cerr3}
  cell(i,out){
    const D=this.D,v=D.vis[this.year][i];if(this.fogOpen&&D.own[i]<D.M&&!this.fogOpen(D.own[i]))return;if(this.bare||v===0||v===20||v===22){if(D.cityAt.has(i)&&!this.bare)this.city(i,D.cityAt.get(i),(dx,dz,sc,id)=>out.push(Q*((i&511)+.5*(i>>9&1))+dx,1.5*(i>>9)+dz,sc,id),()=>{});else this.site(i,out);return}if(v===21)return;
    const r=i>>9,c=i&511,x=Q*(c+.5*(r&1)),z=1.5*r,s=this.sid,N=this.nature,pop=D.cityAt.get(i),st=D.siteAt.get(i),rel=D.flags[i]&3;if(!N&&pop==null&&!(st&&this.has(st)))return;
    const put=(dx,dz,sc,id)=>out.push(x+dx,z+dz,sc,id),wet=k=>{const j=P.nb(i,k),q=j<0?0:D.vis[this.year][j];return q===0||q===20||q===22};
    const ring=(n,rad,p,sc,seed)=>{if(!N)return;for(let k=0;k<n;k++){const a=(k/n)*6.283+rnd(i,seed+k)*.7,q=Math.floor(((a+.5236)%6.283)/1.0472)%6;if(rnd(i,seed+40+k)>p||wet(q))continue;const u=rad*(.86+rnd(i,seed+20+k)*.28);put(Math.cos(a)*u,Math.sin(a)*u*.92,sc*(.86+rnd(i,seed+60+k)*.28),this.tree(i,seed+k))}};
    if(pop!=null){this.city(i,pop,put,ring);return}
    if(st&&this.has(st)&&st.sp){this.site(i,out);const q=st.k;if(q==='parq')ring(5,.66,v<=8?.8:.3,.9,3);else if(!['mon','pico','est','aero'].includes(q)&&v<=8&&v!==6)ring(6,.74,.45,.78,3);return}
    if(!N)return;
    if(rel===2&&v!==10&&rnd(i,90)<.86){const b=(D.flags[i]>>2)&7,a=rnd(i,91),hi=D.etop[i]*20;let id=b===4?(hi>1900?(a<.6?s.peak:s.ridge1):a<.34?s.dome1:a<.66?s.dome2:a<.84?s.ridge1:s.ridge2):b===3||b===2?(a<.36?s.mesa1:a<.7?s.mesa2:a<.85?s.ridge1:s.ridge2):b===1?(hi>1400?(a<.5?s.mesa1:s.peak):a<.5?s.ridge1:s.ridge2):a<.5?s.hill1:s.ridge2;put((rnd(i,92)-.5)*.16,.05,.93+rnd(i,93)*.14,id);ring(6,.80,v<=8?.7:.22,.72,3);return}
    if(rel===1&&v!==10&&v!==18&&rnd(i,90)<.62){const a=rnd(i,91),id=v<=3?s.hill1:v===5||v===4?(a<.5?s.hill3:s.hill2):a<.34?s.hill1:a<.7?s.hill2:s.hill3;put((rnd(i,92)-.5)*.24,-.02,.86+rnd(i,93)*.16,id);ring(6,.74,v<=3?.85:v<=8?.5:.16,.76,3);return}
    switch(v){
      case 1:case 2:case 3:put((rnd(i,5)-.5)*.3,(rnd(i,6)-.5)*.3,1.02,this.tree(i,0));ring(6,.60,.94,1.0,3);break;case 4:put((rnd(i,5)-.5)*.5,(rnd(i,6)-.5)*.5,.9,this.tree(i,0));ring(5,.58,.62,.92,3);break;case 5:ring(5,.50,.72,.95,3);break;
      case 6:if(rnd(i,5)<.20)put((rnd(i,6)-.5)*.7,(rnd(i,7)-.5)*.6,.9,rnd(i,8)<.4?s.cattle1:this.tree(i,0));break;case 7:ring(4,.50,.62,.95,3);break;case 8:put(0,.1,1,s.mangue);ring(5,.56,.8,.95,3);break;case 9:put(0,.05,.95,rnd(i,5)<.5?s.ridge1:s.ridge2);break;case 10:put(0,.02,.95,rnd(i,5)<.5?s.dunes:s.lencois);break;
      case 11:{const a=rnd(i,5);if(a<.34)put((rnd(i,6)-.5)*.8,(rnd(i,7)-.5)*.7,1.0,rnd(i,8)<.55?s.cattle1:s.cattle2);if(rnd(i,9)<.42)ring(2,.55,.8,.80,3);break}case 12:if(rnd(i,5)<.30)put((rnd(i,6)-.5)*.5,(rnd(i,7)-.5)*.5,.95,s.farm);ring(3,.62,.5,.80,3);break;case 13:put(0,-.05,1.0,s.euc1);ring(5,.60,.85,.92,3);break;
      case 14:case 16:if(rnd(i,5)<.13)put((rnd(i,6)-.5)*.6,(rnd(i,7)-.5)*.5,.95,s.farm);else if(rnd(i,9)<.18)ring(2,.6,.8,.72,3);break;case 15:if(rnd(i,5)<.05)put(0,0,1,s.usina);break;case 17:put((rnd(i,6)-.5)*.3,(rnd(i,7)-.5)*.3,1.05,s.coffee);if(rnd(i,8)<.5)put(.35,.45,.9,s.coffee);break;
      case 18:{const m=D.own[i],p=m<D.M?D.T.p26[m]:0;put(0,.05,.98,p>1e6?s.med2:p>3e5?s.cid1:p>8e4?s.cid3:s.vila1);break}case 19:put(0,.05,1.05,s.mine)}
  }
  city(i,m,put,ring){const D=this.D,s=this.sid,p=D.T.p26[m],a=rnd(i,1),b=(D.flags[i]>>2)&7;
    if(p>=1.6e6)put(0,.04,1.03,a<.5?s.met1:s.met2);else if(p>=6e5)put(0,.04,1.10,a<.5?s.met2:s.big1);else if(p>=2e5)put(0,.04,1.05,a<.5?s.big1:s.big2);else if(p>=7e4)put(0,.03,1.08,a<.5?s.med1:s.med2);else if(p>=2.2e4)put(0,.03,1.02,[s.cid1,s.cid2,s.cid3][a*3|0]);else put(0,.03,p>=1.2e4?1.22:1.06,b===1&&a<.7?s.norte1:[s.vila1,s.vila2,s.vila3][a*3|0]);if(p<2e5)ring(5,.84,.42,.66,3)}
  site(i,out){const s=this.D.siteAt.get(i);if(!s||!this.has(s)||!s.sp)return;const r=i>>9,c=i&511,id=this.sid[s.sp];if(id==null)return;const big={mine:1.05,farm:1.25,cattle1:1.5,cattle2:1.4,coffee:1.4,festa:1.3,univ:1.25,lab:1.3,museu:1.35,palacio:1.35,teatro:1.45,mercado:1.4,estatua:1.6,igreja:1.45,forte:1.4,observ:1.15,parque:1.3,ruina:1.4,wind:1.45,solar:1.4,thermal:1.3,usina:1.35,rig:1.35,farol:1.5,port:1.12,airport:1.18,euc1:1.4,euc2:1.4}[s.sp]||(/^(rain|atl|cerr|caat|wet|buriti|babacu|carnauba|coco|arau|mangue)/.test(s.sp)?1.5:1);out.push(Q*(c+.5*(r&1)),1.5*r+.03,big,id)}
  chunk(r,k){const key=r*16+k;let a=this.chunks.get(key);if(a)return a;const o=[];for(let c=k*32;c<k*32+32;c++)this.cell(r*512+c,o);const n=o.length/4,ix=[...Array(n).keys()].sort((p,q)=>o[p*4+1]-o[q*4+1]);a=new Float32Array(o.length);ix.forEach((p,j)=>{for(let q=0;q<4;q++)a[j*4+q]=o[p*4+q]});if(this.chunks.size>5000)this.chunks.clear();this.chunks.set(key,a);return a}
  buildInstances(){const a=this.ground(0,0),b=this.ground(this.vw,0),c=this.ground(0,this.vh),d=this.ground(this.vw,this.vh),r0=clamp(Math.floor((Math.min(a[1],b[1])-1.5)/1.5),0,511),r1=clamp(Math.ceil((Math.max(c[1],d[1])+3.5)/1.5),0,511),k0=clamp(Math.floor((Math.min(a[0],c[0])-2)/Q/32),0,15),k1=clamp(Math.floor((Math.max(b[0],d[0])+2)/Q/32),0,15),key=[r0>>2,(r1+3)>>2,k0,k1].join();
    if(key===this.instKey)return;this.instKey=key;const R0=(r0>>2)*4,R1=Math.min(511,((r1+3)>>2)*4),L=[];let n=0;for(let r=R0;r<=R1;r++)for(let k=k0;k<=k1;k++){const q=this.chunk(r,k);if(q.length){L.push(q);n+=q.length}}
    if(!this.ib||this.ib.length<n)this.ib=new Float32Array(Math.ceil(n*1.4)+64);let p=0;for(const q of L){this.ib.set(q,p);p+=q.length}const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,this.vs.b);gl.bufferData(gl.ARRAY_BUFFER,this.ib.subarray(0,p),gl.DYNAMIC_DRAW);this.vs.n=p/4}
  /* ---------- drawing; returns true while tiles are still to be painted or fading */
  bind(list){const gl=this.gl;list.forEach(([t,x],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(t,x)});gl.activeTexture(gl.TEXTURE0)}
  render(now,moving){
    if(this.lost)return false;const gl=this.gl,v=this.view(),px=this.cam.px,dp=px*this.dpr,T2=gl.TEXTURE_2D;this.n=(this.n||0)+1;let busy=false;
    /* paint what is missing, a little per frame */
    const cov=this.cover(),miss=cov.filter(t=>{const q=this.tiles.get(t[0]+'/'+t[1]+'/'+t[2]);return!q||q.ver!==this.ver}).sort((a,b)=>a[3]-b[3]);let left=Math.max(1,Math.floor((moving?7:13)/this.cost));if(moving&&this.cost>9&&this.n%Math.ceil(this.cost/9))left=0;for(const t of miss){if(left--<=0)break;this.bake(t[0],t[1],t[2])}if(miss.length)busy=true;
    this.lensMix=clamp((now-(this.lensT||-1e9))/320,0,1);if(this.lensMix<1)busy=true;if(this.fogTo!=null&&this.fogA!==this.fogTo){const s=clamp(now-(this.fT||now),0,60)/420;this.fogA=this.fogTo>this.fogA?Math.min(this.fogTo,this.fogA+s):Math.max(this.fogTo,this.fogA-s);busy=true}this.fT=now;
    gl.viewport(0,0,this.cv.width,this.cv.height);const off=lerp(this.on[0],this.on[1],this.lensMix)*.27;gl.clearColor(...[.050,.235,.385].map(v=>lerp(v,.2233*1.01,off)),1);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.BLEND);const haze=smooth(6,16,px)*.34,u=this.pg.u,t=this.tx;gl.useProgram(this.pg.p);
    this.bind([[T2,null],[T2,null],[T2,t.L[0]],[T2,t.L[1]],[T2,t.B],[T2,t.C],[T2,t.field],[T2,t.relief],[T2,t.fog]]);gl.uniform1f(u.uFog,this.fogA);['tT','tP','tL0','tL1','tB','tC','tField','tRelief','tFog'].forEach((k,i)=>u[k]&&gl.uniform1i(u[k],i));gl.uniformMatrix4fv(u.uVP,false,this.M);gl.uniform1f(u.uPx,dp);gl.uniform1f(u.uOn0,this.on[0]);gl.uniform1f(u.uOn1,this.on[1]);gl.uniform1f(u.uMix,this.lensMix);gl.uniform1f(u.uDist,v.d);gl.uniform1f(u.uHaze,haze);gl.uniform1f(u.uDim,this.dim||1);gl.uniform1i(u.uSel,this.sel);gl.uniform1i(u.uSelS,this.selS);gl.uniform2i(u.uHex,this.hex<0?-1:this.hex&511,this.hex<0?-1:this.hex>>9);
    gl.bindVertexArray(this.vg);cov.sort((a,b)=>a[2]-b[2]);
    for(const[L,i,j]of cov){const U=1024/2**L,q=this.tiles.get(L+'/'+i+'/'+j);let a=q,ka=0,ai=i,aj=j,pr=null,kb=0;if(q)q.use=this.n;
      const up=k0=>{for(let k=k0;k<=L-1;k++){const p=this.tiles.get((L-k)+'/'+(i>>k)+'/'+(j>>k));if(p){p.use=this.n;return[p,k]}}return null};if(!a){const f=up(1);if(!f)continue;[a,ka]=f}
      let fade=1;if(ka===0){fade=clamp((now-a.t0)/200,0,1);if(fade<1){busy=true;if(a.prev){pr=a.prev;kb=0}else{const f=up(1);if(f){pr=f[0].x;kb=f[1]}else fade=1}}else if(a.prev){this.spare.push(a.prev);a.prev=null}}
      const uv=(loc,k)=>{const s=2**k;gl.uniform3f(loc,(i-((i>>k)<<k))/s,(j-((j>>k)<<k))/s,1/s)};gl.activeTexture(gl.TEXTURE0);gl.bindTexture(T2,a.x);uv(u.uTU,ka);if(fade<1){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(T2,pr);uv(u.uPU,kb)}gl.uniform1f(u.uFade,fade);gl.uniform3f(u.uRect,X0+i*U,Z0+j*U,U);gl.drawElements(gl.TRIANGLES,this.NG*this.NG*6,gl.UNSIGNED_SHORT,0)}
    if(this.tiles.size>MAXT){const L=[...this.tiles.entries()].filter(e=>e[1].L>1&&e[1].use<this.n-2).sort((a,b)=>a[1].use-b[1].use);for(const[k,q]of L.slice(0,this.tiles.size-MAXT)){this.spare.push(q.x);if(q.prev)this.spare.push(q.prev);this.tiles.delete(k)}while(this.spare.length>8)gl.deleteTexture(this.spare.pop())}
    /* rivers, borders, roads, railways */
    gl.enable(gl.BLEND);gl.useProgram(this.pl.p);const w=this.pl.u;this.bind([[T2,t.field],[T2,t.A]]);gl.uniform1i(w.tField,0);gl.uniform1i(w.tA,1);gl.uniformMatrix4fv(w.uVP,false,this.M);gl.uniform1f(w.uPx,px);
    const line=(k,wid,al,sm,g=this.vl[k],c,end)=>{if(al<=.01)return;gl.uniform1i(w.uKind,k);gl.uniform1f(w.uEnd,end??1e9);gl.uniform3f(w.uWid,...wid);gl.uniform1f(w.uA,al);gl.uniform1f(w.uSmall,sm);if(c)gl.uniform3f(w.uC,...c);gl.bindVertexArray(g.v);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_INT,0)},th=(this.on[1]?.45:1)*(1-this.fogA*.55);
    line(0,[.34,.55,1.1],th,1);line(3,[.10,2.2,0],1,0);line(4,[.13,3.1,0],1,0);if(this.show.roads){line(2,[.115,1,0],smooth(5,11,px)*.95*th,0);line(1,[.10,.7,.5],smooth(4.5,10,px)*th,0)}
    for(const p of this.paths){if(!p.g){const l=[1,...p.pts[0]];for(let i=1;i<p.pts.length;i++)l.push(p.pts[i][0]-p.pts[i-1][0],p.pts[i][1]-p.pts[i-1][1]);p.g=this.line_(this.ribbon([l],1,p.round??2))}gl.uniform1f(w.uT,p.anim?this.t:0);line(p.kind||8,[0,p.w||6,0],p.a??1,0,p.g,p.c||[1,.82,.3],p.end)}
    /* models */
    const grow=smooth(6.2,11,px);if(grow>.01){this.buildInstances();if(this.vs.n){gl.useProgram(this.ps.p);const s=this.ps.u;this.bind([[T2,t.field],[T2,t.rect],[T2,t.atlas]]);gl.uniform1i(s.tField,0);gl.uniform1i(s.tRect,1);gl.uniform1i(s.tS,2);gl.uniformMatrix4fv(s.uVP,false,this.M);gl.uniform2f(s.uView,this.vw,this.vh);gl.uniform1f(s.uFoc,this.vh/2*F);gl.uniform1f(s.uDist,v.d);gl.uniform1f(s.uHaze,haze);gl.uniform1f(s.uGrow,.35+.65*grow);gl.uniform1f(s.uA,Math.min(1,grow*1.6));gl.bindVertexArray(this.vs.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,this.vs.n)}}
    gl.bindVertexArray(null);return busy}
}
P.Map3D=Map3D;
})();

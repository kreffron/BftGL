/* Great Lakes 1812-1814: WebGL2 renderer. Painted-miniature look, terrain, water, sky, shadows, smoke. */
window.GFX=(()=>{
const TH=window.TH,PI=Math.PI,{clamp,toW}=TH,rr=TH.rr;let W=TH.W,H=TH.H;
let gl=null,CW=800,CH=500,dpr=1,time=0,SC=null,LT=null;
const cam={tx:W/2,tz:H/2,yaw:0,pitch:.75,dist:1200};
const CC={};const hx=h=>CC[h]||(CC[h]=[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255]);
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const HT=(x,z)=>SC?SC.height(x,z):0;

/* ---------- light and season presets ---------- */
const LIGHTS={
 afternoon:{L:[-.55,.42,.72],sun:[1.08,.88,.66],sky:[.42,.46,.53],gnd:[.24,.19,.13],fog:[.82,.79,.7],top:[.42,.6,.82],hor:[.88,.84,.74],fd:1/4600,shadow:1},
 dawn:{L:[.62,.26,-.74],sun:[1.05,.8,.64],sky:[.5,.55,.66],gnd:[.3,.3,.34],fog:[.8,.82,.88],top:[.5,.6,.76],hor:[.98,.84,.74],fd:1/3600,shadow:1},
 dusk:{L:[.72,.2,.44],sun:[1.12,.72,.46],sky:[.46,.38,.42],gnd:[.2,.15,.12],fog:[.78,.62,.52],top:[.34,.38,.58],hor:[.98,.68,.48],fd:1/3400,shadow:1},
 night:{L:[.3,.62,.42],sun:[.5,.56,.78],sky:[.26,.3,.42],gnd:[.08,.08,.11],fog:[.07,.09,.15],top:[.02,.03,.08],hor:[.12,.15,.24],fd:1/2600,shadow:.6}};
const SEASON={
 autumn:{g1:'#7a8a42',g2:'#a8a05a',floor:'#6b5a30',sw1:'#56633a',sw2:'#6d7442',road:'#a8925f',sand:'#bcae80',field:['#9c7a4a','#b5925a'],trees:['#c0612b','#d88b2e','#a8452a','#e0b040','#6f7d3a','#8c3b25','#c77a2a','#556b2f'],grass:['#8f9a4c','#a59a52','#7b8a40','#b09a5a']},
 winter:{g1:'#dfe6ee',g2:'#f2f5f8',floor:'#cdd4dc',sw1:'#c8d0d8',sw2:'#d8dee6',road:'#b9ab8f',sand:'#d4d8dc',field:['#e8ecf0','#d6dce2'],trees:['#5b4a3a','#5b4a3a','#4e3f31','#5b4a3a','#3f5a3a','#4e3f31','#5b4a3a','#3a5232'],grass:[]},
 spring:{g1:'#6a8a3e',g2:'#86a04e',floor:'#58603a',sw1:'#4f6236',sw2:'#62723e',road:'#9a8a62',sand:'#ac9e76',field:['#7a6a46','#8c7a50'],trees:['#7aa046','#8ab456','#6a9440','#9cbc62','#5a8a3e','#a8c070','#6e9a46','#c8d098'],grass:['#7a9a44','#8eaa50','#6a8a3c']},
 summer:{g1:'#5f7a38',g2:'#7f9446',floor:'#4e5a2a',sw1:'#4a5a32',sw2:'#5e6a3a',road:'#9a8a60',sand:'#a89a70',field:['#c2a85a','#b09048'],trees:['#3f6a2e','#4f7a34','#355a28','#5a8238','#2f5a30','#46702f','#3a6630','#2e5228'],grass:['#6b8a3c','#7f9446','#5e7a34']}};

/* ---------- GL helpers ---------- */
function shd(t,src){const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
function prog(v,f){const p=gl.createProgram();gl.attachShader(p,shd(gl.VERTEX_SHADER,v));gl.attachShader(p,shd(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p}
const VS=`#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;
layout(location=3) in vec4 iA;layout(location=4) in vec3 iS;layout(location=5) in vec4 iC;
uniform mat4 uVP;uniform mat4 uLVP;out vec3 vN;out vec3 vC;out float vE;out vec3 vW;out vec4 vL;
void main(){float c=cos(iA.w),s=sin(iA.w);vec3 p=aP*iS;p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c)+iA.xyz;
vec3 n=aN/iS;n=normalize(vec3(n.x*c-n.z*s,n.y,n.x*s+n.z*c));vN=n;vC=aC*iC.rgb;vE=iC.a;vW=p;vL=uLVP*vec4(p,1.);gl_Position=uVP*vec4(p,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vN;in vec3 vC;in float vE;in vec3 vW;in vec4 vL;
uniform vec3 uL,uSun,uSky,uGnd,uFog,uEye,uRock;uniform float uFD,uMode,uTime,uTree,uShOn,uSnow;uniform vec2 uCld;uniform sampler2DShadow uSh;uniform vec4 uSel[6];
out vec4 o;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float shadow(){if(uShOn<.01)return 1.;vec3 p=vL.xyz/vL.w*.5+.5;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.||p.z>1.)return 1.;float s=0.;vec2 t=vec2(1./2048.);
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(uSh,vec3(p.xy+vec2(i,j)*t*1.4,p.z-.0012));return mix(1.,s/9.,uShOn);}
void main(){vec3 n=normalize(vN);vec3 col=vC;float e=vE;
 if(e>1.5){if(e>2.4&&uCld.x>0.){vec3 d=normalize(vW-uEye);if(d.y>.004){vec2 q=d.xz/(d.y+.12)*1.5+vec2(uTime*.004,uTime*.0015);
   float nn=vn(q)*.5+vn(q*2.1+7.)*.25+vn(q*4.3+3.)*.15+vn(q*8.7+1.)*.1;float cv=smoothstep(1.-uCld.x,1.-uCld.x+.3,nn)*smoothstep(0.,.05,d.y);
   float sd=.5+.5*dot(normalize(vec3(d.x,.001,d.z)),normalize(vec3(uL.x,.001,uL.z)));vec3 lit=mix(uSky*1.2+vec3(.07),uSun*.85+uSky*.45,sd*.8);
   vec3 cc=mix(lit,lit*.5,clamp(uCld.y*(nn-.35)*1.6,0.,1.));col=mix(col,cc,cv*.93);}}o=vec4(col,1.);return;}
 if(e<-.5){e=0.;float r=h2(floor(gl_FragCoord.xy));if(uTree>1.5)discard;if(uTree>.5&&r<.62)discard;
  float dc=distance(vW,uEye);if(dc<170.&&r<1.-dc/170.)discard;
  for(int i=0;i<6;i++){vec4 s=uSel[i];if(s.w>0.&&distance(vW.xz,s.xy)<s.w&&r<.72)discard;}}
 if(uMode>.5&&uMode<1.5){float d=vn(vW.xz*.045)*.5+vn(vW.xz*.19)*.3+vn(vW.xz*.95)*.2;col*=.8+.42*d;
  float pt=vn(vW.xz*.0042+3.1)*.6+vn(vW.xz*.013)*.4;float ns=1.-uSnow*.85;
  col*=mix(vec3(1.),mix(vec3(.9,.97,.9),vec3(1.08,1.04,.84),smoothstep(.3,.72,pt)),ns);
  float dc0=distance(vW,uEye);float fine=vn(vW.xz*2.3)*.6+h2(floor(vW.xz*1.6))*.4;col*=1.+(fine-.5)*.2*smoothstep(700.,120.,dc0)*ns;
  float sl=1.-n.y;col=mix(col,uRock*(.8+.35*d),smoothstep(.16,.4,sl));
  if(uSnow>.5)col=mix(col,vec3(.94,.96,.99)*(.9+.1*d),smoothstep(.36,.16,sl)*.8);}
 vec3 V=normalize(uEye-vW);float spec=0.;
 if(uMode>1.5){vec2 q=vW.xz;float t=uTime;n=normalize(vec3((vn(q*.035+t*.25)-.5)*.32+(vn(q*.12-t*.35)-.5)*.18,1.,(vn(q*.045-t*.2)-.5)*.32));
  vec3 R=reflect(-uL,n);spec=pow(max(dot(R,V),0.),70.)*.9;float fr=pow(1.-max(dot(n,V),0.),3.);col=mix(col*(.85+.3*vn(q*.02)),uSky*1.25,fr*.55);}
 float d=max(dot(n,uL),0.);float hm=.5+.5*n.y;float sh=shadow();
 vec3 lit=col*(mix(uGnd,uSky,hm)+uSun*d*sh)+uSun*spec*sh;col=mix(lit,col,e);
 float f=1.-exp(-pow(distance(vW,uEye)*uFD,1.5));o=vec4(mix(col,uFog,clamp(f,0.,.86)),1.);}`;
const SVS=`#version 300 es
layout(location=0) in vec3 aP;layout(location=3) in vec4 iA;layout(location=4) in vec3 iS;uniform mat4 uLVP;
void main(){float c=cos(iA.w),s=sin(iA.w);vec3 p=aP*iS;p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c)+iA.xyz;gl_Position=uLVP*vec4(p,1.);}`;
const SFS=`#version 300 es
precision mediump float;void main(){}`;
const PVS=`#version 300 es
layout(location=0) in vec2 aQ;layout(location=1) in vec4 iP;layout(location=2) in vec4 iC;
uniform mat4 uVP;uniform vec3 uR;uniform vec3 uU;out vec2 vQ;out vec4 vC;
void main(){vec3 p=iP.xyz+(uR*aQ.x+uU*aQ.y)*iP.w;vQ=aQ;vC=iC;gl_Position=uVP*vec4(p,1.);}`;
const PFS=`#version 300 es
precision highp float;in vec2 vQ;in vec4 vC;uniform vec3 uFog;uniform vec3 uLit;out vec4 o;
void main(){float r=dot(vQ,vQ);if(r>1.)discard;float a=vC.a*(1.-r)*(1.-r*.5);float fl=step(.95,vC.a);o=vec4(mix(vC.rgb*uLit,vC.rgb,fl),a*(fl>.5?1.:.8));}`;

let PL,PSH,PP,UL={},USH={},UP={};
function gB(){const P=[],N=[],I=[];const f=(n,u,v)=>{const b=P.length/3;for(const[s,t]of[[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(n[0]*.5+u[0]*.5*s+v[0]*.5*t,n[1]*.5+u[1]*.5*s+v[1]*.5*t+.5,n[2]*.5+u[2]*.5*s+v[2]*.5*t);N.push(...n)}I.push(b,b+1,b+2,b,b+2,b+3)};
 f([1,0,0],[0,1,0],[0,0,1]);f([-1,0,0],[0,0,1],[0,1,0]);f([0,1,0],[0,0,1],[1,0,0]);f([0,-1,0],[1,0,0],[0,0,1]);f([0,0,1],[1,0,0],[0,1,0]);f([0,0,-1],[0,1,0],[1,0,0]);return{P,N,I}}
function gS(la=6,lo=10,col){const P=[],N=[],I=[],C=[];for(let i=0;i<=la;i++){const th=i/la*PI;for(let j=0;j<=lo;j++){const ph=j/lo*2*PI,x=Math.sin(th)*Math.cos(ph),y=Math.cos(th),z=Math.sin(th)*Math.sin(ph);P.push(x,y,z);N.push(x,y,z);if(col)C.push(...col(y))}}
 for(let i=0;i<la;i++)for(let j=0;j<lo;j++){const a=i*(lo+1)+j,b=a+lo+1;I.push(a,a+1,b,b,a+1,b+1)}return{P,N,I,C:col?C:null}}
function gC(n=8){const P=[],N=[],I=[];for(let j=0;j<n;j++){const a0=j/n*2*PI,a1=(j+1)/n*2*PI,am=(a0+a1)/2,nn=[Math.cos(am)*.8,.6,Math.sin(am)*.8],b=P.length/3;
 P.push(Math.cos(a0),0,Math.sin(a0),0,1,0,Math.cos(a1),0,Math.sin(a1));N.push(...nn,...nn,...nn);I.push(b,b+1,b+2)}return{P,N,I}}
function gGrass(n=7){/* a clump of leaning blades, dark at the root */const P=[],N=[],I=[],C=[];for(let k=0;k<n;k++){const a=k/n*2*PI+Math.sin(k*7.3)*.5,r0=.18*Math.abs(Math.sin(k*2.3)),l=.3+.35*Math.abs(Math.sin(k*3.1)),h=.55+.45*Math.abs(Math.sin(k*5.7)),ca=Math.cos(a),sa=Math.sin(a),w=.13,b=P.length/3;
 P.push(ca*r0-sa*w,0,sa*r0+ca*w,ca*r0+sa*w,0,sa*r0-ca*w,ca*(l+r0),h,sa*(l+r0));for(let q=0;q<3;q++)N.push(ca*.3,1,sa*.3);C.push(.5,.55,.45,.5,.55,.45,1.15,1.12,1);I.push(b,b+1,b+2)}return{P,N,I,C}}
function gFrond(n=6){/* a fern or a sapling's spray of leaves */const P=[],N=[],I=[],C=[];for(let k=0;k<n;k++){const a=k/n*2*PI,ca=Math.cos(a),sa=Math.sin(a),w=.22,b=P.length/3;
 P.push(-sa*w,0,ca*w,sa*w,0,-ca*w,ca*.85,.8,sa*.85,ca*.45-sa*w*.7,.75,sa*.45+ca*w*.7,ca*.45+sa*w*.7,.75,sa*.45-ca*w*.7);for(let q=0;q<5;q++)N.push(ca*.25,1,sa*.25);C.push(.55,.6,.5,.55,.6,.5,1.1,1.1,1,.9,.92,.85,.9,.92,.85);I.push(b,b+3,b+2,b+1,b+4,b+2,b,b+1,b+2)}return{P,N,I,C}}
function gCone(n=9){/* a cone shaded from a dark skirt to a light tip */const P=[],N=[],I=[],C=[];for(let j=0;j<n;j++){const a0=j/n*2*PI,a1=(j+1)/n*2*PI,am=(a0+a1)/2,nn=[Math.cos(am)*.8,.6,Math.sin(am)*.8],b=P.length/3,jt=.08*Math.sin(j*4.7);
 P.push(Math.cos(a0)*(1+jt),0,Math.sin(a0)*(1+jt),0,1,0,Math.cos(a1),0,Math.sin(a1));N.push(...nn,...nn,...nn);C.push(.58,.6,.55,1.12,1.12,1.05,.58,.6,.55);I.push(b,b+1,b+2)}return{P,N,I,C}}
function buf(data,T,target){const b=gl.createBuffer();gl.bindBuffer(target||gl.ARRAY_BUFFER,b);gl.bufferData(target||gl.ARRAY_BUFFER,new T(data),gl.STATIC_DRAW);return b}
function geo(g){const C=g.C||new Array(g.P.length).fill(1),big=g.P.length/3>65000;return{pb:buf(g.P,Float32Array),nb:buf(g.N,Float32Array),cb:buf(C,Float32Array),ib:buf(g.I,big?Uint32Array:Uint16Array,gl.ELEMENT_ARRAY_BUFFER),count:g.I.length,it:big?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT}}
function freeGeo(g){for(const k of['pb','nb','cb','ib'])gl.deleteBuffer(g[k])}
function attr(loc,b,n){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,0,0)}
function inst(G,cap){const vao=gl.createVertexArray();gl.bindVertexArray(vao);attr(0,G.pb,3);attr(1,G.nb,3);attr(2,G.cb,3);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,G.ib);
 const ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,cap*44,gl.DYNAMIC_DRAW);
 for(const[l,n,o]of[[3,4,0],[4,3,16],[5,4,28]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,44,o);gl.vertexAttribDivisor(l,1)}
 gl.bindVertexArray(null);return{vao,ib,G,n:0,cap,arr:new Float32Array(cap*11)}}
function freeInst(M){gl.deleteVertexArray(M.vao);gl.deleteBuffer(M.ib)}
function put(M,x,y,z,yaw,sx,sy,sz,c,e=0){if(M.n>=M.cap)return;const a=M.arr,o=M.n*11;a[o]=x;a[o+1]=y;a[o+2]=z;a[o+3]=yaw;a[o+4]=sx;a[o+5]=sy;a[o+6]=sz;a[o+7]=c[0];a[o+8]=c[1];a[o+9]=c[2];a[o+10]=e;M.n++}
function upload(M){gl.bindBuffer(gl.ARRAY_BUFFER,M.ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,M.arr,0,M.n*11)}
function drawM(M){if(!M||!M.n)return;gl.bindVertexArray(M.vao);gl.drawElementsInstanced(gl.TRIANGLES,M.G.count,M.G.it,0,M.n)}

let GB,GS,GCn,GP,GSf,GSh,GCs,GGr,GFr,dBox,dSph,spr,shTex,shFbo,sky=null,terrain=null,water=null,st={};
function init(cv){gl=cv.getContext('webgl2',{antialias:true});if(!gl)return false;
 PL=prog(VS,FS);PSH=prog(SVS,SFS);PP=prog(PVS,PFS);
 for(const k of['uVP','uLVP','uL','uSun','uSky','uGnd','uFog','uEye','uRock','uFD','uMode','uTime','uTree','uShOn','uSnow','uSh','uSel','uCld'])UL[k]=gl.getUniformLocation(PL,k);
 USH.lvp=gl.getUniformLocation(PSH,'uLVP');for(const k of['uVP','uR','uU','uFog','uLit'])UP[k]=gl.getUniformLocation(PP,k);
 GB=geo(gB());GS=geo(gS());GCn=geo(gC(7));GP=geo(gC(4));GSf=geo(gS(2,4));GSh=geo(gS(5,8,y=>{const k=.6+.52*Math.pow(y*.5+.5,.8);return[k,k,k*.97]}));GCs=geo(gCone(9));GGr=geo(gGrass(11));GFr=geo(gFrond(6));dBox=inst(GB,34000);dSph=inst(GS,7000);
 spr=(()=>{const vao=gl.createVertexArray();gl.bindVertexArray(vao);const qb=buf([-1,-1,1,-1,1,1,-1,1],Float32Array);gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buf([0,1,2,0,2,3],Uint16Array,gl.ELEMENT_ARRAY_BUFFER));const ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,4000*32,gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,0);gl.vertexAttribDivisor(1,1);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.FLOAT,false,32,16);gl.vertexAttribDivisor(2,1);
  gl.bindVertexArray(null);return{vao,ib,arr:new Float32Array(4000*8),n:0}})();
 shTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,shTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,2048,2048,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 shFbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,shFbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shTex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 return true}

/* ---------- scene building ---------- */
let SEA,TCOL,GRASS,mmBg=document.createElement('canvas');mmBg.width=400;mmBg.height=276;
function inField(f,x,y){const c=Math.cos(-f.a),s=Math.sin(-f.a),dx=x-f.x,dy=y-f.y,lx=dx*c-dy*s,ly=dx*s+dy*c;return Math.abs(lx)<f.w/2&&Math.abs(ly)<f.h/2?lx:null}
/* woods and fields bucketed by 160-unit cells, so colouring each ground vertex looks only at the few nearby (same order, same result) */
let TB=null;function tbuild(sc){const C=160,m=new Map(),add=(k,i,x0,y0,x1,y1)=>{for(let cy=Math.floor(y0/C);cy<=Math.floor(y1/C);cy++)for(let cx=Math.floor(x0/C);cx<=Math.floor(x1/C);cx++){const key=cx+','+cy;let e=m.get(key);if(!e)m.set(key,e={w:[],f:[]});e[k].push(i)}};
 sc.woods.forEach(([wx,wy,wr],i)=>add('w',i,wx-wr*1.3,wy-wr*1.3,wx+wr*1.3,wy+wr*1.3));
 sc.fields.forEach((f,i)=>{const r=Math.hypot(f.w,f.h)/2+1;add('f',i,f.x-r,f.y-r,f.x+r,f.y+r)});TB={sc,C,m,E:{w:[],f:[]}}}
function tcol(x,y){const sc=SC;if(!TB||TB.sc!==sc)tbuild(sc);const cell=TB.m.get(Math.floor(x/TB.C)+','+Math.floor(y/TB.C))||TB.E;const c0=TH.code(x,y),n=clamp(.5+.28*Math.sin(x*.013+1)*Math.sin(y*.011)+.22*Math.sin(x*.031+y*.027),0,1);
 if(c0===3)return hx('#33555f');if(c0===5)return mix(hx('#bcd2dc'),hx('#d8e6ee'),n);
 let c=mix(hx(SEA.g1),hx(SEA.g2),n);
 for(const fi of cell.f){const f=sc.fields[fi],lx=inField(f,x,y);if(lx!=null){const s=.5+.5*Math.sin(lx*.5);c=mix(hx(SEA.field[0]),hx(SEA.field[1]),s*.7+n*.3);break}}
 if(sc.water(x-45,y)||sc.water(x+45,y)||sc.water(x,y-45)||sc.water(x,y+45))c=mix(c,hx(SEA.sand),.55);
 if(c0!==3&&c0!==1)for(const wi of cell.w){const[wx,wy,wr]=sc.woods[wi];const d=Math.hypot(x-wx,y-wy);if(d<wr*1.3){c=mix(c,mix(hx(SEA.floor),hx(SEA.g1),.55),clamp((wr*1.3-d)/(wr*.4),0,1)*.45);break}}
 for(const i of TH.hNear(x,y)){const[hx_,hz]=sc.houses[i],d=Math.hypot(x-hx_,y-hz);if(d<48){c=mix(c,hx(SEA.road),clamp(1-d/48,0,1)*.35);break}}
 if(c0===2)c=mix(hx(SEA.sw1),hx(SEA.sw2),n);else if(c0===1)c=mix(c,hx(SEA.floor),.6);else if(c0===10)c=mix(hx(sc.season==='winter'?'#c5d8e2':'#4f7a84'),c,.25);else if(c0===9)c=hx('#7a6248');
 for(const r of sc.roads)for(let i=0;i<r.length-1;i++){const[a,b]=r[i],[cc,d]=r[i+1],dx=cc-a,dy=d-b,l=dx*dx+dy*dy||1,t=clamp(((x-a)*dx+(y-b)*dy)/l,0,1),dd=Math.hypot(x-a-dx*t,y-b-dy*t);if(dd<12)c=mix(hx(SEA.road),c,dd/12*.4)}
 if(x<0||x>W||y<0||y>H)c=mix(c,LT===LIGHTS.night?[.2,.22,.2]:[.62,.63,.54],.25);return c}
let R_=1;const R=()=>(R_=(R_*16807)%2147483647)/2147483647;
function scene(sc){W=TH.W;H=TH.H;SC=sc;SEA=SEASON[sc.season];LT=LIGHTS[sc.light];R_=9;
 for(const k in st)freeInst(st[k]);st={};if(terrain){freeInst(terrain);freeGeo(terrain.G)}if(water){freeInst(water);water=null}if(sky){freeInst(sky);freeGeo(sky.G)}
 /* sky dome */
 const sg=geo(gS(10,16,y=>mix(LT.hor,LT.top,Math.pow(Math.max(0,y),.6))));sky=inst(sg,1);put(sky,0,0,0,0,1,1,1,[1,1,1],2.5);upload(sky);
 /* terrain */
 const STP=20,X0=-700,Z0=-600,X1=W+700,Z1=H+600,NX=(X1-X0)/STP+1|0,NZ=(Z1-Z0)/STP+1|0,P=[],N=[],C=[],I=[];
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X0+i*STP,z=Z0+j*STP,h=HT(x,z);P.push(x,h,z);const ax=HT(x+8,z)-HT(x-8,z),az=HT(x,z+8)-HT(x,z-8),l=Math.hypot(ax,16,az);N.push(-ax/l,16/l,-az/l);
  const c=tcol(x,z),hs=Math.sin(i*12.9898+j*78.233)*43758.5453,k=.95+.1*(hs-Math.floor(hs));C.push(c[0]*k,c[1]*k,c[2]*k)}
 for(let j=0;j<NZ-1;j++)for(let i=0;i<NX-1;i++){const a=j*NX+i,b=a+1,c=a+NX,d=c+1;I.push(a,c,b,b,c,d)}
 /* coarse outer ring so the land runs out to the horizon */
 const OS=80,OX0=-4000,OZ0=-4000,OX1=W+4000,OZ1=H+4000,ONX=(OX1-OX0)/OS+1|0,ONZ=(OZ1-OZ0)/OS+1|0,base=P.length/3;
 const inner=(x,z)=>x>X0+OS&&x+OS<X1-OS&&z>Z0+OS&&z+OS<Z1-OS,used=(i,j)=>{for(let b=-1;b<=0;b++)for(let a=-1;a<=0;a++){const ii=i+a,jj=j+b;if(ii>=0&&jj>=0&&ii<ONX-1&&jj<ONZ-1&&!inner(OX0+ii*OS,OZ0+jj*OS))return true}return false};
 for(let j=0;j<ONZ;j++)for(let i=0;i<ONX;i++){const x=OX0+i*OS,z=OZ0+j*OS;if(!used(i,j)){P.push(x,0,z);N.push(0,1,0);C.push(0,0,0);continue}const h=HT(x,z)-.8;P.push(x,h,z);N.push(0,1,0);const c=tcol(x,z);C.push(c[0]*.97,c[1]*.97,c[2]*.97)}
 for(let j=0;j<ONZ-1;j++)for(let i=0;i<ONX-1;i++){const x=OX0+i*OS,z=OZ0+j*OS;if(x>X0+OS&&x+OS<X1-OS&&z>Z0+OS&&z+OS<Z1-OS)continue;const a=base+j*ONX+i,b=a+1,c=a+ONX,d=c+1;I.push(a,c,b,b,c,d)}
 const tg=geo({P,N,C,I});terrain=inst(tg,1);put(terrain,0,0,0,0,1,1,1,[1,1,1]);upload(terrain);
 if(sc.type==='naval'||sc.water(-300,H/2)||sc.water(W+300,H/2)||sc.water(W/2,-300)||sc.water(W/2,H+300)||sc.water(W/2,H/2)||sc.hasWater||(sc.streams||[]).length||sc.id==='detroit'||sc.id==='chippawa'){water=inst(GB,1);put(water,W/2,-3.2,H/2,0,W+8000,.1,H+8000,hx(sc.type==='naval'?'#3a6a7c':'#3e6e80'));upload(water)}
 /* scenery */
 const sBox=inst(GB,34000),sSph=inst(GSh,30000),sCone=inst(GCs,14000),sPyr=inst(GP,60),sGrass=inst(GGr,36000),sFr=inst(GFr,6000),sFl=inst(GSf,5000);st={sBox,sSph,sCone,sPyr,sGrass,sFr,sFl};
 const TRK=hx('#4a3726'),SHD=mix(hx(SEA.g1),[0,0,0],.45),win=sc.season==='winter',aut=sc.season==='autumn',TCs=SEA.trees.map(hx),SNOW=hx('#f4f7fa'),BIRCH=hx('#d8d4c8'),PINE=hx(win?'#3a5232':'#2f5230'),SPRUCE=hx(win?'#34492f':'#2a4a2c'),
  jit=c=>{const k=.88+R()*.24,w=R()*.08-.04;return[clamp(c[0]*k+w,0,1),clamp(c[1]*k,0,1),clamp(c[2]*k-w,0,1)]},leaf=()=>{const ci=R()*TCs.length|0;return jit(aut&&R()<.12?hx('#6f7d3a'):TCs[ci])};
 /* one tree: broadleaf (round, oval or spreading), birch, white pine or spruce */
 const tree=(x,z,tr,kind,edge,deep)=>{if(sc.water(x,z)||HT(x,z)<-1.5)return;if(sSph.n>22000)deep=true;const h=HT(x,z),tall=(15+tr*1.7)*(.85+R()*.3),lean=R()*.06;if(!win&&!deep)put(sSph,x,h+.2,z,0,tr*1.5,.12,tr*1.5,SHD);
  if(kind==='spruce'){put(sBox,x,h,z,R()*3,1.3,tall*.3,1.3,TRK);const t=3+(R()<.5?1:0);for(let k=0;k<t;k++){const f=k/t,w=tr*(1.05-f*.62),y0=h+tall*(.12+f*.26);put(sCone,x,y0,z,R()*6,w,tall*(.42-f*.08),w,jit(mix(SPRUCE,[.3,.4,.3],f*.25)),-1);if(win)put(sCone,x,y0+tall*.18,z,R()*6,w*.6,tall*.2,w*.6,SNOW,-1)}return}
  if(kind==='pine'){const tt=tall*1.15;put(sBox,x,h,z,R()*3,1.5,tt*.78,1.5,hx('#5a3e2a'));const c=jit(PINE);for(let k=0;k<4;k++){const a=R()*6.28,o=tr*(.25+R()*.45),y=h+tt*(.62+R()*.25);put(sSph,x+Math.cos(a)*o,y,z+Math.sin(a)*o,R()*3,tr*(.55+R()*.3),tr*(.28+R()*.12),tr*(.55+R()*.3),c,-1);if(win)put(sSph,x+Math.cos(a)*o,y+tr*.2,z+Math.sin(a)*o,0,tr*.42,tr*.1,tr*.42,SNOW,-1)}put(sCone,x,h+tt*.82,z,0,tr*.45,tt*.25,tr*.45,c,-1);return}
  const birch=kind==='birch',trk=birch?BIRCH:TRK;put(sBox,x,h,z,R()*3,birch?1.1:1.6,tall*(win?.92:.6),birch?1.1:1.6,trk);if(birch)for(let k=0;k<3;k++)put(sBox,x,h+tall*(.15+k*.15),z,R()*3,1.2,.4,1.2,hx('#2e2a26'));
  if(win){for(let b=0;b<4;b++){const a=b*1.7+R();put(sBox,x+Math.cos(a)*1.8,h+tall*(.42+b*.11),z+Math.sin(a)*1.8,a,tr*(1.2-b*.15),.45,.45,trk,-1)}put(sSph,x,h+tall*.86,z,0,tr*.65,tr*.45,tr*.65,hx(birch?'#8a7a6a':'#6a5a4a'),-1);return}
  const lq=Q.lod>=1800?1:Q.lod>=1200?.75:.5,base=birch?jit(aut?hx('#e0b840'):mix(TCs[R()*TCs.length|0],[.75,.8,.4],.35)):leaf(),sh=R(),cy=h+tall*(birch?.7:.64),n=deep?1+(R()<.5?1:0):Math.max(2,Math.round((birch?3:3+(R()*3|0))*lq));
  /* the crown: a main mass and lobes around it, lighter on top */
  const wide=sh<.35?1.3:sh<.7?1:.8,hi=sh<.35?.8:sh<.7?1.05:1.35;put(sSph,x,cy,z,R()*3,tr*1.05*wide,tr*1.05*hi,tr*1.05*wide,base,-1);
  for(let k=0;k<n;k++){const a=k/n*6.28+R(),o=tr*(.45+R()*.3)*wide,s=tr*(.55+R()*.3);put(sSph,x+Math.cos(a)*o+lean*tall,cy+(R()-.45)*tr*.7*hi,z+Math.sin(a)*o,R()*3,s,s*(.85+R()*.3),s,jit(mix(base,[1,1,.85],.06*R())),-1)}
  put(sSph,x+lean*tall,cy+tr*.55*hi,z,R()*3,tr*.6*wide,tr*.5,tr*.6*wide,mix(base,[1,1,.8],.1),-1);
  if(aut&&!edge&&R()<.45)put(sSph,x+rr(-8,8),h+.15,z+rr(-8,8),0,tr*1.3,.1,tr,mix(base,hx(SEA.floor),.4))};
 const kindAt=(cx,cy,r,x,z)=>{/* each wood has its own mix: some piney, some hardwood */const m=(Math.sin(cx*.013+cy*.007)+1)/2,q=R();return q<.12+m*.3?'spruce':q<.18+m*.36?'pine':q<.26+m*.36?'birch':'broad'};
 const nT=sc.woods.reduce((a,w)=>a+w[2]*w[2]/170,0),thin=nT>2600?.62:nT>1800?.75:.85;/* crowded maps: more of the wood drawn simply */
 for(const[cx,cy,r]of sc.woods){for(let i=0,n=r*r/170|0;i<n;i++){const d=r*Math.sqrt(R()),q=R()*2*PI,x=cx+Math.cos(q)*d,z=cy+Math.sin(q)*d,tr=(5+R()*6)*(d>r*.85?.8:1);tree(x,z,tr,kindAt(cx,cy,r,x,z),d>r*.85,d<r*thin&&r>90)}
  /* undergrowth and saplings along the edge, ferns and logs inside */
  if(!win)for(let i=0,n=r*2*PI/9|0;i<n;i++){const q=R()*2*PI,d=r*(.82+R()*.32),x=cx+Math.cos(q)*d,z=cy+Math.sin(q)*d,h=HT(x,z);if(TH.code(x,z)===3)continue;
   if(R()<.55){const s=3+R()*4;put(sSph,x,h+s*.35,z,R()*3,s*1.3,s*.8,s*1.1,jit(mix(TCs[R()*TCs.length|0],hx(SEA.g1),.35)),-1)}else put(sFr,x,h,z,R()*6,3+R()*2,3+R()*2,3+R()*2,jit(mix(TCs[R()*TCs.length|0],hx(SEA.g2),.3)))}
  if(!win)for(let i=0,n=r*r/900|0;i<n;i++){const d=r*.85*Math.sqrt(R()),q=R()*2*PI,x=cx+Math.cos(q)*d,z=cy+Math.sin(q)*d;put(sFr,x,HT(x,z),z,R()*6,3+R()*2,2+R()*2,3+R()*2,jit(mix(hx(SEA.floor),hx('#5a7a34'),aut?.2:.7)))}
  for(let i=0,n=r*r/6000|0;i<n;i++){const d=r*.8*Math.sqrt(R()),q=R()*2*PI,x=cx+Math.cos(q)*d,z=cy+Math.sin(q)*d;put(sBox,x,HT(x,z)+.3,z,R()*6,12+R()*10,1.8,1.8,hx('#5a4a36'))}}
 /* lone trees and thickets out in the open, and trees along the fence lines */
 const open=(x,z)=>{if(TH.code(x,z)!==0)return false;for(const f of sc.fields)if(inField(f,x,z)!=null)return false;for(const i of TH.hNear(x,z)){const[a,b]=sc.houses[i];if(Math.hypot(x-a,z-b)<46)return false}
  for(const rd of sc.roads)for(let i=0;i<rd.length-1;i++){const[a,b]=rd[i],[c,d]=rd[i+1],dx=c-a,dy=d-b,l=dx*dx+dy*dy||1,t=clamp(((x-a)*dx+(z-b)*dy)/l,0,1);if(Math.hypot(x-a-dx*t,z-b-dy*t)<22)return false}return true};
 for(let i=0,n=W*H/160000|0;i<n;i++){const x=R()*W,z=R()*H;if(!open(x,z))continue;if(R()<.55)tree(x,z,5+R()*5,R()<.2?'spruce':R()<.2?'birch':'broad');else if(!win){for(let k=0,m=2+R()*4|0;k<m;k++){const s=3+R()*3.5,a=R()*6.28,o=R()*7;put(sSph,x+Math.cos(a)*o,HT(x,z)+s*.3,z+Math.sin(a)*o,R()*3,s*1.2,s*.75,s*1.1,jit(mix(TCs[R()*TCs.length|0],hx(SEA.g1),.4)),-1)}}}
 for(const f of sc.fields){if(R()<.5)continue;const c=Math.cos(f.a),s=Math.sin(f.a);for(let k=0,m=2+R()*3|0;k<m;k++){const t=R()*2-1,lx=t*f.w/2,ly=(R()<.5?-1:1)*(f.h/2+12);const x=f.x+lx*c-ly*s,z=f.y+lx*s+ly*c;if(TH.code(x,z)===0)tree(x,z,6+R()*5,R()<.15?'spruce':'broad',true)}}
 const WOOD=hx('#8a6a48'),ROOF=win?SNOW:hx('#4e3a2a');
 const POOL=hx('#4d6f70'),REED=hx(win?'#b8ae8e':'#a99f5e');
 for(const s of sc.swamps){for(let i=0;i<s.rx*s.ry/9000;i++){let x,z,n=0;do{x=s.x+(R()*2-1)*s.rx;z=s.y+(R()*2-1)*s.ry}while(!SCEN.inSw(s,x,z)&&++n<50);put(sSph,x,-.75,z,R()*3,12+R()*26,.12,6+R()*12,win?hx('#c6d6de'):POOL,.12)}
  for(let i=0;i<s.rx*s.ry/200;i++){const x=s.x+(R()*2-1)*s.rx,z=s.y+(R()*2-1)*s.ry;if(!SCEN.inSw(s,x,z))continue;put(sBox,x,HT(x,z),z,R()*3,.5,3+R()*4,.5,REED)}}
 const RAIL=hx('#6e5638');
 for(const f of sc.fields){const c=Math.cos(f.a),s=Math.sin(f.a);const cs=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[f.x+a*f.w/2*c-b*f.h/2*s,f.y+a*f.w/2*s+b*f.h/2*c]);
  for(let k=0;k<4;k++){const[a,b]=cs[k],[p,q]=cs[(k+1)%4],L=Math.hypot(p-a,q-b),n=Math.ceil(L/26);for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,mx=a+(p-a)*(t0+t1)/2,mz=b+(q-b)*(t0+t1)/2,h=HT(mx,mz),yaw=Math.atan2(q-b,p-a)+(i%2?.12:-.12);
   put(sBox,mx,h+1.6,mz,yaw,L/n+2,.5,.5,RAIL);put(sBox,mx,h+3.2,mz,yaw,L/n+2,.5,.5,RAIL);put(sBox,a+(p-a)*t0,h,b+(q-b)*t0,0,.7,4,.7,RAIL)}}}
 if(!win)for(const f of sc.fields){const c=Math.cos(f.a),s_=Math.sin(f.a),aut2=aut,col=hx(aut2?'#c9a95a':'#b7a24e'),sp=aut2?26:9;
  for(let ly=-f.h/2+sp/2;ly<f.h/2;ly+=sp)for(let lx=-f.w/2+sp/2;lx<f.w/2;lx+=aut2?24:7){const x=f.x+lx*c-ly*s_+rr(-1,1),z=f.y+lx*s_+ly*c+rr(-1,1),h=HT(x,z);
   if(aut2)put(sCone,x,h,z,R()*6,2.2,5+R()*1.5,2.2,jit(col),0);else put(sGrass,x,h-.1,z,R()*6,2.2,3.6+R()*1.2,2.2,jit(col))}}
 const PICK=hx('#7a6346');
 const EARTH=hx('#7a6248'),STAKE=hx('#6b5236');
 /* fort walls are drawn with the works, so breaches show */
 const ROCK=hx('#7b7366'),REED_=sc.season==='autumn'?'#b8a45e':'#8a9a4c';
 for(let i=0;i<9000;i++){const x=R()*W,z=R()*H,c=TH.code(x,z);const sl=Math.abs(HT(x+10,z)-HT(x-10,z))+Math.abs(HT(x,z+10)-HT(x,z-10));
  if(sl>9&&R()<.6&&c!==3){put(sBox,x,HT(x,z)-.5,z,R()*3,3+R()*6,1.5+R()*3,3+R()*5,mix(ROCK,[.5,.48,.44],R()*.5))}
  else if(c===0&&!win&&(sc.water(x+28,z)||sc.water(x-28,z)||sc.water(x,z+28)||sc.water(x,z-28))){for(let k=0;k<3;k++)put(sGrass,x+rr(-4,4),HT(x,z)-.2,z+rr(-4,4),R()*6,1.6,5+R()*3,1.6,jit(hx(REED_)))}}
 if(SEA.grass.length){const GC=SEA.grass.map(hx),FL=(aut?['#e0b83a','#d9c25a','#b0605a','#e8e0c8']:['#f2efe4','#e9d24a','#a77ac8','#e8e4f0','#d65a3a']).map(hx),dens=Q.lod>=1800?1:Q.lod>=1200?.7:.45;
  for(let i=0,n=34000*dens|0;i<n;i++){/* clumps gather where the meadow is lush */const x=R()*W,z=R()*H;if(TH.code(x,z)!==0||sc.fields.some(f=>inField(f,x,z)!=null))continue;const m=(Math.sin(x*.021+1.3)*Math.sin(z*.017+.4)+Math.sin(x*.0063-z*.0071))*.5;if(m<-.15&&R()<.7)continue;
   const g=mix(GC[R()*GC.length|0],tcol(x,z),.3),sz=(1.1+R()*1.1)*(1+Math.max(0,m)*.9),h=HT(x,z);put(sGrass,x,h-.15,z,R()*6,2.6*sz,2.2*sz*(.75+R()*.6),2.6*sz,jit(g));
   if(R()<.07*(1+m)){const fc=FL[R()*FL.length|0];for(let k=0,q=1+R()*3|0;k<q;k++)put(sFl,x+rr(-2.5,2.5),h+1.2*sz+R()*.8,z+rr(-2.5,2.5),0,.42,.32,.42,fc,.35)}}}
 for(const k in st)upload(st[k]);
 /* minimap */
 /* the radar's ground, worked out at half size and scaled up: a quarter of the work, and the radar is small on screen */
 const g=mmBg.getContext('2d'),hw=200,hh=138,sm=document.createElement('canvas');sm.width=hw;sm.height=hh;const sg2=sm.getContext('2d'),im=sg2.createImageData(hw,hh);for(let j=0;j<hh;j++)for(let i=0;i<hw;i++){const x=(i+.5)/hw*W,y=(j+.5)/hh*H,c=tcol(x,y),sh=clamp(1+(HT(x-8,y)-HT(x+8,y))*.03,.75,1.2),o=(j*hw+i)*4;im.data[o]=c[0]*255*sh;im.data[o+1]=c[1]*255*sh;im.data[o+2]=c[2]*255*sh;im.data[o+3]=255}
 sg2.putImageData(im,0,0);g.imageSmoothingEnabled=true;g.drawImage(sm,0,0,400,276);g.fillStyle=win?'#5b4a3a':'#a8562a';for(const[cx,cy,r]of sc.woods){g.globalAlpha=.55;g.beginPath();g.arc(cx/W*400,cy/H*276,r/W*400,0,2*PI);g.fill()}g.globalAlpha=1;
 g.fillStyle='#4e3a2a';for(const[x,y]of sc.houses)g.fillRect(x/W*400-2,y/H*276-2,4,4);
 snow=[];if(sc.snow)for(let i=0;i<900;i++)snow.push([rr(-500,500),rr(0,260),rr(-500,500),rr(.4,1)]);
 smk=[];balls=[];deb=[];imp=[];dying=[];walk=[];dead=[];deadM&&(deadM.n=0);deadN=-1;scor=[];scorN=-1;scorM&&(scorM.n=0);wSig='x';pSig='';haze=0}

/* ---------- effects ---------- */
let chim=[],chimT=0,smk=[],balls=[],dying=[],dead=[],deadN=-1,deadM=null,snow=[];let scor=[],scorN=-1,scorM=null;/* the ground scorched and torn where shot and shell came down; it stays for the rest of the battle */
const scorch=(x,z,r)=>{if(scor.length<3600)scor.push(x,z,r)};
let haze=0;function puff(x,y,z,r,c,a,l,up=3){if(smk.length<4200*Q.fx&&(Q.fx>=1||Math.random()<Q.fx+.25))smk.push({x,y,z,r,c,a,l,m:l,vx:rr(-2,2),vy:rr(.4,up),vz:rr(-2,2),g:l>2?2.4:3.5})}
const SMK=hx('#d4d0c6'),CHSM=hx('#b9b6ae'),FL=hx('#ffb347'),DUST=hx('#8a7350');
function fire(u,t,big){haze=Math.min(1,haze+(big?.012:.008));const h=Math.max(-2.5,HT(u.x,u.y));
 if(big===2){const sd=u.lastSide||1,n=Math.max(3,Math.ceil((u.C+u.L)/4));for(let i=0;i<n;i++){const[x,z]=toW(u,rr(-u.hd*.7,u.hd*.7),sd*(u.hw+3));puff(x,4,z,rr(5,9),SMK,.36,rr(5,9),2);if(i%2===0)puff(x,4,z,4,FL,1,.12)}
  {const tx=t.x+rr(-14,14),tz=t.y+rr(-14,14),hitShip=t.s&&t.s.ship&&Math.random()<.55;balls.push({x0:u.x,z0:u.y,x1:tx,z1:tz,l:.5,w:1});imp.push({t:.5,x:tx,z:tz,k:hitShip?(t.s.fort?'wall':'ship'):TH.water(tx,tz)?'water':'land'});if(Math.random()<.5){const mx=tx+rr(-30,30),mz=tz+rr(-30,30);imp.push({t:.55,x:mx,z:mz,k:TH.water(mx,mz)?'water':'land'})}}return}
 if(big){const[mx,mz]=toW(u,16,0);for(let i=0;i<8;i++)puff(mx+rr(-4,4),h+3+rr(0,3),mz+rr(-4,4),rr(6,11),SMK,.3,rr(9,15),2);puff(mx,h+3,mz,8,FL,1,.15);puff(mx,h+3,mz,5,EMBER,1,.22);const tx=t.x+rr(-15,15),tz=t.y+rr(-15,15);balls.push({x0:mx,z0:mz,x1:tx,z1:tz,l:.5});
  const shell=TH.sc&&TH.sc.dig>=1&&!u.s.gat&&Math.random()<.6;imp.push({t:.5,x:tx,z:tz,k:shell?'shell':TH.water(tx,tz)?'water':u.wallT!=null?'wall':'land'});
  if(!shell&&!TH.water(tx,tz)){/* round shot skips on along the ground */const a=Math.atan2(tz-mz,tx-mx),bx=tx+Math.cos(a)*rr(40,90),bz=tz+Math.sin(a)*rr(40,90);balls.push({x0:tx,z0:tz,x1:bx,z1:bz,l:.35,lo:1});imp.push({t:.82,x:bx,z:bz,k:TH.water(bx,bz)?'water':'land'})}return}
 const pts=[];if(u.sq){for(let i=0;i<12;i++){const s=rr(-u.hw,u.hw),k=i%4;pts.push(toW(u,k===0?u.hd:k===1?-u.hd:s,k<2?s:k===2?u.hw:-u.hw))}}
 else if(TH.formed(u)){const k=Math.min(18,3+u.hw/5|0);for(let i=0;i<k;i++)pts.push(toW(u,u.hd+3,rr(-u.hw,u.hw)))}
 else{const off=u.sk?u.offS:u.off;for(let i=0;i<8;i++){const o=off[(Math.random()*Math.ceil(u.men))|0]||[0,0];pts.push(toW(u,o[0],o[1]))}}
 pts.forEach(([x,z],i)=>{const hh=HT(x,z);puff(x,hh+4,z,rr(4,7),SMK,.24,rr(6.5,11),1.3);if(i%3===0)puff(x,hh+4,z,2.8,FL,1,.1)})}
let walk=[];function walker(k,e){/* a man leaving the field on his own: a straggler running, or a wounded man limping */if(walk.length<300)walk.push({k,x:e.x,z:e.y,u:e.u,tx:e.tx,tz:e.ty,t:0,life:k==='straggler'?14:24,sp:k==='straggler'?e.u.s.sp*1.15:e.u.s.sp*.28,i:Math.random()*99|0,c:hx(e.u.coat||e.u.s.coat)})}
function sailorFall(e){const w=dying.length<400;if(w)dying.push({x:e.x,z:e.y,yaw:e.a+(Math.random()<.5?PI/2:-PI/2),t:0,c:SAILC,deck:1})}
function decal(x,y,u){if(dying.length<400)dying.push({x,z:y,yaw:rr(0,6.28),t:0,c:hx(u.s.gen?TH.SIDE[u.side].c:(u.coat||u.s.coat))});else if(dead.length<24000)dead.push(x,y,0)}
/* ---------- combat effects: shot that lands, shells that burst, splinters, splashes, debris ---------- */
let deb=[],imp=[];const SPL=hx('#eef4f6'),WOOD=hx('#6b4a2a'),DARKS=hx('#4a4642'),EARTHC=hx('#5e4a32'),EMBER=hx('#ff8a2a');
function debris(x,y,z,n,c,sp,sz=1){n=Math.ceil(n*Q.fx);for(let i=0;i<n&&deb.length<1800*Q.fx;i++)deb.push({x,y,z,vx:rr(-sp,sp),vy:rr(sp*.7,sp*2),vz:rr(-sp,sp),l:rr(.9,1.7),c,s:rr(.4,1.2)*sz,r:rr(0,6)})}
function impact(x,z,k){const h=HT(x,z);
 if(k==='water'){for(let i=0;i<5;i++)puff(x+rr(-3,3),-1.5,z+rr(-3,3),rr(1.8,3.5),SPL,.6,rr(.5,1.1),11);debris(x,-2,z,10,SPL,5,.8)}
 else if(k==='ship'){debris(x,1,z,12,WOOD,7);puff(x,3,z,2.5,FL,1,.14);puff(x,4,z,rr(3,5),DARKS,.35,rr(1.5,3),2)}
 else if(k==='shell'){scorch(x,z,rr(5,8));const y=h+12+rr(0,8);puff(x,y,z,6,FL,1,.16);puff(x,y,z,4,EMBER,1,.25);for(let i=0;i<6;i++)puff(x+rr(-7,7),y+rr(-3,3),z+rr(-7,7),rr(5,9),DARKS,.5,rr(2.5,4.5),.8);debris(x,y,z,10,BLK,8,.6)}
 else if(k==='wall'){for(let i=0;i<7;i++)puff(x+rr(-8,8),h+4,z+rr(-8,8),rr(5,9),DUST,.55,rr(1,2),2.5);debris(x,h+4,z,12,hx('#8a8070'),7)}
 else{scorch(x,z,rr(3,5));for(let i=0;i<5;i++)puff(x+rr(-7,7),h+1.5,z+rr(-7,7),rr(3.5,7),DUST,.6,rr(.8,1.5),3.5);debris(x,h+1,z,12,EARTHC,6)}}
function breach(x,z){const h=HT(x,z);for(let i=0;i<26;i++)puff(x+rr(-28,28),h+rr(2,10),z+rr(-28,28),rr(8,16),DUST,.55,rr(3,6),3);debris(x,h+5,z,40,hx('#7b7366'),10,1.6);puff(x,h+6,z,10,FL,.8,.2)}
function dustAt(x,z,a){const h=HT(x,z);puff(x+rr(-6,6),h+1,z+rr(-6,6),rr(3,6),DUST,a,rr(1,2),1)}
let bankT=0;function fx(dt){for(let i=walk.length-1;i>=0;i--){const w=walk[i];w.t+=dt;const dx=w.tx-w.x,dz=w.tz-w.z,d=Math.hypot(dx,dz)||1,lm=w.k==='wounded'?.55+.45*Math.abs(Math.sin(w.t*3.2+w.i)):1;w.x+=dx/d*w.sp*lm*dt;w.z+=dz/d*w.sp*lm*dt;w.yaw=Math.atan2(dz,dx);if(w.t>w.life||d<20)walk.splice(i,1)}
 for(const m of imp)m.t-=dt;for(const m of imp.filter(m=>m.t<=0))impact(m.x,m.z,m.k);imp=imp.filter(m=>m.t>0);
 for(const d of deb){d.l-=dt;d.vy-=34*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.r+=dt*6;const gy=Math.max(-2.6,HT(d.x,d.z));if(d.y<gy){d.y=gy;d.vx*=.4;d.vz*=.4;d.vy*=-.2}}deb=deb.filter(d=>d.l>0);haze=Math.max(0,haze-dt*.012);
 chimT+=dt;if(chimT>.5&&Q.fx>=.6&&chim.length&&smk.length<3000){chimT=0;const n=chim.length/3;for(let q=0;q<Math.min(n,40);q++){const j=(Math.random()*n|0)*3;if(Math.random()<.45)puff(chim[j]+rr(-.6,.6),chim[j+1],chim[j+2]+rr(-.6,.6),rr(2.2,3.4),CHSM,.22,rr(6,9),1.6)}}
 bankT+=dt;const SS=TH.S;if(bankT>.4&&SS.smk&&SS.smkW){bankT=0;const gw=SS.smkW;for(let q=0;q<SS.smk.length;q++){const v=SS.smk[q];if(v<.3||Math.random()>v*.35||smk.length>3600)continue;const x=(q%gw+Math.random())*100,z=(Math.floor(q/gw)+Math.random())*100;puff(x,Math.max(0,HT(x,z))+4+Math.random()*6,z,rr(16,28),SMK,Math.min(.32,.08+.07*v),rr(4,7),.5)}}const wdx=Math.cos(TH.S.wind||0)*5,wdz=Math.sin(TH.S.wind||0)*5;for(const p of smk){p.l-=dt;p.x+=(p.vx+wdx)*dt;p.y+=p.vy*dt;p.z+=(p.vz+wdz)*dt;if(p.r<26)p.r+=p.g*dt;p.vx*=1-dt*.2;p.vy*=1-dt*.3}smk=smk.filter(p=>p.l>0);for(const b of balls)b.l-=dt;balls=balls.filter(b=>b.l>0);
 for(const d of dying){d.t+=dt;if(d.t>=.7&&!d.deck&&dead.length<24000)dead.push(d.x,d.z,d.yaw)}dying=dying.filter(d=>d.t<.7);
 for(const s of snow){s[1]-=dt*(14+s[3]*10);s[0]+=dt*8;if(s[1]<-5){s[1]=rr(200,260);s[0]=rr(-500,500);s[2]=rr(-500,500)}}}

/* ---------- camera ---------- */
let VP=new Float32Array(16),LVP=new Float32Array(16),EYE=[0,0,0],FWD=[0,0,-1],RGT=[1,0,0],UPV=[0,1,0];const FOV=45*PI/180;
function mul(A,B){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=A[k*4+j]*B[i*4+k];o[i*4+j]=s}return o}
function look(e,t,up){let f=[t[0]-e[0],t[1]-e[1],t[2]-e[2]];const fl=Math.hypot(...f);f=f.map(v=>v/fl);let r=[f[1]*up[2]-f[2]*up[1],f[2]*up[0]-f[0]*up[2],f[0]*up[1]-f[1]*up[0]];const rl=Math.hypot(...r);r=r.map(v=>v/rl);
 const u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];return{f,r,u,M:new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-(r[0]*e[0]+r[1]*e[1]+r[2]*e[2]),-(u[0]*e[0]+u[1]*e[1]+u[2]*e[2]),f[0]*e[0]+f[1]*e[1]+f[2]*e[2],1])}}
function camUpdate(){const cp=Math.cos(cam.pitch),h0=Math.max(0,HT(cam.tx,cam.tz));
 EYE=[cam.tx+cam.dist*cp*Math.sin(cam.yaw),h0+cam.dist*Math.sin(cam.pitch),cam.tz+cam.dist*cp*Math.cos(cam.yaw)];
 const gh=HT(EYE[0],EYE[2]);if(EYE[1]<gh+25)EYE[1]=gh+25;
 const L=look(EYE,[cam.tx,h0,cam.tz],[0,1,0]);FWD=L.f;RGT=L.r;UPV=L.u;
 const n=Math.max(2,cam.dist*.04),fa=cam.dist*4+7000,t=1/Math.tan(FOV/2),asp=CW/CH;
 VP=mul(new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0]),L.M);
 const Rr=clamp(cam.dist*1.5,380,3000),Ld=norm(LT.L),c=[cam.tx,h0,cam.tz],le=[c[0]+Ld[0]*4000,c[1]+Ld[1]*4000,c[2]+Ld[2]*4000];
 const LL=look(le,c,Math.abs(Ld[1])>.95?[0,0,1]:[0,1,0]),nn=100,ff=9000;
 LVP=mul(new Float32Array([1/Rr,0,0,0,0,1/Rr,0,0,0,0,-2/(ff-nn),0,0,0,-(ff+nn)/(ff-nn),1]),LL.M)}
const norm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)};
function proj(x,y,z){const m=VP,cx=m[0]*x+m[4]*y+m[8]*z+m[12],cy=m[1]*x+m[5]*y+m[9]*z+m[13],cw=m[3]*x+m[7]*y+m[11]*z+m[15];if(cw<=1)return null;return[(cx/cw*.5+.5)*CW,(1-(cy/cw*.5+.5))*CH,cw]}
function ground(sx,sy){const t=Math.tan(FOV/2),nx=(sx/CW*2-1)*t*CW/CH,ny=(1-sy/CH*2)*t;const d=[FWD[0]+RGT[0]*nx+UPV[0]*ny,FWD[1]+RGT[1]*nx+UPV[1]*ny,FWD[2]+RGT[2]*nx+UPV[2]*ny];
 if(d[1]>=-.005)return null;let h=0,x=0,z=0;for(let i=0;i<8;i++){const k=(h-EYE[1])/d[1];x=EYE[0]+d[0]*k;z=EYE[2]+d[2]*k;h=Math.max(-3,HT(x,z))}return[x,z]}
function size(w,h,d){CW=w;CH=h;dpr=d}
const fk=()=>clamp(cam.dist/650,1,3.2);

/* ---------- figures ---------- */
const SKIN=hx('#d9a27a'),SKIN2=hx('#a8683f'),BLK=hx('#1b1a19'),MUS=hx('#3b2a1c'),WHITE=hx('#efe8d8'),GOLD=hx('#e8c35a'),PACK=hx('#2b2420'),STEEL=hx('#c9ccd0'),SASH=hx('#a3192a'),SAIL=hx('#ece6d6'),STRIPE=hx('#c9a44a');
const WARK={war:1,sco:1,rw:1,chf:1,ash:1,cno:1};
const LEGS={hg:'#5a5a48',ash:'#4a4a3a',mr:'#5d4c34',met:'#4a4a3a',cno:'#6a5a40',qor:'#1f3a24',nwmp:'#1d1d2a',gre:'#d6cfbd',uct:'#6f86a8',eng:'#1d2a3a',rep:'#6f86a8',rkt:'#d6cfbd',hart:'#d6cfbd',how:'#d6cfbd',sco:'#8a6a40',rw:'#6a5a40',chf:'#7a3a2a',zou:'#b22234',shp:'#2f4a2f',mi:'#6f86a8',gat:'#6f86a8',line:'#d6cfbd',reg:'#cfcab8',mil:'#6b5a3c',can:'#cfc8b4',lt:'#2b3a2a',rif:'#5d4c34',war:'#8a6a40',cav:'#5d4c34',art:'#d6cfbd',gen:'#e6e0d0'};
const HAT={hg:[1.9,.5,1.9,'#2a2a2a'],qor:[1.2,.75,1.35,'#1f3a24'],mr:[2,.5,2,'#3a2e20'],met:[1.9,.6,1.9,'#2a2a2a'],nwmp:[2.1,.55,2.1,'#6a5a3a'],gre:[1.2,2.1,1.2,'#1b1a19'],uct:[1.2,.75,1.35,'#2a3550'],eng:[1.15,1.3,1.15,'#1b1a19'],rep:[2,.5,2,'#2a2a2a'],rkt:[1.15,1.4,1.15,'#1b1a19'],hart:[1.3,1.6,1.3,'#1b1a19'],how:[1.15,1.4,1.15,'#1b1a19'],zou:[1,.75,1,'#b22234'],shp:[1.2,.75,1.35,'#2f4a2f'],mi:[2,.5,2,'#2a2a2a'],line:[1.15,1.4,1.15,'#1b1a19'],reg:[1.15,1.4,1.15,'#1b1a19'],can:[1.15,1.3,1.15,'#1b1a19'],art:[1.15,1.4,1.15,'#1b1a19'],mil:[1.9,.5,1.9,'#4a3a28'],rif:[1.9,.5,1.9,'#3e3020'],lt:[1.3,.9,1.3,'#1f2a1f']};
let LOD=false;const Q={lod:1800,fx:1,men:1,hd:2,post:2};function setMen(k){Q.men=k}function setQ(q){Q.lod=q==='low'?700:q==='medium'?1200:1800;Q.fx=q==='low'?.35:q==='medium'?.65:1;Q.hd=q==='low'?0:q==='medium'?1:2;Q.post=q==='low'?0:q==='medium'?1:2}
const DLEG=hx('#3a3a40'),DSK=hx('#e0b89a'),LADW=hx('#8a6a44'),SAILC=hx('#e8e4d8'),SAILB=hx('#28324a');
let MANY=null;/* a deck height for sailors, when set */
function man(u,x,z,yaw,i,coat,mv,rt,aim,kneel,load){const t=u.t,b=mv?Math.abs(Math.sin(time*9+i*1.7))*.5:0,kd=kneel?1.3:0,h=(MANY!=null?MANY:HT(x,z))+b,c=Math.cos(yaw),sn=Math.sin(yaw);
 if(LOD){put(dBox,x,h,z,yaw,1.4,5.3-kd,1.9,coat);return}
 put(dBox,x,h,z,yaw,1.1+kd*.8,2.4-kd,1.5,hx(u.legs||LEGS[t]||(u.s.ship?'#cfc8b4':'#3a3a40')));put(dBox,x,h+2.4-kd,z,yaw,1.3,2.5,1.9,coat);put(dSph,x,h+5.5-kd,z,yaw,.72,.8,.72,WARK[t]?SKIN2:SKIN);
 if(WARK[t]&&!u.hat)put(dBox,x-c*.3,h+5.9-kd,z-sn*.3,yaw,.2,1.8,.2,WHITE);else{const k=u.hat||HAT[t];if(k)put(dBox,x,h+5.9-kd+(k[1]<1?.1:0),z,yaw,k[0],k[1],k[2],hx(k[3]))}
 if(t==='line'||t==='reg'||t==='can')put(dBox,x-c*1.1,h+2.7-kd,z-sn*1.1,yaw,.7,1.7,1.5,PACK);
 if(rt||t==='art')return;
 if(aim)put(dBox,x+c*2.4-sn*.6,h+4.3-kd,z+sn*2.4+c*.6,yaw,5.4,.3,.3,MUS);
 else if(load){put(dBox,x+c*1,h+1.2,z+sn*1,yaw,.28,5.2,.28,MUS);put(dBox,x+c*1,h+6.2+Math.abs(Math.sin(time*5+i))*1.6,z+sn*1,yaw,.12,1.9,.12,STEEL)}
 else put(dBox,x-sn*1.15,h+1.2,z+c*1.15,yaw,.28,5.2,.28,MUS)}
function officer(u,x,z,yaw,coat){const h=HT(x,z),c=Math.cos(yaw),sn=Math.sin(yaw);put(dBox,x,h,z,yaw,1.1,2.4,1.5,hx(LEGS[u.t]||'#ddd'));put(dBox,x,h+2.4,z,yaw,1.3,2.5,1.9,coat);put(dBox,x,h+3.3,z,yaw,1.4,.6,2,SASH);
 put(dSph,x,h+5.5,z,yaw,.72,.8,.72,SKIN);put(dBox,x,h+6,z,yaw,2,.6,1.2,BLK);put(dBox,x+c*1.8-sn*.9,h+4.4,z+sn*1.8+c*.9,yaw,3.4,.25,.25,STEEL)}
function drummer(u,x,z,yaw,coat,mv,i){const h=HT(x,z),c=Math.cos(yaw),sn=Math.sin(yaw);man(u,x,z,yaw,i,coat,mv,false,false);put(dSph,x+c*1.2,h+2.6,z+sn*1.2,yaw,1.2,.9,1.2,WHITE);
 if(mv)put(dBox,x+c*1.4,h+3.6+Math.abs(Math.sin(time*8))*1,z+sn*1.4,yaw,.15,1.4,.15,MUS)}
function rider(u,x,z,yaw,i,coat,mv){const t=u.t,b=mv?Math.abs(Math.sin(time*11+i*1.3))*.8:0,h=HT(x,z)+b,c=Math.cos(yaw),sn=Math.sin(yaw),hc=hx(u.s.horseC);
 if(LOD){put(dBox,x,h,z,yaw,5,4.4,1.7,hc);put(dBox,x,h+4.4,z,yaw,1.3,2.6,1.8,coat);return}
 const sw=mv?Math.sin(time*12+i)*.9:0;put(dBox,x,h+2.2,z,yaw,5.2,2.3,1.7,hc);put(dBox,x+c*(1.9+sw),h,z+sn*(1.9+sw),yaw,.7,2.4,1.4,hc);put(dBox,x-c*(1.9+sw),h,z-sn*(1.9+sw),yaw,.7,2.4,1.4,hc);put(dBox,x+c*3,h+3.4,z+sn*3,yaw,1.6,2.2,1,hc);
 put(dBox,x,h+4.5,z,yaw,1.3,2.4,1.8,coat);put(dSph,x,h+7.5,z,yaw,.7,.8,.7,SKIN);put(dBox,x,h+8,z,yaw,1.8,.5,1.8,t==='gen'?BLK:hx('#3a2e20'));if(t==='gen')put(dBox,x,h+5.4,z,yaw,1.35,.5,1.95,GOLD)}
function ring(u,col,e){const k=hx(col),HT=(x,z)=>Math.max(-2.9,SC.height(x,z));if(TH.formed(u)||u.sq){for(const[f,l,sx,sz]of[[u.hd+5,0,1.3,u.hw*2+10],[-u.hd-5,0,1.3,u.hw*2+10],[0,u.hw+5,u.hd*2+10,1.3],[0,-u.hw-5,u.hd*2+10,1.3]]){const[x,z]=toW(u,f,l);put(dBox,x,HT(x,z)+.4,z,u.a,sx,.5,sz,k,e)}}
 else{const rx=u.hd+7,rz=u.hw+7;for(let i=0;i<20;i++){const q=i/20*2*PI,[x,z]=toW(u,Math.cos(q)*rx,Math.sin(q)*rz);put(dBox,x,HT(x,z)+.4,z,u.a+q+PI/2,1.3,.5,2*PI*Math.max(rx,rz)/20*.75,k,e)}}}
function flag(u){const k=fk(),h=HT(u.x,u.y),rt=u.state==='rout',big=u.s.gen?1.3:1,ph=24*k*big;
 put(dBox,u.x,h,u.y,0,.35*k,ph,.35*k,MUS);if(rt)return;
 const fy=Math.sin(time*2.5+u.id)*.25+.4,c=Math.cos(fy),s=Math.sin(fy),fw=8*k*big,fh=5*k*big,cx=u.x+c*fw/2,cz=u.y+s*fw/2,top=h+ph-fh;
 const col=u.s.woods?hx('#c98a2e'):hx(TH.SIDE[u.side].c),em=LT===LIGHTS.night?.45:.15;
 put(dBox,cx,top,cz,fy,fw,fh,.3*k,col,em);
 if(u.s.gen)put(dBox,cx,top+fh*.25,cz,fy,fw*.4,fh*.5,.4*k,GOLD,em);else if(u.s.woods)put(dBox,cx,top+fh*.4,cz,fy,fw*.8,fh*.18,.4*k,WHITE,em);
 else if(u.side==='gb'){put(dBox,cx,top,cz,fy,fw*.16,fh,.4*k,WHITE,em);put(dBox,cx,top+fh*.4,cz,fy,fw,fh*.2,.4*k,WHITE,em)}else put(dBox,u.x+c*fw*.2,top+fh*.5,u.y+s*fw*.2,fy,fw*.38,fh*.5,.4*k,WHITE,em)}
function ship(u,sel,hov){if(u.s.fort){/* a shore battery: an earthen parapet, guns in the embrasures, the colours on a staff */const h=Math.max(0,HT(u.x,u.y)),EA=hx('#7a6248'),GN=hx('#262626'),c=Math.cos(u.a),s=Math.sin(u.a);
  if(sel.has(u.id))ring(u,'#fff6d8',1);else if(hov===u.id)ring(u,'#d8d2b8',.6);put(dBox,u.x,h-1,u.y,u.a+PI/2,46,5,16,EA);const[fx,fz]=toW(u,9,0);put(dBox,fx,h+2,fz,u.a+PI/2,46,3.5,5,EA);
  for(let i=0;i<4;i++){const[gx,gz]=toW(u,4,-15+i*10);put(dBox,gx+c*3,h+4.6,gz+s*3,u.a,8,1.2,1.2,u.struck?hx('#4a4038'):GN)}
  const[px,pz]=toW(u,-6,18);put(dBox,px,h+8,pz,0,.6,16,.6,MUS);if(!u.struck)put(dBox,px+3,h+14,pz,0,5,3,.3,hx(TH.SIDE[u.side].c));return}
 if((u.struck||u.hull<u.hmax*.35)&&Math.random()<(u.struck?.6:.35)){const[fx_,fz_]=toW(u,rr(-u.len*.35,u.len*.35),rr(-2,2));puff(fx_,1+rr(0,3),fz_,rr(1.5,3),Math.random()<.5?FL:EMBER,.9,rr(.2,.4),3);puff(fx_,4,fz_,rr(4,7),DARKS,.4,rr(3,6),3)}
 const L=u.len,bob=Math.sin(time*1.3+u.id)*.4,y0=-5.2+bob,hullC=hx(u.s.coat),beam=u.hw*2;
 if(sel.has(u.id))ring(u,'#fff6d8',1);else if(hov===u.id)ring(u,'#d8d2b8',.6);
 put(dBox,u.x,y0,u.y,u.a,L,7.2,beam,hullC);put(dBox,u.x,y0+5.4,u.y,u.a,L*1.01,1.1,beam+.3,STRIPE);
 const[bx,bz]=toW(u,L/2+3,0);put(dBox,bx,y0+1,bz,u.a,6,5.4,beam*.6,hullC);
 if(u.sal&&!LOD&&TH.S.phase!=='deploy'){/* the crew: gun crews at the sides, the rest about the deck; boarders over on the enemy */const A=u.sal,stp=Math.max(1,Math.ceil(A.length/18)),c=Math.cos(u.a),sn=Math.sin(u.a);MANY=y0+6.6;
  for(let i=0;i<A.length;i+=stp){const o=A[i];if(o.on)continue;const x=u.x+o.lx*c-o.ly*sn,z=u.y+o.lx*sn+o.ly*c;man(u,x,z,o.foe?Math.atan2(o.foe.ly-o.ly,o.foe.lx-o.lx)+u.a:u.a+(o.ly>0?PI/2:-PI/2)*(Math.abs(o.ly)>beam*.25?1:0),i,i%3?SAILC:SAILB,false,false,false)}
  for(const B of(TH.S.boards||[]))if(B.b===u){const a=B.a;for(let i=0;i<a.sal.length;i++){const o=a.sal[i];if(o.on!==u)continue;if(i%stp)continue;const lg=Math.max(0,Math.sin(time*6+i))*1.1,x=u.x+o.lx*c-o.ly*sn,z=u.y+o.lx*sn+o.ly*c,ya=o.foe?Math.atan2(o.foe.ly-o.ly,o.foe.lx-o.lx)+u.a:u.a;man(a,x+Math.cos(ya)*lg,z+Math.sin(ya)*lg,ya,i,i%3?SAILC:hx(TH.SIDE[a.side].c),true,false,false)}}
  MANY=null}const[px,pz]=toW(u,L/2+8,0);put(dBox,px,y0+5,pz,u.a,9,.5,.5,MUS);
 const flagC=u.side==='gb'?hx('#b5232b'):hx('#2f5a96');
 if(u.gboat||u.iron){/* a steam gunboat or ironclad: low casemate, a tall funnel, no sails */const CAS=hx(u.iron?'#3d4046':'#5a4632'),[cx_,cz_]=toW(u,-L*.04,0);put(dBox,cx_,y0+6.6,cz_,u.a,L*.62,4.4,beam*.94,CAS);put(dBox,cx_,y0+9.4,cz_,u.a,L*.48,1.3,beam*.72,CAS);
  for(const sd of[-1,1])for(let i=0;i<2;i++){const[gx,gz]=toW(u,-L*.12+i*L*.2,sd*beam*.48);put(dBox,gx,y0+7,gz,u.a,1.6,1.6,1.6,hx('#141414'))}
  const[sx,sz]=toW(u,L*.14,0);put(dBox,sx,y0+14,sz,0,2.3,10,2.3,hx('#1c1c1c'));if(!u.struck&&Math.random()<.4)puff(sx,y0+20,sz,rr(2,3.5),hx('#3b3936'),.38,rr(2.5,4.5),1.6);
  const[qx,qz]=toW(u,-L/2+2,0);put(dBox,qx,y0+9,qz,0,.4,9,.4,MUS);if(!u.struck)put(dBox,qx-Math.cos(TH.S.wind)*2.5,y0+12,qz-Math.sin(TH.S.wind)*2.5,TH.S.wind,5,3.2,.3,flagC,.2);
  if(u.vel>4&&Math.random()<.3){const[wx,wz]=toW(u,-L/2,rr(-3,3));puff(wx,-2.6,wz,rr(1.5,3),hx('#e8eeee'),.25,rr(2,3.5),.2)}return}
 if(u.steam&&!u.struck){/* screw steamers keep their masts but carry a funnel */const[sx,sz]=toW(u,L*.1,0);put(dBox,sx,y0+12,sz,0,2.2,9,2.2,hx('#1c1c1c'));if(Math.random()<.3)puff(sx,y0+18,sz,rr(2,3.2),hx('#3b3936'),.32,rr(2,4),1.4)}
 const ms=u.masts===3?[.28,0,-.26]:[.22,-.18],tall=u.masts===3?50:u.t==='schr'?36:44,brace=clamp(TH.adiff(TH.S.wind,u.a)*.5,-.7,.7),tiers=u.struck?1:u.sail>.9?3:u.sail<.2?0:2;
 ms.forEach((f,mi)=>{if(u.rig<30&&mi===ms.length-1)return;const[mx,mz]=toW(u,L*f,0);put(dBox,mx,y0+5,mz,0,.9,tall,.9,MUS);
  if(u.t==='schr'){if(tiers)put(dBox,mx-Math.cos(u.a+brace)*8,y0+12,mz-Math.sin(u.a+brace)*8,u.a+brace,15,tall*.62*(tiers>2?1:.8),.35,SAIL,.15)}
  else for(let k=0;k<tiers;k++){const sy=y0+14+k*10,sw=beam*1.9*(1-k*.18);put(dBox,mx,sy+(3-tiers)*10,mz,u.a+brace,.4,8.5,sw*(u.rig/100*.4+.6),SAIL,.15)}});
 if(!u.struck){const[fx,fz]=toW(u,L*ms[ms.length-1],0),fl=u.side==='gb'?hx('#b5232b'):hx('#2f5a96');put(dBox,fx-Math.cos(TH.S.wind)*4,y0+5+tall-3,fz-Math.sin(TH.S.wind)*4,TH.S.wind,8,5,.3,fl,.2);
  if(u.side==='us')put(dBox,fx-Math.cos(TH.S.wind)*2,y0+5+tall-1.5,fz-Math.sin(TH.S.wind)*2,TH.S.wind,3.5,2.5,.35,WHITE,.2)}
 if(u.vel>4&&Math.random()<.25){const[sx,sz]=toW(u,-L/2,rr(-3,3));puff(sx,-2.6,sz,rr(1.5,3),hx('#e8eeee'),.22,rr(2,3.5),.2);const[fx2,fz2]=toW(u,L/2+4,rr(-4,4));puff(fx2,-2.6,fz2,rr(1.5,2.5),hx('#e8eeee'),.28,1,.4)}}
function garrison(u,coat,aim){const h=SC.houses[u.gar];if(!h)return;const n=Math.min(10,Math.ceil(u.men/8));for(let k=0;k<n;k++){const q=h[2]+k/n*2*PI,x=h[0]+Math.cos(q)*17,z=h[1]+Math.sin(q)*12;man(u,x,z,q,k,coat,false,false,aim&&k%2===0)}}
const BHT=[12,26,34,26,18,28,12,14],FIRE_C=hx('#ff8a2a'),FIRE_Y=hx('#ffd060'),SMOKE_D=hx('#3e3a36');
function fireFx(S){if(!S.burn)return;for(const k in S.burn){const H=SC.houses[+k];if(!H)continue;const t=S.burn[k],bh=BHT[H[3]||0],g=HT(H[0],H[1]),f=Math.min(1,t/6);
  if(Math.random()<.55*f+.2)puff(H[0]+rr(-9,9),g+bh*rr(.55,.95),H[1]+rr(-9,9),rr(3,6)*(.6+f*.6),Math.random()<.5?FIRE_C:FIRE_Y,.95,rr(.4,.8),rr(5,9));
  if(Math.random()<.22*f+.05)puff(H[0]+rr(-6,6),g+bh+2,H[1]+rr(-6,6),rr(8,13),SMOKE_D,.55,rr(5,8),rr(3,5))}}
function buildUnits(sel,hov){dBox.n=0;dSph.n=0;LOD=cam.dist>Q.lod;const S=TH.S,PS=S.PS;fireFx(S);
 for(const u of S.units){if(u.gone||(PS&&!TH.vis(u,PS)))continue;const s=u.s,n=Math.ceil(u.men),rt=u.state==='rout',mv=u.state==='move'||rt||!!u.chg,coat=hx(s.gen?TH.SIDE[u.side].c:(u.coat||s.coat)),aim=S.clock-u.lastFire<1.6,load=!aim&&!mv&&s.rg&&S.clock-u.lastFire<s.rl+1;
  if(s.ship){ship(u,sel,hov);continue}
  if(sel.has(u.id))ring(u,'#fff6d8',1);else if(hov===u.id)ring(u,'#d8d2b8',.6);
  if(u.garIn){garrison(u,coat,aim);flag(u);continue}
  if(u.sol&&S.phase!=='deploy'&&!s.ship){/* every man where he really is */const A=u.sol,nn=A.length,ST=Math.max(1,Q.men*(LOD&&nn>40?2:1));
   if(s.gun){const h=HT(u.x,u.y),[bx,bz]=toW(u,4,0);if(s.gat){for(let k=0;k<6;k++){const q=k/6*2*PI,[gx,gz]=toW(u,4,Math.cos(q)*.55);put(dBox,gx,h+2.9+Math.sin(q)*.55,gz,u.a,7,.32,.32,BLK)}put(dBox,bx-2,h+2.9,bz,u.a,2.4,1.4,1.4,hx('#8a7a4a'))}else put(dBox,bx,h+2.6,bz,u.a,10,1.2,1.2,BLK);const[cx,cz]=toW(u,-1,0);put(dBox,cx,h+1,cz,u.a,6,1.6,2.6,MUS);
    for(const sd of[-1,1]){const[wx,wz]=toW(u,0,sd*1.8);put(dSph,wx,h+1.8,wz,u.a,1.8,1.8,.3,hx('#5b4632'))}
    for(let i=0;i<nn;i+=ST>2?2:1){const o=A[i];man(u,o.x,o.y,o.a,i,coat,o.mv,rt,false)}}
   else if(s.horse){for(let i=0;i<nn;i+=ST){const o=A[i],lg=o.foe?Math.sin(time*7+i)*.9:0;rider(u,o.x+Math.cos(o.a)*lg,o.y+Math.sin(o.a)*lg,o.a,i,coat,o.mv||!!o.foe)}}
   else{const fm=TH.formed(u)&&!rt,f=Math.ceil(nn/u.ranks);for(let i=0;i<nn;i+=ST){const o=A[i],rk=fm?(i/f|0):0,lg=o.foe?Math.max(0,Math.sin(time*6+i*1.9))*1.1:0;
     const dn=o.down>S.clock;man(u,o.x+Math.cos(o.a)*lg,o.y+Math.sin(o.a)*lg,o.a,i,coat,o.mv,rt,aim&&!o.foe&&!dn&&(!fm||rk<2),dn||aim&&fm&&rk===0&&u.ranks>1&&!o.foe,load&&!o.foe&&!dn)}
    if(TH.sc.wallSide&&u.side!==TH.sc.wallSide&&s.inf){/* scaling ladders where the storming party is on the wall */let lad=0;for(let i=0;i<nn&&lad<6;i+=3){const o=A[i],cc=TH.code(o.x,o.y);if(cc!==9&&cc!==14)continue;lad++;const h=HT(o.x,o.y),c=Math.cos(u.a),sn=Math.sin(u.a);
      for(const sd of[-1,1])put(dBox,o.x-sn*sd*1.3,h,o.y+c*sd*1.3,u.a,.35,12,.35,LADW);for(let r=1;r<6;r++)put(dBox,o.x,h+r*2,o.y,u.a+PI/2,.25,.25,2.6,LADW)}}
    if(fm&&!LOD){const[ox,oz]=toW(u,u.hd+6,0);officer(u,ox,oz,u.a,coat);const[dx,dz]=toW(u,u.hd-3,u.hw+5);drummer(u,dx,dz,u.a,coat,mv,7)}}
   if((s.horse&&u.state==='move'&&(u.run||u.chg))||(u.chg&&Math.random()<.4))if(Math.random()<.5){const o=A[Math.random()*nn|0];if(o)dustAt(o.x,o.y,.4)}
   flag(u);continue}
  if(s.gun){const h=HT(u.x,u.y),[bx,bz]=toW(u,4,0);if(s.gat){for(let k=0;k<6;k++){const q=k/6*2*PI,[gx,gz]=toW(u,4,Math.cos(q)*.55);put(dBox,gx,h+2.9+Math.sin(q)*.55,gz,u.a,7,.32,.32,BLK)}put(dBox,bx-2,h+2.9,bz,u.a,2.4,1.4,1.4,hx('#8a7a4a'))}else put(dBox,bx,h+2.6,bz,u.a,10,1.2,1.2,BLK);const[cx,cz]=toW(u,-1,0);put(dBox,cx,h+1,cz,u.a,6,1.6,2.6,MUS);
   for(const sd of[-1,1]){const[wx,wz]=toW(u,0,sd*1.8);put(dSph,wx,h+1.8,wz,u.a,1.8,1.8,.3,hx('#5b4632'))}
   for(let i=0;i<Math.min(n,8);i++){const[x,z]=toW(u,-8-(i%2)*4,-6+(i>>1)*4);man(u,x,z,u.a,i,coat,false,false,false)}}
  else if(s.inf&&u.sq){const L=u.hw*2-6,m=Math.ceil(n/4),g=s.gap;for(let i=0;i<n;i++){const k=i%4,j=i/4|0,al=(j-(m-1)/2)*(L/m),r=(j%2)*g*1.2,f=k===0?L/2-r:k===1?-L/2+r:al,l=k<2?al:k===2?L/2-r:-L/2+r,[x,z]=toW(u,f,l);man(u,x,z,u.a+[0,PI,PI/2,-PI/2][k],i,coat,false,false,aim)}}
  else if(TH.formed(u)){const f=Math.ceil(n/u.ranks),g=s.gap;for(let i=0;i<n;i++){const fi=i%f,rk=i/f|0,[x,z]=toW(u,u.hd-3-rk*g*1.5,(fi-(f-1)/2)*g);man(u,x,z,u.a,i,coat,mv,rt,aim&&rk<2,aim&&rk===0&&u.ranks>1,load)}
   if(!LOD&&!rt){const[ox,oz]=toW(u,u.hd+6,0);officer(u,ox,oz,u.a,coat);const[dx,dz]=toW(u,u.hd-3,u.hw+5);drummer(u,dx,dz,u.a,coat,mv,7)}}
  if((s.horse&&u.state==='move'&&(u.run||u.chg))||(u.chg&&Math.random()<.4))if(Math.random()<.5){const[bx,bz]=toW(u,-u.hd,rr(-u.hw,u.hw));dustAt(bx,bz,.4)}
  else{const off=u.sk?u.offS:u.off;for(let i=0;i<n;i++){const o=off[i]||[0,0],[x,z]=toW(u,o[0],o[1]),ya=u.a+(rt?0:Math.sin(i*2.1)*.25);if(s.horse)rider(u,x,z,ya,i,coat,mv);else man(u,x,z,ya,i,coat,mv,rt,aim)}}
  flag(u)}
 for(const w of walk){if(w.u.s.horse)rider(w.u,w.x,w.z,w.yaw,w.i,w.c,true);else man(w.u,w.x,w.z,w.yaw,w.i,w.c,w.k==='straggler',w.k==='straggler',false)}
 for(const b of balls){const p=1-b.l/.5,x=b.x0+(b.x1-b.x0)*p,z=b.z0+(b.z1-b.z0)*p,y=(b.w?3:HT(x,z)+3)+Math.sin(p*PI)*(b.w?6:b.lo?4:14);put(dSph,x,y,z,0,1.1,1.1,1.1,BLK)}
 for(const d of deb){const k=d.l<.4?d.l/.4:1;put(dBox,d.x,d.y,d.z,d.r,d.s*k,d.s*k,d.s*k,d.c)}
 if(wx==='rain'){const cx=cam.tx,cz=cam.tz,ch=HT(cx,cz),R=Math.min(700,cam.dist*.9);for(let i=0;i<900;i++){const x=cx+((i*73.13)%1)*0+(((i*7919)%1000)/1000-.5)*2*R,z=cz+(((i*104729)%1000)/1000-.5)*2*R,y=ch+240-((time*280+i*37.7)%260);put(dBox,x,y,z,0,.12,5,.12,RAIN,.5)}}
 for(const d of dying){/* a man crumples: knees go, then he falls back */const p=Math.min(1,d.t/.6),q=p*p,h=d.deck?.8:HT(d.x,d.z),c=Math.cos(d.yaw),sn=Math.sin(d.yaw),lg=2.4*(1-q),bk=q*2.2;
  put(dBox,d.x,h,d.z,d.yaw,1.1,Math.max(.5,lg),1.2,DLEG);put(dBox,d.x-c*bk,h+Math.max(.3,lg*.9),d.z-sn*bk,d.yaw,1.2+2.6*q,2.6*(1-q)+.6,1.7,d.c);put(dSph,d.x-c*(bk*2.1),h+Math.max(.6,lg+2.4*(1-q)),d.z-sn*(bk*2.1),0,.75,.75,.75,DSK)}
 upload(dBox);upload(dSph);buildWorks();buildProps();
 if(!deadM)deadM=inst(GB,12000);
 if(!scorM)scorM=inst(GB,1200);
 if(scor.length/3!==scorN){scorM.n=0;for(let i=0;i<scor.length;i+=3){const x=scor[i],z=scor[i+1],r=scor[i+2];put(scorM,x,HT(x,z)+.04,z,(i*2.17)%6.28,r*2,.06,r*1.7,hx(i%2?'#2a2218':'#3a2e20'))}upload(scorM);scorN=scor.length/3}
 if(dead.length/3!==deadN){deadM.n=0;for(let i=0;i<dead.length;i+=3){const x=dead[i],z=dead[i+1];put(deadM,x,HT(x,z)+.05,z,dead[i+2]||(i*1.37)%6.28,4,.7,1.6,hx(i%9?'#4a3b2c':'#6b2a22'))}upload(deadM);deadN=dead.length/3}}

let wM=null,wSig='',wx='clear';const RAIN=hx('#b8c4cc');
let pB=null,pR=null,pC=null,pS=null,pSig='';
function buildProps(){/* houses and fences, whole, battered or knocked down */const S=TH.S,HP=S.hp||[],FS=S.fs||[],sig=(S.prV||0)+':'+HP.length+':'+FS.length+':'+(SC&&SC.id)+':'+(S.twV||0)+':'+(S.tw?S.tw.length:0)+':'+(S.burnV||0)+':'+Q.hd;if(sig===pSig&&pB)return;pSig=sig;
 /* the detail a phone or a low setting leaves out: windows first, then chimneys, porticoes, crenels and the like */const mob=document.documentElement.classList.contains('mob'),WON=Q.hd>=2||(Q.hd===1&&!mob),DET=Q.hd>=2||(Q.hd===1&&!mob);
 if(!pB){pB=inst(GB,40000);pR=inst(GP,1600);pC=inst(GCn,200);pS=inst(GS,3000)}pB.n=0;pR.n=0;pC.n=0;pS.n=0;const win=SC.season==='winter',WOOD=hx('#8a6a48'),WOOD2=hx('#6e5238'),ROOF=win?hx('#f4f7fa'):hx('#4e3a2a'),CH=hx('#5b4a3e'),RUB=hx('#5e5246'),CHAR=hx('#2e2824'),PICK=hx('#7a6346'),RAIL=hx('#6e5638');let sd=13;const R3=()=>(sd=(sd*16807)%2147483647)/2147483647;
 /* every kind of building: cottage, town house, church, hall, warehouse, blockhouse, longhouse */
 const KD=[[28,18,11],[28,18,19],[52,26,20],[42,28,18],[54,22,14],[26,26,13],[58,18,9],[66,10,16]],HMX=[70,90,170,150,120,200,80,90];
 const WIN=hx('#2b2723'),CLAP=['#d9d3c3','#cfc6ae','#b4ad9c','#c9b27a'].map(hx),BRK=['#8e4b3a','#9a5a42','#7d4636'].map(hx),SLATE=win?hx('#eef2f6'):hx('#4a4f57'),WHITE=hx('#e8e4da'),LOG=hx('#7a5e40'),LOG2=hx('#6a5036'),BARK=hx('#7a6a52'),BARK2=hx('#8a7a5e'),STO=hx('#8a8478'),SN=hx('#8f8a80'),EA=hx('#7a6248');
 const roof=(x,z,y,a,L,D,hr,col,half)=>{const c=Math.cos(a),sn=Math.sin(a),n=Math.max(1,Math.round(L/D)),sp=n>1?(L-D)/(n-1):0,s=(D+3)/1.414;for(let k=0;k<n;k++){if(half&&k>=Math.ceil(n/2))break;const o=-(L-D)/2+k*sp;put(pR,x+c*o,y,z+sn*o,a+PI/4,s,hr,s,col)}};
 const wins=(x,z,y,a,L,D,rows,tall)=>{if(!WON)return;const c=Math.cos(a),sn=Math.sin(a),n=Math.max(1,Math.floor(L/9));for(const sd of[-1,1])for(let r=0;r<rows;r++)for(let k=0;k<n;k++){const o=-L/2+(k+.5)*L/n;put(pB,x+c*o-sn*sd*(D/2+.15),y+3+r*8,z+sn*o+c*sd*(D/2+.15),a,2.4,tall||3.2,.5,WIN)}};
 const at=(x,z,a,o,l=0)=>[x+Math.cos(a)*o-Math.sin(a)*l,z+Math.sin(a)*o+Math.cos(a)*l];
 chim=[];const DOOR=hx('#4a3020'),SHUT=['#3e5a3a','#2f4466','#6a2e26','#3a3a36'].map(hx),STEP=hx('#8a8070'),BARREL=hx('#6b4c30'),HOOP=hx('#2a2622'),HAY=hx('#c8b06a'),CARTW=hx('#5a4028');
 /* a door in the front wall, with a step; shutters by the windows of the wooden houses; a porch on some town houses */
 const door=(x,z,h,a,D,w=4,t=7.5)=>{const[dx,dz]=at(x,z,a,0,D/2+.2);put(pB,dx,h,dz,a,w,t,.6,DOOR);if(DET){const[sx,sz]=at(x,z,a,0,D/2+1.6);put(pB,sx,h-.2,sz,a,w+2,1.1,3,STEP)}};
 const shutters=(x,z,y,a,L,D,rows,col)=>{if(!WON||!DET)return;const c=Math.cos(a),sn=Math.sin(a),n=Math.max(1,Math.floor(L/9));for(const sd of[-1,1])for(let r=0;r<rows;r++)for(let k=0;k<n;k++){const o=-L/2+(k+.5)*L/n;for(const e of[-1,1]){const oo=o+e*2.1;put(pB,x+c*oo-sn*sd*(D/2+.3),y+3+r*8,z+sn*oo+c*sd*(D/2+.3),a,.9,3.2,.4,col)}}};
 const porch=(x,z,h,a,D)=>{if(!DET)return;const[px,pz]=at(x,z,a,0,D/2+3.5);put(pB,px,h,pz,a,10,1.2,7,STEP);for(const e of[-4.2,4.2]){const[qx,qz]=at(px,pz,a,e,2.8);put(pB,qx,h+1.2,qz,a,.7,7.5,.7,WHITE)}put(pB,px,h+8.7,pz,a,11,.8,7.6,WHITE)};
 /* a little life about the place: barrels, a woodpile, a cart, a garden fenced with pickets */
 const yard=(x,z,h,a,L,D,i)=>{if(!DET)return;const r=R3();const[bx,bz]=at(x,z,a,L/2+3,-D/2+3);
  if(r<.3){for(let q=0;q<2+(i%2);q++){const[qx,qz]=at(bx,bz,a,0,q*3);put(pS,qx,HT(qx,qz)+1.6,qz,0,1.3,1.6,1.3,BARREL);put(pB,qx,HT(qx,qz)+1.5,qz,0,2.7,.25,2.7,HOOP)}}
  else if(r<.55){put(pB,bx,HT(bx,bz),bz,a,2.4,3,9,LOG2);put(pB,bx,HT(bx,bz)+3,bz,a,2,1.4,8,LOG)}
  else if(r<.7){const[cx_,cz_]=at(x,z,a,-L/2-6,D/2+4);const hc=HT(cx_,cz_);put(pB,cx_,hc+2.6,cz_,a+.3,8,2,4.4,CARTW);for(const e of[-1,1]){const[wx_,wz_]=at(cx_,cz_,a+.3,-1,e*2.5);put(pS,wx_,hc+2.2,wz_,a+.3+PI/2,.35,2.2,2.2,CARTW)}if(R3()<.5)put(pS,cx_,hc+4.4,cz_,a+.3,3.2,1.6,1.8,HAY)}
  else if(r<.85&&k0(i)){const[gx,gz]=at(x,z,a,0,-(D/2+9));const W2=L*.8;for(let q=0;q<=8;q++){for(const e of[-1,1]){const[px,pz]=at(gx,gz,a,-W2/2+q*W2/8,e*6);put(pB,px,HT(px,pz),pz,a,.6,3.2,.6,PICK)}}for(const e of[-1,1]){const[px,pz]=at(gx,gz,a,e*W2/2,0);put(pB,px,HT(px,pz),pz,a+PI/2,12,3.2,.6,PICK)}put(pB,gx,HT(gx,gz)+.05,gz,a,W2-1,.3,11,hx(SC.season==='winter'?'#e8ecf0':'#5e6b34'))}};
 const k0=i=>{const H=SC.houses[i];return H&&(H[3]||0)<=1};
 SC.houses.forEach((H,i)=>{const[x,z,a]=H,k=H[3]||0,h=HT(x,z),mx=HMX[k],hp=HP[i]==null?mx:HP[i],c=Math.cos(a),sn=Math.sin(a),[L,D,Hh]=KD[k];
  if(hp<=0){/* a heap of timber, brick and slate, a chimney or the stump of the tower left standing */const ox=k===2?-7:0,[rx,rz]=at(x,z,a,ox);put(pB,rx,h-.4,rz,a,L*.92,1.4,D*.92,CHAR);
   for(let q=0,m=Math.round(L*D/40);q<m;q++){const px=rx+(R3()-.5)*L,pz=rz+(R3()-.5)*D;put(pB,px,h+.3,pz,R3()*3,3+R3()*7,1+R3()*2.4,1+R3()*1.8,R3()<.5?RUB:k===3?BRK[0]:WOOD2)}
   if(k===2){const[tx,tz]=at(x,z,a,26);put(pB,tx,h,tz,a,14,14,14,mix(WHITE,CHAR,.35))}else if(k<=1){const[cx,cz]=at(x,z,a,-L/2+3);put(pB,cx,h,cz,a,2.4,12,2.4,CH)}return}
  const burning=S.burn&&S.burn[i]!=null,hurt=hp<mx*.5||burning,dk=col=>burning?mix(col,CHAR,.45):hurt?mix(col,CHAR,.3):col;
  if(k===0){put(pB,x,h,z,a,28,11,18,dk(WOOD));if(hurt){put(pR,x-c*4,h+11,z-sn*4,a+PI/4,14,6,14,ROOF);for(let q=0;q<3;q++)put(pB,x+c*(4+q*3),h+11.5,z+sn*(4+q*3),a+PI/2,.8,.8,17,CHAR)}else put(pR,x,h+11,z,a+PI/4,19,9,19,ROOF);if(DET)put(pB,x+c*6,h+11,z+sn*6,a,2.4,8,2.4,CH);if(!hurt){door(x,z,h,a,18,3.6,7);yard(x,z,h,a,28,18,i);chim.push(x+c*6,h+19,z+sn*6)}}
  else if(k===1){const br=i%3===0,col=dk(br?BRK[i%BRK.length]:CLAP[i%CLAP.length]);put(pB,x,h,z,a,28,19,18,col);wins(x,z,h,a,28,18,2);roof(x,z,h+19,a,28,18,7,br?SLATE:ROOF,hurt);if(DET)for(const o of[-12,12]){const[cx,cz]=at(x,z,a,o);put(pB,cx,h+19,cz,a,2.4,9,3,CH);if(!hurt&&o<0)chim.push(cx,h+28,cz)}if(!hurt){if(!br)shutters(x,z,h,a,28,18,2,SHUT[i%SHUT.length]);if(i%4===1)porch(x,z,h,a,18);else door(x,z,h,a,18);yard(x,z,h,a,28,18,i)}}
  else if(k===2){const[nx,nz]=at(x,z,a,-7);put(pB,nx,h,nz,a,52,20,26,dk(WHITE));if(!hurt){const[dx_,dz_]=at(x,z,a,33.2);put(pB,dx_,h,dz_,a+PI/2,5,10,.6,DOOR)}wins(nx,nz,h+3,a,44,26,1,8);roof(nx,nz,h+20,a,52,26,11,ROOF,hurt);
   const[tx,tz]=at(x,z,a,26);put(pB,tx,h,tz,a,14,34,14,dk(WHITE));put(pB,tx,h+34,tz,a,11,7,11,WHITE);for(const sd of[-1,1]){const[px,pz]=at(tx,tz,a,0,sd*5.6);put(pB,px,h+35.5,pz,a,4,4,.4,WIN)}put(pC,tx,h+41,tz,a,7.5,28,7.5,SLATE);put(pB,tx,h+68,tz,a,.6,5,.6,WIN);put(pB,tx,h+70,tz,a,.5,.5,3.4,WIN)}
  else if(k===3){const col=dk(BRK[i%BRK.length]);put(pB,x,h,z,a,42,18,28,col);wins(x,z,h,a,42,28,2);roof(x,z,h+18,a,42,28,9,SLATE,hurt);
   if(DET)for(const o of[-12,-4,4,12]){const[px,pz]=at(x,z,a,o,15.5);put(pB,px,h,pz,a,1.8,15,1.8,WHITE)}{const[px,pz]=at(x,z,a,0,15.5);put(pB,px,h+15,pz,a,30,3,5,WHITE)}
   if(!hurt){put(pB,x,h+26,z,a,7,7,7,WHITE);put(pC,x,h+33,z,a,5,8,5,SLATE);door(x,z,h,a,28,5,10)}}
  else if(k===4){const col=dk(i%2?STO:hx('#7a6a58'));put(pB,x,h,z,a,54,14,22,col);for(const o of[-16,0,16])for(const sd of[-1,1]){const[px,pz]=at(x,z,a,o,sd*11.2);put(pB,px,h,pz,a,7,10,.6,WOOD2)}roof(x,z,h+14,a,54,22,6,ROOF,hurt)}
  else if(k===5){put(pB,x,h,z,a,26,13,26,dk(LOG));put(pB,x,h+13,z,a,32,10,32,dk(LOG2));for(let q=0;q<4;q++){const qa=a+q*PI/2,[px,pz]=at(x,z,qa,16.2);put(pB,px,h+17,pz,qa+PI/2,6,1.4,.5,WIN)}if(!hurt)put(pR,x,h+23,z,a+PI/4,24,10,24,ROOF);else put(pR,x,h+23,z,a+PI/4,14,6,14,ROOF)}
  else if(k===7){/* a ship on the stocks: the hull in frame and plank, shores along her sides, the slip running down into the water */const HL=dk(hx('#5e4632'));put(pS,x,h+6,z,a,31,8,7.5,HL);put(pB,x,h+5,z,a,52,6,12,HL);put(pB,x,h+11,z,a,46,.8,12.6,dk(hx('#8a6a48')));
   if(DET)for(let q=0;q<6;q++){const o=-24+q*9.6;for(const sd of[-1,1]){const[px,pz]=at(x,z,a,o,sd*9);put(pB,px,h,pz,a+sd*.35,1,10,1,WOOD2)}}const[mx,mz]=at(x,z,a,6);if(!hurt)put(pB,mx,h+11,mz,a,.9,20,.9,WOOD2);put(pB,x,h-.6,z,a,70,1.2,18,hx('#6e5a44'))}
  else if(k===6){put(pB,x,h,z,a,58,5,18,dk(BARK));put(pS,x,h+5,z,a,29,hurt?5:9,10,dk(BARK2));const[ex,ez]=at(x,z,a,29.2);put(pB,ex,h,ez,a,.5,6,4,WIN)}});
 /* towers on the walls */
 const TW=S.tw||[],[fx,fz]=SC.fortC||[0,0];for(const T of TW){const h=HT(T.x,T.y),a0=Math.atan2(T.y-fz,T.x-fx);
  if(T.dead){for(let q=0;q<9;q++)put(pB,T.x+(R3()-.5)*22,h+.3,T.y+(R3()-.5)*22,R3()*3,4+R3()*6,1+R3()*3,3+R3()*4,T.k==='stone'?SN:T.k==='earth'?EA:WOOD2);continue}
  let top;if(T.k==='wood'){put(pB,T.x,h,T.y,a0,18,20,18,LOG);put(pB,T.x,h+20,T.y,a0,23,9,23,LOG2);put(pR,T.x,h+29,T.y,a0+PI/4,17,9,17,ROOF);top=38}
  else if(T.k==='earth'){put(pB,T.x,h-1,T.y,a0,28,9,28,EA);for(const sd of[-1,1]){const[px,pz]=at(T.x,T.y,a0,8,sd*6);put(pB,px,h+8,pz,a0,9,1.4,1.4,WIN)}top=10}
  else{put(pB,T.x,h-1,T.y,a0,24,22,24,SN);if(DET)for(let q=0;q<8;q++){const qa=a0+q*PI/4,[px,pz]=at(T.x,T.y,qa,10.5);put(pB,px,h+21,pz,qa,3.4,3,3.4,SN)}const[px,pz]=at(T.x,T.y,a0,10);put(pB,px,h+15,pz,a0,8,1.4,1.4,WIN);top=21}
  put(pB,T.x,h+top,T.y,0,.7,13,.7,WOOD2);const fc=hx(T.own==='gb'?'#b23a2e':T.own==='us'?'#2f4f8f':'#d8d2c0'),[px,pz]=at(T.x,T.y,a0+PI/2,3.4);put(pB,px,h+top+8,pz,a0+PI/2,6.5,4,.3,fc)}
 for(const f of FS){const L=Math.hypot(f.x1-f.x0,f.y1-f.y0),yaw=Math.atan2(f.y1-f.y0,f.x1-f.x0);
  if(f.gap){/* a gateway: two posts and the gate swung open */for(const t of[.1,.9]){const x=f.x0+(f.x1-f.x0)*t,z=f.y0+(f.y1-f.y0)*t;put(pB,x,HT(x,z),z,yaw,2.2,8,2.2,PICK)}const x=f.x0+(f.x1-f.x0)*.1,z=f.y0+(f.y1-f.y0)*.1;put(pB,x+Math.cos(yaw+1.2)*7,HT(x,z)+1,z+Math.sin(yaw+1.2)*7,yaw+1.2,14,5,.5,RAIL);continue}
  if(f.br){/* rails scattered on the ground, a few stumps of posts */for(let k=0;k<5;k++){const t=R3(),x=f.x0+(f.x1-f.x0)*t+(R3()-.5)*8,z=f.y0+(f.y1-f.y0)*t+(R3()-.5)*8;put(pB,x,HT(x,z)+.2,z,yaw+(R3()-.5)*1.6,10+R3()*8,.6,.6,RAIL)}
   for(let k=0;k<3;k++){const t=R3(),x=f.x0+(f.x1-f.x0)*t,z=f.y0+(f.y1-f.y0)*t;put(pB,x,HT(x,z),z,yaw,1.8,1.5+R3()*2,1.3,PICK)}continue}
  const n=L/2.6|0,lean=f.hp<13?.25:0;for(let i=0;i<=n;i++){const x=f.x0+(f.x1-f.x0)*i/n,z=f.y0+(f.y1-f.y0)*i/n;if(lean&&R3()<.3)continue;put(pB,x,HT(x,z),z,yaw+lean*(R3()-.5),1.8,(6.5+(i%3)*.4)*(lean?.7+R3()*.3:1),1.3,PICK)}}
 upload(pB);upload(pR);upload(pC);upload(pS)}
function buildWorks(){const W_=TH.S.works,WL=TH.S.wl||[],sig=W_.map(w=>w.t+w.x0+w.y0+(w.ready?'p':'')).join('|')+'#'+WL.length+':'+(TH.S.wlV||0)+':'+(WL.length?WL[0].x0:0);if(sig===wSig)return;wSig=sig;if(!wM)wM=inst(GB,6000);wM.n=0;
 {const EA=hx('#7a6248'),ST=hx('#6b5236'),SN=hx('#8f8a80'),SN2=hx('#77726a'),GT=hx('#4a3424'),RB=hx('#6e665a');let sd=7;const R3=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(const w of WL){const L=Math.hypot(w.x1-w.x0,w.y1-w.y0),yaw=Math.atan2(w.y1-w.y0,w.x1-w.x0),P=t=>[w.x0+(w.x1-w.x0)*t,w.y0+(w.y1-w.y0)*t];
   if(w.br){for(let i=0;i<6;i++){const[x,z]=P(R3());put(wM,x+(R3()-.5)*14,HT(x,z)+.5,z+(R3()-.5)*14,R3()*3,4+R3()*6,1.5+R3()*2.5,3+R3()*4,w.k==='stone'?RB:w.k==='earth'?EA:ST)}continue}
   const hurt=1-.35*(1-w.hp/w.max);
   if(w.gate){for(let i=0,n=Math.ceil(L/6);i<n;i++){const[x,z]=P((i+.5)/n);put(wM,x,HT(x,z),z,yaw,L/n+.4,12*hurt,3,GT)}continue}
   if(w.k==='stone'){for(let i=0,n=Math.ceil(L/8);i<n;i++){const[x,z]=P((i+.5)/n);put(wM,x,HT(x,z)-1,z,yaw,L/n+.5,14*hurt,9,i%2?SN:SN2);put(wM,x,HT(x,z)+13*hurt,z,yaw,L/n*.6,2.5,9.5,SN2)}continue}
   if(w.k==='earth'){for(let i=0,n=Math.ceil(L/8);i<n;i++){const[x,z]=P((i+.5)/n);put(wM,x,HT(x,z)-1,z,yaw,L/n+.6,8*hurt,16,EA)}}
   for(let i=0,n=L/2.2|0;i<=n;i++){const[x,z]=P(i/n);put(wM,x,HT(x,z)+(w.k==='earth'?6:4),z,yaw,1.6,(9+(i%3)*.5)*hurt,1.2,ST)}}}const E=hx('#7a5c3c'),E2=hx('#5e4630'),WD=hx('#6b5638'),LF=hx('#7a6a3a');
 for(const w of W_){const L=Math.hypot(w.x1-w.x0,w.y1-w.y0),yaw=Math.atan2(w.y1-w.y0,w.x1-w.x0);
  if(w.t==='bridge'){const done=w.ready?.35:1,PL=hx('#8a6a44'),BT=hx('#4a3a2a');for(let i=0,n=Math.ceil(L*done/6);i<n;i++){const t=(i+.5)/Math.ceil(L/6),x=w.x0+(w.x1-w.x0)*t,z=w.y0+(w.y1-w.y0)*t,h=Math.max(-2.4,HT(x,z)+.2);if(w.t0!=null?(t<w.t0-.06||t>w.t1+.06):(!TH.water(x,z)&&!TH.water(x+(w.x1-w.x0)/L*14,z+(w.y1-w.y0)/L*14)&&!TH.water(x-(w.x1-w.x0)/L*14,z-(w.y1-w.y0)/L*14)))continue;put(wM,x,h,z,yaw+PI/2,20,.6,5.4,PL);if(i%4===0)put(wM,x,h-1.4,z,yaw,7,1.6,22,BT)}continue}
  if(w.t==='earth'){for(let i=0,n=Math.ceil(L/7);i<n;i++){const t=(i+.5)/n,x=w.x0+(w.x1-w.x0)*t,z=w.y0+(w.y1-w.y0)*t,h=HT(x,z);put(wM,x,h-.5,z,yaw,L/n+.5,4.6,11,E);put(wM,x,h+3.8,z,yaw,L/n+.5,.8,6,E2)}}
  else{let sd=(w.x0*7+w.y0*3)|0;const R2=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0,n=Math.ceil(L/3);i<n;i++){const t=i/n,x=w.x0+(w.x1-w.x0)*t+(R2()-.5)*6,z=w.y0+(w.y1-w.y0)*t+(R2()-.5)*6,h=HT(x,z);
   put(wM,x,h+R2()*2,z,yaw+PI/2+(R2()-.5)*1.4,9+R2()*4,.8,.8,WD);if(R2()<.4)put(wM,x,h+2,z,R2()*3,3,1.2,2.5,LF)}}}upload(wM)}

/* ---------- the finishing pass ----------
The scene is drawn into an off-screen picture, then finished: a little shading where things meet (the foot of a wall, a man
on the grass, the eaves of a roof), a glow round muzzle flashes, fire and burning buildings, and a gentle grade of colour
and contrast with a darkened edge, as an oil painting has. Medium quality keeps only the grade; low quality draws straight
to the screen as before. If the graphics card cannot do it, the game falls back to drawing straight to the screen. */
const QVS=`#version 300 es
out vec2 vU;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vU=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const QBR=`#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uC;uniform vec2 uPx;out vec4 o;
void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 of=vec2(float(i&1)-.5,float(i>>1)-.5)*uPx*2.;vec3 c=texture(uC,vU+of).rgb;float l=max(c.r,max(c.g,c.b));
 s+=c*smoothstep(.8,1.,l)*smoothstep(.22,.5,c.r-c.b);}o=vec4(s*.25,1.);}`;
const QBL=`#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uC;uniform vec2 uDir;out vec4 o;
void main(){vec3 s=texture(uC,vU).rgb*.227;s+=(texture(uC,vU+uDir*1.385).rgb+texture(uC,vU-uDir*1.385).rgb)*.316;s+=(texture(uC,vU+uDir*3.231).rgb+texture(uC,vU-uDir*3.231).rgb)*.07;o=vec4(s,1.);}`;
const QCO=`#version 300 es
precision highp float;in vec2 vU;uniform sampler2D uC,uD,uB;uniform vec2 uPx;uniform float uN,uF,uK,uAO,uBl,uGr;out vec4 o;
float lin(float d){float z=d*2.-1.;return 2.*uN*uF/(uF+uN-z*(uF-uN));}
void main(){vec3 c=texture(uC,vU).rgb;
 if(uAO>0.){float d0=lin(texture(uD,vU).r);if(d0<uF*.9){float r=clamp(7.*uK/d0,1.2,11.),occ=0.;
  for(int i=0;i<10;i++){float a=float(i)*2.39996+fract(sin(dot(vU,vec2(12.9898,78.233)))*43758.5)*6.283;float rr=r*(.35+.65*fract(float(i)*.618034));
   float d=lin(texture(uD,vU+vec2(cos(a),sin(a))*rr*uPx).r),df=d0-d;occ+=smoothstep(.5,4.,df)*(1.-smoothstep(12.,24.,df));}
  c*=1.-uAO*clamp(occ/10.,0.,1.);}}
 if(uBl>0.)c+=texture(uB,vU).rgb*uBl;
 float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.+.12*uGr);c=mix(c,c*c*(3.-2.*c),.2*uGr);
 c+=uGr*(vec3(.022,.008,-.02)*smoothstep(.45,.92,l)+vec3(-.014,-.002,.014)*(1.-smoothstep(.08,.42,l)));
 vec2 v=vU-.5;c*=1.-uGr*.5*dot(v,v);o=vec4(clamp(c,0.,1.),1.);}`;
let PST=null,PFAIL=false;
function postMake(w,h){if(PFAIL)return null;if(PST&&PST.w===w&&PST.h===h)return PST;
 try{if(PST)postFree();const P={w,h,bw:Math.max(1,w>>2),bh:Math.max(1,h>>2)};const ns=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)||0);
  const rb=(fmt)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);if(ns>1)gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ns,fmt,w,h);else gl.renderbufferStorage(gl.RENDERBUFFER,fmt,w,h);return r};
  const tex=(iw,ih,ifmt,fmt,type,filt)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,ifmt,iw,ih,0,fmt,type,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filt);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filt);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
  const fbo=(col,dep,rbuf)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);if(rbuf){gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,col);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,dep)}else{gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,col,0);if(dep)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,dep,0)}
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('fbo');return f};
  P.mc=rb(gl.RGBA8);P.md=rb(gl.DEPTH_COMPONENT24);P.ms=fbo(P.mc,P.md,true);
  P.ct=tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.LINEAR);P.dt=tex(w,h,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,gl.NEAREST);P.rs=fbo(P.ct,P.dt,false);
  P.ta=tex(P.bw,P.bh,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.LINEAR);P.tb=tex(P.bw,P.bh,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.LINEAR);P.fa=fbo(P.ta,null,false);P.fb=fbo(P.tb,null,false);
  if(!postMake.pr){const U=(p,ks)=>{const u={};for(const k of ks)u[k]=gl.getUniformLocation(p,k);return u};const a=prog(QVS,QBR),b=prog(QVS,QBL),c=prog(QVS,QCO);
   postMake.pr={br:a,bl:b,co:c,ubr:U(a,['uC','uPx']),ubl:U(b,['uC','uDir']),uco:U(c,['uC','uD','uB','uPx','uN','uF','uK','uAO','uBl','uGr']),vao:gl.createVertexArray()}}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);PST=P;return P}
 catch(e){PFAIL=true;PST=null;try{gl.bindFramebuffer(gl.FRAMEBUFFER,null)}catch(_){}return null}}
function postFree(){const P=PST;if(!P)return;for(const k of['ms','rs','fa','fb'])gl.deleteFramebuffer(P[k]);for(const k of['mc','md'])gl.deleteRenderbuffer(P[k]);for(const k of['ct','dt','ta','tb'])gl.deleteTexture(P[k]);PST=null}
function postRun(P){const R=postMake.pr,w=P.w,h=P.h;gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(R.vao);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,P.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,P.rs);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
 const hi=Q.post>=2,flash=hi&&(haze>.002||smk.length>0||(TH.S.burn&&Object.keys(TH.S.burn).length>0));
 if(flash){gl.bindFramebuffer(gl.FRAMEBUFFER,P.fa);gl.viewport(0,0,P.bw,P.bh);gl.useProgram(R.br);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,P.ct);gl.uniform1i(R.ubr.uC,0);gl.uniform2f(R.ubr.uPx,1/w,1/h);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.useProgram(R.bl);gl.uniform1i(R.ubl.uC,0);for(let i=0;i<2;i++){gl.bindFramebuffer(gl.FRAMEBUFFER,P.fb);gl.bindTexture(gl.TEXTURE_2D,P.ta);gl.uniform2f(R.ubl.uDir,1/P.bw,0);gl.drawArrays(gl.TRIANGLES,0,3);
   gl.bindFramebuffer(gl.FRAMEBUFFER,P.fa);gl.bindTexture(gl.TEXTURE_2D,P.tb);gl.uniform2f(R.ubl.uDir,0,1/P.bh);gl.drawArrays(gl.TRIANGLES,0,3)}}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.useProgram(R.co);const U=R.uco;
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,P.ct);gl.uniform1i(U.uC,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,P.dt);gl.uniform1i(U.uD,1);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,P.ta);gl.uniform1i(U.uB,2);
 const n=Math.max(2,cam.dist*.04),fa=cam.dist*4+7000;gl.uniform2f(U.uPx,1/w,1/h);gl.uniform1f(U.uN,n);gl.uniform1f(U.uF,fa);gl.uniform1f(U.uK,h/(2*Math.tan(FOV/2)));
 gl.uniform1f(U.uAO,hi?.55:0);gl.uniform1f(U.uBl,flash?1.1:0);gl.uniform1f(U.uGr,1);gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE0);gl.enable(gl.DEPTH_TEST)}

/* ---------- render ---------- */
function setLit(mode){gl.uniform1f(UL.uMode,mode)}
function render(o){
 time+=o.dt||0;camUpdate();buildUnits(o.sel,o.hov);
 wx=TH.S.wx;const casters=[st.sBox,st.sSph,st.sCone,st.sPyr,st.sFr,pB,pR,pC,pS,dBox,dSph,wM];
 const shOn=o.shadows?LT.shadow*(TH.S.wx==='rain'||TH.S.wx==='fog'?.35:1):0;
 if(shOn){gl.bindFramebuffer(gl.FRAMEBUFFER,shFbo);gl.viewport(0,0,2048,2048);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,4);
  gl.useProgram(PSH);gl.uniformMatrix4fv(USH.lvp,false,LVP);for(const M of casters)drawM(M);gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
 const PW=CW*dpr|0,PH=CH*dpr|0,PP_=Q.post>0&&PW>0&&PH>0?postMake(PW,PH):null;gl.bindFramebuffer(gl.FRAMEBUFFER,PP_?PP_.ms:null);
 gl.viewport(0,0,CW*dpr|0,CH*dpr|0);const wr=wx==='rain',wf=wx==='fog',fog=mix(mix(LT.fog,wr?[.55,.58,.6]:wf?[.82,.84,.84]:LT.fog,wr||wf?.6:0),[.72,.72,.7],haze*.35);gl.clearColor(fog[0],fog[1],fog[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
 gl.useProgram(PL);gl.uniformMatrix4fv(UL.uVP,false,VP);gl.uniformMatrix4fv(UL.uLVP,false,LVP);gl.uniform3fv(UL.uEye,EYE);gl.uniform3fv(UL.uL,norm(LT.L));gl.uniform3fv(UL.uSun,LT.sun.map(v=>v*(wr?.5:wf?.7:1)));gl.uniform3fv(UL.uSky,LT.sky.map(v=>v*(wr?.85:1)));gl.uniform3fv(UL.uGnd,LT.gnd);
 gl.uniform3fv(UL.uFog,fog);gl.uniform3fv(UL.uRock,hx('#7b7366'));gl.uniform1f(UL.uFD,LT.fd*(wr?1.6:wf?2.8:1)*(1+haze*1.1)*(1-clamp((cam.dist-1500)/6000,0,.5)));gl.uniform1f(UL.uTime,time);gl.uniform1f(UL.uTree,o.tree||0);gl.uniform1f(UL.uShOn,shOn);gl.uniform1f(UL.uSnow,SC.season==='winter'?1:0);{const ni=LT===LIGHTS.night,sn=SC.season==='winter';gl.uniform2f(UL.uCld,wf?0:wr?.97:sn?.8:ni?.35:LT===LIGHTS.dusk||LT===LIGHTS.dawn?.55:.5,wr?.95:sn?.45:ni?.85:.35)}
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shTex);gl.uniform1i(UL.uSh,0);
 const sv=new Float32Array(24);let k=0;for(const id of o.sel){const u=TH.S.units[id];if(!u||u.gone||k>=6)continue;sv.set([u.x,u.y,Math.max(u.hw,u.hd)+45,1],k*4);k++}gl.uniform4fv(UL.uSel,sv);
 /* sky */
 gl.depthMask(false);setLit(0);const skyR=cam.dist*3+5000;sky.arr.set([EYE[0],EYE[1]-skyR*.15,EYE[2],0,skyR,skyR,skyR],0);upload(sky);drawM(sky);gl.depthMask(true);
 setLit(1);drawM(terrain);if(water){setLit(2);drawM(water)}setLit(0);
 for(const M of[scorM,deadM,wM,pB,pR,pC,pS,st.sBox,st.sSph,st.sCone,st.sPyr,st.sGrass,st.sFr,st.sFl,dBox,dSph])drawM(M);
 /* sprites */
 spr.n=0;const a=spr.arr,night=LT===LIGHTS.night;
 for(const p of smk){if(spr.n>=4000)break;const q=spr.n*8,al=Math.min(1,p.l/p.m*1.4)*p.a;a[q]=p.x;a[q+1]=p.y;a[q+2]=p.z;a[q+3]=p.r;a[q+4]=p.c[0];a[q+5]=p.c[1];a[q+6]=p.c[2];a[q+7]=al;spr.n++}
 if(snow.length){const cx=cam.tx,cz=cam.tz,ch=HT(cx,cz);for(const s of snow){if(spr.n>=4000)break;const q=spr.n*8;a[q]=cx+s[0];a[q+1]=ch+s[1];a[q+2]=cz+s[2];a[q+3]=.9*s[3]+.4;a[q+4]=1;a[q+5]=1;a[q+6]=1;a[q+7]=.85;spr.n++}}
 if(spr.n){gl.useProgram(PP);gl.uniformMatrix4fv(UP.uVP,false,VP);gl.uniform3fv(UP.uR,RGT);gl.uniform3fv(UP.uU,UPV);gl.uniform3fv(UP.uFog,fog);gl.uniform3fv(UP.uLit,[0,1,2].map(i=>clamp((LT.sky[i]+LT.sun[i]*.45)*(wr?.8:1),0,1)));
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  gl.bindBuffer(gl.ARRAY_BUFFER,spr.ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,a,0,spr.n*8);gl.bindVertexArray(spr.vao);gl.drawElementsInstanced(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0,spr.n);gl.depthMask(true);gl.disable(gl.BLEND)}
 if(PP_)postRun(PP_);
 gl.bindVertexArray(null)}

return{_st:()=>st,setMen,walker,sailorFall,init,scene,render,fire,decal,fx,breach,impact,setQ,cam,proj,ground,size,fk,HT,get mmBg(){return mmBg},get eye(){return EYE},LIGHTS,get light(){return LT}};
})();

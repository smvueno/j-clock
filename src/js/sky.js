/* ---------- fireworks ----------
   Drawn by the graphics chip. makeSky(canvas, {onLost}) gives start, beat (one second of the countdown), midnight
   (the whole show, about 65 seconds), fit (after turning the phone) and stop. Returns null when the phone can't do it. */
const skyPart=()=>.83;   // the rest is water
function makeSky(cv,onLost){
const C={gold:[1,.68,.22],white:[1,.95,.86],red:[1,.16,.12],pink:[1,.24,.56],violet:[.66,.3,1],blue:[.2,.42,1],cyan:[.15,.85,1],mint:[.15,1,.62],lime:[.62,1,.16],orange:[1,.42,.08]};
const NAMES=['red','cyan','gold','violet','mint','pink','blue','orange','lime'];
let W=0,H=0,D=1,sky=1,most=2;
/* ---------- graphics ---------- */
const gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});
if(!gl)return null;
const half=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');gl.getExtension('OES_texture_float_linear');
function prog(v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
gl.bindAttribLocation(p,0,'aDir');gl.bindAttribLocation(p,1,'aCol');gl.bindAttribLocation(p,2,'aOff');gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a)}return{p,u}}
/* Every spark follows an exact path (speed, air drag, gravity). Its glowing trail is the same path, a little earlier. */
const spark=prog(`layout(location=0) in vec4 aDir;layout(location=1) in vec4 aCol;layout(location=2) in vec2 aOff;
uniform vec2 uRes,uO,uE;uniform float uT,uV,uK,uG,uLife,uTrail,uSize,uTw,uN,uMix,uIn,uSign,uRise,uPow,uDelay;uniform vec3 uC2;out vec3 vC;
float h(float n){return fract(sin(n)*43758.5453);}
void main(){float f=float(gl_VertexID)/max(1.,uN-1.),t=uT-uDelay*aDir.w,te=t-f*uTrail;gl_Position=vec4(9.);gl_PointSize=1.;vC=vec3(0.);if(te<0.||t<0.)return;
vec2 p;float life=uLife*aCol.a,b;
if(uRise>0.){float s=1.-pow(1.-min(1.,te/uRise),2.);p=mix(uO,uE,s)+vec2(sin(te*26.+aDir.w*40.),0.)*uSize*.16*(f+.1)+aDir.xy*f*uSize*1.4+vec2(0.,f*f*uSize*5.);b=pow(1.-f,1.4)*(1.-smoothstep(uRise*.86,uRise,t));}
else{float e=(1.-exp(-uK*te))/uK;p=uO+aOff+aDir.xy*uV*e+vec2(0.,uG*(te-e)/uK);b=pow(1.-f,1.5)*(1.-smoothstep(.5,1.,t/life))*(1.+.9*exp(-t*6.))*smoothstep(-.02,.13,t);b*=.62+.38*aDir.z;}
if(uIn>0.)b*=smoothstep(uIn,uIn+.4,t);
if(uSign>0.){float q=aDir.w*6.283,on=smoothstep(.1,.9,t);b=(1.-f)*(1.-f);b*=mix(1.6,.40+.26*sin(t*(1.3+aDir.w*3.4)+q*7.)+1.5*pow(max(0.,sin(t*(.7+aDir.w*.9)+q*13.)),26.)+.9*exp(-pow((fract(t*.21)*1.7-.35-p.x/uRes.x)*7.,2.))+uSign-1.,on);}
else if(uTw>0.){float k=h(aDir.w*91.+floor((t+aDir.w)*22.));b*=mix(1.,step(.52,k)*2.1,uTw*smoothstep(.18,.5,t/life));}
vec3 c=mix(aCol.rgb,uC2,uMix*smoothstep(.3,.62,t/life));c=mix(c,vec3(1.),.55*exp(-t*9.)+.22*(1.-smoothstep(0.,.12,f)));
vC=c*b*uPow;gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,0.,1.);gl_PointSize=uSize*(1.-.55*f)*(.8+.35*aDir.z);}`,
`in vec3 vC;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;o=vec4(vC*max(0.,exp(-d*d*4.6)-.01),1.);}`);
const QUAD=`out vec2 v;void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(v*2.-1.,0.,1.);}`;
const blur=prog(QUAD,`in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec2 uD;void main(){vec3 c=texture(uA,v).rgb*.227;c+=(texture(uA,v+uD*1.385).rgb+texture(uA,v-uD*1.385).rgb)*.316;c+=(texture(uA,v+uD*3.231).rgb+texture(uA,v-uD*3.231).rgb)*.0703;o=vec4(c,1.);}`);
const down=prog(QUAD,`in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec2 uD;void main(){o=vec4((texture(uA,v+uD).rgb+texture(uA,v-uD).rgb+texture(uA,v+uD*vec2(1.,-1.)).rgb+texture(uA,v+uD*vec2(-1.,1.)).rgb)*.25,1.);}`);
/* puts it together: sparks, glow, coloured light over the whole screen, and the reflection in the water */
const final=prog(QUAD,`in vec2 v;out vec4 o;uniform sampler2D uA,uB,uB2;uniform vec2 uRes;uniform float uSky,uT,uWater,uWhite,uPunch;uniform vec3 uWave;uniform vec3 uL[7],uLC[7];
vec3 light(vec2 p){vec3 s=vec3(0.);for(int i=0;i<7;i++){float d=length(p-uL[i].xy)/min(uRes.x,uRes.y);s+=uLC[i]*uL[i].z*(.34+.95/(1.+d*d*7.));}return s;}
vec3 up(vec2 q){vec3 c=texture(uA,q).rgb+texture(uB,q).rgb*.9+texture(uB2,q).rgb*1.1;vec3 l=light(vec2(q.x,1.-q.y)*uRes);return c+l*.8;}
void main(){vec2 ce=vec2(.5,1.-uSky*.47),q=ce+(v-ce)*(1.-.035*uPunch);q+=vec2(sin(uT*71.),cos(uT*63.))*.0035*uPunch*uPunch;{vec2 a=(vec2(v.x,1.-v.y)*uRes-uWave.xy)/min(uRes.x,uRes.y);float l=length(a),w=exp(-pow((l-uWave.z*2.1)*9.,2.))*exp(-uWave.z*2.6);q+=vec2(-a.x,a.y)/max(l,.01)*w*.05;}float hz=1.-uSky;vec3 c;if(uWater>0.&&q.y<hz){float d=(hz-q.y)/hz;float w=sin(d*34.-uT*1.3+sin(q.x*7.+uT*.6))*.6+sin(d*15.+uT*.8)*.4;
vec2 r=vec2(q.x+w*(.0015+.006*d),hz+(hz-q.y)*1.5+w*.006*d);c=up(r)*(1.05-.45*d)*vec3(.86,.95,1.08)+vec3(.004,.008,.018);c=mix(up(vec2(q.x,hz+.002)),c,smoothstep(0.,.05,d));c*=.95+.07*w;}else c=up(q);
c+=uWhite;c=1.-exp(-c*1.55);float a=clamp(max(c.r,max(c.g,c.b))*1.25,0.,1.);if(uWater>0.&&q.y<hz)a=1.;o=vec4(min(c,vec3(a)),a);}`);
const N=null,vao0=gl.createVertexArray();let F={};
function target(w,h){const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);
if(half)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,N);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,N);
for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}}
function free(){for(const k in F){gl.deleteTexture(F[k].t);gl.deleteFramebuffer(F[k].f)}F={}}
function size(){const w=cv.clientWidth||1,h=cv.clientHeight||1,d=Math.min(most,devicePixelRatio||1);D=d;W=Math.round(w*d);H=Math.round(h*d);cv.width=W;cv.height=H;sky=skyPart();
free();F={h:target(W>>1,H>>1),e:target(W>>3,H>>3),a:target(W,H),b:target(W>>2,H>>2),b2:target(W>>2,H>>2),c:target(W>>4,H>>4),c2:target(W>>4,H>>4)};resign()}
/* ---------- fireworks ---------- */
let wave={t:-9,x:0,y:0},punch=0,T=0,bursts=[],lights=[],plan=[],strong=-9;
const reach=()=>Math.sqrt(W*H)*.92;
function add(o,parts){const d=new Float32Array(parts.length*10);parts.forEach((p,i)=>d.set([p[0],p[1],p[2],Math.random(),...(p[3]||o.c),p[4]||rnd(.75,1),p[5]||0,p[6]||0],i*10));
const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);[[0,4,0],[1,4,16],[2,2,32]].forEach(([l,n,f])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,40,f);gl.vertexAttribDivisor(l,1)});gl.bindVertexArray(null);
const u=Math.min(W,H),B={k:2.1,g:.16,life:2,trail:.26,n:18,size:.019,tw:0,mix:0,c2:o.c,pow:1,rise:0,delay:0,...o,t0:T,count:parts.length,v,b,parts};B.g*=u*1.15;B.size=Math.max(B.size*u,5*D);B.V=(o.V||.8)*(o.fit?u:reach());B.n=Math.round(B.n*1.9);B.pow*=o.fit?1:.8;bursts.push(B);return B}
/* coloured light on the whole screen. Never more than 3 strong flashes a second: safer for people with epilepsy */
function shine(x,y,c,p){if(p>.5){if(T-strong<.36)p=.32;else strong=T}lights.push({x,y,c,p,t:T});if(lights.length>7)lights.shift()}
const ball=n=>Array.from({length:n},(_,i)=>{const z=1-2*(i+.5)/n,r=Math.sqrt(1-z*z),a=i*2.39996+rnd(.25);const s=rnd(.93,1.05);return[Math.cos(a)*r*s,Math.sin(a)*r*s,z]});
const SHAPE={
peony(x,y,c,s){const c2=C[pickOf(NAMES)];add({x,y,c,c2,mix:1,V:1.02*s,life:1.9},ball(190));add({x,y,c:C.white,V:.42*s,life:1.2,trail:.12,size:.015},ball(50))},
chrysanthemum(x,y,c,s){add({x,y,c,V:1.15*s,life:2.4,trail:.6,n:34,g:.2,size:.016,mix:1,c2:C.gold},ball(150))},
willow(x,y,c,s){add({x,y,c:C.gold,V:.92*s,k:1.55,life:3.9,trail:1.05,n:46,g:.34,size:.0145,tw:.75,pow:1.15},ball(120))},
ring(x,y,c,s){const a=rnd(TAU),t=rnd(.25,.6),m=[];for(let i=0;i<90;i++){const q=i/90*TAU,X=Math.cos(q),Y=Math.sin(q)*t;m.push([X*Math.cos(a)-Y*Math.sin(a),X*Math.sin(a)+Y*Math.cos(a),Math.sin(q)*.8])}add({x,y,c,V:1.25*s,life:1.9,trail:.16},m);add({x,y,c:C[pickOf(NAMES)],V:.62*s,life:1.8,trail:.2},ball(110))},
heart(x,y,c,s){const m=[];for(let i=0;i<230;i++){const q=i/230*TAU,k=i%3?1:.7;m.push([16*Math.sin(q)**3/17*k,-(13*Math.cos(q)-5*Math.cos(2*q)-2*Math.cos(3*q)-Math.cos(4*q))/17*k-.08,.8])}add({x,y,c,V:1.05*s,life:2.4,trail:.14,g:.09,size:.02},m)},
star(x,y,c,s){const m=[],a=rnd(TAU);for(let i=0;i<240;i++){const e=i/24,j=Math.floor(e),f=e-j,p=k=>{const r=k%2?.42:1,q=a+k*TAU/10;return[Math.cos(q)*r,Math.sin(q)*r]},A=p(j),B=p(j+1);m.push([A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f,.8])}add({x,y,c,V:1.15*s,life:2.2,trail:.15,g:.09,size:.02},m);add({x,y,c:C.white,V:.3*s,life:1.4,tw:1},ball(40))},
palm(x,y,c,s){const m=[];for(let i=0;i<13;i++){const q=i/13*TAU+rnd(.2);for(let j=0;j<5;j++)m.push([Math.cos(q)*(1-.04*j)+rnd(-.03,.03),Math.sin(q)*(1-.04*j)-.12+rnd(-.03,.03),.9])}add({x,y,c:C.gold,V:1.25*s,k:1.8,life:2.7,trail:.75,n:44,g:.36,size:.021,mix:1,c2:c},m)},
crossette(x,y,c,s){const n=16,m=[];for(let i=0;i<n;i++){const q=i/n*TAU,r=i%2?.62:1;m.push([Math.cos(q)*r,Math.sin(q)*r,.9,,1])}const B=add({x,y,c,V:1.05*s,life:.95,trail:.3,n:22,size:.022},m);
plan.push({t:T+.62,f(){const e=(1-Math.exp(-B.k*.62))/B.k,p=[];for(const q of m){const X=q[0]*B.V*e,Y=q[1]*B.V*e+B.g*(.62-e)/B.k;for(let j=0;j<4;j++){const a=j/4*TAU+.78;for(let z=0;z<3;z++)p.push([Math.cos(a)*(1-z*.13),Math.sin(a)*(1-z*.13),.9,,,X,Y])}}add({x,y,c,c2:C.white,mix:.6,V:.42*s,life:1.1,trail:.16,size:.0125,pow:.42},p);shine(x,y,c,.3);crackle(.35)}})},
glitter(x,y,c,s){add({x,y,c,V:.95*s,life:.9,trail:.2},ball(110));add({x,y,c:C.white,V:.98*s,k:2.4,life:3,trail:.05,n:4,tw:1,size:.024,pow:1.5,g:.1},ball(240));plan.push({t:T+.75,f(){crackle(1.1)}})},
/* two halves in two colours */
split(x,y,c,s){let c2;do c2=C[pickOf(NAMES)];while(c2===c);const a=rnd(TAU);add({x,y,c,V:1.05*s,life:2.1,trail:.32,n:22},ball(210).map(p=>[...p,Math.cos(a)*p[0]+Math.sin(a)*p[1]>0?c:c2]))},
smile(x,y,c,s){const m=[];for(let i=0;i<120;i++){const q=i/120*TAU;m.push([Math.cos(q),Math.sin(q),.8])}for(let i=0;i<40;i++){const q=.5+i/39*2.14;m.push([Math.cos(q)*.6,Math.sin(q)*.6,.8])}for(const e of [-.34,.34])for(let i=0;i<10;i++){const q=i/10*TAU;m.push([e+Math.cos(q)*.07,-.27+Math.sin(q)*.13,.8])}add({x,y,c:C.gold,V:1.1*s,life:2.5,trail:.1,n:8,g:.07,size:.021},m)}
};
const OUTLINE={heart:1.05,star:1.15,smile:1.1,ring:1.25};
/* only the picture shapes have to stay whole; everything else may grow past the screen */
function fitIn(kind,x,y,s){if(!OUTLINE[kind])return[x,y,s];const u=reach()/2.1*OUTLINE[kind],m=Math.min(W*.47,H*sky*.4)/u;s=Math.min(s,m);const q=u*s*1.03;return[Math.max(q,Math.min(W-q,x)),Math.max(q,Math.min(H*sky*.97-q,y)),s]}
function goldRain(x,y,s,n=1){add({x,y,c:C.gold,c2:C.white,mix:.35,V:1.02*s,k:2.5,life:3.3+.5*s,trail:.11,n:5,g:.17,size:.0085+.0022*s,tw:1,pow:2.1,appear:.42},ball(Math.round((120+90*s)*n)).map(p=>{const q=Math.sqrt(rnd(.12,1.1));return[p[0]*q,p[1]*q,p[2]*.5+.5,,rnd(.5,1)]}));
add({x,y,c:C.gold,V:.9*s,k:2.3,life:2.9,trail:.34,n:9,g:.24,size:.007,tw:.8,pow:.9,appear:.35},ball(Math.round((40+30*s)*n)).map(p=>{const q=rnd(.4,1.05);return[p[0]*q,p[1]*q,.8]}))}
let rained=0;
function burst(kind,x,y,c,s){const n0=bursts.length;SHAPE[kind](x,y,c,s);
// big ones are close: larger sparks and slower. Small ones are far away.
for(const b of bursts.slice(n0)){b.size*=.62+.42*s;b.life*=.78+.26*s;b.trail*=.8+.2*s;b.g*=.75+.3*s}
const col=kind==='willow'||kind==='palm'||kind==='smile'?C.gold:c;shine(x,y,col,Math.min(1.25,.22+.5*s));boom(s,x/W);if(!['willow','palm','smile','heart','star','glitter'].includes(kind)&&s>.72&&(++rained%5<3||s>1.7)){goldRain(x,y,s);plan.push({t:T+.55,f(){sizzle(.75*s,x/W)}})}if(kind==='willow')plan.push({t:T+.5,f(){sizzle(s,x/W)}})}
/* a rocket climbs, then opens. fx, fy: where in the sky, 0..1 */
function rocket(kind,fx,fy,name,s=.6,at=0){fy*=.8;const rise=rnd(.8,1.05);plan.push({t:T+Math.max(0,at-rise),f(){let x=W*fx,y=H*sky*fy,z=s;[x,y,z]=fitIn(kind,x,y,s);const x0=x+W*rnd(-.09,.09);add({x:x0,y:H*sky,ex:x,ey:y,rise,life:rise,c:C.gold,trail:.3+.1*s,n:40,size:.011+.006*s,V:1,pow:.55+.25*s},[[0,0,1],[.6,0,1],[-.6,0,1]]);launch(rise,x/W,z);plan.push({t:T+rise*.985,f(){burst(kind,x,y,C[name]||C.gold,z)}})}})}
/* the next place in the sky: as far as possible from the last ones, and never level with the one before */
let spots=[];
function spot(s){let best=null,top=-1;for(let i=0;i<26;i++){const p=[rnd(.03,.97),s>1.5?rnd(.18,.5):s<.75?rnd(.3,.74):rnd(.12,.66)];let d=9;spots.slice(-5).forEach((q,j,a)=>{const w=.55+.45*(j+1)/a.length;d=Math.min(d,Math.hypot((p[0]-q[0])*(W>H?1.5:.9),(p[1]-q[1])*(W>H?.9:1.4))/w)});const l=spots[spots.length-1];if(l&&Math.abs(l[1]-p[1])<.17)d*=.25;if(d>top){top=d;best=p}}spots.push(best);return best}
/* ---------- the year, written in lights ---------- */
let glyphs={},cw=600;const pen=document.createElement('canvas').getContext('2d');
function shapes(f){cw=f.w;glyphs={};for(const c of new Set(String(year))){const p=new Path2D(f.d[+c]),o=[];for(let y=14;y<1000;y+=27)for(let x=8;x<cw;x+=27){const X=x+rnd(-9,9),Y=y+rnd(-9,9);if(pen.isPointInPath(p,X,Y))o.push([X,Y])}glyphs[c]=o}}
/* upright, the year stands on the line one third up from the bottom, so the sky above is free. Sideways a little higher. Two rows are taller and sit just
   above the water. */
function place(rows){
  const gx=70,gy=150,tall=H>W,n=rows.length,w=Math.max(...rows.map(r=>r.length*cw+(r.length-1)*gx)),h=n*1000+(n-1)*gy;
  const k=Math.min(W*.92/w,H*(n>1?(tall?.44:.52):.4)/h),mid=Math.min(H*(tall?2/3:.585),H*(sky-.025)-h*k/2),o=[];
  rows.forEach((r,i)=>{const rw=r.length*cw+(r.length-1)*gx;[...r].forEach((c,j)=>o.push({c:+c,x:(W-rw*k)/2+j*(cw+gx)*k,y:mid-h*k/2+i*(1000+gy)*k,k,row:i}))});return o}
let sign=null,year=2027,oneRow=()=>true;
const yearRows=()=>oneRow()?[String(year)]:[String(year).slice(0,2),String(year).slice(2)];
/* sparks fly out from the middle and write the year */
function writeYear(again){const P=place(yearRows()),cx=W/2,cy=H*sky/2,m=[],u=Math.min(W,H),K=3.4;for(const q of P)for(const [x,y] of glyphs[q.c]){m.push([(q.x+x*q.k-cx)*K/u,(q.y+y*q.k-cy)*K/u,.95,q.row||(oneRow()&&q.x>cx)?C.gold:C.white,rnd(.8,1)])}
sign=add({fit:1,x:cx,y:cy,c:C.gold,V:1,k:K,keep:1,life:999,trail:.16,n:6,g:0,size:Math.max(.0062,.0135*Math.min(1,P[0].k/(u*.00078))),tw:0,pow:1.05,delay:.3},m);if(again)sign.t0=T-20}
/* turned the phone, or chose other rows: the lights are already in place */
function resign(){if(!sign||!bursts.includes(sign))return;bursts.splice(bursts.indexOf(sign),1);gl.deleteBuffer(sign.b);gl.deleteVertexArray(sign.v);writeYear(true)}
/* ---------- the show ---------- */
const at=(t,f)=>plan.push({t:T+t,f});
function show(){// about 50 seconds
const R=rocket,up=W<H;spots=[];
// 1. midnight: one explosion bigger than the screen, and out of it the year
const x=W*.5,y=H*sky*.46;add({x,y,c:C.white,V:2.6,k:2.3,life:1.7,trail:.3,n:22,size:.022},ball(230));add({x,y,c:C.gold,V:2.35,k:1.35,life:4.4,trail:1.1,n:40,g:.3,size:.02,tw:.7,pow:1.1},ball(190));add({x,y,c:C.pink,c2:C.violet,mix:1,V:1.5,life:2.1,trail:.4,n:22,size:.019},ball(200));add({x,y,c:C.cyan,c2:C.blue,mix:1,V:.8,life:1.8,trail:.3,size:.017},ball(130));
shine(x,y,C.gold,1.6);wave={x,y,t:T};punch=1;goldRain(x,y,2.4,1.6);writeYear();at(1.1,()=>crackle(1,.5));
// 2. one at a time, each somewhere else: high, low, near and far
[['chrysanthemum',.2,.3,'violet',1.75],['heart',.68,.36,'pink',1],['palm',.9,.2,'red',1.5],['ring',.25,.6,'cyan',.95],['split',.62,.16,'mint',1.9],['star',.2,.24,'gold',1],['peony',.86,.62,'blue',.7],['smile',.55,.4,'gold',1],['crossette',.12,.5,'orange',1.35],['willow',.72,.18,'gold',2]].forEach(([k,a,b,c,z],i)=>{R(k,a,b,c,z,4.2+i*1.12);spots.push([a,b])});
// 3. it fills up: small ones far away, now and then a giant
let t=15.6;for(let i=0;i<40;i++){const p=i/40,z=i%6===2?rnd(1.9,2.5):i%3===0?rnd(1,1.45):rnd(.42,.8),q=spot(z),k=z>1.8?pickOf(['peony','chrysanthemum','split','willow']):z<.8?pickOf(['peony','ring','split','glitter','peony']):pickOf(['peony','glitter','crossette','palm','heart','star','split','chrysanthemum']);R(k,q[0],q[1],NAMES[i*4%9],z,t);t+=.78-.44*p+rnd(-.09,.12)}
// 4. the end: a wave of glitter, a breath, then golden rain wider than the screen
for(let i=0;i<8;i++){const q=(i+.5)/8;R('glitter',i%2?1-q*.9:q*.9,.18+.44*((i*3%8)/8),NAMES[i],rnd(.9,1.5),t+.3+i*.2)}
t+=3.6;R('willow',.5,.3,'gold',2.9,t);R('willow',up?.05:.12,.5,'gold',1.9,t+.55);R('willow',up?.97:.88,.16,'gold',2.1,t+.95);at(t,()=>{punch=.8;crackle(1,.5)});at(t+1.6,()=>crackle(1,.3));}
function reset(){for(const b of bursts){gl.deleteBuffer(b.b);gl.deleteVertexArray(b.v)}bursts=[];lights=[];plan=[];sign=null;spots=[];rained=0;strong=-9;white=-9;wave.t=-9;punch=0}
function step(dt){T+=dt;punch*=Math.exp(-dt*5.5);plan.sort((a,b)=>a.t-b.t);while(plan.length&&plan[0].t<=T){const now=T,p=plan.shift();T=p.t;p.f();T=now;plan.sort((a,b)=>a.t-b.t)}
for(let i=bursts.length;i--;){const b=bursts[i];if(T-b.t0>b.life+b.trail+b.delay){gl.deleteBuffer(b.b);gl.deleteVertexArray(b.v);bursts.splice(i,1)}}
}
/* The countdown holds back, then grows. 30 to 21: darkness. 20 to 11: a warm glow at the horizon, a little stronger with
   every heartbeat. 10 to 2: one clean firework a second, somewhere around the number, each bigger than the last.
   1: dark again, everybody holds their breath. */
let near=[0,0];const COUNT=['gold','red','cyan','orange','violet','mint','pink','blue','lime','red','gold'];
function beat(i){
  if(i>20||i<2)return;
  if(i>10){shine(W/2,H*sky,C.orange,.05+.028*(20-i));return}
  const p=(10-i)/8,c=C[COUNT[i]];let x,y,g=0;do{x=W*rnd(.2,.8);y=H*sky*rnd(.24,.7)}while(g++<40&&Math.hypot((x-near[0])/W,(y-near[1])/(H*sky))<.3);near=[x,y];
  add({x,y,c,c2:C.white,mix:.35,V:1.12*(.55+1.25*p),k:2.9,life:1.05,trail:.3,n:22,g:.1,size:.0145+.005*p},ball(Math.round(110+100*p)));shine(x,y,c,.3+.75*p);punch=.3*p;
}
let white=-9;
const signLight=()=>lights.reduce((m,l)=>Math.max(m,l.p*Math.min(1,(T-l.t)/.03)*Math.exp(-(T-l.t)*3.2)),0)*1.1;
function render(){
gl.bindFramebuffer(gl.FRAMEBUFFER,F.a.f);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(spark.p);const u=spark.u;gl.uniform2f(u.uRes,W,H);
for(const b of bursts){gl.uniform2f(u.uO,b.x,b.y);gl.uniform2f(u.uE,b.ex||0,b.ey||0);for(const [k,v] of [['uT',T-b.t0],['uV',b.V],['uK',b.k],['uG',b.g],['uLife',b.life],['uTrail',b.trail],['uSize',b.size],['uTw',b.tw],['uN',b.n],['uMix',b.keep?0:b.mix],['uIn',b.appear||0],['uSign',b.keep?1+signLight():0],['uRise',b.rise],['uPow',b.pow],['uDelay',b.delay]])gl.uniform1f(u[k],v);gl.uniform3fv(u.uC2,b.c2);if(b.keep)gl.uniform1f(u.uPow,b.pow*(b.out?Math.max(0,1-(T-b.out)/2.2):1));gl.bindVertexArray(b.v);gl.drawArraysInstanced(gl.POINTS,0,b.n,b.count)}
gl.disable(gl.BLEND);gl.bindVertexArray(vao0);gl.activeTexture(gl.TEXTURE0);const half2=(s,d)=>{gl.useProgram(down.p);gl.bindFramebuffer(gl.FRAMEBUFFER,d.f);gl.viewport(0,0,d.w,d.h);gl.bindTexture(gl.TEXTURE_2D,s.t);gl.uniform2f(down.u.uD,1/s.w,1/s.h);gl.drawArrays(gl.TRIANGLES,0,3);gl.useProgram(blur.p)};
const pass=(s,d,x,y)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,d.f);gl.viewport(0,0,d.w,d.h);gl.bindTexture(gl.TEXTURE_2D,s.t);gl.uniform2f(blur.u.uD,x/d.w,y/d.h);gl.drawArrays(gl.TRIANGLES,0,3)};
half2(F.a,F.h);half2(F.h,F.b);half2(F.b,F.e);half2(F.e,F.c);pass(F.b,F.b2,1,0);pass(F.b2,F.b,0,1);pass(F.c,F.c2,1,0);pass(F.c2,F.c,0,1);pass(F.c,F.c2,1.6,0);pass(F.c2,F.c,0,1.6);
gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(final.p);const f=final.u;[[F.a.t,'uA'],[F.b.t,'uB'],[F.c.t,'uB2']].forEach(([t,n],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(f[n],i)});gl.activeTexture(gl.TEXTURE0);
const L=new Float32Array(21),K=new Float32Array(21);lights.forEach((l,i)=>{const q=T-l.t,p=l.p*Math.min(1,q/.03)*Math.exp(-q*3.9);L.set([l.x,l.y,p],i*3);K.set(l.c,i*3)});
gl.uniform3fv(f.uL,L);gl.uniform3fv(f.uLC,K);gl.uniform2f(f.uRes,W,H);gl.uniform1f(f.uSky,sky);gl.uniform1f(f.uT,T);gl.uniform1f(f.uWater,1);const wq=T-white;gl.uniform1f(f.uWhite,wq<2?6*Math.exp(-wq*5):0);{const w=T-wave.t;gl.uniform3f(f.uWave,wave.x,wave.y,w<3?w:9);gl.uniform1f(f.uPunch,calm?0:punch)}gl.drawArrays(gl.TRIANGLES,0,3)}
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ---------- running it ---------- */
let raf=0,prev=0,slow=0;
function loop(t){
  raf=requestAnimationFrame(loop);const dt=Math.min(.3,(t-prev)/1000||0);prev=t;
  slow=slow*.96+(dt>.024?1:0)*.04;if(slow>.6&&most>1){most=most>1.5?1.5:1;slow=0;size()}   // too heavy for this phone: fewer pixels
  if(!api.still){step(dt);render()}
}
const now=()=>{if(!api.still)render()};   // show it in this very frame
const api={
  still:false,
  start(y,f,rows){reset();year=y;oneRow=rows;shapes(f);size();prev=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)},
  beat(i){beat(i);now()}, midnight(){white=T;show();now()}, fit:size,
  rows:resign, stop(){cancelAnimationFrame(raf);raf=0;reset();free();cv.width=cv.height=1},
  step(dt){step(dt);render()}, get time(){return T}, get points(){return bursts.reduce((n,b)=>n+b.n*b.count,0)}, get flashes(){return lights}, get waiting(){return plan.length}
};
cv.addEventListener('webglcontextlost',()=>{cancelAnimationFrame(raf);onLost()},{once:true});
return api;
}

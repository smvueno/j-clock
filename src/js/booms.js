/* ---------- fireworks sound ----------
   Made by the phone, no files. Heard from a distance: the air has swallowed the sharp crack, what arrives is a deep,
   soft-edged thump with weight, a dark roar behind it, then the long roll of the echo over the water.
   The booms take a moment to compute, so a worker makes them in the background while the clock keeps running. */
const TAU=Math.PI*2,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pickOf=a=>a[Math.floor(rnd(a.length))];
function boomMaker(SR){
  const TAU=Math.PI*2,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
  const buf=(sec,f)=>{const n=Math.floor(sec*SR),L=new Float32Array(n),Rr=new Float32Array(n);f(L,Rr,n);return[L,Rr]};
  const boomOne=big=>buf(big?4.2:2.9,(L,Rr,n)=>{
    const lp=[0,0,0,0],lq=[0,0],br=[0,0],q=big?.72:1,ph=[0,0],hx=[0,0],hy=[0,0],
      echo=Array.from({length:big?9:6},(_,i)=>({d:Math.floor((.09+.1*i+rnd(.07))*SR*(big?1.25:1)),g:[rnd(.1,.34),rnd(.1,.34)].map(g=>g*Math.pow(.8,i))}));
    const dry=[new Float32Array(n),new Float32Array(n)];let swell=0,aim=1;
    for(let i=0;i<n;i++){
      const t=i/SR;
      if(i%2400===0)aim=rnd(.45,1.25);swell+=(aim-swell)*.0006;
      // thump: a falling tone, driven hard so its overtones carry it on a phone speaker too
      const f=(64+120*Math.exp(-t*11))*q;ph[0]+=TAU*f/SR;ph[1]+=TAU*f*2.02/SR;
      const th=Math.tanh(3.4*Math.sin(ph[0])*Math.exp(-t*(big?3.1:4.4)))*.4+Math.tanh(3.2*Math.sin(ph[1])*Math.exp(-t*(big?4.4:6)))*.72+Math.tanh(2.4*Math.sin(ph[1]*1.53+1)*Math.exp(-t*(big?6:8)))*.42;
      for(let c=0;c<2;c++){
        const w=Math.random()*2-1;
        // crack: instant, over in about 10 ms
        const crack=w*Math.exp(-t*110)*.85+w*Math.exp(-t*36)*.36;
        // roar: noise whose brightness falls from sharp to dull
        const a=1-Math.exp(-TAU*(170+1500*Math.exp(-t*13)+430*Math.exp(-t*2.4))*q/SR);lp[c]+=a*(w-lp[c]);lp[c+2]+=a*(lp[c]-lp[c+2]);
        const roar=Math.tanh(lp[c+2]*9)*(1.25*Math.exp(-t*(big?4.4:6.8))+.3*Math.exp(-t*(big?1.05:1.7))*swell);
        // rumble: the low air still moving
        br[c]=(br[c]+w*.03)*.9965;lq[c]+=.02*(br[c]-lq[c]);const rum=(br[c]-lq[c])*(big?1.2:.8)*swell*Math.min(1,t*14)*Math.exp(-t*(big?.95:1.8));
        const body=th*1.05+roar*1.15+rum,hp=.9945*(hx[c]+body-hy[c]);hy[c]=body;hx[c]=hp;dry[c][i]=Math.tanh(crack+hp*.78);
      }
    }
    const e=[0,0],O=[L,Rr];
    for(let i=0;i<n;i++)for(let c=0;c<2;c++){let v=0;for(const k of echo)if(i>=k.d)v+=dry[(c+(k.d&1))%2][i-k.d]*k.g[c];e[c]+=.13*(v-e[c]);O[c][i]=dry[c][i]*.86+e[c]*.75}
    for(let i=0,m=Math.floor(.25*SR);i<m;i++)for(const o of O)o[n-1-i]*=i/m;
  });
  const crackles=(sec,many,open)=>buf(sec,(L,Rr,n)=>{for(let k=0;k<many;k++){const p=Math.floor(Math.pow(Math.random(),open)*(n-900)),g=rnd(.12,1)*(1-p/n*.6),x=Math.random(),len=rnd(26,150),d=rnd(.0005,.0021);for(let i=0;i<len*4&&p+i<n;i++){const v=(Math.random()*2-1)*Math.exp(-i/len)*g;L[p+i]+=v*(1-x);Rr[p+i]+=v*x;}for(let c=0;c<2;c++){const o=c?Rr:L,s=Math.floor(d*SR);if(p+s<n)o[p+s]+=g*.4}}for(const o of [L,Rr])for(let i=0;i<n;i++)o[i]=Math.tanh(o[i]*1.6)});
  const city=()=>buf(2.6,(L,Rr,n)=>{const l=[0,0];for(let i=0;i<n;i++){const t=i/SR;for(let c=0;c<2;c++){const o=c?Rr:L,w=(Math.random()*2-1)*Math.exp(-t*2.5)*Math.min(1,t*22);l[c]+=(.34*Math.exp(-t*1.6)+.03)*(w-l[c]);o[i]=l[c]}}for(let k=0;k<16;k++){const p=Math.floor(rnd(.03,.7)*SR),g=rnd(.03,.12);(k%2?L:Rr)[p]+=g*(1-p/SR)}});
  const air=()=>buf(2,(L,Rr,n)=>{for(let i=0;i<n;i++){L[i]=Math.random()*2-1;Rr[i]=Math.random()*2-1}});
  return{air,boom:()=>boomOne(false),big:()=>boomOne(true),crackle:()=>crackles(1.6,240,.8),city};
}
const BOOMS=['city','air','big','big','boom','boom','crackle','crackle','boom','boom','big','boom'];
let boomSet=null,boomOut=null,boomRoom=null,boomVol=null;
const canBoom=()=>S.booms&&boomSet&&boomSet.ready&&ac.state==='running'&&!document.hidden;
function prepareBooms(){
  if(boomSet||!S.booms)return;audio();
  boomSet={city:[],air:[],big:[],boom:[],crackle:[]};const SR=ac.sampleRate;
  const take=(k,[l,r])=>{
    const b=ac.createBuffer(2,l.length,SR);b.copyToChannel(l,0);b.copyToChannel(r,1);
    if(k==='city')wireBooms(b);else if(k==='air')boomSet.air=b;else boomSet[k].push(b);
    boomSet.ready=boomSet.big.length>1&&boomSet.boom.length>1&&boomSet.crackle.length>1;
  };
  const here=()=>{const m=boomMaker(SR),todo=[...BOOMS];(function next(){const k=todo.shift();if(k){take(k,m[k]());setTimeout(next,40)}})()};   // no workers here: small pieces
  try{
    const w=new Worker(URL.createObjectURL(new Blob([`${boomMaker};onmessage=e=>{const m=boomMaker(e.data[0]);for(const k of e.data[1])postMessage([k,m[k]()]);close()}`],{type:'text/javascript'})));
    let any=false;w.onmessage=e=>{any=true;take(...e.data)};w.onerror=()=>{if(!any){any=true;here()}};w.postMessage([SR,BOOMS]);
  }catch{here()}
}
/* loud but never harsh: gentle levelling, then a soft ceiling, then the volume from the settings */
function wireBooms(echo){
  boomOut=ac.createGain();const c=ac.createDynamicsCompressor(),pre=ac.createGain(),lim=ac.createWaveShaper(),k=new Float32Array(4097);
  c.threshold.value=-9;c.knee.value=8;c.ratio.value=3.5;c.attack.value=.012;c.release.value=.22;pre.gain.value=.82;
  for(let i=0;i<4097;i++)k[i]=Math.tanh((i/2048-1)*2.2)/Math.tanh(2.2);lim.curve=k;
  boomOut.connect(c);c.connect(pre);pre.connect(lim);boomVol=ac.createGain();lim.connect(boomVol);boomVol.connect(master);
  boomRoom=ac.createConvolver();boomRoom.buffer=echo;const g=ac.createGain();g.gain.value=1.15;boomRoom.connect(g);g.connect(boomOut);
}
const soon=()=>ac.currentTime;
function shot(b,t,{v=1,rate=1,x=.5,cut=0,wet=.25}){const s=ac.createBufferSource(),g=ac.createGain(),p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=v;if(p.pan)p.pan.value=Math.max(-1,Math.min(1,(x-.5)*1.25));let n=s;if(cut){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;f.Q.value=.4;n.connect(f);n=f}n.connect(g);g.connect(p);p.connect(boomOut);const w=ac.createGain();w.gain.value=wet;p.connect(w);w.connect(boomRoom);s.start(t);return s}
/* `s` is size and closeness. Far away: softer, darker and a little later, up to a third of a second. The countdown
   passes `at` and stays exactly on the beat. */
const distance=s=>Math.max(0,Math.min(1,1.02-.52*s));
function boom(s,x,at=0){if(!canBoom())return;const far=distance(s),t=at||soon()+.02+.28*far,c=2500-1850*far;
  shot(pickOf(boomSet.boom),t,{v:.5+.42*Math.min(1.7,s),rate:(1.12-.2*Math.min(1.7,s))*rnd(.94,1.05),x,cut:c,wet:.22+.42*far});
  if(s>1.2)shot(pickOf(boomSet.big),t,{v:.45*(s-.6),rate:rnd(.9,1),x:.5+(x-.5)*.5,cut:2000,wet:.42})}
function midnightBoom(t){if(!canBoom())return;shot(boomSet.big[0],t,{v:1.35,rate:.8,x:.38,cut:2800,wet:.55});shot(boomSet.big[1],t,{v:1.25,rate:.95,x:.62,cut:2800,wet:.55});shot(boomSet.boom[0],t,{v:.9,rate:.95,cut:2400,wet:.4});for(const [d,x,v] of [[.24,.12,.6],[.45,.88,.6],[.74,.3,.42],[1.12,.72,.36]])shot(pickOf(boomSet.big),t+d,{v,rate:rnd(.8,.95),x,cut:620,wet:.9})}
function crackle(v,x=rnd(.2,.8)){if(!canBoom())return;shot(pickOf(boomSet.crackle),soon(),{v:.34*v,rate:rnd(.72,.9),x,cut:3000,wet:.5})}
function sizzle(s,x){if(!canBoom())return;const c=shot(boomSet.crackle[1],soon(),{v:.16*Math.min(2,s),rate:.5,x,cut:2600,wet:.6})}
/* a heartbeat: two soft low knocks, with enough above 150 Hz for a phone speaker */
function heart(t,v){
  if(!canBoom())return;
  for(const [d,g,f] of [[0,1,1],[.2,.62,.88]])for(const [hz,k,len] of [[92,.5,.17],[184,.42,.12],[290,.13,.07]]){
    const o=ac.createOscillator(),a=ac.createGain();o.frequency.setValueAtTime(hz*f*1.35,t+d);o.frequency.exponentialRampToValueAtTime(hz*f*.8,t+d+len);
    a.gain.setValueAtTime(0,t+d);a.gain.linearRampToValueAtTime(v*g*k,t+d+.008);a.gain.exponentialRampToValueAtTime(.0005,t+d+len);o.connect(a);a.connect(boomOut);o.start(t+d);o.stop(t+d+len+.02);
  }
}
/* how loud everything is right now, 0 to 1: the countdown climbs with it. `soft` lets the echoes sink away. */
function level(v,t,soft=false){
  if(!boomVol)return;const g=boomVol.gain;g.cancelScheduledValues(t);if(soft)g.setTargetAtTime(v,t,.13);else g.setValueAtTime(v,t);
}
/* leaving the tube, heard from far away: a soft hollow puff, then only a breath of air as it climbs */
function launch(rise,x,s){
  if(!canBoom())return;const t=soon()+.05,p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();if(p.pan)p.pan.value=(x-.5)*.9;
  p.connect(boomOut);const w=ac.createGain();w.gain.value=.5;p.connect(w);w.connect(boomRoom);const v=.55+.3*Math.min(1.6,s);
  const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(128,t);o.frequency.exponentialRampToValueAtTime(74,t+.16);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.17*v,t+.014);g.gain.exponentialRampToValueAtTime(.0006,t+.24);o.connect(g);g.connect(p);o.start(t);o.stop(t+.26);
  const air=(at,len,f0,f1,vol,up)=>{const n=ac.createBufferSource(),f=ac.createBiquadFilter(),l=ac.createBiquadFilter(),a=ac.createGain();n.buffer=boomSet.air;n.loop=true;f.type='bandpass';f.Q.value=.7;f.frequency.setValueAtTime(f0,at);f.frequency.linearRampToValueAtTime(f1,at+len);l.type='lowpass';l.frequency.value=1500;a.gain.setValueAtTime(0,at);a.gain.linearRampToValueAtTime(vol,at+len*up);a.gain.linearRampToValueAtTime(0,at+len);n.connect(f);f.connect(l);l.connect(a);a.connect(p);n.start(at,Math.random());n.stop(at+len+.02)};
  air(t,.16,330,210,.11*v,.12);air(t+.05,rise*.9,360,820,.026*v,.35);
}

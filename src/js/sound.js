/* ---------- sound ----------
   Made by the phone itself, no files. Every sound opens with its loudest point within about 5 ms: the ear
   takes the first sharp edge as "now", so a soft start would feel late even when it is on time. */
const SHORT=[['off'],['knock','Knock'],['tick','Soft tick'],['tock','Tick tock'],['wood','Wood'],['pop','Pop'],['drop','Drop'],['beep','Beep']];
const LONG=[['off'],['pips','Countdown'],['knocks','Knock ×3'],['bell','Bell'],['chime','Chime'],['gong','Gong'],['bar','Marimba'],['double','Beep ×2']];
const LEVEL=/*LEVEL*/{"knock":2.4,"tick":2.4,"tock":2.4,"wood":2.1,"pop":2.4,"drop":2.4,"beep":0.94,"bell":0.96,"chime":0.92,"gong":0.88,"bar":0.97,"knocks":2.4,"double":0.82,"beep2":0.82,"pip":1.19,"pips":0.74}/*LEVEL*/;   // makes every sound feel equally loud, measured by tools/levels.mjs
let ac=null,master=null,bus=null,lift=1,odd=0;
const loud=()=>Math.pow(S.vol/100,1.6)*.95;
/* notes -> soft limit -> volume. The limit rounds off peaks above 1, adds no delay and lets the body of a sound be loud. */
function wire(volume){
  bus=ac.createWaveShaper();const c=new Float32Array(2049);for(let i=0;i<2049;i++)c[i]=Math.tanh((i/1024-1)*3)/Math.tanh(3);bus.curve=c;
  const pre=ac.createGain();pre.gain.value=1/3;master=ac.createGain();master.gain.value=volume;
  pre.connect(bus);bus.connect(master);master.connect(ac.destination);bus=pre;
}
function audio(){
  if(!ac){
    try{navigator.audioSession.type='playback'}catch{}   // iPhone: play even with the silent switch on
    ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
    wire(loud());
  }
  if(ac.state!=='running')ac.resume().catch(()=>{});
  return ac;
}
/* a note: jumps up at once, stays for `hold`, then fades over `len` */
function note(t,f,len,v=1,{type='sine',to=f,hold=0}={}){
  v*=lift;const o=ac.createOscillator(),g=ac.createGain(),rise=.0006;
  o.type=type;o.frequency.setValueAtTime(f,t);if(to!==f)o.frequency.exponentialRampToValueAtTime(to,t+len*.6);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+rise);if(hold)g.gain.setValueAtTime(v,t+hold);
  g.gain.exponentialRampToValueAtTime(.0008,t+hold+len);g.gain.linearRampToValueAtTime(0,t+hold+len+.01);
  o.connect(g).connect(bus);o.start(t);o.stop(t+hold+len+.02);
}
/* a dry click, the sharp edge in front of a sound */
function click(t,len,f,v){
  v*=lift;const n=Math.ceil(ac.sampleRate*len*5),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let r=1;
  for(let i=0;i<n;i++){r=r*16807%2147483647;d[i]=(r/1073741823-1)*Math.exp(-i/(ac.sampleRate*len))}
  const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;q.type='bandpass';q.frequency.value=f;q.Q.value=.8;g.gain.value=v;
  s.connect(q).connect(g).connect(bus);s.start(t);
}
/* a round wooden note */
const round=(t,f,len,v=1)=>{click(t,.002,2600,.9*v);note(t,f,len,.9*v);note(t,f*3.93,len*.2,.25*v)};
const SOUND={
  knock(t,v=1){click(t,.0022,3200,1.5*v);note(t,980,.042,.95*v,{type:'triangle',to:820});note(t,2150,.018,.5*v,{to:1900});note(t,560,.05,.4*v,{to:480})},
  tick(t){click(t,.0015,5200,.8);note(t,2300,.05,.75,{type:'triangle',to:1500})},
  tock(t){odd^=1;click(t,.0018,odd?4300:3300,.8);note(t,odd?1750:1250,.075,.85,{type:'triangle',to:odd?1300:950})},
  wood(t){click(t,.002,2400,.9);note(t,920,.11,.95,{to:760});note(t,2480,.05,.45)},
  pop(t){click(t,.0012,1800,.6);note(t,520,.065,1,{to:1050});note(t,1040,.025,.25,{to:1800})},
  drop(t){click(t,.0012,2600,.5);note(t,620,.1,.95,{to:1400})},
  beep(t){click(t,.001,3000,.3);note(t,1050,.03,.7,{hold:.06});note(t,3150,.02,.12,{hold:.04})},
  bell(t){click(t,.0025,3500,.8);for(const [m,v,l] of [[1,1,1.8],[2.01,.5,1.2],[2.98,.32,.8],[4.2,.2,.5]])note(t,784*m,l,v*.7)},
  chime(t){[783.99,659.25,523.25].forEach((f,i)=>round(t+i*.16,f,.8,[1,.5,.42][i]))},
  gong(t){click(t,.004,1500,1.1);for(const [m,v,l] of [[1,1,3.2],[1.006,.6,3],[1.52,.6,2.4],[2.13,.45,1.9],[2.77,.35,1.3],[3.61,.25,.8]])note(t,392*m,l,v*.6)},
  bar(t){[1046.5,783.99,1046.5].forEach((f,i)=>round(t+i*.13,f,.5,[1,.55,.6][i]))},
  knocks(t){SOUND.knock(t);SOUND.knock(t+.15,.8);SOUND.knock(t+.3,.85)},
  double(t){SOUND.beep2(t);SOUND.beep2(t+.16)},
  beep2(t){click(t,.001,3000,.3);note(t,1320,.03,.8,{hold:.08})},
  pip(t){round(t,659.25,.35)},
  pips(t){round(t,1318.5,1.3);note(t,659.25,1.1,.5)}
};
const play=(name,t)=>{lift=LEVEL[name]||1;SOUND[name](t)};
/* When does the sound at `ms` (page clock) have to start? The delay of the speaker, also a Bluetooth one, is taken out. */
function audioTime(ms){
  const now=performance.now();
  try{const o=ac.getOutputTimestamp();if(o.performanceTime>0&&o.contextTime>0&&now-o.performanceTime<1000)return o.contextTime+(ms-o.performanceTime)/1000}catch{}
  return ac.currentTime+(ms-now)/1000-(ac.outputLatency||ac.baseLatency||0);
}
/* let people hear what they pick */
function tryOut(name){
  if(name==='off')return;const t=audio().currentTime+.02;
  if(name==='pips'){for(let i=0;i<5;i++)play('pip',t+i*.5);play('pips',t+2.5)}
  else if(SHORT.some(s=>s[0]===name))for(let i=0;i<3;i++)play(name,t+i*.5);
  else play(name,t);
}

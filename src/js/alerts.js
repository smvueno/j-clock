/* ---------- alerts ----------
   Which moments does a second belong to, and what do they do? When several meet (15:00 is also a minute),
   the biggest moment that has something set wins, separately for flash, sound and vibration. */
const minutesOf=s=>{const [h,m]=s.split(':');return h*60+ +m};
function quiet([h,m]){
  if(!S.night)return false;
  const now=h*60+m,a=minutesOf(S.from),b=minutesOf(S.to);
  return a<b?now>=a&&now<b:now>=a||now<b;
}
function alertsAt(sec){
  const [h,m,s]=clockTime(sec), out={f:'off',s:'off',v:'off'};
  if(quiet([h,m]))return out;
  const hm=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');
  const is={s:true,m:s===0,q:s===0&&m%15===0,h:s===0&&m===0,own:s===0&&S.own.includes(hm)};
  for(const k of MOMENTS)if(is[k])for(const c of ['f','s','v'])if(S.al[k][c]!=='off'){out[c]=S.al[k][c];if(c==='f')out.fast=k==='s'}
  return out;
}
/* 'Countdown' also plays in the five seconds before */
function soundAt(sec){
  const a=alertsAt(sec).s;
  if(a==='pips')return a;
  for(let i=1;i<=5;i++)if(alertsAt(sec+i).s==='pips')return 'pip';
  return a;
}
let running=null;
/* n flashes, 0.6 s apart: under the limit of 3 per second that is safe for people with epilepsy */
function flash(n=1,fast=false){
  const fade=fast?220:+S.fade,hold=70,gap=600,frames=[],last=(n-1)*gap,total=last+hold+fade;
  for(let i=0;i<n;i++){
    const t=i*gap,end=i===n-1?t+hold+fade:t+Math.min(hold+fade,gap-90);
    frames.push({opacity:1,offset:t/total,easing:'step-end'},{opacity:1,offset:(t+hold)/total,easing:'cubic-bezier(.2,.6,.3,1)'},{opacity:0,offset:end/total,easing:'step-end'});
  }
  if(running)running.cancel();
  running=$('flash').animate(frames,{duration:total});
}
const buzz=v=>{if(v!=='off'&&navigator.vibrate)try{navigator.vibrate(v==='long'?500:60)}catch{}};

/* Sound and vibration are booked just before their second. The motor needs a moment to spin up, so it starts 25 ms early. */
let booked=0;
function book(){
  if(document.hidden)return;
  const now=Date.now()+S.off, next=Math.floor(now/1000)+1, wait=next*1000-now;
  if(next===booked||wait>650)return;
  booked=next;
  const v=party?partyBuzz(next):alertsAt(next).v, s=party?'':soundAt(next);
  if(v!=='off')setTimeout(()=>buzz(v),Math.max(0,wait-25));
  if(s!=='off'&&ac&&ac.state==='running'){const t=Math.max(audioTime(performance.now()+wait),ac.currentTime-.03);if(t>ac.currentTime-.03){const at=Math.max(t,ac.currentTime);party?partyPlay(next,at):play(s,at)}}
}
setInterval(book,100);
const wantsSound=()=>MOMENTS.some(m=>S.al[m].s!=='off');

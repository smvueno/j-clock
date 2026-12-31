const $=id=>document.getElementById(id), KEY='j-clock-2';
/* The one principle for alerts: every moment has the same three things: flash, sound, vibration. */
const MOMENTS=['s','m','q','h','own'];   // second, minute, 15 minutes, hour, my own times. Later ones are bigger.
const quietAlert=()=>({f:'off',s:'off',v:'off'});
const defaults=()=>({font:'clear',main:'#ffffff',sec:'#ffc46b',at:{main:0,sec:12},bright:100,scale:85,fit:'fit',land:'line',turn:'auto',hours:'24',zone:'auto',off:0,
  al:{s:quietAlert(),m:{...quietAlert(),f:'1'},q:quietAlert(),h:{...quietAlert(),f:'3'},own:{...quietAlert(),f:'3'}},own:[],vol:80,fade:'600',
  night:false,from:'22:00',to:'07:00',awake:true,shift:true,
  count:false,party:true,year:'one',booms:true,
  stats:!navigator.globalPrivacyControl});   // New Year: starts by itself, the year on one or two rows, sound
let S=defaults();
try{
  const old=JSON.parse(localStorage.getItem(KEY)||'{}'), al=S.al;
  S={...S,...old};
  S.al=Object.fromEntries(MOMENTS.map(m=>[m,{...al[m],...(old.al||{})[m]}]));
  if(!old.al){   // settings from versions before 1.2
    if(old.color&&old.color!=='#ffffff'){const p=({'#ffd9a0':12,'#ffb000':20,'#7cc4ff':77,'#ff3b30':38})[old.color]||0;S.at={main:p,sec:p};S.main=S.sec=null}
    if(old.flashOn===false)for(const m of MOMENTS)S.al[m].f='off';
  }
}catch{S=defaults()}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const font=()=>FONTS.find(f=>f.id===S.font)||FONTS[0];

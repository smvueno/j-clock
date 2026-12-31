/* ---------- anonymous counts ----------
   Adds 1 to daily totals: how many open the clock, for how long, and which parts they use. No ids, no cookies.
   The dates of the first and last visit stay on the device. Off under More. Only counts on Jens's own address, so
   copies and saved files never report. Offline counts wait on the device. Table: supabase/clock-stats.sql */
const STATS='https://tpwdhsejqhpmiuhmlekr.supabase.co/rest/v1/rpc/jclock_count', STATS_KEY='j-clock-stats',
  STATS_ANON='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRwd2Roc2VqcWhwbWl1aG1sZWtyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg4NTcxNDcsImV4cCI6MjA4NDQzMzE0N30.RLeKGIeivXLALkEjnMHU1bonYTIuzaHK4yuyp9NQyGc';   // public by design: it can only add 1
let statsHome='https://smvueno.github.io', visit={k:'new',b:'-'}, sending=false, seenFrom=0;
const today=()=>new Date().toISOString().slice(0,10);
const statsRead=()=>{try{return JSON.parse(localStorage.getItem(STATS_KEY))||{}}catch{return {}}};
const statsWrite=v=>{try{localStorage.setItem(STATS_KEY,JSON.stringify(v))}catch{}};
const counts=()=>S.stats&&location.origin===statsHome;
const deviceKind=()=>{const u=navigator.userAgent;return /iPhone|iPod/.test(u)?'iphone':/iPad/.test(u)||/Mac/.test(u)&&navigator.maxTouchPoints>1?'ipad':/Android/.test(u)?'android':'computer'};
function count(e,x='-',s){
  if(!counts())return;
  const v=statsRead();v.q=[...(v.q||[]),{e,x,d:today(),...visit,...(s?{s}:{})}].slice(-200);statsWrite(v);sendCounts();
}
function sendCounts(){
  if(sending||!counts()||!navigator.onLine)return;
  const v=statsRead(),batch=(v.q||[]).slice(0,50);if(!batch.length)return;
  statsWrite({...v,q:v.q.slice(50)});sending=true;
  let tz;try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone}catch{}
  fetch(STATS,{method:'POST',keepalive:true,headers:{apikey:STATS_ANON,'Content-Type':'application/json'},body:JSON.stringify({evs:batch,app:installed()?1:0,dev:deviceKind(),tz})})
    .then(r=>{if(!r.ok)throw 0;sending=false;sendCounts()})
    .catch(()=>{const n=statsRead();statsWrite({...n,q:[...batch,...(n.q||[])].slice(-200)});setTimeout(()=>sending=false,60000)});   // keep them, try later
}
/* time on screen: when it is put away, and every half hour for a clock that is never put away */
function countTime(){
  const secs=Math.round((performance.now()-seenFrom)/1000);
  if(seenFrom&&secs>4)count('use',counting()?'count':'clock',secs);
  seenFrom=document.hidden?0:performance.now();
}
function countVisit(from){
  if(!counts())return;
  const v=statsRead(),d=today(),days=v.first?Math.round((Date.parse(d)-Date.parse(v.first))/864e5):0;
  visit=!v.first?{k:'new',b:'-'}:v.last===d?{k:'again',b:'-'}:{k:'back',b:days<=1?'1':days<=7?'2-7':days<=30?'8-30':'31+'};
  statsWrite({...v,first:v.first||d,last:d});
  count('open',from);
  if(visit.k!=='again'){count('font',font().id);count('sound',MOMENTS.some(m=>S.al[m].s!=='off')?'on':'off');count('lang',LANG)}
}
function startCounts(from){
  countVisit(from);seenFrom=performance.now();
  document.addEventListener('visibilitychange',countTime);addEventListener('pagehide',()=>{if(!document.hidden)countTime()});
  setInterval(countTime,1800000);addEventListener('online',sendCounts);
  addEventListener('appinstalled',()=>count('install'));
  document.addEventListener('click',e=>{if(e.target.closest(`a[href="${COFFEE}"]`))count('kofi',$('sheet').hidden?'midnight':tab==='more'?'more':'year')},true);
}
function statsOff(){const v=statsRead();delete v.q;statsWrite(v)}

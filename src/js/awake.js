/* ---------- keep screen on ---------- */
let lock=null,asking=false;
async function awake(){
  if(!S.awake){if(lock){const l=lock;lock=null;l.release()}return}
  if(!('wakeLock' in navigator)||lock||asking||document.hidden)return;
  asking=true;
  try{
    const l=await navigator.wakeLock.request('screen');
    if(!S.awake){l.release();return}
    lock=l;
    l.addEventListener('release',()=>{if(lock===l){lock=null;setTimeout(awake,500)}});
  }catch{}   // low battery mode can refuse it; the next tap asks again
  finally{asking=false}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){shown=null;kick();awake()}});
addEventListener('pageshow',()=>{shown=null;kick();awake()});


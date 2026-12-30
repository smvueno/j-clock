/* ---------- keep screen on ---------- */
let lock=null,asking=false;
async function awake(){
  const s=$('awakeS');
  if(!S.awake){if(lock){const l=lock;lock=null;l.release()}s.textContent='Your phone may go to sleep';return}
  if(!('wakeLock' in navigator)){s.textContent='This browser can’t do it. Turn off auto-lock in your phone settings.';return}
  if(lock||asking||document.visibilityState!=='visible')return;
  asking=true;
  try{
    const l=await navigator.wakeLock.request('screen');
    if(!S.awake){l.release();return}
    lock=l;s.textContent='On now';
    l.addEventListener('release',()=>{if(lock===l){lock=null;if(S.awake)s.textContent='Paused. Tap the screen to restart it.';setTimeout(awake,500)}});
  }catch{s.textContent='Blocked right now. Low battery mode can cause this.'}
  finally{asking=false}
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){shown=null;kick();awake()}});
addEventListener('pageshow',()=>{shown=null;kick();awake()});


/* ---------- updates ----------
   The worker (see tools/worker.mjs) downloads a new version in the background and keeps it aside.
   Nothing changes until the person taps Update. Without internet every check just fails quietly. */
const BUILD='{{BUILD}}', VERSION='{{VERSION}}';
let reg=null,fresh=null,applying=false,ready=false;
const ask=w=>{if(w)w.postMessage('version')};
function check(){if(!reg)return;if(navigator.onLine)reg.update().catch(()=>{});ask(reg.active);ask(reg.waiting)}
function offer(w){const first=!fresh;fresh=w;$('update').hidden=false;if(!$('sheet').hidden)render();if(first)wake(7000)}
function applyUpdate(){if(!fresh||applying)return;applying=true;fresh.postMessage('apply')}
$('update').onclick=applyUpdate;$('update').setAttribute('aria-label',W.update);
if('serviceWorker' in navigator&&/^https?:/.test(location.protocol)){
  const sw=navigator.serviceWorker;
  sw.addEventListener('message',e=>{
    const d=e.data||{};
    if(d.type==='version'&&d.build!==BUILD)offer(e.source);
    if(d.type==='applied'&&applying)location.reload();
  });
  sw.register('./sw.js',{updateViaCache:'none'}).then(r=>{
    reg=r;
    r.addEventListener('updatefound',()=>{const w=r.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='installed')ask(w)})});
    check();
  }).catch(()=>{});
  sw.ready.then(()=>{ready=true;if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
  addEventListener('online',check);
  setInterval(check,6*3600*1000);   // a clock can stay open for weeks
}


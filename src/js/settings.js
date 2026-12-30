/* ---------- settings ---------- */
function apply(){
  face.style.setProperty('--ink',S.color);face.style.opacity=S.bright/100;
  document.querySelectorAll('[data-k]').forEach(s=>[...s.children].forEach(b=>b.setAttribute('aria-checked',b.dataset.v===S[s.dataset.k])));
  [...$('fonts').children].forEach(b=>b.setAttribute('aria-checked',b.dataset.v===font().id));
  for(const k of ['flashOn','awake','shift'])$(k).checked=S[k];
  if(zoneFor!==S.zone)useZone();
  $('zone').value=S.zone;
  $('bright').value=S.bright;$('scale').value=S.scale;$('scaleO').textContent=S.scale+'%';$('fadeRow').hidden=!S.flashOn;
  $('off').textContent=(S.off>0?'+':S.off<0?'−':'')+Math.abs(S.off/1000).toFixed(1)+' s';
  redraw();awake();
}
const set=(k,v,retime)=>{S[k]=v;save();apply();if(retime){shown=null;kick()}};
document.querySelectorAll('[data-k]').forEach(s=>{
  const k=s.dataset.k;s.setAttribute('role','radiogroup');s.setAttribute('aria-label',s.previousElementSibling.textContent);
  for(const [v,t] of OPTS[k]){const b=document.createElement('button');b.textContent=t;b.dataset.v=v;b.setAttribute('role','radio');b.onclick=()=>set(k,v);s.append(b)}
});
for(const f of FONTS){
  const b=document.createElement('button');b.dataset.v=f.id;b.setAttribute('role','radio');b.onclick=()=>set('font',f.id);
  b.innerHTML=`<svg viewBox="0 0 ${2*f.w+70} 1000" aria-hidden="true"><path d="${f.d[2]}"/><path transform="translate(${f.w+70})" d="${f.d[5]}"/></svg>${f.name}`;
  $('fonts').append(b);
}
for(const k of ['flashOn','awake','shift'])$(k).onchange=e=>set(k,e.target.checked);
$('bright').oninput=e=>set('bright',+e.target.value);
$('scale').oninput=e=>set('scale',+e.target.value);
$('less').onclick=()=>set('off',Math.max(-60000,S.off-100),1);
$('more').onclick=()=>set('off',Math.min(60000,S.off+100),1);
fillZones();
$('zone').onchange=e=>{set('zone',e.target.value);$('zoneS').textContent=zoneNote()};
$('test').onclick=flash;
$('reset').onclick=()=>{S={...DEF};save();apply();$('zoneS').textContent=zoneNote();shown=null;kick()};

const root=document.documentElement;
const fsOn=()=>document.fullscreenElement||document.webkitFullscreenElement;
const enter=root.requestFullscreen||root.webkitRequestFullscreen, leave=document.exitFullscreen||document.webkitExitFullscreen;
const fsOK=!!enter&&(document.fullscreenEnabled||document.webkitFullscreenEnabled);
async function full(){
  if(fsOn()){leave.call(document);return}
  try{await enter.call(root,{navigationUI:'hide'})}catch{noFull()}
}
function noFull(){
  $('fsS').textContent=embedded?'This preview blocks it. Open the clock in your browser.':'Install the app to get full screen on this phone.';
  $('fsS').hidden=false;$('fs').hidden=$('fsB').hidden=true;
}
const embedded=self!==top;
if(matchMedia('(display-mode:fullscreen)').matches||navigator.standalone===true)$('fsRow').hidden=$('fsB').hidden=true;
else if(!fsOK)noFull();
$('fs').onclick=$('fsB').onclick=full;
for(const e of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(e,()=>{$('fs').textContent=fsOn()?'Turn off':'Turn on';$('fsB').setAttribute('aria-label',fsOn()?'Leave full screen':'Full screen')});

let idle;
function wake(ms=2500){document.body.classList.remove('idle');clearTimeout(idle);idle=setTimeout(()=>{if($('sheet').hidden)document.body.classList.add('idle')},ms)}
function openS(help){$('zoneS').textContent=zoneNote();document.body.classList.add('set');$('sheet').hidden=$('scrim').hidden=false;$('bar').hidden=true;$('how').hidden=!help;$('sheet').scrollTop=0;$('done').focus({preventScroll:true})}
function closeS(){document.body.classList.remove('set');$('sheet').hidden=$('scrim').hidden=true;$('bar').hidden=false;wake()}
$('open').onclick=()=>openS(false);$('done').onclick=$('scrim').onclick=closeS;
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('sheet').hidden)closeS();else wake()});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')wake()});
addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse'&&e.target.closest('#face')&&!document.body.classList.contains('idle'))document.body.classList.add('idle');else wake();
  awake();
});


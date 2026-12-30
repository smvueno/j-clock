/* ---------- install ---------- */
const installed=()=>navigator.standalone===true||['standalone','fullscreen'].some(m=>matchMedia(`(display-mode:${m})`).matches&&!fsOn());
const iOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const droid=/Android/.test(navigator.userAgent), online=/^https?:/.test(location.protocol)&&!embedded;
const device=iOS?(/iPad/.test(navigator.userAgent)||navigator.platform==='MacIntel'?'iPad':'iPhone'):droid?'Android':'';
const btns=document.querySelectorAll('.install');let prompt=null;
const showInstall=on=>{btns.forEach(b=>b.hidden=!on);$('insRow').hidden=!on};
$('insT').textContent=device?'Install on '+device:'Install app';
btns[0].setAttribute('aria-label',$('insT').textContent);
showInstall(!installed());
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;showInstall(true)});
addEventListener('appinstalled',()=>{showInstall(false);prompt=null});
async function install(){
  if(prompt){const p=prompt;prompt=null;p.prompt();await p.userChoice;return}
  const safari=!/CriOS|FxiOS|EdgiOS|OPiOS|GSA|FBAN|FBAV|Instagram|Line\//.test(navigator.userAgent);
  const steps=!online?['Put the clock online first. Phones can’t install it from a file or a preview.','Open its web link on this phone','Tap this button again']
    :iOS?[...(safari?[]:['Open this page in Safari']),'Tap the three dots, then Share. If there are no dots, tap the Share icon.','Tap Add to Home Screen, then Add','Open it once from the home screen while you have internet. After that it works without.']
    :droid?['Open this page in Chrome','Tap the three dots at the top','Tap Install app or Add to Home screen']
    :['Open the browser menu','Choose Install J-CLOCK. In Safari on Mac: Share, then Add to Dock.'];
  $('howT').textContent=device?'Install on '+device:'Install app';
  $('howL').innerHTML=steps.map(t=>`<li>${t}</li>`).join('');
  openS(true);
}
btns.forEach(b=>b.onclick=install);


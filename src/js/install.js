/* ---------- install ----------
   Android and computers: the browser's own install window. iPhone: Apple allows no button for it, so a card shows
   the steps in the phone's language and an arrow points at the real button in Safari. */
const UA=navigator.userAgent, HOME='smvueno.github.io/j-clock/app/';
const iPad=/iPad/.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1), iOS=iPad||/iPhone|iPod/.test(UA);
const safari=iOS&&/Version\/\d/.test(UA)&&/Safari\//.test(UA)&&!/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA|DuckDuckGo|YaBrowser|FBAN|FBAV|Instagram|Line\//.test(UA);
const safariVersion=+(UA.match(/Version\/(\d+)/)||[])[1]||0;   // the iOS number itself is frozen at 18, this one is real
const installed=()=>navigator.standalone===true||['standalone','fullscreen'].some(m=>matchMedia(`(display-mode:${m})`).matches&&!fullOn());
let prompt=null,canInstall=!installed();
function showInstall(on){canInstall=on;$('install').hidden=!on;if(!$('sheet').hidden)render()}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;showInstall(true)});
addEventListener('appinstalled',()=>{prompt=null;$('guide').hidden=true;showInstall(false)});
const PIC={
  menu:'<rect x="4" y="4" width="16" height="10" rx="2.500"/><path d="M4 18h16M4 21.500h10"/>',
  dots:'<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></g>',
  dotsUp:'<g fill="currentColor" stroke="none"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></g>',
  share:'<path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/>', plus:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>',
  ok:'<path d="M5 12.500l4.500 4.500L19 7.500"/>', down:'<path d="M12 4v11M7 10.500l5 5 5-5M4 20h16"/>', home:'<path d="M4 11l8-7 8 7v9H4z"/>'
};
const logo=()=>{const f=FONTS[0],g=70;return `<svg class="logo" viewBox="${-(3900-2*f.w-g)/2} -330 3900 3900" aria-hidden="true">${[...'133742'].map((c,i)=>`<path fill="${i>3?'#ffc400':'#fff'}" transform="translate(${(i%2)*(f.w+g)} ${(i>>1)*1110})" d="${f.d[+c]}"/>`).join('')}</svg>`};
function guide(title,steps,{hint='',link='',point=''}={}){
  const tap=x=>esc(W.tap).replace('{x}',`<b>${esc(x)}</b>`);
  $('guide').innerHTML=`<div class="card ${point?'low':''}" role="dialog" aria-label="${esc(title)}"><div class="t">${logo()}<b>${esc(title)}</b><button class="gx" aria-label="${esc(W.close)}">✕</button></div>`
    +steps.map(([pic,text,plain])=>`<div class="st"><svg viewBox="0 0 24 24" aria-hidden="true">${PIC[pic]}</svg><span>${plain?esc(text):tap(text)}</span></div>`).join('')
    +(hint?`<p>${esc(hint)}</p>`:'')+(link?`<a class="go" href="${link}">${esc(W.opensafari)}</a>`:'')+`</div>`
    +(point?`<svg class="arrow ${point}" viewBox="0 0 38 44" aria-hidden="true"><path d="M19 3v32M6 24l13 14 13-14" stroke="#fff" stroke-width="11"/><path d="M19 3v32M6 24l13 14 13-14" stroke="#0a66ff" stroke-width="6"/></svg>`:'');
  $('guide').hidden=false;$('guide').querySelector('.gx').focus({preventScroll:true});
}
$('guide').onclick=e=>{if(e.target===$('guide')||e.target.closest('.gx')||e.target.closest('.arrow'))$('guide').hidden=true};
async function install(){
  if(prompt){const p=prompt;prompt=null;p.prompt();await p.userChoice.catch(()=>{});return}
  if(!$('sheet').hidden)closeSettings();
  if(iOS&&!safari){guide(W.safari,[],{link:'x-safari-https://'+HOME});return}
  if(iOS){
    const end=[['share',W.share],['plus',W.addhome],['ok',W.addbtn],['home',W.once,1]];
    // where Safari keeps the button: iPad top right; iOS 27 left in the address bar; iOS 26 three dots, right; older: Share in the middle
    if(iPad)guide(W.installt,end,{point:'up'});
    else if(safariVersion>=27)guide(W.installt,[['menu',W.tapthis,1],...end],{hint:W.hint,point:'left'});
    else if(safariVersion===26)guide(W.installt,[['dots',W.tapthis,1],...end],{hint:W.hint,point:'right'});
    else guide(W.installt,end,{point:'mid'});
    return;
  }
  guide(W.installt,[[/Android/.test(UA)?'dotsUp':'dots',W.menu,1],['down',W.install]]);
}
$('install').onclick=install;$('install').setAttribute('aria-label',W.installt);


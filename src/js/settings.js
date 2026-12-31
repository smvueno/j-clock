/* ---------- settings ----------
   Five tabs, and around New Year one more for the fireworks. Every change shows on the clock above right away. */
const ICON={
  colour:'<path d="M12 3s6.500 7 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 10 12 3 12 3z"/>',
  font:'<path d="M4 7l3-2v14M12 8a3.500 3.500 0 0 1 7 0c0 4-7 7-7 11h8"/>',
  time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
  alerts:'<path d="M13 2 5 14h6l-1 8 8-12h-6z"/>',
  fireworks:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.600 5.600l2.800 2.800M15.600 15.600l2.800 2.800M18.400 5.600l-2.800 2.800M8.400 15.600l-2.800 2.800"/>',
  more:'<path d="M3 7h9M18 7h3M3 17h3M12 17h9"/><circle cx="15" cy="7" r="3"/><circle cx="9" cy="17" r="3"/>'
};
const TABS=Object.keys(ICON);
let tab='colour',part='sec',moment='m';
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const pick=(act,options,now,cls='seg')=>`<div class="${cls}" role="radiogroup">${options.map(([v,t])=>`<button role="radio" data-do="${act}" data-v="${v}" aria-checked="${String(now)===String(v)}">${t}</button>`).join('')}</div>`;
const row=(text,small,control)=>`<div class="row"><span>${esc(text)}${small?`<small>${esc(small)}</small>`:''}</span>${control}</div>`;
const toggle=(act,text,small,on)=>`<label class="row"><span>${esc(text)}${small?`<small>${esc(small)}</small>`:''}</span><input class="sw" type="checkbox" data-do="${act}" ${on?'checked':''}></label>`;
const slider=(act,text,value,min,label,style='')=>`<div class="lab"><span>${esc(text)}</span><output id="o-${act}">${esc(label)}</output></div><input type="range" dir="ltr" data-do="${act}" aria-label="${esc(text)}" min="${min}" max="100" value="${value}" style="${style}">`;
const button=(act,text,cls='')=>`<button class="b ${cls}" data-do="${act}">${esc(text)}</button>`;
const tuneText=()=>S.off?W[S.off>0?'ahead':'behind'].replace('{n}',new Intl.NumberFormat(LANG,{minimumFractionDigits:1,maximumFractionDigits:1}).format(Math.abs(S.off/1000))):W.same;
const rail=`background:linear-gradient(90deg,${STOPS.map(([p,c])=>`${c} calc(17px + (100% - 34px)*${p/100})`).join(',')})`;
const VIEW={
  colour:()=>`<div class="pre">${PRESETS.map(([n,a,b],i)=>`<button data-do="preset" data-v="${i}" aria-pressed="${S.at.main===a&&S.at.sec===b}"><i style="background:linear-gradient(${colourAt(a)} 64%,#000 64% 69%,${colourAt(b)} 69%)"></i>${n}</button>`).join('')}</div>`
    +pick('part',[['main',`<i class="dot" style="background:${S.main}"></i>${esc(W.hm)}`],['sec',`<i class="dot" style="background:${S.sec}"></i>${esc(W.seconds)}`]],part)
    +slider('colour',W.colour,S.at[part],0,colourName(S.at[part]),`--c:${S[part]};${rail}`)+slider('bright',W.brightness,S.bright,15,S.bright+'%'),
  font:()=>`<div class="fonts" role="radiogroup">${FONTS.map(f=>`<button role="radio" data-do="font" data-v="${f.id}" aria-checked="${font().id===f.id}"><svg viewBox="0 0 ${2*f.w+70} 1000" aria-hidden="true"><path d="${f.d[2]}"/><path transform="translate(${f.w+70})" d="${f.d[5]}"/></svg>${f.name}</button>`).join('')}</div>`
    +slider('scale',W.size,S.scale,25,S.scale+'%')+`<div class="gap"></div>`+toggle('fit',W.fill,'',S.fit==='fill')+toggle('land',W.onerow,'',S.land==='line')+toggle('turn',W.turn,'',S.turn==='side'),
  time:()=>row(W.zone,'',`<button class="b d" data-do="zones">${esc(S.zone==='auto'?W.auto:cityOf(S.zone))} <em>${utc(offsetOf(S.zone))}</em></button>`)
    +row(W.hours,'',pick('hours',[['24','24'],['12','12']],S.hours))
    +row(W.tune,'',`<span class="pm"><button class="b d" data-tune="-100" aria-label="−0.1">−</button><button class="b d" data-tune="100" aria-label="+0.1">+</button></span>`).replace(`${esc(W.tune)}</span>`,`${esc(W.tune)}<small id="tune">${esc(tuneText())}</small></span>`),
  alerts(){
    const a=S.al[moment], list=moment==='s'?SHORT:LONG;
    return pick('moment',[['s',esc(W.second)],['m',esc(W.minute)],['q',esc(unit(15,'minute'))],['h',esc(W.hour)],['own',esc(W.mine)]],moment,'seg five')
      +(moment==='own'?`<div class="own">${S.own.map((t,i)=>`<span><input type="time" value="${t}" data-do="owntime" data-i="${i}" aria-label="${esc(W.time)}"><button data-do="owndel" data-i="${i}" aria-label="${esc(W.close)}">✕</button></span>`).join('')}${S.own.length<12?button('ownadd',W.add,'d'):''}</div>`:'')
      +row(W.flash,'',pick('al-f',[['off',esc(W.off)],['1','1×'],...(moment==='s'?[]:[['3','3×']])],a.f))
      +row(W.vibrate,navigator.vibrate?'':W.novib,pick('al-v',[['off',esc(W.off)],['short',esc(W.short)],['long',esc(W.long)]],a.v))
      +`<div class="lab"><span>${esc(W.sound)}</span></div>`+pick('al-s',list.map(([v,n])=>[v,n||esc(W.off)]),a.s,'chips')
      +slider('vol',W.volume,S.vol,5,S.vol+'%');
  },
  fireworks(){
    const s=season(),y=String(s.year);
    const test=c=>`<button class="b big ${c}" data-do="test"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON.fireworks}</svg>${esc(W.test)}</button>`;
    const pair=c=>`<div class="pair">${shareButton(c)}<button class="b big qr ${c}" data-do="qr" aria-label="QR">${qrIcon}</button></div>`;
    // who has just seen the fireworks gets the share button first
    return (s.past?'':pick('show',[['clock',esc(W.clock)],['count',esc(W.countdown)]],S.count?'count':'clock')+'<div class="gap"></div>')
      +(s.past?test('')+coffee('big d'):tested?`<p class="say">${esc(W.liked)}</p>`+pair('')+coffee('big d')+test('d'):test('')+pair('d'))
      +row(W.year,'',pick('year',[['one',y],['two',`<span class="two">${y.slice(0,2)}<br>${y.slice(2)}</span>`]],S.year))
      +toggle('auto',W.byitself,W.byitselfsub,S.party)+toggle('booms',W.sound,'',S.booms)
      +(S.booms?slider('vol',W.volume,S.vol,5,S.vol+'%'):'')+(tested||s.past?'':coffee('big d'));
  },
  more:()=>(fresh?row(W.newver,'',button('update',W.update)):'')
    +(canInstall?row(W.install,'',button('install',W.install)):'')
    +toggle('night',W.quiet,W.quietsub,S.night)
    +(S.night?`<div class="row"><span></span><span class="own"><input type="time" value="${S.from}" data-do="from" aria-label="${esc(W.quiet)} 1"> – <input type="time" value="${S.to}" data-do="to" aria-label="${esc(W.quiet)} 2"></span></div>`:'')
    +row(W.fade,'',pick('fade',[['300',esc(W.quick)],['600',esc(W.normal)],['1200',esc(W.slow)]],S.fade))
    +toggle('awake',W.awake,'',S.awake)+toggle('shift',W.protect,W.protectsub,S.shift)
    +(fullOK()?toggle('full',W.full,'',fullOn()):'')
    +toggle('stats',W.stats,W.statssub,S.stats)
    +row(W.reset,'',button('reset',W.reset,'d'))
    +row(W.share,'',button('qr','QR','d'))
    +coffee('big d')
    +`<footer>J-CLOCK ${VERSION}${ready?' ✓':''}<br>© 2026 <a href="https://smvueno.github.io/j-clock/">Jens Madsen</a>. Free to use, not free to sell.</footer>`
};
const body=$('tab');
function render(){
  const all=()=>[...body.querySelectorAll('button,input')], at=all().indexOf(document.activeElement);
  const s=season();if(tab==='fireworks'&&!s)tab='colour';
  body.innerHTML=VIEW[tab]();
  $('nav').innerHTML=TABS.filter(t=>s||t!=='fireworks').map(t=>`<button role="tab" data-v="${t}" aria-selected="${t===tab}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[t]}</svg><span>${t==='fireworks'?s.year:esc(W[t])}</span></button>`).join('');
  if(at>=0)all()[at]?.focus({preventScroll:true});
  marking=!$('sheet').hidden&&tab==='colour'?part:'';
}
/* a change: keep it, show it */
function changed(){save();syncCount();if(!$('sheet').hidden)render();redraw();awake();if(master)master.gain.value=loud()}
const DO={
  preset(v){const p=PRESETS[v];setColour('main',p[1]);setColour('sec',p[2])},
  part(v){part=v}, font(v){S.font=v}, hours(v){S.hours=v}, fade(v){S.fade=v;flashTry(1)}, moment(v){moment=v;$('tab').scrollTop=0},
  'al-f'(v){S.al[moment].f=v;if(v!=='off')flashTry(+v,moment==='s')},
  'al-v'(v){S.al[moment].v=v;buzz(v)},
  'al-s'(v){S.al[moment].s=v;tryOut(v)},
  ownadd(){S.own.push('12:00')}, owndel(v,e){S.own.splice(+e.dataset.i,1)},
  zones(){openZones();return false}, update(){applyUpdate();return false}, install(){install();return false},
  year(v){S.year=v}, share(v,b){share(b);return false}, qr(){openQR();return false}, test(){closeSettings();startParty('test');return false},
  show(v){S.count=v==='count';if(!S.count&&counting())endParty(false)},
  reset(){S={...defaults(),stats:S.stats};if(counting())endParty(false);moment='m';part='sec';shown=null;kick()}
};
const flashTry=(n,fast)=>flash(n,fast);
body.onclick=e=>{const b=e.target.closest('button[data-do]');if(b&&DO[b.dataset.do]&&DO[b.dataset.do](b.dataset.v,b)!==false)changed()};
const SWITCH={stats:v=>{S.stats=v;if(!v)statsOff()},auto:v=>S.party=v,booms:v=>{S.booms=v;if(v)prepareBooms()},full:()=>full(),fit:v=>S.fit=v?'fill':'fit',land:v=>S.land=v?'line':'rows',turn:v=>S.turn=v?'side':'auto',night:v=>S.night=v,awake:v=>S.awake=v,shift:v=>S.shift=v};
body.onchange=e=>{
  const t=e.target,d=t.dataset.do;
  if(SWITCH[d])SWITCH[d](t.checked);
  else if(t.type==='time'){if(!t.value)return;if(d==='owntime')S.own[+t.dataset.i]=t.value;else S[d]=t.value;save();redraw();return}
  else if(d==='vol'){if(tab==='fireworks')boom(1.2,.5);else play('beep',audio().currentTime+.01);return}
  else return;
  changed();
};
/* sliders change things while they move, without rebuilding the tab under the finger */
body.oninput=e=>{
  const t=e.target,d=t.dataset.do,v=+t.value,o=$('o-'+d);if(t.type!=='range')return;
  if(d==='colour'){
    setColour(part,v);o.textContent=colourName(S.at[part]);t.style.setProperty('--c',S[part]);
    body.querySelector('.seg [aria-checked=true] .dot').style.background=S[part];
    body.querySelectorAll('.pre button').forEach((b,i)=>b.setAttribute('aria-pressed',PRESETS[i][1]===S.at.main&&PRESETS[i][2]===S.at.sec));
  }else{S[d]=v;o.textContent=v+'%';if(d==='vol'&&master)master.gain.value=loud()}
  save();if(d!=='vol')redraw();
};
/* fine-tune: one tap is 0.1 s, holding runs */
let hold=0;
function tune(d){S.off=Math.max(-60000,Math.min(60000,S.off+d));booked=0;$('tune').textContent=tuneText();save();shown=null;kick()}
body.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-tune]');if(!b)return;const d=+b.dataset.tune;tune(d);clearTimeout(hold);hold=setTimeout(function go(){tune(d);hold=setTimeout(go,70)},450)});
for(const n of ['pointerup','pointercancel','blur'])addEventListener(n,()=>clearTimeout(hold));
body.addEventListener('keydown',e=>{const b=e.target.closest('[data-tune]');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();tune(+b.dataset.tune)}});
$('nav').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.v;body.scrollTop=0;if(tab==='fireworks')prepareBooms();render();redraw()}};

/* time zone list */
function openZones(){$('zones').hidden=false;$('zq').value='';drawZones();const c=$('zl').querySelector('[aria-pressed=true]');if(c)c.scrollIntoView({block:'center'});$('zx').focus({preventScroll:true})}
function drawZones(){
  const q=$('zq').value.trim().toLowerCase(),now=Date.now(),time=m=>new Date(now+m*60000).toISOString().slice(11,16);let last=null;
  let h=q?'':`<button data-z="auto" aria-pressed="${S.zone==='auto'}"><span>${esc(W.auto)}</span><span>${utc(offsetOf('auto'))}</span></button>`;
  for(const {z,city,min} of zones()){
    if(q&&!(city+' '+z+' '+utc(min)).toLowerCase().includes(q))continue;
    if(min!==last){h+=`<h3>${utc(min)}</h3>`;last=min}
    h+=`<button data-z="${z}" aria-pressed="${S.zone===z}"><span>${esc(city)}</span><span dir="ltr">${utc(min)}, ${time(min)}</span></button>`;
  }
  $('zl').innerHTML=h||`<p>${esc(W.nocity)}</p>`;
}
$('zq').oninput=()=>{drawZones();$('zl').scrollTop=0};
$('zx').onclick=()=>$('zones').hidden=true;
$('zl').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.zone=b.dataset.z;$('zones').hidden=true;shown=null;booked=0;changed();kick()};

/* full screen */
const root=document.documentElement, embedded=self!==top;
const enter=root.requestFullscreen||root.webkitRequestFullscreen, leave=document.exitFullscreen||document.webkitExitFullscreen;
const fullOn=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
const ownScreen=matchMedia('(display-mode:fullscreen)').matches&&!fullOn()||navigator.standalone===true;
let refused=false;
const fullOK=()=>!refused&&!ownScreen&&!!enter&&!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
async function full(){if(fullOn()){leave.call(document);return}try{await enter.call(root,{navigationUI:'hide'})}catch{refused=true;$('fsB').hidden=true}}
for(const e of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(e,()=>{if(!$('sheet').hidden)render()});

/* the round buttons and opening settings */
let idle;
function wake(ms=2500){document.body.classList.remove('idle');clearTimeout(idle);idle=setTimeout(()=>{if($('sheet').hidden)document.body.classList.add('idle')},ms)}
function openSettings(){if(party&&!counting())endParty(false);if(party)card();document.body.classList.add('set');$('sheet').hidden=$('x').hidden=false;$('bar').hidden=true;render();redraw();$('x').focus({preventScroll:true})}
function closeSettings(){document.body.classList.remove('set');$('sheet').hidden=$('x').hidden=true;$('bar').hidden=false;marking='';redraw();wake()}
$('open').onclick=openSettings;$('x').onclick=closeSettings;$('fsB').onclick=full;
$('party').onclick=()=>{if(party&&!counting()){endParty();return}tab='fireworks';prepareBooms();openSettings()};
/* tap the numbers themselves to colour them */
face.addEventListener('click',e=>{
  if($('sheet').hidden)return;
  const r=cells[4].getBoundingClientRect(),line=S.land==='line'&&area().wide,t=S.turn==='side'&&innerHeight>innerWidth;
  part=(t?(line?e.clientY>r.top-8:e.clientX<r.right+8):(line?e.clientX>r.left-8:e.clientY>r.top-8))?'sec':'main';
  tab='colour';render();redraw();
});
addEventListener('keydown',e=>{
  if(e.key!=='Escape'){wake();return}
  if(!$('qr').hidden)closeQR();else if(!$('zones').hidden)$('zones').hidden=true;else if(!$('guide').hidden)$('guide').hidden=true;else if(!$('sheet').hidden)closeSettings();else if(party)endParty();
});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')wake()});
addEventListener('pointerdown',e=>{
  if(party&&party.kind!=='button'&&e.target.closest('#face')){endParty();return}
  if(e.pointerType!=='mouse'&&e.target.closest('#face')&&!document.body.classList.contains('idle'))document.body.classList.add('idle');else wake();
  awake();if(wantsSound()||!$('party').hidden)audio();   // phones only allow sound after a touch
});
for(const [id,w] of [['open','settings'],['x','close'],['fsB','full'],['zx','close']])$(id).setAttribute('aria-label',W[w]);
$('zx').textContent=W.close;$('zq').placeholder=W.search;$('zq').setAttribute('aria-label',W.search);


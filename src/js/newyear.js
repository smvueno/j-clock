/* ---------- New Year ----------
   Counts down to the next 1 January in the chosen time zone. The last 30 seconds
   are numbers that grow at 20, 10 and 5: first silence, then a heartbeat, from 10 one firework a second, then the big show and the year in lights. It starts by itself in the last 30
   seconds of the year if the clock is open. Without the graphics for it, the year shows in plain numbers. */
let party=null,sky=null,skipped=0;const SHOW=52,THANKS=90;   // seconds until the clock comes back: after a test, after the real midnight
const stage=make(face,'g');stage.style.display='none';
const digits=Array.from({length:7},()=>make(stage,'path')), labels=Array.from({length:4},()=>{const t=make(stage,'text');t.setAttribute('font-weight','700');return t});
function newYearAfter(sec){
  const local=s=>{const w=wall(s);return Date.UTC(w.year,w.month-1,w.day,w.hour,w.minute,w.second)/1000};
  const year=wall(sec).year+1, goal=Date.UTC(year,0,1)/1000;
  let at=sec+goal-local(sec);at+=goal-local(at);   // again, in case summer time ends in between
  return {at,year};
}
function startParty(kind){
  audio();card();
  const now=Math.floor((Date.now()+S.off)/1000), n=newYearAfter(now);
  party={kind,year:kind==='test'?(season()||n).year:n.year,at:kind==='test'?now+31:n.at};
  prepareBooms();openParty();if(kind==='test')count('test','start');
}
/* The countdown instead of the clock, for as long as people want (S.count). Ends by itself after midnight. */
const counting=()=>party&&party.kind==='button'&&party.at-(Date.now()+S.off)/1000>30.5;
function syncCount(){
  if(!S.count)return;
  const s=season();if(!s||s.past){S.count=false;save();return}
  if(!party)startParty('button');else if(counting())party.at=newYearAfter(Math.floor((Date.now()+S.off)/1000)).at;   // another time zone, another midnight
}
const calmPhone=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function openSky(){
  if(party.kind==='auto'&&calmPhone())return;
  if(!sky){
    const old=$('sky'),c=old.cloneNode();old.replaceWith(c);   // a canvas that lost its graphics can't be used again
    try{sky=makeSky(c,()=>{sky=null;$('sky').hidden=true;redraw()})}catch{sky=null}
  }
  if(sky){$('sky').hidden=false;fitSky();sky.start(party.year,font(),()=>S.year!=='two')}
}
/* the canvas turns with 'Always sideways' */
function fitSky(){
  const c=$('sky').style,t=S.turn==='side'&&innerHeight>innerWidth;
  c.width=(t?innerHeight:innerWidth)+'px';c.height=(t?innerWidth:innerHeight)+'px';c.transform=t?`translateX(${innerWidth}px) rotate(90deg)`:'';c.opacity=S.bright/100;
}
let turning=0;
addEventListener('resize',()=>{clearTimeout(turning);turning=setTimeout(()=>{if(party&&party.lit&&sky){fitSky();sky.fit()}},120)});
function openParty(){if(!party)return;if(party.kind==='auto')$('qr').hidden=true;party.open=true;stage.style.display='';booked=0;partyButton();redraw()}
function endParty(back=true){
  if(!party)return;
  const test=party.kind==='test';if(!test&&party.at-Date.now()/1000<31)skipped=party.at;   // closed by hand: don't start again
  if(!test&&S.count){S.count=false;save()}
  party=null;card();stage.style.display='none';booked=0;if(boomVol)level(1,ac.currentTime);if(sky){sky.stop();$('sky').hidden=true}redraw();partyButton();
  if(test&&back){tested=true;tab='fireworks';openSettings()}
  syncCount();
}
function partyWatch(sec){
  const w=wall(sec);if(!S.party||w.month!==12||w.day!==31||w.hour!==23||w.minute<58)return;
  if(ac&&ac.state==='running')prepareBooms();
  if(w.minute===59&&w.second>=30&&sec+60-w.second!==skipped&&!quiet([w.hour,w.minute])){
    party={kind:'auto',year:w.year+1,at:sec+60-w.second};
    setTimeout(openParty);
  }
}
const two=n=>String(n).padStart(2,'0');
function partyDraw(sec){
  const left=party.at-sec;
  face.style.opacity=S.bright/100;
  if(left<=30&&left>0){card();$('qr').hidden=true}else if(left<-SHOW&&party.kind!=='test')card('thanks');
  if(left<-(party.kind==='test'?SHOW:THANKS)){if(party.kind==='test'&&!party.over){party.over=true;count('test','end')}setTimeout(endParty);return}
  if(left<=0){const y=String(party.year);party.rows=S.year==='two'?[y.slice(0,2),y.slice(2)]:[y];party.units=[]}
  else if(left<=30||party.kind==='test'){party.rows=[String(Math.min(30,left))];party.units=[]}
  else{
    const d=Math.floor(left/86400),h=Math.floor(left/3600)%24,m=Math.floor(left/60)%60;
    party.rows=d?[String(d),two(h),two(m)]:[two(h),two(m),two(left%60)];
    party.units=d?[unit(d,'day'),unit(h,'hour'),unit(m,'minute')]:[unit(h,'hour'),unit(m,'minute'),unit(left%60,'second')];
    party.units=party.units.map(u=>u.replace(/[\d\u0660-\u0669\u0966-\u096f]+/g,'').trim());   // only the word, the number is already there
  }
  if(party.open&&!party.lit&&(left<=31||party.kind==='test')){party.lit=true;openSky()}   // the graphics rest until they are needed
  if(left===30)partyButton();
  partyLayout();
  if(!party.open||party.beat===left)return;   // once per second, also when something redraws
  party.beat=left;
  if(left<=0&&!party.done){party.done=true;if(party.kind!=='test')count('midnight');partyLayout();if(sky)sky.midnight();else flash(3)}
  else if(left>0&&left<=30&&sky){sky.beat(left);if(!calmPhone())face.animate([{scale:left>20?1:left>10?1.07:1.3},{scale:left>20?1:.97,offset:.55},{scale:1}],{duration:260,easing:'ease-out'})}
}
function partyLayout(){
  if(!party.rows)return;
  const f=font(),a=area(),rows=party.rows,big=!party.units.length,lights=sky&&party.done;stage.style.visibility=lights?'hidden':'';   // the lights write the year
  const [dx,dy]=nudge();a.x+=dx;a.y+=dy;
  if(big&&sky)a.h*=skyPart();
  else if(!big&&!a.turn&&!$('card').hidden)a.h-=$('card').offsetHeight;   // room for the card
  const n=rows.length,cw=f.w/1000,gx=.07,wide=a.wide&&n>1,gap=.2;
  stage.setAttribute('transform',a.turn);
  const word=party.units.length?.3:0, title=big?0:.42;                    // sizes in digit heights
  const widths=rows.map(r=>r.length*cw+(r.length-1)*gx), uw=wide?widths.reduce((x,y)=>x+y)+(n-1)*.3:Math.max(...widths), uh=(wide?1:n+(n-1)*gap)+(wide?word:0)+title+(wide?0:word*n);
  let s=Math.min(a.w/uw,a.h/uh)*(big?1:S.scale/100);
  if(big&&!party.done){   // the countdown: four sizes, the biggest for the last five seconds
    const left=+rows[0],one=Math.min(a.w/cw,a.h);s=Math.min(s*.92,one*(left>20?.27:left>10?.38:left>5?.56:.8));
  }
  let x=a.x+(a.w-uw*s)/2, y=a.y+(a.h-uh*s)/2+title*s, k=0;
  const write=(i,text,tx,ty,size)=>{const t=labels[i];t.textContent=text;t.setAttribute('x',tx);t.setAttribute('y',ty);t.setAttribute('font-size',size);t.setAttribute('text-anchor','middle');t.setAttribute('fill','#c4c4c4')};
  labels.forEach(t=>t.textContent='');
  if(title)write(3,party.year,a.x+a.w/2,y-.14*s,.26*s);
  rows.forEach((r,i)=>{
    const colour=(big?i===1:i===2)?S.sec:S.main, rx=wide?x:a.x+(a.w-widths[i]*s)/2;
    [...r].forEach((c,j)=>{const p=digits[k++];p.setAttribute('d',f.d[+c]);p.setAttribute('fill',colour);p.setAttribute('transform',`translate(${rx+j*(cw+gx)*s} ${y}) scale(${s/1000})`)});
    if(word)write(i,party.units[i],rx+widths[i]*s/2,y+1.22*s,.17*s);
    if(wide)x+=(widths[i]+.3)*s;else y+=(1+gap+word)*s;
  });
  while(k<digits.length)digits[k++].setAttribute('d','');
}
/* sound follows the same curve: silence, heartbeat, booms, one second of hush, midnight */
function partyPlay(sec,t){
  const left=party.at-sec;
  if(left===0){level(1,t);midnightBoom(t)}
  else if(left===1)level(.02,t,true);
  else if(left>0&&left<=10){level(.42+.05*(10-left),t);boom(.7+(10-left)*.13,.5,t)}
  else if(left>10&&left<=20){level(.14+.025*(20-left),t);heart(t,.4)}
}
const partyBuzz=sec=>{const left=party.at-sec;return left===0?'long':left>0&&left<=10?'short':'off'};
/* The year button and its tab: from 7 days before New Year until the end of 1 January. Then they are gone until the
   next year, which is then on them. */
function season(){
  const now=Math.floor((Date.now()+S.off)/1000),w=wall(now),n=newYearAfter(now);
  if(w.month===1&&w.day===1)return {year:w.year,past:true};
  return n.at-now<7*86400?{year:n.year}:null;
}
function partyButton(){
  const b=$('party'),s=season(),on=party&&!counting();b.hidden=!(on||s);b.classList.toggle('year',!on);b.classList.toggle('on',!!on);
  b.innerHTML=on?'✕':s?[...String(s.year)].map(c=>`<i>${c}</i>`).join(''):'';b.setAttribute('aria-label',on?W.close:s?`${W.fireworks} ${s.year}`:'');
}

/* ---------- New Year ----------
   Counts down to the next 1 January in the chosen time zone. The last ten seconds fill the screen, then the
   year and fireworks. It starts by itself in the last ten seconds of the year if the clock is open. */
let party=null;
const stage=make(face,'g');stage.style.display='none';
const digits=Array.from({length:7},()=>make(stage,'path')), labels=Array.from({length:4},()=>{const t=make(stage,'text');t.setAttribute('font-weight','700');return t});
function newYearAfter(sec){
  const local=s=>{const w=wall(s);return Date.UTC(w.year,w.month-1,w.day,w.hour,w.minute,w.second)/1000};
  const year=wall(sec).year+1, goal=Date.UTC(year,0,1)/1000;
  let at=sec+goal-local(sec);at+=goal-local(at);   // again, in case summer time ends in between
  return {at,year};
}
function startParty(kind){
  audio();
  const now=Math.floor((Date.now()+S.off)/1000), n=newYearAfter(now);
  party={kind,year:n.year,at:kind==='preview'?now+11:n.at};
  openParty();
}
function openParty(){stage.style.display='';booked=0;for(const b of document.querySelectorAll('.party'))b.classList.add('on');redraw()}
function endParty(){
  if(!party)return;
  party=null;stage.style.display='none';booked=0;stopFireworks();for(const b of document.querySelectorAll('.party'))b.classList.remove('on');redraw();partyButton();
}
function partyWatch(sec){
  const w=wall(sec);
  if(w.month===12&&w.day===31&&w.hour===23&&w.minute===59&&w.second>=50&&!quiet([w.hour,w.minute])){
    party={kind:'auto',year:w.year+1,at:sec+60-w.second};
    setTimeout(openParty);
  }
}
const two=n=>String(n).padStart(2,'0');
function partyDraw(sec){
  const left=party.at-sec;
  face.style.opacity=S.bright/100;
  if(left<(party.kind==='preview'?-12:-60)){setTimeout(endParty);return}
  if(left<=0){party.rows=[String(party.year).slice(0,2),String(party.year).slice(2)];party.units=[]}
  else if(left<=10){party.rows=[String(left)];party.units=[]}
  else{
    const d=Math.floor(left/86400),h=Math.floor(left/3600)%24,m=Math.floor(left/60)%60;
    party.rows=d?[String(d),two(h),two(m)]:[two(h),two(m),two(left%60)];
    party.units=d?[unit(d,'day'),unit(h,'hour'),unit(m,'minute')]:[unit(h,'hour'),unit(m,'minute'),unit(left%60,'second')];
    party.units=party.units.map(u=>u.replace(/[\d\u0660-\u0669\u0966-\u096f]+/g,'').trim());   // only the word, the number is already there
  }
  partyLayout();
  if(left===0){flash(3);fireworks()}
}
function partyLayout(){
  if(!party.rows)return;
  const f=font(),a=area(),rows=party.rows,big=rows.length<3,n=rows.length,cw=f.w/1000,gx=.07,wide=a.wide&&n>1,gap=.2;
  stage.setAttribute('transform',a.turn);
  const word=party.units.length?.3:0, title=big?0:.42;                    // sizes in digit heights
  const widths=rows.map(r=>r.length*cw+(r.length-1)*gx), uw=wide?widths.reduce((x,y)=>x+y)+(n-1)*.3:Math.max(...widths), uh=(wide?1:n+(n-1)*gap)+(wide?word:0)+title+(wide?0:word*n);
  const s=Math.min(a.w/uw,a.h/uh)*(big?1:S.scale/100);
  let x=a.x+(a.w-uw*s)/2, y=a.y+(a.h-uh*s)/2+title*s, k=0;
  const write=(i,text,tx,ty,size)=>{const t=labels[i];t.textContent=text;t.setAttribute('x',tx);t.setAttribute('y',ty);t.setAttribute('font-size',size);t.setAttribute('text-anchor','middle');t.setAttribute('fill','#c4c4c4')};
  labels.forEach(t=>t.textContent='');
  if(title)write(3,party.year,a.x+a.w/2,y-.14*s,.26*s);
  rows.forEach((r,i)=>{
    const colour=(big?n===1||i===1:i===2)?S.sec:S.main, rx=wide?x:a.x+(a.w-widths[i]*s)/2;
    [...r].forEach((c,j)=>{const p=digits[k++];p.setAttribute('d',f.d[+c]);p.setAttribute('fill',colour);p.setAttribute('transform',`translate(${rx+j*(cw+gx)*s} ${y}) scale(${s/1000})`)});
    if(word)write(i,party.units[i],rx+widths[i]*s/2,y+1.22*s,.17*s);
    if(wide)x+=(widths[i]+.3)*s;else y+=(1+gap+word)*s;
  });
  while(k<digits.length)digits[k++].setAttribute('d','');
}
const partySound=sec=>{const left=party.at-sec;return left===0?['pips','gong']:left>0&&left<=10?'pip':'off'};
const partyBuzz=sec=>{const left=party.at-sec;return left===0?'long':left>0&&left<=10?'short':'off'};
/* the button shows from 26 December */
function partyButton(){const w=wall(Math.floor(Date.now()/1000));$('party').hidden=!(party||(w.month===12&&w.day>=26))}

/* fireworks: simple dots with gravity on a canvas, 400 at most */
let sky=0;
function stopFireworks(){cancelAnimationFrame(sky);sky=0;$('sky').hidden=true}
function fireworks(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const c=$('sky'),x=c.getContext('2d'),r=Math.min(2,devicePixelRatio||1);c.hidden=false;
  let dots=[],next=0,last=performance.now();
  const step=now=>{
    const w=c.clientWidth,h=c.clientHeight,dt=Math.min(.05,(now-last)/1000);last=now;
    if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r)}
    if(now>next&&dots.length<330){
      next=now+260+Math.random()*420;
      const cx=w*(.12+Math.random()*.76),cy=h*(.1+Math.random()*.5),col=STOPS[Math.floor(Math.random()*STOPS.length)][1],v=Math.min(w,h)*(.45+Math.random()*.4);
      for(let i=0;i<64;i++){const a=i/64*6.283+Math.random()*.1,u=v*(.35+.65*Math.sqrt(Math.random()));dots.push({x:cx,y:cy,vx:Math.cos(a)*u,vy:Math.sin(a)*u,t:0,life:1+Math.random()*.7,col})}
    }
    x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,w,h);x.lineCap='round';x.lineWidth=3;
    dots=dots.filter(d=>(d.t+=dt)<d.life);
    for(const d of dots){
      const px=d.x,py=d.y,drag=Math.pow(.18,dt);d.vx*=drag;d.vy=d.vy*drag+h*.22*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;
      x.globalAlpha=Math.max(0,1-d.t/d.life);x.strokeStyle=d.col;x.beginPath();x.moveTo(px-d.vx*.018,py-d.vy*.018);x.lineTo(d.x,d.y);x.stroke();
    }
    x.globalAlpha=1;sky=requestAnimationFrame(step);
  };
  stopFireworks();c.hidden=false;sky=requestAnimationFrame(step);
}


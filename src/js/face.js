/* ---------- face ---------- */
const NS='http://www.w3.org/2000/svg', face=$('face');
const make=(p,n)=>p.appendChild(document.createElementNS(NS,n));
const group=make(face,'g');
// Unlit segments behind the Digital font, like a real LCD
const ghosts=Array.from({length:6},()=>{const p=make(group,'path');p.setAttribute('opacity','.07');return p});
const cells=Array.from({length:6},()=>make(group,'path'));
const mark=make(group,'rect');mark.setAttribute('fill','#fff');   // shows which numbers you are colouring
const cur=Array(6).fill('');
let shiftStep=0,marking='';
/* the free area, with equal margins so a camera notch never pushes the clock off centre */
function area(){
  const fw=face.clientWidth,fh=face.clientHeight,turned=S.turn==='side'&&innerHeight>innerWidth,p=getComputedStyle($('safe'));
  let [t,r,b,l]=['Top','Right','Bottom','Left'].map(s=>parseFloat(p['padding'+s])||0),A=fw,H=fh;
  if(turned){[A,H]=[fh,fw];[t,r,b,l]=[r,b,l,t]}
  t=b=Math.max(t,b);l=r=Math.max(l,r);
  const m=Math.min(A,H)*.025+(S.shift?5:0);
  return {x:l+m,y:t+m,w:A-l-r-2*m,h:H-t-b-2*m,wide:turned||innerWidth>innerHeight,turn:turned?`translate(${fw} 0) rotate(90)`:''};
}
const nudge=()=>S.shift?[[0,0],[4,2],[1,4],[-4,1],[-2,-4],[3,-3]][shiftStep%6]:[0,0];   // protects the screen
function layout(){
  const f=font(),a=area(),line=S.land==='line'&&a.wide,k=S.scale/100;
  group.setAttribute('transform',a.turn);
  const cols=line?3:1, rows=line?1:3, gx=.07, G=.22, gyMin=.075, cw=f.w/1000;
  const uw=cols*(2*cw+gx)+(cols-1)*G, uh=rows+(rows-1)*gyMin;   // size in digit heights
  let sy=Math.min(a.w/uw,a.h/uh), sx=sy;
  if(S.fit==='fill'){sx=a.w/uw;sy=a.h/uh}
  sx*=k;sy*=k;
  const gy=rows>1?Math.min((a.h-rows*sy)/(rows-1),Math.max(gyMin,.2)*sy):0;
  const [dx,dy]=nudge();
  const x0=a.x+(a.w-uw*sx)/2+dx, y0=a.y+(a.h-rows*sy-(rows-1)*gy)/2+dy, pos=[];
  cells.forEach((c,i)=>{
    const g=i>>1,x=x0+(line?g*(2*cw+gx+G):0)*sx+(i%2)*(cw+gx)*sx, y=y0+(line?0:g*(sy+gy));pos[i]=[x,y];
    const at=`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(sx/1000).toFixed(6)} ${(sy/1000).toFixed(6)})`;
    for(const p of [c,ghosts[i]]){p.setAttribute('transform',at);p.setAttribute('fill',i>3?S.sec:S.main)}
    ghosts[i].setAttribute('d',f.id==='digital'?f.d[8]:'');
  });
  mark.style.display=marking?'':'none';
  if(marking){
    const [a0,b0]=marking==='sec'?[4,5]:[0,3],w=5,right=pos[b0][0]+cw*sx,down=pos[b0][1]+sy,o=.09*sy;
    const r=line?[pos[a0][0],down+o,right-pos[a0][0],w]:[pos[a0][0]-o-w,pos[a0][1],w,down-pos[a0][1]];
    ['x','y','width','height'].forEach((n,i)=>mark.setAttribute(n,r[i].toFixed(1)));mark.setAttribute('rx',w/2);
  }
  if(party)partyLayout();
}
function draw(sec){
  if(!party)partyWatch(sec);
  group.style.display=party?'none':'';
  if(party){partyDraw(sec);return}
  let [h,m,s]=clockTime(sec);
  face.style.opacity=quiet([h,m])?Math.min(.3,S.bright/100):S.bright/100;
  if(S.hours==='12')h=h%12||12;
  const n=v=>String(v).padStart(2,'0'), str=n(h)+n(m)+n(s), g=font().d;
  for(let i=0;i<6;i++)if(cur[i]!==str[i]){cur[i]=str[i];cells[i].setAttribute('d',g[+str[i]])}
}
function redraw(){cur.fill('');layout();if(shown!==null)draw(shown)}

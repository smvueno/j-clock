/* ---------- face ---------- */
const NS='http://www.w3.org/2000/svg', face=$('face'), group=face.appendChild(document.createElementNS(NS,'g'));
// Unlit segments behind the Digital font, like a real LCD
const ghosts=Array.from({length:6},()=>{const p=group.appendChild(document.createElementNS(NS,'path'));p.setAttribute('opacity','.07');return p});
const cells=Array.from({length:6},()=>group.appendChild(document.createElementNS(NS,'path')));
const cur=Array(6).fill('');
let shiftStep=0;
function layout(){
  const f=font(),fw=face.clientWidth,fh=face.clientHeight,turned=S.turn==='side'&&innerHeight>innerWidth,p=getComputedStyle($('safe'));
  let [t,r,b,l]=['Top','Right','Bottom','Left'].map(s=>parseFloat(p['padding'+s])||0);
  let W=fw,H=fh;
  if(turned){[W,H]=[fh,fw];[t,r,b,l]=[r,b,l,t]}
  t=b=Math.max(t,b);l=r=Math.max(l,r);   // equal margins, so a camera notch never pushes it off centre
  group.setAttribute('transform',turned?`translate(${fw} 0) rotate(90)`:'');
  const m=Math.min(W,H)*.025+(S.shift?5:0);
  const aw=W-l-r-2*m, ah=H-t-b-2*m, line=S.land==='line'&&(turned||innerWidth>innerHeight), k=S.scale/100;
  const cols=line?3:1, rows=line?1:3, gx=.07, G=.22, gyMin=.075, cw=f.w/1000;
  const uw=cols*(2*cw+gx)+(cols-1)*G, uh=rows+(rows-1)*gyMin;   // size in digit heights
  let sy=Math.min(aw/uw,ah/uh), sx=sy;
  if(S.fit==='fill'){sx=aw/uw;sy=ah/uh}
  sx*=k;sy*=k;
  const gy=rows>1?Math.min((ah-rows*sy)/(rows-1),Math.max(gyMin,.2)*sy):0;
  const [dx,dy]=S.shift?[[0,0],[4,2],[1,4],[-4,1],[-2,-4],[3,-3]][shiftStep%6]:[0,0];
  const x0=l+m+(aw-uw*sx)/2+dx, y0=t+m+(ah-rows*sy-(rows-1)*gy)/2+dy;
  cells.forEach((c,i)=>{
    const g=i>>1,x=x0+(line?g*(2*cw+gx+G):0)*sx+(i%2)*(cw+gx)*sx, y=y0+(line?0:g*(sy+gy));
    const at=`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(sx/1000).toFixed(6)} ${(sy/1000).toFixed(6)})`;
    c.setAttribute('transform',at);ghosts[i].setAttribute('transform',at);ghosts[i].setAttribute('d',f.id==='digital'?f.d[8]:'');
  });
}
function draw(sec){
  const d=new Date(sec*1000);let h=d.getHours();
  if(S.hours==='12')h=h%12||12;
  const n=v=>String(v).padStart(2,'0'), str=n(h)+n(d.getMinutes())+n(d.getSeconds()), g=font().d;
  for(let i=0;i<6;i++)if(cur[i]!==str[i]){cur[i]=str[i];cells[i].setAttribute('d',g[+str[i]])}
}
function redraw(){cur.fill('');layout();if(shown!==null)draw(shown)}


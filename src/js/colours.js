/* ---------- colours ----------
   One line of named colours. The slider glides between them and always says the name. */
const STOPS=[[0,'#ffffff','white'],[12,'#ffc46b','warm'],[20,'#ffb000','amber'],[28,'#ff7a1a','orange'],[38,'#ff3b30','red'],[48,'#ff5fa8','pink'],[58,'#c07bff','purple'],[68,'#5b8cff','blue'],[77,'#5fd6ff','ice'],[86,'#3fe0a0','mint'],[94,'#7dff4d','green'],[100,'#ffee4d','yellow']];
const PRESETS=[['Classic',0,12],['Ice',0,77],['Retro',20,20],['Night',38,38],['Matrix',94,0],['Candy',48,77]];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function colourAt(p){
  let i=0;while(i<STOPS.length-2&&p>STOPS[i+1][0])i++;
  const [a,ca]=STOPS[i],[b,cb]=STOPS[i+1],t=(p-a)/(b-a),x=rgb(ca),y=rgb(cb);
  return '#'+x.map((v,k)=>Math.round(v+(y[k]-v)*t).toString(16).padStart(2,'0')).join('');
}
const colourName=p=>W[STOPS.reduce((a,b)=>Math.abs(b[0]-p)<Math.abs(a[0]-p)?b:a)[2]];
function setColour(part,p){const near=STOPS.find(s=>Math.abs(s[0]-p)<=1);if(near)p=near[0];S.at[part]=p;S[part]=colourAt(p)}
if(!S.main||!S.sec)for(const k of ['main','sec'])setColour(k,S.at[k]);

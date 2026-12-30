/* ---------- time zones ----------
   'auto' follows the phone. The zone rules come from the phone too, so this works offline. */
const formats={};
function zoneFormat(z){
  if(!formats[z])formats[z]=new Intl.DateTimeFormat('en-GB',{timeZone:z==='auto'?undefined:z,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'});
  return formats[z];
}
function dateIn(z,ms){const p={};for(const x of zoneFormat(z).formatToParts(ms))p[x.type]=+x.value;p.hour%=24;return p}
/* the wall clock at a whole second: hour, minute, second, and the date */
function wall(sec){
  if(S.zone!=='auto')try{return dateIn(S.zone,sec*1000)}catch{S.zone='auto'}   // this phone does not know that zone
  const d=new Date(sec*1000);
  return {year:d.getFullYear(),month:d.getMonth()+1,day:d.getDate(),hour:d.getHours(),minute:d.getMinutes(),second:d.getSeconds()};
}
const clockTime=sec=>{const w=wall(sec);return [w.hour,w.minute,w.second]};
function offsetOf(z,ms=Date.now()){const p=dateIn(z,ms);return Math.round((Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)-Math.floor(ms/1000)*1000)/60000)}
const utc=m=>'UTC'+(m<0?'−':'+')+Math.floor(Math.abs(m)/60)+(m%60?':'+String(Math.abs(m)%60).padStart(2,'0'):'');
const NEWNAME={Calcutta:'Kolkata',Katmandu:'Kathmandu',Saigon:'Ho Chi Minh City',Rangoon:'Yangon',Kiev:'Kyiv',Faeroe:'Faroe',Godthab:'Nuuk',Asmera:'Asmara',DumontDUrville:'Dumont d’Urville'};
const cityOf=z=>z==='UTC'?z:z.split('/').slice(1).map(x=>NEWNAME[x]||x.replace(/_/g,' ')).reverse().join(', ');
let zoneList=null;
function zones(){
  if(!zoneList){
    let all=[];try{all=Intl.supportedValuesOf('timeZone')}catch{all=['America/Los_Angeles','America/New_York','America/Sao_Paulo','Europe/London','Europe/Copenhagen','Europe/Helsinki','Asia/Dubai','Asia/Kolkata','Asia/Bangkok','Asia/Singapore','Asia/Tokyo','Australia/Sydney']}
    const now=Date.now();
    zoneList=['UTC',...all.filter(z=>z.includes('/')&&!z.startsWith('Etc/'))].map(z=>({z,city:cityOf(z),min:offsetOf(z,now)})).sort((a,b)=>a.min-b.min||a.city.localeCompare(b.city));
  }
  return zoneList;
}

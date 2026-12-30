/* ---------- time zone ----------
   'auto' follows the phone. The zone rules come from the phone too, so this works offline. */
const COMMON=['UTC','America/Los_Angeles','America/New_York','America/Sao_Paulo','Europe/London','Europe/Copenhagen','Europe/Helsinki','Asia/Dubai','Asia/Kolkata','Asia/Bangkok','Asia/Singapore','Asia/Tokyo','Australia/Sydney'];
let zoneFor='auto',zoneFmt=null;
function useZone(){
  zoneFor=S.zone;zoneFmt=null;
  if(S.zone==='auto')return;
  try{zoneFmt=new Intl.DateTimeFormat('en-GB',{timeZone:S.zone,hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'})}
  catch{S.zone=zoneFor='auto'}   // this phone does not know that zone
}
function clockTime(sec){
  const d=new Date(sec*1000);
  if(zoneFor!==S.zone)useZone();
  if(!zoneFmt)return [d.getHours(),d.getMinutes(),d.getSeconds()];
  const p={};for(const x of zoneFmt.formatToParts(d))p[x.type]=+x.value;
  return [p.hour%24,p.minute,p.second];
}
const cityOf=z=>z==='UTC'?'UTC':z.split('/').slice(1).reverse().join(', ').replace(/_/g,' ');
function zoneNote(){
  const z=S.zone==='auto'?undefined:S.zone, f=new Intl.DateTimeFormat('en-GB',{timeZone:z,timeZoneName:'shortOffset'});
  const off=(f.formatToParts(new Date()).find(x=>x.type==='timeZoneName')||{}).value||'', here=f.resolvedOptions().timeZone||'UTC';
  return (S.zone==='auto'?'From this device: '+cityOf(here.includes('/')?here:'UTC'):cityOf(S.zone))+(off==='GMT'?', UTC+0':off?', '+off.replace('GMT','UTC'):'');
}
function fillZones(){
  let all=[];try{all=Intl.supportedValuesOf('timeZone')}catch{}
  const groups={Common:COMMON};
  for(const z of all)if(z.includes('/')&&!z.startsWith('Etc/'))(groups[z.split('/')[0]]||=[]).push(z);
  if(S.zone!=='auto'&&!COMMON.includes(S.zone)&&!all.includes(S.zone))groups.Common=[...COMMON,S.zone];
  $('zone').append(new Option('Automatic (from phone)','auto'));
  for(const [name,zones] of Object.entries(groups)){
    const g=document.createElement('optgroup');g.label=name;
    for(const z of name==='Common'?zones:zones.sort((a,b)=>cityOf(a).localeCompare(cityOf(b))))g.append(new Option(cityOf(z),z));
    $('zone').append(g);
  }
}


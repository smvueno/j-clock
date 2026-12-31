/* ---------- sharing and thanks ----------
   Friends share before midnight, right after they have seen the fireworks. Their link (site/newyear/) opens the clock
   as a real countdown with one button to the fireworks. After the real midnight there is only a thank you. */
const INVITE='https://smvueno.github.io/j-clock/newyear/', COFFEE='https://ko-fi.com/jensmadsen';
let tested=false;
const coffee=(cls='')=>`<a class="b ${cls}" href="${COFFEE}" target="_blank" rel="noopener">☕ ${esc(W.coffee)}</a>`;
const shareButton=cls=>`<button class="b big ${cls}" data-do="share"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M7 11H5v9h14v-9h-2"/></svg><span>${esc(W.together)}</span></button>`;
async function share(b){
  if(navigator.share)try{await navigator.share({text:W.invite,url:INVITE});return}catch(e){if(e.name==='AbortError')return}
  const all=W.invite+' '+INVITE;
  try{await navigator.clipboard.writeText(all)}
  catch{const t=document.createElement('textarea');t.value=all;document.body.append(t);t.select();document.execCommand('copy');t.remove()}
  b.lastElementChild.textContent=W.copied+' ✓';
}
/* the card at the bottom: 'invite' during a friend's countdown, 'thanks' after the real show */
function card(kind){
  const c=$('card');if(c.dataset.kind===(kind||''))return;
  c.dataset.kind=kind||'';c.hidden=!kind;
  c.innerHTML=kind==='invite'?`<p>${esc(W.untilny)}</p><button class="b big">${esc(W.see)} 🎆</button>`:kind==='thanks'?`<p>${esc(W.happy)} 🎆</p>${coffee()}`:'';
  if(kind==='invite')c.lastElementChild.onclick=()=>{endParty();startParty('test')};
}
function openInvite(){const s=season();if(s&&!s.past){startParty('button');card('invite')}}

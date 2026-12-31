/* ---------- sharing and thanks ----------
   Friends share before midnight, right after they have seen the fireworks. Their link (site/newyear/) opens the clock
   as a real countdown with one button to the fireworks. After the real midnight there is only a thank you. */
const INVITE='https://smvueno.github.io/j-clock/newyear/', COFFEE='https://ko-fi.com/jensmadsen';
// The same address as a QR code (error level M). Drawn once and kept here, so it needs no internet. New address = new code.
const QR={n:29,d:'M0 0h7v1h-7zM9 0h1v1h-1zM11 0h1v1h-1zM15 0h1v1h-1zM17 0h4v1h-4zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM9 1h2v1h-2zM13 1h3v1h-3zM18 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM10 2h3v1h-3zM14 2h1v1h-1zM17 2h3v1h-3zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM9 3h1v1h-1zM11 3h1v1h-1zM14 3h2v1h-2zM18 3h2v1h-2zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM9 4h2v1h-2zM12 4h1v1h-1zM15 4h4v1h-4zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM11 5h5v1h-5zM19 5h1v1h-1zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM10 7h2v1h-2zM14 7h1v1h-1zM17 7h2v1h-2zM20 7h1v1h-1zM0 8h1v1h-1zM3 8h1v1h-1zM5 8h2v1h-2zM8 8h1v1h-1zM10 8h7v1h-7zM20 8h2v1h-2zM23 8h1v1h-1zM0 9h1v1h-1zM2 9h3v1h-3zM7 9h3v1h-3zM11 9h1v1h-1zM13 9h1v1h-1zM16 9h1v1h-1zM20 9h3v1h-3zM25 9h1v1h-1zM28 9h1v1h-1zM0 10h1v1h-1zM4 10h1v1h-1zM6 10h1v1h-1zM10 10h2v1h-2zM13 10h1v1h-1zM16 10h2v1h-2zM19 10h3v1h-3zM23 10h5v1h-5zM0 11h1v1h-1zM3 11h1v1h-1zM7 11h1v1h-1zM10 11h2v1h-2zM13 11h1v1h-1zM16 11h1v1h-1zM18 11h3v1h-3zM23 11h1v1h-1zM26 11h2v1h-2zM0 12h3v1h-3zM5 12h3v1h-3zM11 12h1v1h-1zM13 12h1v1h-1zM15 12h9v1h-9zM25 12h1v1h-1zM27 12h2v1h-2zM1 13h1v1h-1zM3 13h1v1h-1zM7 13h3v1h-3zM12 13h1v1h-1zM16 13h1v1h-1zM19 13h3v1h-3zM2 14h2v1h-2zM6 14h2v1h-2zM10 14h2v1h-2zM21 14h1v1h-1zM23 14h1v1h-1zM25 14h4v1h-4zM5 15h1v1h-1zM8 15h3v1h-3zM13 15h2v1h-2zM17 15h6v1h-6zM25 15h1v1h-1zM27 15h1v1h-1zM1 16h1v1h-1zM6 16h1v1h-1zM8 16h2v1h-2zM11 16h2v1h-2zM15 16h1v1h-1zM17 16h1v1h-1zM19 16h1v1h-1zM21 16h1v1h-1zM23 16h1v1h-1zM27 16h1v1h-1zM1 17h1v1h-1zM4 17h2v1h-2zM8 17h2v1h-2zM13 17h1v1h-1zM16 17h2v1h-2zM21 17h3v1h-3zM25 17h1v1h-1zM28 17h1v1h-1zM0 18h1v1h-1zM2 18h1v1h-1zM4 18h1v1h-1zM6 18h1v1h-1zM8 18h1v1h-1zM11 18h1v1h-1zM13 18h2v1h-2zM17 18h2v1h-2zM21 18h1v1h-1zM23 18h2v1h-2zM27 18h2v1h-2zM5 19h1v1h-1zM7 19h3v1h-3zM16 19h2v1h-2zM24 19h1v1h-1zM27 19h2v1h-2zM0 20h1v1h-1zM2 20h1v1h-1zM4 20h5v1h-5zM12 20h2v1h-2zM16 20h1v1h-1zM18 20h7v1h-7zM26 20h1v1h-1zM8 21h1v1h-1zM16 21h1v1h-1zM19 21h2v1h-2zM24 21h1v1h-1zM26 21h3v1h-3zM0 22h7v1h-7zM10 22h1v1h-1zM12 22h1v1h-1zM16 22h1v1h-1zM20 22h1v1h-1zM22 22h1v1h-1zM24 22h1v1h-1zM27 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM8 23h2v1h-2zM11 23h1v1h-1zM13 23h1v1h-1zM16 23h1v1h-1zM18 23h1v1h-1zM20 23h1v1h-1zM24 23h5v1h-5zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM9 24h1v1h-1zM11 24h2v1h-2zM14 24h4v1h-4zM20 24h5v1h-5zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM8 25h2v1h-2zM17 25h1v1h-1zM19 25h9v1h-9zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM10 26h1v1h-1zM12 26h3v1h-3zM16 26h1v1h-1zM18 26h2v1h-2zM24 26h3v1h-3zM28 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM10 27h1v1h-1zM13 27h1v1h-1zM15 27h6v1h-6zM22 27h1v1h-1zM24 27h1v1h-1zM27 27h1v1h-1zM0 28h7v1h-7zM8 28h2v1h-2zM13 28h1v1h-1zM15 28h1v1h-1zM17 28h1v1h-1zM20 28h1v1h-1zM22 28h1v1h-1zM24 28h1v1h-1zM27 28h1v1h-1z'};
let tested=false;
const coffee=(cls='')=>`<a class="b ${cls}" href="${COFFEE}" target="_blank" rel="noopener">☕ ${esc(W.coffee)}</a>`;
const shareButton=cls=>`<button class="b big ${cls}" data-do="share"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M7 11H5v9h14v-9h-2"/></svg><span>${esc(W.together)}</span></button>`;
async function share(b){
  if(navigator.share)try{await navigator.share({text:W.invite,url:INVITE});count('share','shared');return}catch(e){if(e.name==='AbortError')return}
  const all=W.invite+' '+INVITE;
  try{await navigator.clipboard.writeText(all)}
  catch{const t=document.createElement('textarea');t.value=all;document.body.append(t);t.select();document.execCommand('copy');t.remove()}
  (b.lastElementChild||b).textContent=W.copied+' ✓';count('share','copied');
}
const qrIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.500v2.500M20 14v2M14 20h2M19 19.500h1v.500"/></svg>';
/* the code fills the screen for a friend's camera. A tap anywhere closes it. */
function openQR(){
  if(party&&party.kind==='test')endParty(false);
  const s=season(),on=s&&!s.past,m=4,n=QR.n+2*m;
  $('qr').innerHTML=`<svg viewBox="${-m} ${-m} ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR: ${INVITE}"><path fill="#fff" d="M${-m} ${-m}h${n}v${n}h${-n}z"/><path d="${QR.d}"/></svg>`
    +`<div><b>${on?esc(W.together)+' 🎆':'J-CLOCK'}</b><span dir="ltr">${INVITE.slice(8,-9)}</span>${on?`<button class="b d" id="qrS">${esc(W.share)}</button>`:''}</div><i class="pill" aria-hidden="true">✕</i>`;
  count('qr');$('qr').hidden=false;$('qr').focus();
  if(on)$('qrS').onclick=e=>{e.stopPropagation();share(e.currentTarget)};
}
const closeQR=()=>{$('qr').hidden=true;wake()};
$('qr').onclick=closeQR;$('qrB').onclick=openQR;
/* the card at the bottom: 'invite' during a friend's countdown, 'thanks' after the real show */
function card(kind){
  const c=$('card');if(c.dataset.kind===(kind||''))return;
  c.dataset.kind=kind||'';c.hidden=!kind;
  c.innerHTML=kind==='invite'?`<p>${esc(W.untilny)}</p><button class="b big">${esc(W.see)} 🎆</button>`:kind==='thanks'?`<p>${esc(W.happy)} 🎆</p>${coffee()}`:'';
  if(kind==='invite')c.lastElementChild.onclick=()=>startParty('test');
}
function openInvite(){const s=season();if(s&&!s.past){S.count=true;save();startParty('button');card('invite')}}

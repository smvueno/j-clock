/* ---------- start ---------- */
showInstall(canInstall);$('fsB').hidden=!fullOK();partyButton();setInterval(partyButton,60000);
new ResizeObserver(layout).observe(face);
layout();kick();awake();wake(installed()?2500:7000);
const friend=location.hash==='#newyear';
if(friend){try{history.replaceState(null,'',location.pathname)}catch{}openInvite()}
syncCount();startCounts(friend?'friend':'direct');

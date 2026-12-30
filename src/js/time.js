/* ---------- time ----------
   Sleep until just before the next second, then follow the display frame by frame and draw in
   the frame that reaches the glass closest to the true second. Read from the device clock every
   time, so nothing can drift. */
let shown=null,period=1000/60,last=0,timer=0,raf=0;
function frame(ts){
  raf=0;
  const gap=ts-last;last=ts;
  if(gap>3&&gap<40)period+=(gap-period)*.2;
  const onGlass=Date.now()+S.off-(performance.now()-ts)+period;
  const sec=Math.floor((onGlass+period/2)/1000);
  if(sec!==shown){
    const newMinute=shown!==null&&sec>shown&&sec-shown<3&&Math.floor(sec/60)!==Math.floor(shown/60);
    shown=sec;draw(sec);
    if(newMinute){if(S.flashOn)flash();if(S.shift){shiftStep++;layout()}}
    const wait=(sec+1)*1000-(Date.now()+S.off)-90;
    if(wait>0){timer=setTimeout(()=>{raf=requestAnimationFrame(frame)},wait);return}
  }
  raf=requestAnimationFrame(frame);
}
function kick(){clearTimeout(timer);cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)}
let fl;
function flash(){
  const T=+S.fade,hold=70;if(fl)fl.cancel();
  fl=$('flash').animate([{opacity:1,offset:0},{opacity:1,offset:hold/(T+hold),easing:'cubic-bezier(.2,.6,.3,1)'},{opacity:0,offset:1}],{duration:T+hold});
}


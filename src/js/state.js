const OPTS={
  color:[['#ffffff','White'],['#ffd9a0','Warm'],['#ffb000','Amber'],['#7cc4ff','Blue'],['#ff3b30','Red']],
  fit:[['fit','Natural'],['fill','Fill screen']],
  land:[['line','1 row'],['rows','3 rows']],
  turn:[['auto','Auto'],['side','Sideways']],
  hours:[['24','24 h'],['12','12 h']],
  fade:[['300','Quick'],['600','Normal'],['1200','Slow']]
};
const DEF={font:FONTS[0].id,color:'#ffffff',bright:100,fit:'fit',land:'line',turn:'auto',scale:85,hours:'24',flashOn:true,fade:'600',awake:true,shift:true,off:0,zone:'auto'};
const $=id=>document.getElementById(id), KEY='j-clock-2';
let S={...DEF};
try{S={...DEF,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const font=()=>FONTS.find(f=>f.id===S.font)||FONTS[0];


/* ---------- languages ----------
   src/lang/words.txt, picked from the phone's own language list. English when we don't have it. */
const LANG=(()=>{
  for(const want of navigator.languages||[navigator.language||'en']){
    const l=want.toLowerCase(), base=l.split('-')[0];
    if(base==='zh')return /hant|tw|hk|mo/.test(l)?'zh-Hant':'zh-Hans';
    const code={no:'nb',nn:'nb',iw:'he',in:'id'}[base]||base;
    if(WORDS[code])return code;
  }
  return 'en';
})();
const W=Object.fromEntries(WORDS.keys.map((k,i)=>[k,WORDS[LANG][i]]));
document.documentElement.lang=LANG;document.documentElement.dir=LANG==='ar'||LANG==='he'?'rtl':'ltr';
const unit=(n,u)=>{try{return new Intl.NumberFormat(LANG,{style:'unit',unit:u,unitDisplay:'short'}).format(n)}catch{return n+' '+u}};

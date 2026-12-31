(()=>{
 'use strict';
 const languages=['ja','en'],q=new URLSearchParams(location.search);let saved;try{saved=localStorage.getItem('koyamarium.home.language');}catch{}
 function render(lang,save=false){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-ja][data-en]').forEach(e=>e.textContent=e.dataset[lang]);
  document.querySelectorAll('[data-lang]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.lang===lang)));
  document.querySelectorAll('[data-screen]').forEach(img=>{img.src=`assets/screen-${img.dataset.screen}-${lang}.png`;img.alt=img.dataset[lang==='ja'?'altJa':'altEn'];});
  document.querySelector('.upcoming').href='/research/?lang='+lang+'#apps';
  document.querySelector('.site-name').href='/?lang='+lang;
  document.querySelector('[data-policy-link]').href=`privacy/?lang=${lang}`;
  const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url);
  document.title=lang==='ja'?'Science Puzzle Lab — 隙間の時間を科学で埋めよう | koyamarium':'Science Puzzle Lab — Fill your spare moments with science | koyamarium';
  if(save)try{localStorage.setItem('koyamarium.home.language',lang);}catch{}
 }
 render(languages.includes(q.get('lang'))?q.get('lang'):saved==='en'?'en':'ja');
 document.querySelector('.languages').hidden=false;
 document.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',()=>render(button.dataset.lang,true)));
})();

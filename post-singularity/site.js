(() => {
  'use strict';
  const copy = [...document.querySelectorAll('[data-en]')].map(el => ({el, ja:el.innerHTML, en:el.dataset.en}));
  const images=[...document.querySelectorAll('[data-alt-en]')].map(el=>({el,ja:el.alt,en:el.dataset.altEn}));
  const title={ja:'ポストシンギュラリティ | koyamarium',en:'Post Singularity | koyamarium'};
  const description={ja:'全人類がギュられていく世界で。AI化によって仕事と日々の選択が変わる過程を、一人の住民として体験するゲーム。Web試作・コンセプトペーパー・iPhone版の予告。',en:'Live through the automation of work and everyday decisions. An independent game in progress: browser prototype, concept paper and plans for iPhone.'};
  let saved;try{saved=localStorage.getItem('koyamarium.home.language');}catch{}
  function setLanguage(lang,save=false){
    document.documentElement.lang=lang;document.title=title[lang];
    document.querySelector('meta[name="description"]').content=description[lang];
    document.querySelector('meta[property="og:title"]').content=title[lang];
    document.querySelector('meta[property="og:description"]').content=description[lang];
    for(const c of copy){if(lang==='en')c.el.textContent=c.en;else c.el.innerHTML=c.ja;}
    document.querySelectorAll('iframe[data-youtube-video]').forEach(f=>{const id=lang==='en'?f.dataset.videoEn:f.dataset.videoJa;const u=new URL(f.src);if(u.pathname!=='/embed/'+id||u.searchParams.get('cc_lang_pref')!==lang){u.pathname='/embed/'+id;u.searchParams.set('hl',lang);u.searchParams.set('cc_lang_pref',lang);f.dataset.youtubeVideo=id;f.src=u.href;}});document.querySelectorAll('[data-video-link]').forEach(a=>{a.href='https://www.youtube.com/watch?v='+(lang==='en'?a.dataset.videoEn:a.dataset.videoJa);});document.querySelectorAll('[data-watch-other]').forEach(a=>{a.href='?lang='+(lang==='en'?'ja':'en')+'#watch';});
    for(const c of images)c.el.alt=c[lang];
    document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
    document.querySelectorAll('[data-language-link]').forEach(a=>{const u=new URL(a.getAttribute('href'),location.href);u.searchParams.set('lang',lang);a.href=u.pathname+u.search+u.hash;});
    document.querySelectorAll('[data-paper-link]').forEach(a=>{const hash=new URL(a.href).hash;a.href='/post-singularity/concept-paper/'+(lang==='en'?'en/':'')+'?lang='+lang+hash;});
    const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u);
    if(save)try{localStorage.setItem('koyamarium.home.language',lang);}catch{}
  }
  const requested=new URLSearchParams(location.search).get('lang');
  setLanguage(['ja','en'].includes(requested)?requested:saved==='en'?'en':'ja');
  document.querySelector('.language-switch').hidden=false;
  document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>setLanguage(b.dataset.lang,true)));
})();

(() => {
  'use strict';
  const current = document.documentElement.lang;
  const links = [...document.querySelectorAll('[data-paper-lang]')];
  const requested = new URLSearchParams(location.search).get('lang');
  if (['ja', 'en'].includes(requested) && requested !== current) {
    const link = links.find(a => a.dataset.paperLang === requested);
    if (link) { const target = new URL(link.href); target.hash = location.hash; location.replace(target); return; }
  }
  for (const link of links) {
    const target = new URL(link.href); target.hash = location.hash; link.href = target;
    link.addEventListener('click', () => { const currentTarget = new URL(link.href); currentTarget.hash = location.hash; link.href = currentTarget; try { localStorage.setItem('koyamarium.home.language', link.dataset.paperLang); } catch {} });
  }
  try { localStorage.setItem('koyamarium.home.language', current); } catch {}
})();

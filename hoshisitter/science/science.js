(() => {
  'use strict';
  const toggle = document.querySelector('#language');
  const query = document.querySelector('#resource-query');
  const kind = document.querySelector('#resource-kind');
  const form = document.querySelector('.resource-search');
  const reset = document.querySelector('#reset-search');
  const cards = [...document.querySelectorAll('[data-resource]')];
  const groups = [...document.querySelectorAll('.reference-group')];
  const english = () => new URLSearchParams(location.search).get('lang') === 'en';
  const normalize = value => value.normalize('NFKC').toLocaleLowerCase().trim();
  function filter() {
    const words = normalize(query.value).split(/\s+/).filter(Boolean);
    let count = 0;
    cards.forEach(card => {
      const haystack = normalize(card.dataset.search);
      card.hidden = !words.every(word => haystack.includes(word)) ||
        (kind.value !== 'all' && card.dataset.kind !== kind.value);
      if (!card.hidden) count++;
    });
    groups.forEach(group => { group.hidden = ![...group.querySelectorAll('[data-resource]')].some(card => !card.hidden); });
    document.querySelector('#result-count').textContent = english() ? `${count} resource${count === 1 ? '' : 's'}` : `${count}件`;
    document.querySelector('#no-results').hidden = count !== 0;
    reset.hidden = !query.value && kind.value === 'all';
  }
  function clear() { query.value = ''; kind.value = 'all'; filter(); }
  function render() {
    const language = english() ? 'en' : 'ja';
    document.documentElement.lang = language;
    document.querySelectorAll('[data-ja][data-en]').forEach(element => { element.textContent = element.dataset[language]; });
    document.querySelectorAll('[data-placeholder-ja]').forEach(element => { element.placeholder = language === 'ja' ? element.dataset.placeholderJa : element.dataset.placeholderEn; });
    document.querySelectorAll('[data-home-link]').forEach(link => {
      const url = new URL(link.getAttribute('href'), location.href);
      url.searchParams.set('lang', language); link.href = url.pathname + url.search + url.hash;
    });
    document.title = language === 'ja' ? 'ほしったーの資料室 | koyamarium' : 'HoshiSitter Resource Room | koyamarium';
    const description = language === 'ja'
      ? '星といのちの科学を、原典からたどる。NASA・NOAA・博物館・大学の資料と原著論文をまとめた、koyamariumのほしったー資料室です。'
      : 'Explore the science of worlds and life through official resources from NASA, NOAA, museums and universities, alongside original research papers. A HoshiSitter resource room by koyamarium.';
    document.querySelector('meta[name="description"]').content = description;
    document.querySelector('meta[property="og:title"]').content = document.title;
    document.querySelector('meta[property="og:description"]').content = description;
    toggle.textContent = language === 'ja' ? 'EN' : '日本語';
    toggle.lang = language === 'ja' ? 'en' : 'ja';
    toggle.setAttribute('aria-label', language === 'ja' ? 'Switch to English' : '日本語に切り替える');
    toggle.hidden = false; filter();
  }
  query.addEventListener('input', filter); kind.addEventListener('change', filter);
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', event => { event.preventDefault(); clear(); query.focus(); });
  document.querySelectorAll('.topics a,.starter-links a').forEach(link => link.addEventListener('click', clear));
  toggle.addEventListener('click', () => {
    const url = new URL(location.href); url.searchParams.set('lang', english() ? 'ja' : 'en');
    history.replaceState(null, '', url); render();
  });
  window.addEventListener('popstate', render); render();
})();

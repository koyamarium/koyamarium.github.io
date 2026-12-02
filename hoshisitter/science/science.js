(() => {
  'use strict';
  const toggle = document.querySelector('#language');
  const isEnglish = () => new URLSearchParams(location.search).get('lang') === 'en';
  function render() {
    const language = isEnglish() ? 'en' : 'ja';
    document.documentElement.lang = language;
    document.querySelectorAll('[data-ja][data-en]').forEach(element => {
      element.textContent = element.dataset[language];
    });
    document.querySelectorAll('[data-home-link]').forEach(link => {
      const url = new URL(link.getAttribute('href'), location.href);
      url.searchParams.set('lang', language);
      link.href = url.pathname + url.search;
    });
    document.title = language === 'ja'
      ? 'ほしったーの科学考証 — 宇宙といのちの参考資料'
      : 'The science behind HoshiSitter — Sources on worlds and life';
    const description = language === 'ja'
      ? 'ほしったーの絵本と世界づくりで参照した、NASA・NOAA・博物館・大学など9機関23件の科学資料。宇宙の誕生から海、生命、恐竜、人類まで。'
      : '23 science resources from NASA, NOAA, museums and universities consulted while creating HoshiSitter, from the universe and oceans to life, dinosaurs and human origins.';
    document.querySelector('meta[name="description"]').content = description;
    document.querySelector('meta[property="og:title"]').content = document.title;
    document.querySelector('meta[property="og:description"]').content = description;
    toggle.textContent = language === 'ja' ? 'EN' : '日本語';
    toggle.lang = language === 'ja' ? 'en' : 'ja';
    toggle.setAttribute('aria-label', language === 'ja' ? 'Switch to English' : '日本語に切り替える');
    toggle.hidden = false;
  }
  toggle.addEventListener('click', () => {
    const url = new URL(location.href);
    url.searchParams.set('lang', isEnglish() ? 'ja' : 'en');
    history.replaceState(null, '', url);
    render();
  });
  window.addEventListener('popstate', render);
  render();
})();

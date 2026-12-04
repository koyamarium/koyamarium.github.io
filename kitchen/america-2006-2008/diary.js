(() => {
  const title = {
    en: 'My American kitchen, 2006–2008 | A Little Japanese Kitchen',
    ja: 'アメリカで作った、いつものご飯。2006–2008 | A Little Japanese Kitchen'
  };
  const descriptions = {
    en: 'A photo diary of meals Hiroshi Koyama cooked while living in America, 2006–2008: curry, bento, noodles, and familiar Japanese dishes.',
    ja: '2006〜2008年、アメリカ在住中に小山洋が作った料理の写真日記。カレー、麺、お弁当、揚げ物など26枚の写真を紹介します。'
  };
  const links = [...document.querySelectorAll('[data-view]')];
  const viewer = document.querySelector('#diary-viewer');
  let current = 0;
  function showPhoto(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    const figure = link.closest('figure');
    viewer.dataset.photo = link.dataset.view;
    const image = viewer.querySelector('img');
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    viewer.querySelector('#viewer-title').textContent = figure.querySelector('h3').textContent;
    viewer.querySelector('[data-date]').textContent = figure.querySelector('time').textContent;
    viewer.querySelector('[data-count]').textContent = `${current + 1} / ${links.length}`;
  }
  function setLanguage(next) {
    document.documentElement.lang = next === 'en' ? 'en-US' : 'ja';
    document.title = title[next];
    document.querySelector('meta[name="description"]').content = descriptions[next];
    document.querySelector('meta[property="og:title"]').content = title[next];
    document.querySelector('meta[property="og:description"]').content = descriptions[next];
    document.querySelectorAll('[data-ja][data-en]').forEach(node => { node.textContent = node.dataset[next]; });
    document.querySelectorAll('[data-alt-ja]').forEach(node => { node.alt = node.dataset[next === 'ja' ? 'altJa' : 'altEn']; });
    links.forEach(link => { link.setAttribute('aria-label', link.closest('figure').querySelector('h3').textContent); });
    document.querySelectorAll('[data-lang]').forEach(button => { button.setAttribute('aria-pressed', String(button.dataset.lang === next)); });
    document.querySelectorAll('[data-language-link]').forEach(link => {
      const url = new URL(link.href);
      url.searchParams.set('lang', next);
      link.href = url;
    });
    const url = new URL(location.href);
    url.searchParams.set('lang', next);
    history.replaceState(null, '', url);
    if (viewer.open) showPhoto(current);
  }
  setLanguage(new URLSearchParams(location.search).get('lang') === 'ja' ? 'ja' : 'en');
  document.querySelector('.diary-languages').hidden = false;
  document.querySelectorAll('[data-lang]').forEach(button => button.addEventListener('click', () => setLanguage(button.dataset.lang)));
  if (!viewer.showModal) return;
  links.forEach((link, index) => link.addEventListener('click', event => {
    event.preventDefault();
    showPhoto(index);
    viewer.showModal();
  }));
  viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close());
  viewer.querySelector('[data-prev]').addEventListener('click', () => showPhoto(current - 1));
  viewer.querySelector('[data-next]').addEventListener('click', () => showPhoto(current + 1));
  viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); showPhoto(current - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); showPhoto(current + 1); }
  });
})();

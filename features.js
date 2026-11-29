(() => {
  'use strict';
  let language = 'ja';
  const supported = value => value === 'ja' || value === 'en';
  const originalTitle = document.title;
  function updateDemo() {
    const height = document.querySelector('#demo-height');
    const speed = document.querySelector('#demo-speed');
    if (!height || !speed) return;
    const h = Number(height.value), kmh = Number(speed.value), c = 299792458;
    const gravity = 9.80665 * h / c ** 2 * 86400 * 1e9;
    const motion = -((kmh / 3.6) ** 2) / (2 * c ** 2) * 86400 * 1e9;
    const net = gravity + motion;
    const format = value => `${Math.abs(value) < .005 ? '0.00' : (value > 0 ? '+' : '−') + Math.abs(value).toFixed(2)} ns`;
    document.querySelector('#demo-height-value').textContent = `${h.toLocaleString(language)} m`;
    document.querySelector('#demo-speed-value').textContent = `${kmh.toLocaleString(language)} km/h`;
    height.setAttribute('aria-valuetext', `${h.toLocaleString(language)} m`);
    speed.setAttribute('aria-valuetext', `${kmh.toLocaleString(language)} km/h`);
    document.querySelector('#demo-gravity').textContent = format(gravity);
    document.querySelector('#demo-motion').textContent = format(motion);
    document.querySelector('#demo-net').textContent = format(net);
    const direction = Math.abs(net) < .005 ? ['表示桁では、基準時計と同じ。', 'Equal to the reference at this display precision.'] : net > 0 ? ['基準時計より、多く時間が経過。', 'More time elapses than at the reference.'] : ['基準時計より、少なく時間が経過。', 'Less time elapses than at the reference.'];
    document.querySelector('#demo-direction').textContent = direction[language === 'en' ? 1 : 0];
    const presets = { ground:[0,0], tower:[100,0], flight:[10000,900] };
    document.querySelectorAll('[data-demo-preset]').forEach(button => {
      const [ph, ps] = presets[button.dataset.demoPreset];
      button.setAttribute('aria-pressed', String(h === ph && kmh === ps));
    });
  }
  function render(lang, save = false) {
    language = lang;
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-ja][data-en]').forEach(el => { el.textContent = el.dataset[lang]; });
    document.querySelectorAll('[data-feature-lang]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.featureLang === lang)));
    document.querySelectorAll('[data-feature-link]').forEach(link => {
      const url = new URL(link.getAttribute('href'), location.href);
      url.searchParams.set('lang', lang);
      link.href = url.pathname + url.search + url.hash;
      if (url.pathname === location.pathname) link.setAttribute('aria-current', 'page');
    });
    document.querySelectorAll('[data-image-ja]').forEach(img => {
      img.src = img.dataset[lang === 'en' ? 'imageEn' : 'imageJa'];
      if (lang === 'en') img.alt = img.src.includes('daily') ? 'Development demo: a 24-hour time-difference projection' : 'Development card showing a synthetic flight, not an actual trip';
      else img.alt = img.src.includes('daily') ? '現在の状態を24時間に換算した時間差のデモ画面' : '模擬フライトの相対論計算を示す結果カード';
    });
    document.title = lang === 'en' && document.body.classList.contains('novel-page') ? '科学がスポーツになる日 — Forthcoming Japanese novel | koyamarium' : originalTitle;
    const url = new URL(location.href); url.searchParams.set('lang', lang); history.replaceState(null, '', url);
    if (save) { try { localStorage.setItem('koyamarium.home.language', lang); } catch {} }
    updateDemo();
  }
  const requested = new URLSearchParams(location.search).get('lang');
  let saved; try { saved = localStorage.getItem('koyamarium.home.language'); } catch {}
  render(supported(requested) ? requested : saved === 'en' ? 'en' : 'ja');
  document.querySelector('.feature-language').hidden = false;
  document.querySelectorAll('[data-feature-lang]').forEach(button => button.addEventListener('click', () => render(button.dataset.featureLang, true)));
  for (const input of document.querySelectorAll('#demo-height, #demo-speed')) { input.disabled = false; input.addEventListener('input', updateDemo); }
  const presets = { ground:[0,0], tower:[100,0], flight:[10000,900] };
  document.querySelectorAll('[data-demo-preset]').forEach(button => { button.disabled = false; button.addEventListener('click', () => {
    const [h, s] = presets[button.dataset.demoPreset];
    document.querySelector('#demo-height').value = h;
    document.querySelector('#demo-speed').value = s;
    updateDemo();
  }); });
})();

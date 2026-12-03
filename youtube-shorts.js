(() => {
  'use strict';
  const players = [...document.querySelectorAll('[data-youtube-short]')];
  const language = () => document.documentElement.lang.toLowerCase().split('-')[0] === 'en' ? 'en' : 'ja';
  const title = player => player.dataset[language() === 'en' ? 'titleEn' : 'titleJa'];

  function translate() {
    document.querySelectorAll('[data-shorts-ja][data-shorts-en]').forEach(element => {
      element.textContent = element.dataset[language() === 'en' ? 'shortsEn' : 'shortsJa'];
    });
    players.forEach(player => {
      const button = player.querySelector('button');
      if (button) button.setAttribute('aria-label', `${language() === 'en' ? 'Play: ' : '再生：'}${title(player)}`);
      const frame = player.querySelector('iframe');
      if (frame) frame.title = title(player);
    });
  }

  players.forEach(player => {
    const id = player.dataset.youtubeShort;
    const fallback = player.querySelector('a');
    if (!/^[\w-]{11}$/.test(id) || !fallback) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = fallback.className;
    button.append(...fallback.childNodes);
    fallback.replaceWith(button);
    button.addEventListener('click', () => {
      const frame = document.createElement('iframe');
      const url = new URL(`https://www.youtube-nocookie.com/embed/${id}`);
      url.search = new URLSearchParams({ autoplay: '1', playsinline: '1', rel: '0', hl: language() });
      frame.src = url.href;
      frame.title = title(player);
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.tabIndex = 0;
      player.replaceChildren(frame);
      frame.focus();
    }, { once: true });
  });

  translate();
  new MutationObserver(translate).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();

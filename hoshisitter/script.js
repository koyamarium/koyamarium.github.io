(() => {
  'use strict';
  const english = {
    scienceTitle: 'Little worlds, told in picture books.',
    scienceDescription: 'Discover the picture books in development, from the first sea to life, and explore their science sources.',
    scienceRead: 'Explore the science sources', scienceReferences: 'Science & sources', pictureBooks: 'Picture books',

    otherPreviews: 'Also in the making', appsDirectory: 'Apps', privacyPolicy: 'Privacy policy',
    skip: 'Skip to content', navGrow: 'Raise a world', navSeasons: 'Make seasons', navStory: 'Our story', navFilm: 'Watch the film',
    eyebrow: 'A little universe, growing on your iPhone.', heroLine1: 'In your universe,', heroLine2: 'the very first life.',
    heroDescription: 'A little planet, with a name you chose.\nBring it water. Drop by now and then.\nOne day, life may begin in its ocean.',
    watch: 'A 24-second glimpse', how: 'How does it work?', development: 'In development · Free iPhone app planned · Date TBA', released: 'Available for iPhone', download: 'Download on the App Store',
    heroNote: 'Your first Earth takes ten real days.\nEven without care, its first life will arrive.', heroCaption: 'Growing a world of my own.', screenNote: 'Actual development screenshot', promise: 'A little care becomes a world’s history.',
    growLabel: '01 / YOUR VERY FIRST WORLD', growTitle: 'Every time you return,\na little more to discover.',
    growDescription: 'Give your newborn world a name.\nVolcanic gases become an atmosphere. Rain makes an ocean.\nYour world keeps growing while you are away.',
    growNote: 'These are guideposts for your first Earth. Caring for its water and atmosphere can change when earlier discoveries happen.',
    time1: 'First minute', time2: 'About day 2', time3: 'About day 4', time4: 'Day 10',
    stage1: 'A warm world, waiting for a name.', stage1Description: 'As the surface cools, you can bring water and help an atmosphere form.',
    stage2: 'Clouds gather. The first rain falls.', stage2Description: 'With enough air and water, a new kind of weather begins.',
    stage3: 'An ocean that could become a home.', stage3Description: 'Rain collects and seas spread. Watch for the smallest changes.',
    stage4: 'Hello, little life.', stage4Description: 'Meet the first microbes and make a card of your world.',
    seasonsLabel: '02 / A LITTLE MORE SCIENCE, A LITTLE MORE WONDER', seasonsTitle: 'A cute little planet.\nIts axis is yours to tilt.',
    seasonsDescription: 'Axial tilt. Orbital eccentricity.\nWhat seasons might a small change bring?\nForests and little creatures find their own ways to live.',
    modelLabel: 'A LITTLE MODEL OF THE SEASONS', orbitLabel: 'A changing distance. A tilted axis.', tryLabel: 'Try moving the sliders',
    gentle: 'Gentle', earth: 'Seasons', extreme: 'Contrasts', tiltLabel: 'Axial tilt', tiltDescription: 'Tilt brings opposite summers and winters to the hemispheres.',
    eccentricityLabel: 'Orbital eccentricity', eccentricityDescription: 'Stretch the orbit a little. The whole world receives a yearly rhythm of light.',
    modelNote: 'A small model to give you a feel for the game. Seasonal categories and life’s adaptations are simplified for play.',
    gentleName: 'A gentle world', gentleResult: 'A forest that stays green all year. Little residents might find a comfortable home here.',
    earthName: 'A world of seasons', lightName: 'A world of changing light', earthResult: 'Autumn leaves and a winter rest. Life might find a rhythm with the seasons.',
    extremeName: 'A world of strong contrasts', extremeResult: 'Sturdy trees and thick coats. Life might find a way to meet stronger contrasts.',
    worldsLabel: '03 / THE NEXT WORLD IS UP TO YOU', worldsTitle: 'A different world.\nA different way to live.',
    worldsDescription: 'After your first Earth, raise another world.\nWhere it forms, its water, its air, its seasons.\nShape the conditions and see what follows.',
    habitable: 'Too near or too far from its star, an ocean cannot last.\nAt the right distance, a little care can make a difference.',
    worldsNote: 'Fish, forests, dinosaurs and ice ages await in later chapters. Keep your world’s memories in its diary and album.',
    formationCaption: 'Where shall your world begin?', winterCaption: 'This world’s winter. This world’s life.',
    filmLabel: 'A LITTLE LOOK INTO OUR UNIVERSE', filmTitle: 'A little universe in 24 seconds.',
    filmDescription: 'Rain falls. An ocean forms. One day, life begins.\nTake a little look at a world in the making.',
    filmNote: 'Recorded from the Japanese interface of the app in development. The ten-day journey is shortened using test settings. 24 seconds, with original music. Sound plays only when you press play.', videoFallback: 'Open the video file',
    storyLabel: 'AN IDEA FROM UNDER THE COVERS.', storyTitle: 'What if our universe\nwere on someone’s desk?',
    storyDescription: 'As a child dreaming of becoming an astronomer, I wondered:\nperhaps our universe is a model someone is playing with.\n\nThat thought became a game about raising a little planet.\nNow, a universe of your own can fit in your hand.', author: 'Created by Hiroshi Koyama',
    faqTitle: 'Before you welcome a world.', faq1: 'Does the app need to stay open?', answer1: 'No. Time spent away is reflected when you return. Your first Earth welcomes life after ten real days, even without care.',
    faq2: 'Can I receive notifications?', answer2: 'If you enable them in settings, notes about clouds, rain, oceans, signs of life and the first life are predicted from current conditions. Notifications are optional. Focus and other iPhone settings can delay delivery.',
    faq3: 'Do I need to know a lot about science?', answer3: 'Start by naming your world, bringing it water and dropping by. When you feel curious, try its axis and orbit too. Dates, environments and adaptations are simplified for play.',
    faq4: 'Which devices can I play on?', answer4: 'In development for iPhone with iOS 18 or later. Japanese is the default, with optional English in settings. A free release is planned. The date and final details will be announced here.',
    closingEyebrow: 'A UNIVERSE IN THE PALM OF YOUR HAND.', closingTitle: 'What will be waiting\nwhen you return?', contact: 'Thoughts or questions? Get in touch', portfolio: 'Portfolio', rights: 'Rights & reuse', footerNote: 'Screenshots are from development. Features may change.'
  };
  Object.assign(english, {
    shareTitle: 'Pass a little world on.', shareIntro: 'Know someone who might love a little universe?',
    shareTags: '#HoshiSitter #PlanetGame #Space #IndieGame',
    shareDraft: 'Preview: read and copy the captions. Social sites are not opened yet.',
    shareClose: 'Close', shareCaption: 'Caption & hashtags', shareCopy: 'Copy caption',
    shareVideo: 'Save the 24-second film', sharePoster: 'Save the poster',
    shareMediaNote: 'Select the saved media in your post and paste the caption. The development film shortens ten days of growth.',
    shareReview: 'Review the content and publish the post yourself.'
  });
  const japanese = Object.fromEntries([...document.querySelectorAll('[data-i18n]')].map(el => [el.dataset.i18n, el.innerHTML]));
  Object.assign(japanese, {
    released: 'iPhoneで、星を育てよう。', gentleName: 'おだやかな星', gentleResult: '一年を通して葉が残る森。同じ場所で暮らす仲間たちが育つかも。',
    earthName: '四季のある星', lightName: '光がゆれる星', earthResult: '葉が色づき、寒い季節には冬ごもり。季節に合わせた暮らしが育つかも。',
    extremeName: '寒暖差の激しい星', extremeResult: '小ぶりで丈夫な木々と、厚い毛並みの仲間。寒暖差に合わせた姿が育つかも。'
  });
  const alt = {
    heroImage: ['地球の海に最初の生命が生まれた、ほしったーの実際の画面', 'An actual development screenshot of the first life in Earth’s ocean'],
    formationImage: ['原始惑星系円盤で、惑星が生まれる場所を選ぶ実際の画面', 'An actual development screenshot of choosing where a new planet forms'],
    winterImage: ['冬の森と、厚い毛並みの仲間たちの実際の画面', 'An actual development screenshot of a winter forest and its thick-coated residents']
  };
  const tilt = document.querySelector('#tilt');
  const eccentricity = document.querySelector('#eccentricity');
  const presets = { gentle: [5, .01], earth: [23.4, .0167], extreme: [45, .22] };
  let language = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ja';
  const t = key => language === 'en' ? english[key] : japanese[key];
  let appStoreUrl = null;
  try {
    const candidate = new URL(window.HOSHISITTER_RELEASE?.appStoreUrl || '');
    if (window.HOSHISITTER_RELEASE?.status === 'released' && candidate.protocol === 'https:' && candidate.hostname === 'apps.apple.com' && /\/id\d+/.test(candidate.pathname)) appStoreUrl = candidate.href;
  } catch { /* The development page intentionally has no download URL. */ }

  const publicUrl = document.querySelector('link[rel="canonical"]').href;
  const sharingEnabled = window.HOSHISITTER_RELEASE?.publicSharing === true;
  const shareDialog = document.querySelector('#share-dialog');
  const caption = document.querySelector('#share-caption');
  const platformNames = { x: 'X', threads: 'Threads', facebook: 'Facebook', instagram: 'Instagram' };
  let selectedPlatform = 'x';

  function updateShare() {
    const name = platformNames[selectedPlatform];
    const tags = language === 'ja'
      ? (selectedPlatform === 'threads' ? '#ほしったー' : selectedPlatform === 'instagram' ? '#ほしったー #育成ゲーム #宇宙 #個人開発' : '#ほしったー #育成ゲーム')
      : (selectedPlatform === 'threads' ? '#HoshiSitter' : selectedPlatform === 'instagram' ? '#HoshiSitter #PlanetGame #Space #IndieGame' : '#HoshiSitter #PlanetGame');
    const text = language === 'ja'
      ? 'あなたの宇宙に、最初のいのちを。\n雨が降り、海ができ、いつか生命が生まれる。\niPhone向け惑星育成ゲーム「ほしったー」。'
      : 'The very first life in your universe.\nRain, oceans, and one day, life.\nHoshiSitter, a planet-raising game for iPhone.';
    const status = window.HOSHISITTER_RELEASE?.status === 'released' ? '' : language === 'ja' ? '\n※開発中' : '\nIn development.';
    caption.value = `${text}${status}\n${publicUrl}\n${tags}`;
    document.querySelector('#share-dialog-title').textContent = language === 'ja' ? `${name}で紹介する` : `Share on ${name}`;
    const note = selectedPlatform === 'instagram'
      ? (language === 'ja' ? '宣伝文をコピーし、下の動画や画像を保存してInstagramに投稿できます。本文と素材は自動では渡されません。' : 'Copy the caption and save the media below for your Instagram post. They are not attached automatically.')
      : selectedPlatform === 'facebook'
        ? (language === 'ja' ? 'Facebookには紹介ページのリンクを渡します。宣伝文・ハッシュタグはコピーして貼り付けてください。' : 'Facebook receives the page link. Copy and paste the caption and hashtags yourself.')
        : (language === 'ja' ? '宣伝文とハッシュタグを入れた投稿画面を開きます。' : 'Open a composer with the caption and hashtags.');
    document.querySelector('#share-help').textContent = sharingEnabled ? note : `${language === 'ja' ? '公開準備中：投稿先は開きません。公開後の使い方：' : 'Unpublished preview: social sites will not open. Once published: '} ${note}`;
    document.querySelector('#share-draft').hidden = sharingEnabled;
    document.querySelector('#copy-feedback').textContent = '';
    document.querySelector('#share-media').hidden = selectedPlatform !== 'instagram';
    const launch = document.querySelector('#share-launch');
    launch.hidden = !sharingEnabled;
    launch.removeAttribute('href');
    launch.textContent = language === 'ja' ? `${name}を開く` : `Open ${name}`;
    if (sharingEnabled) {
      const target = new URL({ x: 'https://x.com/intent/tweet', threads: 'https://www.threads.com/intent/post', facebook: 'https://www.facebook.com/sharer/sharer.php', instagram: 'https://www.instagram.com/' }[selectedPlatform]);
      if (selectedPlatform === 'x' || selectedPlatform === 'threads') target.searchParams.set('text', caption.value);
      if (selectedPlatform === 'facebook') target.searchParams.set('u', publicUrl);
      launch.href = target.href;
    }
  }
  document.querySelectorAll('[data-share]').forEach(button => button.addEventListener('click', () => {
    selectedPlatform = button.dataset.share;
    updateShare();
    shareDialog.showModal();
  }));
  document.querySelector('#copy-caption').addEventListener('click', async () => {
    const content = caption.value;
    const lang = language;
    try {
      await navigator.clipboard.writeText(content);
      document.querySelector('#copy-feedback').textContent = lang === 'ja' ? 'コピーしました。投稿画面で貼り付けられます。' : 'Copied. Paste it into your post.';
    } catch {
      caption.focus(); caption.select();
      document.querySelector('#copy-feedback').textContent = lang === 'ja' ? '宣伝文を選択しました。長押し、または⌘C / Ctrl+Cでコピーしてください。' : 'Caption selected. Touch and hold, or press ⌘C / Ctrl+C to copy.';
    }
  });

  function updateModel() {
    const a = Number(tilt.value), e = Number(eccentricity.value);
    document.querySelector('#tilt-value').textContent = `${a.toFixed(1)}°`;
    document.querySelector('#eccentricity-value').textContent = e.toFixed(3);
    tilt.setAttribute('aria-valuetext', `${a.toFixed(1)}${language === 'ja' ? '度' : ' degrees'}`);
    eccentricity.setAttribute('aria-valuetext', e.toFixed(3));
    document.querySelector('#model-sun').setAttribute('transform', `translate(${220 - 145 * e} 150)`);
    document.querySelector('#orbit-path').setAttribute('ry', String(74 * Math.sqrt(1 - e * e)));
    document.querySelector('#model-axis').setAttribute('transform', `rotate(${a})`);
    const contrast = Math.sin(a * Math.PI / 180) * 1.5 + e * 2;
    const regime = contrast < .25 ? 'gentle' : contrast >= 1.35 ? 'extreme' : 'earth';
    document.querySelector('#regime-name').textContent = t(regime === 'earth' && a < 10 ? 'lightName' : `${regime}Name`);
    document.querySelector('#regime-description').textContent = t(`${regime}Result`);
    document.querySelectorAll('[data-preset]').forEach(button => {
      const [pa, pe] = presets[button.dataset.preset];
      button.setAttribute('aria-pressed', String(Math.abs(a - pa) < .001 && Math.abs(e - pe) < .00001));
    });
  }

  function translate() {
    document.documentElement.lang = language;
    document.querySelectorAll('[data-brand-name]').forEach(el => { el.textContent = language === 'ja' ? 'ほしったー' : 'HoshiSitter'; });
    document.querySelectorAll('.brand').forEach(el => { el.setAttribute('aria-label', language === 'ja' ? 'ほしったー ホーム' : 'HoshiSitter home'); });
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const value = t(el.dataset.i18n);
      if (value === undefined) return;
      // Translation content is maintained in this file, never visitor-supplied.
      if (language === 'ja') el.innerHTML = value;
      else {
        el.replaceChildren(...value.split('\n').flatMap((line, i) => i ? [document.createElement('br'), document.createTextNode(line)] : [document.createTextNode(line)]));
      }
    });
    document.querySelectorAll('[data-image-ja][data-image-en]').forEach(image => { image.src = image.dataset[language === 'en' ? 'imageEn' : 'imageJa']; });
    const video = document.querySelector('#teaser');
    video.poster = video.dataset[language === 'en' ? 'posterEn' : 'posterJa'];
    document.querySelectorAll('[data-alt]').forEach(el => { el.alt = alt[el.dataset.alt][language === 'ja' ? 0 : 1]; });
    const button = document.querySelector('#language');
    button.textContent = language === 'ja' ? 'EN' : '日本語';
    button.lang = language === 'ja' ? 'en' : 'ja';
    button.setAttribute('aria-label', language === 'ja' ? 'Switch to English' : '日本語に切り替える');
    document.querySelector('nav').setAttribute('aria-label', language === 'ja' ? 'ページ内メニュー' : 'On this page');
    document.querySelector('.presets').setAttribute('aria-label', language === 'ja' ? '季節の例' : 'Season examples');
    document.querySelector('#orbit-svg-title').textContent = language === 'ja' ? '恒星を焦点にした楕円軌道と、傾いた惑星の地軸の模式図' : 'Schematic of an orbit with the star at a focus, and a planet’s tilted axis';
    document.querySelector('#teaser').setAttribute('aria-label', language === 'ja' ? 'ほしったーの24秒の紹介動画' : 'A 24-second introduction to HoshiSitter');
    document.querySelector('meta[name="description"]').content = language === 'ja' ? 'iPhone向け惑星育成ゲーム「ほしったー」。無料配信予定。水と大気を届け、小さな星に最初の生命を。開発中。' : 'HoshiSitter: a planet-raising game for iPhone. A free release is planned. Bring water and air, and welcome the first life. In development.';
    document.title = language === 'ja' ? 'ほしったー — あなたの宇宙に、最初のいのちを。' : 'HoshiSitter — The very first life in your universe.';
    if (appStoreUrl) {
      document.querySelectorAll('[data-release-status]').forEach(el => { el.textContent = t('released'); });
      document.querySelectorAll('[data-app-store]').forEach(el => { el.href = appStoreUrl; el.hidden = false; });
    }
    document.querySelectorAll('[data-portfolio-link]').forEach(link => { const url = new URL(link.href); url.searchParams.set('lang', language); link.href = url.pathname + url.search + url.hash; });
    updateModel();
    updateShare();
  }
  document.querySelector('#language').addEventListener('click', () => {
    language = language === 'ja' ? 'en' : 'ja';
    const url = new URL(location.href);
    url.searchParams.set('lang', language);
    history.replaceState(null, '', url);
    translate();
  });
  for (const input of [tilt, eccentricity]) input.addEventListener('input', updateModel);
  document.querySelectorAll('[data-preset]').forEach(button => button.addEventListener('click', () => {
    const values = presets[button.dataset.preset];
    tilt.value = String(values[0]); eccentricity.value = String(values[1]); updateModel();
  }));
  translate();
})();

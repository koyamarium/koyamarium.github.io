(() => {
  'use strict';
  const english = {
  "book0": "Skip to content",
  "book1": "Synopsis",
  "book2": "Why this story",
  "book3": "The series",
  "book4": "Contact",
  "book5": "HoshiSitter picture books",
  "book6": "A bilingual picture-book series in development · Unpublished",
  "book7": "HoshiSitter and<br>the First Sea",
  "book8": "From an empty world<br>to the first small life.",
  "book9": "A little world asks “why?”<br>A story of the universe and life begins.",
  "book10": "Read the synopsis",
  "book11": "Story and concept: Hiroshi Koyama",
  "book12": "From the illustrations in development",
  "book13": "<span>Readers</span>Ages 5–9 and adults reading aloud",
  "book14": "<span>Book 1</span>Japanese and English illustrated review drafts",
  "book15": "<span>Publication</span>Ebook and print editions in preparation",
  "book16": "The first story",
  "book17": "An ocean at last.<br>But no one is there.",
  "book18": "In a little corner of the universe was a small planet with no sea and no living things. Its name was HoshiSitter. Over a very long time, clouds formed, rain fell and a blue ocean spread across the world.",
  "book19": "But the ocean stayed quiet.<br>“Once there is a sea, does life begin too?”",
  "book20": "One day, HoshiSitter meets a tiny living thing. No longer alone, the little planet begins to wonder about distant worlds. The story and a short science Q&amp;A explore the beginnings of oceans and life.",
  "book21": "Scenes from the story",
  "book22": "Illustration studies with the textures of watercolor and matte gouache.",
  "book23": "The joy of a new ocean, and the quiet that follows.",
  "book24": "Meeting life too small to see. The enlarged view is an imaginative illustration.",
  "book25": "It began with a universe<br>imagined under the covers.",
  "book26": "What if our universe were a model on a child’s desk?",
  "book27": "As a primary-school child dreaming of becoming an astronomer, I imagined this while lying under the covers. That thought is becoming a story about the universe and life, seen through the feelings of one small world.",
  "book28": "The story brings a planet’s expressions and conversations together with short science questions. It is an invitation for children and adults to enjoy asking “why?” together, including questions that have no answer yet.",
  "book29": "The planet’s face is a storytelling device. We distinguish established science, open research questions and imaginative choices as the books develop.",
  "book30": "Growing with life,<br>looking back at the universe.",
  "book31": "Four main stories, beginning with the first sea.<br>Titles are working titles.",
  "book32": "Main series · Book 2",
  "book33": "HoshiSitter and the Mysterious Green World",
  "book34": "Small green life in the sea reveals that living things can change the world they inhabit.",
  "book35": "Growing together",
  "book36": "Main series · Book 3",
  "book37": "HoshiSitter and the Dinosaurs",
  "book38": "Life with dinosaurs, a great impact, and the lives that remain in the quiet, seen through HoshiSitter’s feelings.",
  "book39": "Loss and connection",
  "book40": "Main series · Book 4",
  "book41": "HoshiSitter and the Child Who Looked Up",
  "book42": "A child looks up at the sky with a familiar question: could someone be living on another world?",
  "book43": "Looking back",
  "book44": "Design companion",
  "book45": "HoshiSitter: Faces, Colors, and Worlds",
  "book46": "Little eyes and mouths, colors and the texture of paper. Explore expression sheets and story pictures, then imagine a world of your own.",
  "book47": "Drawing and imagining",
  "book48": "The origins stories",
  "book49": "Where did<br>you come from?",
  "book50": "Travel back to the origins of HoshiSitter’s materials. Three stories lead to the beginning of the first book.",
  "book51": "HoshiSitter and the Beginning of the Universe",
  "book52": "From a hot, dense universe to the first shining stars: a journey long before HoshiSitter was born.",
  "book53": "HoshiSitter and the Cradle of Stars",
  "book54": "Materials made by stars return to space and become part of later generations.",
  "book55": "How HoshiSitter Was Born",
  "book56": "A cloud of gas and dust forms a young star and disk. A rocky planet grows, leading to the first sea.",
  "book57": "Production",
  "book58": "Nurturing the stories,<br>one book at a time.",
  "book59": "Japanese and English manuscripts, illustrations and review drafts are prepared for eight books: four main stories, three origins stories and one design companion. The Japanese text includes reading aids, and each book has a short Q&amp;A. Ebook readability and the print editions are being reviewed.",
  "book60": "The plan is to release the Japanese and English iPhone app first, followed around one month later by the first book in Japanese and English ebook and print editions. Publication dates, prices and final specifications are not yet set.",
  "book61": "The pictures shown are review illustrations created with AI. Text, art and structure may change during revision.",
  "book62": "Explore the iPhone game HoshiSitter, born from the same idea",
  "book63": "Science & sources",
  "book64": "What science lies<br>behind the picture?",
  "book65": "Explore 23 resources from nine institutions, including NASA, NOAA, museums and universities, consulted for the stories and illustrations. Discover the connection between scientific knowledge and artistic imagination.",
  "book66": "Explore the science sources",
  "book67": "Let’s talk<br>about this little world.",
  "book68": "For comments, publishing and project inquiries, or possible scientific collaboration, please contact the creator.",
  "book69": "Opens your email app with a subject about the HoshiSitter picture books.",
  "book70": "Creator’s public contact page",
  "book71": "Updated: December 2, 2026",
  "book72": "About the app",
  "book73": "Rights & reuse",
  "book74": "Story and concept: Hiroshi Koyama"
};
  const images = [["青緑の海と黄土色の陸を持つ、ほほえむほしったーの挿絵ラフ", "A smiling HoshiSitter with turquoise seas and ochre land, from an illustration study"], ["青い海ができたほしったーと、広く静かな宇宙を描いた場面", "HoshiSitter with a new blue ocean in a wide, quiet universe"], ["海の中の小さないのちを、拡大した窓で表した想像図", "An imaginative enlarged window showing tiny life in the ocean"]];
  const japanese = Object.fromEntries([...document.querySelectorAll('[data-book-i18n]')].map(el => [el.dataset.bookI18n, el.innerHTML]));
  const button = document.querySelector('#book-language');
  let language = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ja';
  function render() {
    document.documentElement.lang = language;
    document.querySelectorAll('[data-book-i18n]').forEach(el => {
      // Both versions are author-maintained HTML, never visitor-supplied.
      el.innerHTML = (language === 'en' ? english : japanese)[el.dataset.bookI18n];
    });
    document.querySelectorAll('[data-site-link]').forEach(link => {
      const url = new URL(link.getAttribute('href'), location.href);
      url.searchParams.set('lang', language);
      link.href = url.pathname + url.search + url.hash;
    });
    [...document.querySelectorAll('main img')].forEach((image,i) => { image.alt = images[i][language === 'en' ? 1 : 0]; });
    document.querySelector('header nav').setAttribute('aria-label', language === 'en' ? 'On this page' : 'ページ内メニュー');
    document.querySelector('.facts').setAttribute('aria-label', language === 'en' ? 'Book overview' : '作品の概要');
    document.querySelectorAll('.brand').forEach(el => el.setAttribute('aria-label', language === 'en' ? 'HoshiSitter picture books home' : 'ほしったーの宇宙えほん ホーム'));
    document.title = language === 'en' ? 'HoshiSitter picture books | Stories, science and a universe imagined' : 'ほしったーの宇宙えほん | 作品紹介と制作の原点';
    const description = language === 'en' ? 'A small world meets an ocean and the first life. Discover the unpublished HoshiSitter picture books, their origins, the eight-book series and science sources.' : 'ひとりぼっちの惑星が、海と小さないのちに出会う。制作中の絵本『ほしったーと はじめての海』のあらすじ、制作意図、続編・誕生編の構想とお問い合わせ先をご紹介します。';
    document.querySelector('meta[name="description"]').content = description;
    document.querySelector('meta[property="og:title"]').content = document.title;
    document.querySelector('meta[property="og:description"]').content = description;
    const subject = language === 'en' ? 'About the HoshiSitter picture books' : 'ほしったーの宇宙えほんについて';
    document.querySelector('.contact-email').href = 'mailto:koyamarium@gmail.com?subject=' + encodeURIComponent(subject);
    button.textContent = language === 'en' ? '日本語' : 'EN';
    button.lang = language === 'en' ? 'ja' : 'en';
    button.setAttribute('aria-label', language === 'en' ? '日本語に切り替える' : 'Switch to English');
    button.hidden = false;
  }
  button.addEventListener('click', () => {
    language = language === 'en' ? 'ja' : 'en';
    const url = new URL(location.href); url.searchParams.set('lang', language);
    history.replaceState(null, '', url); render();
  });
  window.addEventListener('popstate', () => {
    language = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ja'; render();
  });
  render();
})();

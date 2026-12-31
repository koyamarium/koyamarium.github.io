// Only presentation changes with language. The simulation and its save key stay shared.
const english = {
  musicWarning: 'Auto BGM plays sound when you press Play. Please check your volume.',
  musicPanelLabel: 'Auto BGM controls', musicClose: 'Close the music controls',
  musicNext: 'Next track', musicMood: 'Mood', musicVolume: 'Volume',
  musicPiano: 'Quiet piano', musicAmbient: 'Ambient', musicJazz: 'Cafe jazz', musicBossa: 'Bossa nova', musicWaltz: 'Cafe waltz', musicAuto: 'Auto mix',
  musicAbout: 'Player & details', musicNote: 'In embedded browsers, press Stop before changing tabs. Timbre data:',
  musicPlay: '▶ Play', musicStop: '■ Stop', musicWait: 'Please wait…',
  musicPlayLabel: 'Play Auto BGM', musicStopLabel: 'Stop Auto BGM',
  musicPlaying: 'Composing', musicStopped: 'Stopped', musicReady: 'A little quiet piano, when you are ready.',
  musicError: 'Could not start the music. Please try again.', musicUnsupported: 'Music is unavailable in this browser.',
  musicOpenPlaying: 'Auto BGM controls (playing)', musicOpenStopped: 'Auto BGM controls (off)', musicTrack: 'Track {value}',
  pageTitle: 'The Living Pond | koyamarium',
  pageDescription: 'Swim, feed, and begin again. A quiet artificial-life pond by koyamarium, for your phone or computer.',
  ogDescription: 'One small, living world. Watch tiny creatures swim, feed, and pass life to the next generation.',
  brandNote: 'Between science and everyday life.',
  mechanism: 'How it works <span aria-hidden="true">↗</span>',
  heading: 'One small, living world.',
  introduction: 'Swim, feed, and begin again.<br> A quiet glimpse into the lives of tiny creatures.',
  pondLabel: 'Artificial-life pond',
  canvasLabel: 'Artificial-life pond. Select a creature to observe it. Click the water or use the food button to add food. When focused, press Enter to select a creature or Space to pause or resume.',
  canvasFallback: 'This pond needs JavaScript and a browser that supports Canvas.',
  specimenLabel: 'Observe the selected creature',
  closeSpecimen: 'Close the field note',
  generationLabel: 'Generation', ageLabel: 'Age', stateLabel: 'Activity', energyLabel: 'Energy',
  waterHint: 'Tap a creature to take a closer look.',
  noScript: 'Please enable JavaScript to bring the pond to life.',
  grazer: 'Midoriko', hunter: 'Akane',
  chartLabel: 'Recent population history',
  feed: 'A pinch of food', observe: 'Observe a creature <span aria-hidden="true">↗</span>',
  speedTitle: 'Change the speed of pond time',
  aboutTitle: 'How this little world works',
  aboutLife: 'Midoriko graze on food in the water; Akane chase Midoriko. With enough energy, they divide and leave offspring with slightly different sizes and swimming speeds. At the end of a life, nutrients return to the pond.',
  aboutDay: 'A day lasts four minutes of pond time. Less natural food appears at night. Tap the water to add food. If populations fall low, dormant eggs bring new life, so the pond keeps changing even after a quiet spell.',
  aboutModel: 'This is an artificial-life experiment built from simple rules, rather than a reproduction of a real ecosystem. Time passes only while the pond is visible; hidden tabs rest. The state is saved in this browser, and time stands still while the page is closed. Each browser has its own pond.',
  aboutLink: 'Explore the calculations behind swimming, energy, and division →',
  silent: 'Add Auto BGM, or enjoy the pond in silence.', rights: 'Rights & reuse',
  running: 'Life goes on in the pond', paused: 'Pond time is paused',
  pause: 'Pause', resume: 'Resume', immersive: 'Just the pond', exitImmersive: 'Back to the page',
  saveInitial: 'This browser will remember your pond.',
  saveActive: 'Your pond is being saved in this browser.',
  saveUnavailable: 'Saving is unavailable. This pond lasts while the page stays open.',
  saveWelcome: 'Welcome back. Your pond continues where you left it.',
  morning: 'Morning light', midday: 'Midday water', evening: 'Dusk', night: 'Quiet night', dawn: 'Before dawn',
  thought0: 'There is no hurry.\nLet the pond keep its own time.',
  thought1: 'Even the smallest swimmer\nhas somewhere to go.',
  thought2: 'It may look familiar.\nIt is already a different pond.',
  thought3: 'Light shifts. Life goes on.\nQuiet moments belong here, too.',
  predatorNote: 'A tiny predator', grazerNote: 'A little grazing cell',
  generation: 'Gen {value}', seconds: '{value} s',
  returned: 'Returned', fleeing: 'Fleeing', content: 'Well fed', hungry: 'Hungry', foraging: 'Foraging', drifting: 'Drifting',
  deathHint: 'This life has returned to the pond as nutrients. Try observing another creature.',
  predatorHint: 'This little swimmer chases Midoriko.', grazerHint: 'Those pale specks of light are its food.',
  fedPaused: 'Food added. Press Resume to let them find it.',
  fed: 'A pinch of food. Who will find it first?', full: 'There is plenty of food. Let us wait a little.',
  eggGrazer: 'Midoriko have hatched from dormant eggs.', eggHunter: 'An Akane has hatched from a dormant egg.',
  newPond: 'Start a new pond', confirmNewPond: 'Replace this pond? Press again to confirm.',
  newPondToast: 'The first day of a new pond begins.', pauseToast: 'The pond is paused. Press Resume to begin.',
  speedLabel: 'Pond time: {value}×. Press for {next}×.',
};

const japanese = {
  musicPlay: '▶ 再生する', musicStop: '■ 停止する', musicWait: 'お待ちください…',
  musicPlayLabel: 'Auto BGMを再生する', musicStopLabel: 'Auto BGMを停止する',
  musicPlaying: '自動作曲中', musicStopped: '停止中', musicReady: '静かなピアノで、ひと息。',
  musicError: '再生できませんでした。もう一度お試しください。', musicUnsupported: 'このブラウザでは音楽を再生できません。',
  musicOpenPlaying: 'Auto BGMの操作（再生中）', musicOpenStopped: 'Auto BGMの操作（停止中）', musicTrack: '曲 {value}',
  grazer: 'ミドリコ', hunter: 'アカネ', running: '池は生きています', paused: '池の時間を止めています',
  pause: '一時停止', resume: '再開する', immersive: '池だけ眺める', exitImmersive: 'もとの眺めへ',
  saveInitial: 'このブラウザに、池の続きを記録します。', saveActive: 'このブラウザに、池の続きを記録しています。',
  saveUnavailable: '保存できないため、この池は開いている間だけ続きます。', saveWelcome: 'おかえりなさい。前回の池の続きです。',
  morning: '朝の光', midday: '昼の水面', evening: '夕暮れ', night: '静かな夜', dawn: '夜明け前',
  thought0: '急がなくていい。\nここでは、池の時間が流れています。',
  thought1: '小さな泳ぎにも、\nそれぞれの行き先がある。',
  thought2: '同じように見えて、\nさっきとは少し違う池。',
  thought3: '光が移り、命が巡る。\n何も起きない時間も、池の一部。',
  predatorNote: '小さな捕食者', grazerNote: '餌を探す、草食の細胞', generation: '{value} 代目', seconds: '{value} 秒',
  returned: '池へ還る', fleeing: '逃げている', content: '満ち足りて', hungry: 'お腹がすいた', foraging: '餌を探して', drifting: 'ゆらゆら',
  deathHint: 'この命は、池の栄養になりました。別の生き物を選んでみてください。',
  predatorHint: 'ミドリコを追いかけて泳ぎます。', grazerHint: '淡い光の粒が、この子のごはんです。',
  fedPaused: '餌を落としました。再開すると食べに来ます。', fed: '餌をひとつまみ。誰が見つけるかな。', full: '餌は十分にあります。少し待ってみましょう。',
  eggGrazer: '休眠卵から、ミドリコが生まれました。', eggHunter: '休眠卵から、アカネが生まれました。',
  newPond: '新しい池をつくる', confirmNewPond: '今の池を置き換えます。もう一度押して作成',
  newPondToast: '新しい池の、一日目が始まります。', pauseToast: '池の時間は止まっています。「再開する」で始まります。',
  speedLabel: '時間の速さ：{value}倍。押すと{next}倍',
};

const originals = new Map();
for (const node of document.querySelectorAll('[data-l10n],[data-l10n-aria],[data-l10n-title],[data-l10n-content]')) {
  originals.set(node, { html: node.innerHTML, aria: node.getAttribute('aria-label'), title: node.getAttribute('title'), content: node.getAttribute('content') });
}
let language = 'ja';
export const getLanguage = () => language;
export function t(key, variables = {}) {
  let value = (language === 'en' ? english : japanese)[key];
  if (value === undefined) throw new Error(`Missing ${language} pond translation: ${key}`);
  for (const [name, replacement] of Object.entries(variables)) value = value.replaceAll(`{${name}}`, String(replacement));
  return value;
}
function setLanguage(next, remember = false) {
  language = next === 'en' ? 'en' : 'ja';
  document.documentElement.lang = language;
  for (const [node, original] of originals) {
    for (const [data, attribute, originalKey] of [['l10n', null, 'html'], ['l10nAria', 'aria-label', 'aria'], ['l10nTitle', 'title', 'title'], ['l10nContent', 'content', 'content']]) {
      const key = node.dataset[data];
      if (!key) continue;
      if (!(key in english)) throw new Error(`Missing English pond translation: ${key}`);
      const value = language === 'en' ? english[key] : original[originalKey];
      if (attribute) node.setAttribute(attribute, value); else node.innerHTML = value;
    }
  }
  for (const button of document.querySelectorAll('[data-pond-language]')) button.setAttribute('aria-pressed', String(button.dataset.pondLanguage === language));
  document.querySelector('.pond-languages').hidden = false;
  document.querySelector('[data-pond-guide]').href = language === 'en' ? '/pond/how-it-works/en/' : '/pond/how-it-works/';
  document.querySelector('[data-pond-guide-body]').href = language === 'en' ? '/pond/how-it-works/en/' : '/pond/how-it-works/';
  const musicLink = document.getElementById('music-about');
  if (musicLink) musicLink.href = language === 'en' ? '/bgm/en/' : '/bgm/';
  document.querySelector('.brand').href = `/?lang=${language}`;
  const url = new URL(location.href); url.searchParams.set('lang', language); history.replaceState(null, '', url);
  if (remember) { try { localStorage.setItem('koyamarium.pond.language', language); } catch { /* Optional preference. */ } }
  window.dispatchEvent(new Event('pond-languagechange'));
}
for (const button of document.querySelectorAll('[data-pond-language]')) button.addEventListener('click', () => setLanguage(button.dataset.pondLanguage, true));
let preferred;
try { preferred = localStorage.getItem('koyamarium.pond.language') || localStorage.getItem('koyamarium.home.language'); } catch { /* Use the explicit URL or Japanese. */ }
const requested = new URLSearchParams(location.search).get('lang');
setLanguage(['ja', 'en'].includes(requested) ? requested : preferred);

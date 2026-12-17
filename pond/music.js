import { t, getLanguage } from './language.mjs?v=20261217-music-notice';

// Use the existing Auto BGM controls and engine; music never changes pond state.
const $ = id => document.getElementById(id);
function initialize() {
  const open = $('music-open'), panel = $('pond-music'), play = $('play');
  const supported = !!(window.AudioContext || window.webkitAudioContext) && typeof play.onclick === 'function';
  let failed = false, playingHadFocus = false;
  try {
    const preferences = JSON.parse(localStorage.getItem('koyamarium.pond.music') || 'null');
    if (preferences && Number.isFinite(preferences.volume) && preferences.volume >= 0 && preferences.volume <= 100) $('volume').value = preferences.volume;
    if (preferences && [...$('style').options].some(option => option.value === preferences.style)) $('style').value = preferences.style;
  } catch { /* Optional settings; a new page always starts with the music off. */ }
  $('volume').oninput?.();

  function refresh() {
    const playing = document.body.classList.contains('on'), busy = play.disabled && supported;
    if (busy || playing) failed = false;
    else if (/^(再生エラー：|Playback error:)/.test($('status').textContent)) failed = true;
    play.textContent = t(busy ? 'musicWait' : playing ? 'musicStop' : 'musicPlay');
    play.setAttribute('aria-pressed', String(playing));
    play.setAttribute('aria-label', t(playing ? 'musicStopLabel' : 'musicPlayLabel'));
    play.setAttribute('aria-busy', String(busy));
    if (!supported && !play.disabled) play.disabled = true;
    $('status').textContent = t(!supported ? 'musicUnsupported' : failed ? 'musicError' : busy ? 'musicWait' : playing ? 'musicPlaying' : 'musicStopped');
    $('music-state').textContent = playing ? 'ON' : 'OFF';
    open.setAttribute('aria-label', t(playing ? 'musicOpenPlaying' : 'musicOpenStopped'));
    open.classList.toggle('music-playing', playing);
    const track = $('track'), match = track.textContent.match(/^(?:Track|曲)\s*(\d+)\s*·\s*(.*)$/);
    const name = match ? `${t('musicTrack', { value: match[1] })} · ${match[2]}` : t('musicReady');
    if (track.textContent !== name) track.textContent = name;
    track.title = name;
    $('music-about').href = getLanguage() === 'en' ? '/bgm/en/' : '/bgm/';
    if (playing && document.hasFocus()) playingHadFocus = true;
    if (!playing && !busy) playingHadFocus = false;
    // A tab can be hidden while the engine is still loading its piano data.
    if (document.hidden && (playing || busy)) queueMicrotask(stopMusic);
  }
  function close(returnFocus = false) {
    panel.hidden = true;
    open.setAttribute('aria-expanded', 'false');
    $('pond').classList.remove('music-is-open');
    if (returnFocus) open.focus({ preventScroll: true });
  }
  open.addEventListener('click', () => {
    if (!panel.hidden) { close(); return; }
    panel.hidden = false;
    open.setAttribute('aria-expanded', 'true');
    $('pond').classList.add('music-is-open');
    play.focus({ preventScroll: true });
  });
  $('music-close').addEventListener('click', () => close(true));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || panel.hidden) return;
    event.preventDefault(); event.stopImmediatePropagation(); close(true);
  }, true);
  document.addEventListener('pointerdown', event => {
    if (!panel.hidden && !panel.contains(event.target) && !open.contains(event.target)) close();
  });
  function remember() {
    try { localStorage.setItem('koyamarium.pond.music', JSON.stringify({ volume: Number($('volume').value), style: $('style').value })); } catch { /* Audio still works without storage. */ }
  }
  $('volume').addEventListener('input', remember);
  $('style').addEventListener('change', remember);
  new MutationObserver(refresh).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(refresh).observe(play, { attributes: true, attributeFilter: ['disabled'] });
  new MutationObserver(refresh).observe($('track'), { childList: true, characterData: true, subtree: true });
  function stopMusic() {
    document.dispatchEvent(new Event('auto-bgm-stop'));
    refresh();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopMusic(); else refresh(); });
  window.addEventListener('blur', stopMusic);
  window.addEventListener('pagehide', stopMusic);
  // Embedded browsers can keep document.visibilityState visible in background tabs.
  // Stop before following a link, including a link that opens a new tab.
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (link && !link.getAttribute('href').startsWith('#')) stopMusic();
  }, true);
  setInterval(() => { if (playingHadFocus && !document.hasFocus()) stopMusic(); }, 300);
  window.addEventListener('pond-languagechange', refresh);
  open.hidden = false;
  refresh();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true });
else initialize();

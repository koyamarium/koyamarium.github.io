import { Ecosystem, WIDTH, HEIGHT, DAY } from './ecosystem.mjs';
import { t } from './language.mjs?v=20261217-music-notice';

const $ = id => document.getElementById(id);
const canvas = $('water');
const ctx = canvas.getContext('2d', { alpha: false });
const pond = $('pond');
const STORAGE = 'koyamarium.pond.v1';
const TAU = Math.PI * 2;
let world, restored = false, storageAvailable = true;
try {
  const saved = localStorage.getItem(STORAGE);
  if (saved && saved.length < 250000) world = Ecosystem.restore(JSON.parse(saved));
  restored = !!world;
} catch { storageAvailable = false; }
world ||= new Ecosystem();

let width = 1, height = 1, scale = 1, pixelRatio = 1;
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
try {
  // An explicit choice to play takes precedence over the first-visit default.
  const motion = localStorage.getItem(`${STORAGE}.motion`);
  if (motion === 'play') paused = false;
  if (motion === 'pause') paused = true;
} catch { /* The pond still works without storage. */ }
let speed = 1, selected = null, selectedMemory = null;
let lastFrame = 0, accumulator = 0, uiClock = 0, saveClock = 0;
let visualTime = 0, toastUntil = 0, lastFeed = -Infinity;
let toastKey = null, saveKey = restored ? 'saveWelcome' : storageAvailable ? 'saveInitial' : 'saveUnavailable';
const ripples = [], motes = [], plants = [];
let decorativeSeed = 3187;
function random() { decorativeSeed = (Math.imul(decorativeSeed, 1664525) + 1013904223) >>> 0; return decorativeSeed / 4294967296; }
for (let i = 0; i < 100; i++) motes.push({ x: random(), y: random(), r: .4 + random() * 1.1, p: random() * TAU, speed: .2 + random() * .5 });
for (let i = 0; i < 32; i++) {
  const side = i % 3;
  plants.push({ x: side === 0 ? random() * .18 : side === 1 ? .84 + random() * .16 : random(), y: side === 2 ? .94 + random() * .08 : random(), angle: random() * TAU, length: 24 + random() * 68, leaves: 3 + Math.floor(random() * 4), p: random() * TAU });
}
const background = document.createElement('canvas');
const bg = background.getContext('2d');
const px = x => x / WIDTH * width;
const py = y => y / HEIGHT * height;

function prepareBackground() {
  background.width = Math.ceil(width * pixelRatio);
  background.height = Math.ceil(height * pixelRatio);
  bg.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  bg.fillStyle = '#0a292b'; bg.fillRect(0, 0, width, height);
  const pool = bg.createRadialGradient(width * .43, height * .48, 0, width * .43, height * .48, width * .7);
  pool.addColorStop(0, '#204638'); pool.addColorStop(.45, '#123b32'); pool.addColorStop(1, '#061f26');
  bg.fillStyle = pool; bg.fillRect(0, 0, width, height);
  const light = bg.createRadialGradient(width * .18, height * -.2, 0, width * .18, height * -.2, height * 1.15);
  light.addColorStop(0, '#acbc7230'); light.addColorStop(.5, '#7ca06d0b'); light.addColorStop(1, '#7ca06d00');
  bg.fillStyle = light; bg.fillRect(0, 0, width, height);
  let noise = 749;
  for (let i = 0; i < Math.min(5000, width * height / 120); i++) {
    noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0; const x = noise / 4294967296 * width;
    noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0; const y = noise / 4294967296 * height;
    bg.fillStyle = i % 2 ? '#a4b68c08' : '#001c1c12'; bg.fillRect(x, y, 1, 1);
  }
}
function resize() {
  const rect = pond.getBoundingClientRect();
  width = rect.width; height = rect.height;
  pixelRatio = Math.min(devicePixelRatio || 1, 2);
  scale = Math.max(.66, Math.min(1.25, Math.sqrt(width * height / (WIDTH * HEIGHT))));
  canvas.width = Math.round(width * pixelRatio); canvas.height = Math.round(height * pixelRatio);
  prepareBackground();
  render();
}
new ResizeObserver(resize).observe(pond);

function drawPlant(p, time) {
  ctx.save();
  ctx.translate(p.x * width, p.y * height);
  ctx.rotate(p.angle + Math.sin(time * .13 + p.p) * .045);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#7d9c5430'; ctx.lineWidth = .8;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(8, -p.length * .5, 0, -p.length); ctx.stroke();
  for (let i = 0; i < p.leaves; i++) {
    const y = -p.length * (i + .5) / p.leaves;
    const size = (1 - i / p.leaves * .55) * 18;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(3, y);
      ctx.bezierCurveTo(side * size * .9, y + 4, side * size * 1.7, y - size * .4, side * size * 1.2, y - size * .85);
      ctx.bezierCurveTo(side * size * .25, y - size, 0, y - 4, 3, y);
      ctx.fillStyle = `rgba(100, 135, 73, ${.07 + i / p.leaves * .045})`; ctx.fill();
      ctx.strokeStyle = '#87a46713'; ctx.lineWidth = .6; ctx.stroke();
    }
  }
  ctx.restore();
}

function drawAnimal(a, time) {
  const hunter = a.kind === 'hunter';
  const juvenile = Math.min(1, .58 + a.age / 52);
  const size = (hunter ? 11.5 : 8.8) * a.size * juvenile * scale;
  const pulse = Math.sin(time * (hunter ? 5 : 3.5) + a.id);
  const hue = (hunter ? 35 : 95) + a.hue;
  const x = px(a.x), y = py(a.y);
  if (selected === a.id) {
    ctx.beginPath(); ctx.arc(x, y, size + 11, 0, TAU);
    ctx.strokeStyle = '#e0e6bd80'; ctx.lineWidth = .75; ctx.setLineDash([2, 5]); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x + size + 17, y); ctx.lineTo(x + size + 24, y); ctx.moveTo(x, y - size - 17); ctx.lineTo(x, y - size - 24); ctx.stroke();
  }
  ctx.save(); ctx.translate(x, y);
  // Account for the viewport's coordinate mapping when orienting each body.
  ctx.rotate(Math.atan2(Math.sin(a.angle) * height / HEIGHT, Math.cos(a.angle) * width / WIDTH));
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 2.9);
  glow.addColorStop(0, `hsla(${hue}, 64%, 65%, ${hunter ? .075 : .08})`); glow.addColorStop(1, `hsla(${hue}, 64%, 65%, 0)`);
  ctx.fillStyle = glow; ctx.fillRect(-size * 3, -size * 3, size * 6, size * 6);
  // Two hair-thin flagella, animated by the same swimming cycle as the body.
  ctx.strokeStyle = `hsla(${hue}, 39%, 73%, .35)`; ctx.lineWidth = .65;
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(-size * .7, side * size * .2);
    ctx.bezierCurveTo(-size * 1.5, side * size * .4 + pulse * size * .6, -size * 2.1, side * size * .6 - pulse * size * .4, -size * 2.8, side * size * .3 + pulse * size * .4); ctx.stroke();
  }
  ctx.beginPath();
  const elongation = hunter ? 1.4 : 1.15;
  for (let i = 0; i <= 28; i++) {
    const t = i / 28 * TAU;
    const wobble = 1 + Math.sin(t * 3 + time * 2 + a.id) * .055 + pulse * .025;
    const bx = Math.cos(t) * size * elongation * wobble;
    const by = Math.sin(t) * size * .76 * (1 + Math.cos(t) * .17) * wobble;
    if (!i) ctx.moveTo(bx, by); else ctx.lineTo(bx, by);
  }
  const membrane = ctx.createRadialGradient(size * .1, -size * .2, 0, 0, 0, size * 1.4);
  membrane.addColorStop(0, `hsla(${hue}, 40%, 69%, .29)`);
  membrane.addColorStop(.72, `hsla(${hue}, 46%, 57%, .17)`);
  membrane.addColorStop(1, `hsla(${hue}, 58%, 76%, .4)`);
  ctx.fillStyle = membrane; ctx.fill();
  ctx.strokeStyle = `hsla(${hue}, 42%, 76%, .6)`; ctx.lineWidth = .8; ctx.stroke();
  // A nucleus and food vacuoles make these feel like cells, not particles.
  ctx.beginPath(); ctx.ellipse(size * .2, 0, size * .32, size * .29, .3, 0, TAU);
  ctx.fillStyle = `hsla(${hue}, 44%, 76%, .46)`; ctx.fill();
  ctx.beginPath(); ctx.arc(size * .24, -size * .045, size * .105, 0, TAU);
  ctx.fillStyle = `hsla(${hue}, 27%, 89%, .72)`; ctx.fill();
  const spots = Math.min(4, Math.ceil(a.energy / 14));
  for (let j = 0; j < spots; j++) {
    const t = j * 2.399 + a.id;
    ctx.beginPath(); ctx.arc(Math.cos(t) * size * .65, Math.sin(t) * size * .44, size * .11, 0, TAU);
    ctx.fillStyle = `hsla(${hue}, 48%, 69%, .5)`; ctx.fill();
  }
  if (hunter) {
    ctx.strokeStyle = `hsla(${hue}, 62%, 78%, .55)`;
    ctx.beginPath(); ctx.moveTo(size * 1.3, -size * .18); ctx.lineTo(size * 1.65, 0); ctx.lineTo(size * 1.3, size * .18); ctx.stroke();
  }
  ctx.restore();
}

function render() {
  if (!ctx) return;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.drawImage(background, 0, 0, width, height);
  const time = visualTime;
  for (const p of plants) drawPlant(p, time);
  // Barely visible moving contours suggest water and a sloping pond floor.
  for (let n = 0; n < 9; n++) {
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const x = i / 40 * width;
      const y = height * (.1 + n * .11) + Math.sin(i * .15 + n * .84 + time * .045) * 28 + Math.cos(i * .29 - n + time * .025) * 12;
      if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#9eb38507'; ctx.lineWidth = 1; ctx.stroke();
  }
  for (const m of motes) {
    const x = ((m.x * width + time * m.speed * 1.2) % (width + 10)) - 5;
    const y = m.y * height + Math.sin(time * .12 + m.p) * 8;
    ctx.beginPath(); ctx.arc(x, y, m.r * scale, 0, TAU);
    ctx.fillStyle = `rgba(196, 208, 157, ${.07 + (Math.sin(time * .4 + m.p) + 1) * .035})`; ctx.fill();
  }
  for (const f of world.food) {
    const x = px(f.x), y = py(f.y), r = (1.5 + Math.sin(time * 1.1 + f.phase) * .3) * scale;
    ctx.beginPath(); ctx.arc(x, y, r * 3, 0, TAU); ctx.fillStyle = '#b9d98908'; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = f.value === 10 ? '#d4d99ba0' : '#a6c17a75'; ctx.fill();
    ctx.fillStyle = '#dde9b640'; ctx.fillRect(x - .3, y - .3, .6, .6);
  }
  for (const a of world.animals) if (a.kind === 'grazer') drawAnimal(a, time);
  for (const a of world.animals) if (a.kind === 'hunter') drawAnimal(a, time);
  for (let i = ripples.length - 1; i >= 0; i--) {
    const r = ripples[i], age = time - r.time;
    if (age > 2.7) { ripples.splice(i, 1); continue; }
    for (let j = 0; j < 2; j++) {
      const radius = age * 31 - j * 14;
      if (radius <= 0) continue;
      ctx.beginPath(); ctx.ellipse(px(r.x), py(r.y), radius, radius * .58, -.15, 0, TAU);
      ctx.strokeStyle = `rgba(213, 221, 170, ${Math.max(0, (1 - age / 2.7) * .25)})`; ctx.lineWidth = .7; ctx.stroke();
    }
  }
  // The world's day changes the water, while retaining legibility at night.
  ctx.fillStyle = `rgba(2, 13, 29, ${(1 - world.light) * .29})`; ctx.fillRect(0, 0, width, height);
  const vignette = ctx.createRadialGradient(width * .5, height * .5, Math.min(width, height) * .18, width * .5, height * .5, Math.max(width, height) * .62);
  vignette.addColorStop(0, '#00141800'); vignette.addColorStop(1, '#00141865');
  ctx.fillStyle = vignette; ctx.fillRect(0, 0, width, height);
}

function toast(key) {
  toastKey = key;
  $('toast').textContent = t(key); $('toast').classList.add('visible'); toastUntil = performance.now() + 3500;
}
function save() {
  try {
    localStorage.setItem(STORAGE, JSON.stringify(world.snapshot()));
    storageAvailable = true;
    saveKey = 'saveActive'; $('save-status').textContent = t(saveKey);
  } catch {
    storageAvailable = false;
    saveKey = 'saveUnavailable'; $('save-status').textContent = t(saveKey);
  }
}
function phase() {
  const p = (world.time % DAY) / DAY;
  if (p < .19) return t('morning');
  if (p < .4) return t('midday');
  if (p < .56) return t('evening');
  if (p < .88) return t('night');
  return t('dawn');
}
function updateUI() {
  const c = world.counts;
  $('grazer-count').textContent = c.grazer;
  $('hunter-count').textContent = c.hunter;
  $('day').textContent = `DAY ${String(Math.floor(world.time / DAY) + 1).padStart(2, '0')}`;
  $('phase').textContent = phase();
  const h = world.history;
  const max = Math.max(50, ...h.map(p => p[1]));
  for (const [id, series] of [['grazer-line', 1], ['hunter-line', 2]]) {
    $(id).setAttribute('d', h.map((p, i) => `${i ? 'L' : 'M'}${(i / Math.max(1, h.length - 1) * 118 + 1).toFixed(1)},${(26 - p[series] / max * 24).toFixed(1)}`).join(' '));
  }
  if (selected !== null) updateSpecimen();
  if (world.events.length) {
    const event = world.events.shift();
    toast(event.includes('アカネ') ? 'eggHunter' : 'eggGrazer');
  }
  $('pond-thought').textContent = t(`thought${Math.floor(world.time / 65) % 4}`);
  $('pond-thought').style.whiteSpace = 'pre-line';
}
function choose(a) {
  if (!a) return;
  selected = a.id; selectedMemory = { kind: a.kind, generation: a.generation };
  $('specimen').hidden = false; $('scene-caption').hidden = true;
  updateSpecimen(); render();
}
function updateSpecimen() {
  const a = world.animals.find(a => a.id === selected);
  const hunter = (a || selectedMemory).kind === 'hunter';
  $('specimen-name').textContent = t(hunter ? 'hunter' : 'grazer');
  $('specimen-name').style.color = hunter ? '#dec39a' : '#d2dfbd';
  $('specimen-id').textContent = `${t(hunter ? 'predatorNote' : 'grazerNote')} / No. ${String(selected).padStart(4, '0')}`;
  $('specimen-generation').textContent = t('generation', { value: a ? a.generation : selectedMemory.generation });
  $('specimen-age').textContent = a ? t('seconds', { value: Math.floor(a.age) }) : '—';
  $('specimen-state').textContent = t(!a ? 'returned' : a.fleeing ? 'fleeing' : a.energy > (hunter ? 57 : 38) ? 'content' : a.energy < 13 ? 'hungry' : a.target ? 'foraging' : 'drifting');
  $('specimen-energy').style.width = a ? `${Math.min(100, a.energy / (hunter ? 70 : 47) * 100)}%` : '0%';
  $('specimen-hint').textContent = t(!a ? 'deathHint' : hunter ? 'predatorHint' : 'grazerHint');
}
function closeSpecimen() {
  selected = null; selectedMemory = null;
  $('specimen').hidden = true; $('scene-caption').hidden = false; render();
}
function feed(x = WIDTH * (.4 + Math.random() * .2), y = HEIGHT * (.35 + Math.random() * .2)) {
  if (performance.now() - lastFeed < 550) return;
  lastFeed = performance.now();
  const n = world.feed(x, y);
  if (n) {
    ripples.push({ x, y, time: visualTime });
    toast(paused ? 'fedPaused' : 'fed');
  } else toast('full');
  render();
}
canvas.addEventListener('click', event => {
  const r = canvas.getBoundingClientRect(), x = event.clientX - r.left, y = event.clientY - r.top;
  let nearest = null, distance = (24 * scale) ** 2;
  for (const a of world.animals) {
    const d = (px(a.x) - x) ** 2 + (py(a.y) - y) ** 2;
    if (d < distance) { nearest = a; distance = d; }
  }
  if (nearest) choose(nearest); else feed(x / width * WIDTH, y / height * HEIGHT);
});
canvas.addEventListener('keydown', event => {
  if (event.key === 'Enter') { event.preventDefault(); observe(); }
  if (event.key === ' ') { event.preventDefault(); togglePause(); }
});
function observe() {
  const candidates = world.animals.filter(a => a.kind === 'grazer' && a.id !== selected);
  choose(candidates[Math.floor(Math.random() * candidates.length)] || world.animals[0]);
}
function paintPause() {
  pond.classList.toggle('is-paused', paused);
  $('pause').setAttribute('aria-pressed', String(paused));
  $('pause-label').textContent = t(paused ? 'resume' : 'pause');
  $('pause-symbol').textContent = paused ? '▷' : 'Ⅱ';
  $('running-label').textContent = t(paused ? 'paused' : 'running');
}
function togglePause() {
  paused = !paused; accumulator = 0; paintPause();
  try { localStorage.setItem(`${STORAGE}.motion`, paused ? 'pause' : 'play'); } catch { /* Optional preference. */ }
}
$('feed').addEventListener('click', () => feed());
$('pause').addEventListener('click', togglePause);
$('speed').addEventListener('click', () => {
  speed = speed === 1 ? 3 : speed === 3 ? 10 : 1;
  $('speed').textContent = `${speed}×`;
  $('speed').setAttribute('aria-label', t('speedLabel', { value: speed, next: speed === 1 ? 3 : speed === 3 ? 10 : 1 }));
});
$('close-specimen').addEventListener('click', closeSpecimen);
$('observe').addEventListener('click', observe);
$('immersive').addEventListener('click', () => {
  const immersive = pond.classList.toggle('immersive');
  $('immersive').setAttribute('aria-pressed', String(immersive));
  $('immersive-label').textContent = t(immersive ? 'exitImmersive' : 'immersive');
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (pond.classList.contains('immersive')) $('immersive').click();
  else closeSpecimen();
});
let resetArmed = false, resetTimer;
$('new-pond').addEventListener('click', () => {
  if (!resetArmed) {
    resetArmed = true; $('new-pond').textContent = t('confirmNewPond');
    resetTimer = setTimeout(() => { resetArmed = false; $('new-pond').textContent = t('newPond'); }, 6000);
    return;
  }
  clearTimeout(resetTimer); resetArmed = false;
  world = new Ecosystem(); closeSpecimen(); ripples.length = 0; accumulator = 0;
  $('new-pond').textContent = t('newPond'); save(); updateUI(); render(); toast('newPondToast');
});
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); lastFrame = 0; accumulator = 0; });
window.addEventListener('pagehide', save);

function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) { lastFrame = 0; return; }
  // Thirty drawings per second are enough for this quiet pond, also on phones.
  if (lastFrame && now - lastFrame < 1000 / 30 - .5) return;
  const delta = lastFrame ? Math.min((now - lastFrame) / 1000, .1) : 0;
  lastFrame = now;
  if (!paused) {
    visualTime += delta;
    accumulator += delta * speed;
    const dt = 1 / 30;
    let steps = 0;
    while (accumulator >= dt && steps < 32) { world.step(dt); accumulator -= dt; steps++; }
    // Keep overload bounded instead of trying to recover minutes of lost frames.
    if (steps === 32) accumulator = 0;
  }
  uiClock += delta; saveClock += delta;
  if (uiClock > .4) { updateUI(); uiClock = 0; }
  if (saveClock > 12) { save(); saveClock = 0; }
  if (toastUntil && now > toastUntil) { $('toast').classList.remove('visible'); toastUntil = 0; }
  if (!paused) render();
}
function refreshLanguage() {
  paintPause(); updateUI();
  $('save-status').textContent = t(saveKey);
  $('new-pond').textContent = t(resetArmed ? 'confirmNewPond' : 'newPond');
  $('speed').setAttribute('aria-label', t('speedLabel', { value: speed, next: speed === 1 ? 3 : speed === 3 ? 10 : 1 }));
  $('immersive-label').textContent = t(pond.classList.contains('immersive') ? 'exitImmersive' : 'immersive');
  if (toastKey) $('toast').textContent = t(toastKey);
}
window.addEventListener('pond-languagechange', refreshLanguage);
refreshLanguage();
if (paused) toast('pauseToast');
requestAnimationFrame(frame);

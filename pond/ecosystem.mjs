// A small, deterministic world. Simulation time is independent of drawing speed.
export const WIDTH = 1200;
export const HEIGHT = 760;
export const DAY = 240;
export const MAX_ANIMALS = 190;
export const MAX_FOOD = 360;
const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const distance2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

export function metabolicCost(kind, speed, size) {
  return (kind === 'hunter' ? .24 : .14) * (speed / 20) ** .55 * size;
}

export class Ecosystem {
  constructor(seed = Date.now()) {
    this.rng = (seed >>> 0) || 1;
    this.time = 0;
    this.nextId = 1;
    this.animals = [];
    this.food = [];
    this.history = [];
    this.births = 0;
    this.events = [];
    this.foodClock = 0;
    this.eggClock = 0;
    this.historyClock = 0;
    for (let i = 0; i < 190; i++) this.addFood();
    for (let i = 0; i < 66; i++) this.spawn('grazer');
    for (let i = 0; i < 7; i++) this.spawn('hunter');
    this.sample();
  }
  random() {
    let x = this.rng;
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    this.rng = x >>> 0;
    return this.rng / 4294967296;
  }
  between(a, b) { return a + this.random() * (b - a); }
  get light() { return .5 + .5 * Math.sin(this.time / DAY * TAU + .4); }
  get foodRate() { return 1.05 + this.light * 1.8; }
  get counts() {
    let grazer = 0, hunter = 0;
    for (const a of this.animals) a.kind === 'grazer' ? grazer++ : hunter++;
    return { grazer, hunter };
  }
  spawn(kind, parent = null) {
    if (this.animals.length >= MAX_ANIMALS) return null;
    const hunter = kind === 'hunter';
    const a = {
      id: this.nextId++, kind,
      x: parent ? clamp(parent.x + this.between(-12, 12), 26, WIDTH - 26) : this.between(45, WIDTH - 45),
      y: parent ? clamp(parent.y + this.between(-12, 12), 26, HEIGHT - 26) : this.between(45, HEIGHT - 45),
      angle: this.between(0, TAU),
      energy: parent ? parent.energy * .46 : this.between(hunter ? 30 : 19, hunter ? 47 : 32),
      age: parent ? 0 : this.between(0, 75),
      generation: parent ? parent.generation + 1 : 1,
      size: parent ? clamp(parent.size * this.between(.96, 1.04), .75, 1.3) : this.between(.85, 1.15),
      speed: parent ? clamp(parent.speed * this.between(.96, 1.04), 12, 36) : this.between(hunter ? 22 : 15, hunter ? 30 : 24),
      hue: parent ? clamp(parent.hue + this.between(-2, 2), -18, 18) : this.between(-8, 8),
      lifespan: parent ? clamp(parent.lifespan * this.between(.97, 1.03), 220, 650) : this.between(hunter ? 420 : 280, hunter ? 580 : 420),
      turn: this.between(-1, 1), brain: this.between(0, .4), target: null, fleeing: false,
    };
    if (parent) { parent.energy *= .46; parent.angle += .45; this.births++; }
    this.animals.push(a);
    return a;
  }
  addFood(x = this.between(24, WIDTH - 24), y = this.between(24, HEIGHT - 24), rich = false) {
    if (this.food.length >= MAX_FOOD) return false;
    this.food.push({ id: this.nextId++, x: clamp(x, 18, WIDTH - 18), y: clamp(y, 18, HEIGHT - 18), value: rich ? 10 : 8, phase: this.between(0, TAU) });
    return true;
  }
  feed(x = WIDTH / 2, y = HEIGHT / 2) {
    let added = 0;
    for (let i = 0; i < 16; i++) {
      const angle = this.between(0, TAU), r = this.between(4, 65);
      if (this.addFood(x + Math.cos(angle) * r, y + Math.sin(angle) * r, true)) added++;
    }
    return added;
  }
  think(a) {
    a.fleeing = false;
    a.target = null;
    let best = 175 ** 2;
    if (a.kind === 'grazer') {
      for (const b of this.animals) {
        if (b.kind !== 'hunter' || b.energy > 62) continue;
        const d = distance2(a, b);
        if (d < 66 ** 2) {
          a.target = { x: a.x + (a.x - b.x) * 3, y: a.y + (a.y - b.y) * 3 };
          a.fleeing = true;
          return;
        }
      }
      for (const f of this.food) {
        const d = distance2(a, f);
        if (d < best) { best = d; a.target = f; }
      }
    } else if (a.energy < 62) {
      for (const b of this.animals) {
        if (b.kind !== 'grazer' || b.energy <= 0) continue;
        const d = distance2(a, b);
        if (d < best) { best = d; a.target = b; }
      }
    }
    a.turn = this.between(-1.2, 1.2);
  }
  step(dt) {
    // The caller supplies fixed short steps; large gaps never fast-forward a pond.
    if (!Number.isFinite(dt) || dt <= 0) return;
    dt = Math.min(dt, .1);
    this.time += dt;
    this.foodClock += dt * this.foodRate;
    while (this.foodClock >= 1) {
      this.foodClock--;
      if (this.food.length < 230) this.addFood();
    }
    const newborns = [];
    for (const a of this.animals) {
      if (a.energy <= 0) continue;
      a.age += dt;
      a.energy -= dt * metabolicCost(a.kind, a.speed, a.size);
      a.brain -= dt;
      if (a.brain <= 0) { this.think(a); a.brain = this.between(.25, .55); }
      let desired = a.angle + a.turn * .6;
      if (a.target) desired = Math.atan2(a.target.y - a.y, a.target.x - a.x);
      const edge = 65;
      let bx = 0, by = 0;
      if (a.x < edge) bx += (edge - a.x) / edge * 2.4;
      if (a.x > WIDTH - edge) bx -= (a.x - WIDTH + edge) / edge * 2.4;
      if (a.y < edge) by += (edge - a.y) / edge * 2.4;
      if (a.y > HEIGHT - edge) by -= (a.y - HEIGHT + edge) / edge * 2.4;
      desired = Math.atan2(Math.sin(desired) + by, Math.cos(desired) + bx);
      const turn = Math.atan2(Math.sin(desired - a.angle), Math.cos(desired - a.angle));
      a.angle += clamp(turn, -2.8 * dt, 2.8 * dt);
      const speed = a.speed * (a.fleeing ? 1.38 : 1) * (.86 + .14 * Math.sin(this.time * 3 + a.id));
      a.x = clamp(a.x + Math.cos(a.angle) * speed * dt, 15, WIDTH - 15);
      a.y = clamp(a.y + Math.sin(a.angle) * speed * dt, 15, HEIGHT - 15);
      if (a.target && !a.fleeing && distance2(a, a.target) < (a.kind === 'hunter' ? 13 : 10) ** 2) {
        if (a.kind === 'grazer') {
          const i = this.food.indexOf(a.target);
          if (i !== -1) { a.energy = Math.min(65, a.energy + a.target.value); this.food.splice(i, 1); }
        } else if (a.target.energy > 0) {
          a.target.energy = 0;
          a.energy = Math.min(86, a.energy + 23);
        }
        a.target = null; a.brain = 0;
      }
      if (a.energy > (a.kind === 'hunter' ? 68 : 46) && a.age > 24) newborns.push(a);
      if (a.age > a.lifespan) a.energy = 0;
    }
    const dead = this.animals.filter(a => a.energy <= 0);
    for (const a of dead) { this.addFood(a.x, a.y); this.addFood(a.x + 5, a.y - 4); }
    this.animals = this.animals.filter(a => a.energy > 0);
    const counts = this.counts;
    for (const parent of newborns) {
      if (parent.energy <= 0) continue;
      const cap = parent.kind === 'hunter' ? 19 : 168;
      if (counts[parent.kind] >= cap) continue;
      if (this.spawn(parent.kind, parent)) counts[parent.kind]++;
    }
    // A visible, documented dormant egg bank prevents permanent empty worlds.
    this.eggClock += dt;
    if (this.eggClock >= 22) {
      this.eggClock = 0;
      if (counts.grazer < 14) {
        for (let i = 0; i < 6; i++) this.spawn('grazer');
        this.events.push('休眠卵から、ミドリコが生まれました。');
      }
      if (counts.hunter < 2 && counts.grazer > 34) {
        this.spawn('hunter');
        this.events.push('休眠卵から、アカネが生まれました。');
      }
    }
    if (this.events.length > 4) this.events.shift();
    this.historyClock += dt;
    if (this.historyClock >= 3) { this.historyClock %= 3; this.sample(); }
  }
  sample() {
    this.history.push([this.time, this.counts.grazer, this.counts.hunter]);
    if (this.history.length > 80) this.history.shift();
  }
  snapshot() {
    return { version: 1, rng: this.rng, time: this.time, nextId: this.nextId, births: this.births,
      foodClock: this.foodClock, eggClock: this.eggClock, historyClock: this.historyClock,
      animals: this.animals.map(({ target, ...a }) => a), food: this.food, history: this.history };
  }
  static restore(s) {
    const bounded = (n, lo, hi) => typeof n === 'number' && Number.isFinite(n) && n >= lo && n <= hi;
    if (!s || s.version !== 1 || !bounded(s.time, 0, 1e12) || !Number.isInteger(s.rng) || !bounded(s.rng, 1, 0xffffffff) || !Number.isSafeInteger(s.nextId) || s.nextId < 1 || !bounded(s.births, 0, 1e12)) return null;
    if (!Array.isArray(s.animals) || s.animals.length > MAX_ANIMALS || !Array.isArray(s.food) || s.food.length > MAX_FOOD || !Array.isArray(s.history) || s.history.length > 80) return null;
    if (!bounded(s.foodClock, 0, 1) || !bounded(s.eggClock, 0, 22) || !bounded(s.historyClock, 0, 3)) return null;
    const ids = new Set();
    for (const item of [...s.animals, ...s.food]) {
      if (!item || !Number.isSafeInteger(item.id) || item.id < 1 || item.id >= s.nextId || ids.has(item.id) || !bounded(item.x, 0, WIDTH) || !bounded(item.y, 0, HEIGHT)) return null;
      ids.add(item.id);
    }
    for (const a of s.animals) {
      if (!['grazer', 'hunter'].includes(a.kind) || !bounded(a.energy, .000001, 90) || !bounded(a.age, 0, 700) || !Number.isInteger(a.generation) || !bounded(a.generation, 1, 1e9) || !bounded(a.size, .7, 1.4) || !bounded(a.speed, 10, 40) || !bounded(a.hue, -20, 20) || !bounded(a.lifespan, 200, 700) || !bounded(a.angle, -1e12, 1e12) || !bounded(a.turn, -2, 2) || !bounded(a.brain, -.1, 1)) return null;
    }
    if (s.food.some(f => !bounded(f.value, 1, 10) || !bounded(f.phase, 0, TAU))) return null;
    if (s.history.some(h => !Array.isArray(h) || h.length !== 3 || !bounded(h[0], 0, s.time) || !bounded(h[1], 0, MAX_ANIMALS) || !bounded(h[2], 0, MAX_ANIMALS))) return null;
    const world = Object.create(Ecosystem.prototype);
    Object.assign(world, s, { events: [], animals: s.animals.map(a => ({ ...a, target: null, brain: 0 })), food: s.food.map(f => ({ ...f })), history: s.history.map(h => [...h]) });
    return world;
  }
}

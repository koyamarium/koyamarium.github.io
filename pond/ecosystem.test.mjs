import test from 'node:test';
import assert from 'node:assert/strict';
import { Ecosystem, WIDTH, HEIGHT, MAX_ANIMALS, MAX_FOOD } from './ecosystem.mjs';

function advance(w, seconds, dt = .1) {
  for (let i = 0; i < Math.round(seconds / dt); i++) w.step(dt);
}
const copy = value => JSON.parse(JSON.stringify(value));

test('three one-hour ponds keep bounded, finite populations and produce descendants', () => {
  for (const seed of [7, 42, 2026]) {
    const w = new Ecosystem(seed);
    for (let minute = 0; minute < 60; minute++) {
      advance(w, 60, 1 / 30);
      assert.ok(w.animals.length > 0 && w.animals.length <= MAX_ANIMALS);
      assert.ok(w.food.length <= MAX_FOOD);
      for (const a of w.animals) {
        assert.ok(Number.isFinite(a.angle) && a.x >= 0 && a.x <= WIDTH && a.y >= 0 && a.y <= HEIGHT);
        assert.ok(a.energy > 0 && a.energy <= 90);
      }
    }
    assert.ok(w.births > 100);
    assert.ok(w.animals.some(a => a.generation > 3));
    assert.ok(Ecosystem.restore(copy(w.snapshot())));
  }
});

test('JSON save restores identity, time, population and future simulation consistently', () => {
  const original = new Ecosystem(88);
  advance(original, 60);
  const saved = copy(original.snapshot());
  const a = Ecosystem.restore(saved), b = Ecosystem.restore(copy(saved));
  assert.equal(a.time, original.time);
  assert.deepEqual(a.counts, original.counts);
  assert.deepEqual(a.animals.map(a => a.id), original.animals.map(a => a.id));
  advance(a, 120); advance(b, 120);
  assert.deepEqual(a.snapshot(), b.snapshot());
  assert.equal(saved.time, original.time, 'advancing a restored world must not mutate its saved snapshot');
});

test('corrupt or incompatible saves are rejected', () => {
  const saved = new Ecosystem(8).snapshot();
  for (const mutate of [
    s => { s.version = 99; }, s => { s.time = -1; }, s => { s.rng = 0; },
    s => { s.animals[0].x = Infinity; }, s => { s.animals[0].speed = -20; },
    s => { s.animals[0].kind = 'unknown'; }, s => { s.animals[0].generation = NaN; },
    s => { s.food[0].id = s.animals[0].id; }, s => { s.food[0].value = 1e9; },
    s => { s.animals = Array(MAX_ANIMALS + 1).fill(s.animals[0]); },
    s => { s.food = Array(MAX_FOOD + 1).fill(s.food[0]); },
  ]) {
    const s = copy(saved); mutate(s); assert.equal(Ecosystem.restore(s), null);
  }
  assert.equal(Ecosystem.restore(null), null);
  assert.equal(Ecosystem.restore({}), null);
});

test('feeding is bounded even under repeated input, and empty worlds recover from eggs', () => {
  const w = new Ecosystem(18);
  for (let i = 0; i < 1000; i++) w.feed(-1000, HEIGHT + 1000);
  assert.equal(w.food.length, MAX_FOOD);
  assert.ok(w.food.every(f => f.x >= 0 && f.x <= WIDTH && f.y >= 0 && f.y <= HEIGHT));
  w.animals = [];
  advance(w, 24);
  assert.ok(w.counts.grazer > 0);
  assert.ok(w.events.some(e => e.includes('休眠卵')));
});

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.KitchenPhotoRecipes = api;
})(globalThis, function () {
  'use strict';
  const groups = ['ready', 'one', 'mentsuyu'];
  function classify(data, input, staples = false) {
    const pantry = new Set([...input].filter(key => Object.hasOwn(data.ingredients, key)));
    const available = new Set(pantry);
    if (staples) { available.add('salt'); available.add('oil'); }
    const has = item => typeof item === 'string' ? available.has(item) : item.anyOf.some(key => available.has(key));
    const uses = item => typeof item === 'string' ? pantry.has(item) : item.anyOf.some(key => pantry.has(key));
    const buckets = {ready: [], one: [], mentsuyu: []};
    if (!pantry.size) return buckets;
    for (const recipe of data.recipes) {
      const variants = recipe.options.map(option => ({recipe, note: option.note || '',
        optional: pantry.has(recipe.optional?.ingredient) ? recipe.optional.note : '',
        missing: option.requires.filter(item => !has(item)),
        matched: option.requires.filter(uses).length,
      })).filter(option => option.matched > 0);
      const ready = variants.filter(x => x.missing.length === 0);
      const bottle = variants.filter(x => x.missing.length === 1 && x.missing[0] === 'mentsuyu');
      const one = variants.filter(x => x.missing.length === 1 && x.missing[0] !== 'mentsuyu');
      const category = ready.length ? 'ready' : bottle.length ? 'mentsuyu' : one.length ? 'one' : null;
      if (category) buckets[category].push(({ready, mentsuyu: bottle, one}[category]).sort((a,b) => b.matched-a.matched)[0]);
    }
    for (const key of groups) buckets[key].sort((a,b) => b.matched-a.matched);
    return buckets;
  }
  // Visual recognition deliberately leaves meat cuts and rice preparation unresolved.
  const candidates = [
    ['egg', 'eggs', 'Eggs'], ['onion', 'onion', 'Onion'], ['potato', 'potatoes', 'Potatoes'],
    ['carrot', 'carrots', 'Carrots'], ['broccoli', 'broccoli', 'Broccoli'], ['cucumber', 'cucumber', 'Cucumber'],
    ['apple', 'apple', 'Apple'], ['tofu', 'tofu', 'Tofu'], ['napa', 'napa cabbage', 'Napa cabbage'],
    ['mushroom', 'mushrooms', 'Mushrooms'], ['scallion', 'green onions', 'Scallions'],
    ['green-pepper', 'green bell pepper', 'Green bell pepper'], ['corn', 'corn', 'Corn'],
    ['daikon', 'daikon radish', 'Daikon'], ['ginger', 'ginger root', 'Ginger'],
    ['bok-choy', 'bok choy', 'Bok choy'], ['mochi', 'mochi rice cakes', 'Mochi'],
    ['spaghetti', 'dry spaghetti pasta', 'Spaghetti'], ['nori', 'nori seaweed sheets', 'Nori'],
    ['?rice', 'rice', 'Rice — choose cooked or uncooked'],
    ['?chicken', 'chicken meat', 'Chicken — choose the cut'],
    ['?beef', 'beef meat', 'Beef — choose the cut'],
    ['?pork', 'pork meat', 'Pork — choose the cut'],
    ['?fish', 'fish fillet', 'Fish — check whether it is cod'],
    ['?spinach', 'spinach', 'Spinach — choose fresh or frozen'],
    ['?sausage', 'sausages', 'Sausages — check they are fully cooked cocktail sausages'],
  ].map(([key,label,name]) => ({key,label,name}));
  function detectionsToRows(detections) {
    const known = new Map(candidates.map(item => [item.label,item]));
    const best = new Map();
    for (const hit of detections) {
      const item = known.get(hit?.label);
      if (!item || !Number.isFinite(hit.score) || hit.score < 0.075) continue;
      if (!best.has(item.key) || best.get(item.key).score < hit.score) best.set(item.key, {...item, score:hit.score});
    }
    return [...best.values()].sort((a,b) => b.score-a.score).slice(0,12);
  }
  return {classify, candidates, detectionsToRows};
});

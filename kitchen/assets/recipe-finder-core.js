(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.KitchenFinder = api;
})(globalThis, function () {
  "use strict";
  function normalize(value) {
    return String(value).normalize("NFKC").toLowerCase().replace(/[-‐‑–]+/gu, " ").replace(/\s+/gu, " ").trim();
  }
  function createMatcher(data) {
    const terms = new Map();
    for (const [key, item] of Object.entries(data.ingredients)) {
      for (const term of [item.name, ...item.terms]) terms.set(normalize(term), key);
    }
    function parse(value) {
      const query = normalize(value);
      if (!query) return { keys: [], unknown: [] };
      if (terms.has(query)) return { keys: [terms.get(query)], unknown: [] };
      const keys = new Set(), unknown = [];
      for (const term of query.split(/\s*(?:[,、;\n]|\band\b)\s*/u).filter(Boolean)) {
        if (terms.has(term)) keys.add(terms.get(term)); else unknown.push(term);
      }
      return { keys: [...keys], unknown };
    }
    function rank(pantry, staples) {
      const available = new Set(pantry);
      if (staples) { available.add("oil"); available.add("salt"); }
      const has = (set, item) => typeof item === "string" ? set.has(item) : item.anyOf.some(key => set.has(key));
      const compare = (a, b) => a.missing.length - b.missing.length || b.matched - a.matched;
      return data.recipes.flatMap(recipe => {
        const optional = pantry.has(recipe.optional?.ingredient) ? recipe.optional.note : "";
        const variants = recipe.options.map(option => ({recipe, note: option.note || "", optional,
          missing: option.requires.filter(item => !has(available, item)),
          matched: option.requires.filter(item => has(pantry, item)).length,
        })).filter(match => match.matched > 0).sort(compare);
        return variants.slice(0, 1);
      }).sort(compare);
    }
    return { parse, rank };
  }
  return { normalize, createMatcher };
});

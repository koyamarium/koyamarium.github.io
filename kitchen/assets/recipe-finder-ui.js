(() => {
  "use strict";
  const controls = document.getElementById("finder-controls");
  if (!controls || !globalThis.KitchenFinder || typeof kitchenRecipeData === "undefined") return;
  const { ingredients } = kitchenRecipeData;
  const matcher = KitchenFinder.createMatcher(kitchenRecipeData);
  const get = id => document.getElementById(id);
  const form = get("finder-form"), input = get("finder-input"), suggestions = get("finder-suggestions");
  const selection = get("finder-selection"), selected = get("finder-selected"), clear = get("finder-clear");
  const staples = get("finder-staples"), status = get("finder-status"), unmatched = get("finder-unmatched");
  const results = get("finder-results"), resultsTitle = get("finder-results-title");
  const more = get("finder-more"), seasoning = get("finder-seasoning-note");
  const quick = [...controls.querySelectorAll("[data-add]")];
  const defaults = results.innerHTML;
  const prefix = controls.dataset.linkPrefix || "";
  const assetPrefix = controls.dataset.assetPrefix || "assets/";
  const limit = Number(controls.dataset.limit) || Infinity;
  const pantry = new Set();
  for (const ingredient of Object.values(ingredients)) {
    const option = document.createElement("option"); option.value = ingredient.name; suggestions.append(option);
  }
  function element(tag, text, className) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  }
  function card(match) {
    const { recipe, missing, note, optional } = match;
    const a = element("a", "", "finder-card"); a.href = prefix + recipe.path;
    const image = element("img"); image.src = assetPrefix + recipe.image; image.alt = ""; image.loading = "lazy"; image.decoding = "async";
    const copy = element("div", "", "finder-card-copy");
    copy.append(element("span", recipe.label, "meta"), element("h3", recipe.title));
    if (missing.length) {
      const names = missing.map(item => typeof item === "string" ? ingredients[item].name : item.name);
      copy.append(element("p", "Still need: " + names.join(", "), "finder-need"));
    } else copy.append(element("p", "Listed ingredients matched. Check amounts and prep.", "finder-match"));
    if (note) copy.append(element("p", note, "meta finder-variant"));
    if (optional) copy.append(element("p", optional, "meta finder-variant"));
    a.append(image, copy); return a;
  }
  function render() {
    selection.hidden = !pantry.size; selected.replaceChildren();
    for (const key of pantry) {
      const button = element("button", ingredients[key].name + " ×"); button.type = "button";
      button.setAttribute("aria-label", "Remove " + ingredients[key].name);
      button.addEventListener("click", () => { pantry.delete(key); render(); input.focus(); }); selected.append(button);
    }
    quick.forEach(button => button.setAttribute("aria-pressed", String(pantry.has(button.dataset.add))));
    results.replaceChildren();
    if (!pantry.size) {
      results.innerHTML = defaults; status.textContent = "";
      resultsTitle.textContent = controls.dataset.defaultTitle || "A few easy ideas";
      if (seasoning) seasoning.hidden = true;
      if (more) { more.hidden = false; more.href = prefix + "recipes/"; more.textContent = "Browse all recipes & ideas"; }
      return;
    }
    const matches = matcher.rank(pantry, staples.checked), shown = matches.slice(0, limit);
    const complete = matches.filter(match => !match.missing.length).length;
    resultsTitle.textContent = "Ideas from your ingredients";
    status.textContent = matches.length ? `${matches.length} ideas · ${complete} with all listed ingredients${shown.length < matches.length ? ` · showing ${shown.length}` : ""}` : "No recipe uses that selection yet. Try another ingredient or browse the collection.";
    const grid = element("div", "", "finder-grid"); shown.forEach(match => grid.append(card(match))); results.append(grid);
    if (seasoning) seasoning.hidden = !shown.some(match => match.recipe.options.some(option => option.requires.includes("mentsuyu")));
    if (more) {
      more.hidden = false; more.href = prefix + "recipes/?ingredients=" + encodeURIComponent([...pantry].join(","));
      more.textContent = shown.length < matches.length ? "See all " + matches.length + " ideas" : "Browse the full collection";
    }
  }
  form.addEventListener("submit", event => {
    event.preventDefault(); if (!input.value.trim()) return;
    const parsed = matcher.parse(input.value); parsed.keys.forEach(key => pantry.add(key));
    unmatched.hidden = !parsed.unknown.length; unmatched.replaceChildren();
    if (parsed.unknown.length) {
      unmatched.append("Not matched: " + parsed.unknown.join(", ") + ". ");
      if (parsed.unknown.includes("chicken")) unmatched.append("Choose chicken thighs or ground chicken. ");
      unmatched.append("Try an ingredient name from the suggestions.");
    }
    input.value = parsed.unknown.join(", "); render();
  });
  quick.forEach(button => button.addEventListener("click", () => {
    const key = button.dataset.add; if (pantry.has(key)) pantry.delete(key); else pantry.add(key); render();
  }));
  clear.addEventListener("click", () => { pantry.clear(); input.value = ""; unmatched.hidden = true; unmatched.replaceChildren(); render(); input.focus(); });
  staples.addEventListener("change", render);
  const fromURL = new URLSearchParams(location.search).get("ingredients");
  if (fromURL) fromURL.split(",").forEach(key => { if (Object.prototype.hasOwnProperty.call(ingredients, key)) pantry.add(key); });
  controls.hidden = false; render();
})();

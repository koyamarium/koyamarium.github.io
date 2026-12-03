(() => {
  "use strict";

  const { ingredients, recipes } = kitchenRecipeData;
  const controls = document.getElementById("finder-controls");
  const form = document.getElementById("finder-form");
  const input = document.getElementById("finder-input");
  const suggestions = document.getElementById("finder-suggestions");
  const selection = document.getElementById("finder-selection");
  const selected = document.getElementById("finder-selected");
  const clear = document.getElementById("finder-clear");
  const staples = document.getElementById("finder-staples");
  const status = document.getElementById("finder-status");
  const unmatched = document.getElementById("finder-unmatched");
  const results = document.getElementById("finder-results");
  const quick = [...controls.querySelectorAll("[data-add]")];
  const pantry = new Set();

  function normalize(value) {
    return value.normalize("NFKC").toLowerCase().replace(/[-‐‑–]+/gu, " ").replace(/\s+/gu, " ").trim();
  }

  const terms = new Map();
  for (const [key, ingredient] of Object.entries(ingredients)) {
    for (const term of [ingredient.name, ...ingredient.terms]) {
      terms.set(normalize(term), key);
    }
    const suggestion = document.createElement("option");
    suggestion.value = ingredient.name;
    suggestions.append(suggestion);
  }

  function element(tag, content, className) {
    const node = document.createElement(tag);
    if (content) node.textContent = content;
    if (className) node.className = className;
    return node;
  }

  function compareMatches(a, b) {
    return a.missing.length - b.missing.length || b.matched - a.matched;
  }

  function hasIngredient(pantryItems, requirement) {
    if (typeof requirement === "string") return pantryItems.has(requirement);
    return requirement.anyOf.some((key) => pantryItems.has(key));
  }

  function matchRecipes() {
    const available = new Set(pantry);
    if (staples.checked) {
      available.add("oil");
      available.add("salt");
    }

    return recipes.flatMap((recipe) => {
      const optional = pantry.has(recipe.optional?.ingredient) ? recipe.optional.note : "";
      const matches = recipe.options.map((option) => ({
        recipe,
        note: option.note,
        optional,
        missing: option.requires.filter((requirement) => !hasIngredient(available, requirement)),
        matched: option.requires.filter((requirement) => hasIngredient(pantry, requirement)).length + Number(Boolean(optional)),
      })).filter((match) => match.matched > 0).sort(compareMatches);
      return matches.slice(0, 1);
    }).sort(compareMatches);
  }

  function renderCard({ recipe, note, optional, missing }) {
    const card = element("a", "", "card visual-card finder-card");
    card.href = recipe.path;
    const image = element("img");
    image.src = "assets/" + recipe.image;
    image.alt = "";
    image.loading = "lazy";
    card.append(image, element("span", recipe.label, "meta"), element("h4", recipe.title));

    if (missing.length) {
      const items = missing.map((item) => typeof item === "string" ? ingredients[item].name : item.name);
      const need = element("p", "", "finder-need");
      need.append(element("strong", "Buy " + items.length), " · " + items.join(", "));
      card.append(need);
    }
    if (note) card.append(element("p", note, "meta finder-variant"));
    if (optional) card.append(element("p", optional, "meta finder-variant"));
    return card;
  }

  function renderGroup(title, matches) {
    if (!matches.length) return;
    const group = element("div", "", "finder-group");
    const grid = element("div", "", "card-grid");
    grid.append(...matches.map(renderCard));
    group.append(element("h3", title), grid);
    results.append(group);
  }

  function render() {
    selection.hidden = !pantry.size;
    selected.replaceChildren();
    for (const key of pantry) {
      const name = ingredients[key].name;
      const button = element("button", name + " ×");
      button.type = "button";
      button.setAttribute("aria-label", "Remove " + name);
      button.addEventListener("click", () => {
        pantry.delete(key);
        render();
        input.focus();
      });
      selected.append(button);
    }
    for (const button of quick) {
      button.setAttribute("aria-pressed", String(pantry.has(button.dataset.add)));
    }

    results.replaceChildren();
    if (!pantry.size) {
      status.textContent = "";
      return;
    }

    const matches = matchRecipes();
    const ready = matches.filter((match) => !match.missing.length);
    const shopping = matches.filter((match) => match.missing.length > 0);
    status.textContent = matches.length ? `${ready.length} ready to make · ${shopping.length} with shopping` : "No matching recipes yet.";
    renderGroup("Ready to make", ready);
    renderGroup("With a few more ingredients", shopping);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = normalize(input.value);
    if (!query) return;
    const whole = terms.get(query);
    const unknown = [];
    if (whole) {
      pantry.add(whole);
    } else {
      for (const part of query.split(/\s*(?:[,、;]|\band\b)\s*/u).filter(Boolean)) {
        const key = terms.get(part);
        if (key) pantry.add(key);
        else unknown.push(part);
      }
    }
    unmatched.hidden = !unknown.length;
    unmatched.replaceChildren();
    if (unknown.length) {
      const guide = element("a", "Grocery guide");
      guide.href = "ingredients/#try";
      unmatched.append("No recipe ingredient found for: " + unknown.join(", ") + ". ", guide);
    }
    input.value = unknown.join(", ");
    render();
  });

  for (const button of quick) {
    button.addEventListener("click", () => {
      const key = button.dataset.add;
      if (pantry.has(key)) pantry.delete(key);
      else pantry.add(key);
      render();
    });
  }

  clear.addEventListener("click", () => {
    pantry.clear();
    input.value = "";
    unmatched.hidden = true;
    render();
    input.focus();
  });

  staples.addEventListener("change", render);
  controls.hidden = false;
  render();
})();

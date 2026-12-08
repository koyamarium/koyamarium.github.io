(function (root) {
  "use strict";
  function choose(n, k) { let r = 1; for (let i = 1; i <= k; i += 1) r = r * (n - i + 1) / i; return Math.round(r); }
  const count = n => 2 ** n - 1, relativeTime = thickness => thickness ** 2;
  const api = { choose, count, relativeTime };
  if (typeof module === "object" && module.exports) module.exports = api;
  root.CookingScience = api;
  if (typeof document === "undefined") return;
  const soup = document.getElementById("miso-universe");
  if (soup) {
    const checks = [...soup.querySelectorAll("input[type=checkbox]")];
    const total = document.getElementById("miso-total"), formula = document.getElementById("miso-formula");
    const groups = document.getElementById("miso-counts"), pick = document.getElementById("miso-pick"), suggestion = document.getElementById("miso-suggestion");
    const available = () => checks.filter(input => input.checked).map(input => input.value);
    function render() {
      const n = available().length; total.textContent = count(n);
      formula.textContent = n ? Array.from({ length: n }, (_, i) => `${n}C${i + 1}`).join(" + ") + ` = 2^${n} − 1 = ${count(n)}` : "2^0 − 1 = 0";
      groups.replaceChildren();
      for (let k = 1; k <= n; k += 1) { const item = document.createElement("li"); item.textContent = `${k} filling${k === 1 ? "" : "s"}: ${choose(n, k)} combination${choose(n, k) === 1 ? "" : "s"}`; groups.append(item); }
      pick.disabled = !n; suggestion.textContent = n ? "Algebra has approved the number. Taste has not been consulted." : "An empty pantry. A very quiet branch of mathematics.";
    }
    checks.forEach(input => input.addEventListener("change", render));
    pick.addEventListener("click", () => {
      const items = available(); if (!items.length) return; const mask = 1 + Math.floor(Math.random() * count(items.length));
      suggestion.textContent = items.filter((_, i) => mask & (1 << i)).join(" + ") + ". Mathematically valid. Culinary review pending.";
    }); render();
  }
  const thickness = document.getElementById("diffusion-thickness");
  if (thickness) {
    const render = () => {
      const x = Number(thickness.value); document.getElementById("diffusion-value").textContent = x.toFixed(1) + " cm";
      document.getElementById("diffusion-ratio").textContent = relativeTime(x).toFixed(2).replace(/\.00$/, "") + "×";
      document.getElementById("diffusion-block").style.width = (44 * x) + "px"; document.getElementById("diffusion-block").style.height = (44 * x) + "px";
    }; thickness.addEventListener("input", render); render();
  }
})(globalThis);

(() => {
  "use strict";

  const form = document.getElementById("store-form");
  const place = document.getElementById("store-place");
  const kind = document.getElementById("store-kind");
  const query = document.getElementById("store-query");
  const hint = document.getElementById("store-hint");

  const hints = {
    "Japanese grocery store": "Try a Japanese grocery store for seasoned tofu pouches, kombu, or konnyaku.",
    "Asian supermarket": "Try an Asian supermarket for daikon, tofu, or dried wakame.",
    "grocery store": "Try a regular supermarket for rice, eggs, or ground meat. Check the international aisle for mentsuyu.",
  };

  place.addEventListener("input", () => place.setCustomValidity(""));
  kind.addEventListener("change", () => {
    hint.textContent = hints[kind.value];
  });

  form.addEventListener("submit", (event) => {
    const location = place.value.normalize("NFKC").trim().replace(/\s+/gu, " ");
    const looksLikeZip = /^[\d\s-]+$/u.test(location);
    if (location.length < 2 || (looksLikeZip && !/^\d{5}(?:-\d{4})?$/u.test(location))) {
      event.preventDefault();
      place.setCustomValidity("Enter a U.S. ZIP code (e.g. 60601) or a city and state.");
      place.reportValidity();
      return;
    }
    query.value = `${kind.value} near ${location}, United States`;
  });

  form.hidden = false;
})();

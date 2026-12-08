(() => {
  "use strict";
  const dialog = document.getElementById("food-gallery-dialog");
  let trigger;
  if (dialog) {
    const image = dialog.querySelector("img"), title = dialog.querySelector("h2");
    const caption = dialog.querySelector(".gallery-caption"), link = dialog.querySelector(".gallery-more");
    document.addEventListener("click", event => {
      const button = event.target.closest("button[data-gallery-image]"); if (!button) return; trigger = button;
      image.src = button.dataset.galleryImage; image.alt = button.dataset.galleryAlt;
      title.textContent = button.dataset.galleryTitle; caption.textContent = button.dataset.galleryCaption;
      link.href = button.dataset.galleryLink; link.textContent = button.dataset.galleryLinkLabel; dialog.showModal();
    });
    const close = () => dialog.close();
    dialog.querySelector(".gallery-close").addEventListener("click", close);
    dialog.addEventListener("click", event => { if (event.target === dialog) close(); });
    dialog.addEventListener("close", () => trigger?.focus());
  }
  const redirects = {"#donburi":"recipes/","#microwave":"recipes/#microwave","#pantry":"recipes/#pantry","#cuts":"cuts/","#tea":"tea/","#our-kitchen":"about/","#one-bottle":"one-bottle/","#nabe":"nabe/","#beyond-basics":"japanese-table/","#your-way":"guide/","#shorts":"about/#shorts","#photo-diary":"america-2006-2008/"};
  function followLegacyLink() { if (document.body.classList.contains("kitchen-home") && redirects[location.hash]) location.replace(redirects[location.hash]); }
  followLegacyLink(); window.addEventListener("hashchange", followLegacyLink);
})();

# しろねこ係長

Public page: https://koyamarium.github.io/shironeko/

This is a static Japanese introduction and download page for Shironeko Chief.
The eight transparent PNGs are authorized for personal X posts and replies
under `terms.txt` and the matching `#terms` section. These item-specific terms
take precedence over the site's default content restrictions. They are not MIT.

`index.html` is fully rendered and works without JavaScript. `script.js` adds
optional PNG clipboard copying on compatible secure browsers. It never posts
to X, opens a composer, logs in, or collects visitor data. Downloads are normal
same-origin links, individually or in a ZIP containing all eight PNGs and terms.

The PNGs are unchanged copies of the creator's final eight-image submission;
the site does not extract files from LINE. `images/chief-icon.png` is the
separate author-supplied main icon and is not part of the eight-image grant.

## Maintenance

- The LINE edition was awaiting review on 2026-12-23. Once live, verify the
  **public purchase URL** and replace the LINE section's waiting state and
  date with that link. Do not publish a private creator dashboard URL.
- Keep `index.html#terms` and `terms.txt` consistent. Terms include X's
  necessary platform license, ordinary reposts/quotes, monetized personal
  accounts used for everyday posts, and continued display of existing posts.
- If terms or PNGs change, recreate the downloadable ZIP with the same
  relative `images/` structure and `terms.txt`. Validate its contents and the
  matching image hashes in `catalog.json`.
- Image copy is optional. Test success, permission rejection and the ordinary
  save-link fallback. Preview on desktop and at a narrow phone width.

No build step, third-party scripts, external fonts or X API access are needed.

# しろねこ係長

Public page: https://koyamarium.github.io/shironeko/

This is a static Japanese introduction and download page for Shironeko Chief.
The eight original transparent PNGs and eight typography-first Slack PNGs are
authorized for personal X posts/replies and Slack emoji/messages/reactions,
including normal workplace use in companies and organizations, under
`terms.txt` and the matching `#terms` section. These item-specific terms
take precedence over the site's default content restrictions. They are not MIT.

`index.html` is fully rendered and works without JavaScript. `script.js` adds
optional PNG clipboard copying and independent text copying for Slack emoji
names on compatible secure browsers. It never posts, registers emoji, opens a
composer, logs in, or collects visitor data. Downloads are normal same-origin
links, individually or in separate X and Slack ZIPs with matching terms.

The original X PNGs are unchanged copies of the creator's final eight-image submission;
the site does not extract files from LINE. `slack/` has eight 128×128px,
transparent PNGs under 128KB each. Text fills the canvas; a tiny white-cat
silhouette is included only where a corner clears the letters and keylines.
`build-slack.swift` exports those files using native CoreText/CoreGraphics on
macOS, from the exact labels and line breaks in `catalog.json`. Font software
is not bundled. `images/chief-icon.png` is the separate author-supplied main
icon and is not part of the sixteen-image grant.

## Maintenance

- The LINE edition was awaiting review on 2026-12-23. Once live, verify the
  **public purchase URL** and replace the LINE section's waiting state and
  date with that link. Do not publish a private creator dashboard URL.
- Keep `index.html#terms` and `terms.txt` consistent. Terms include X's
  necessary platform license, Slack workplace use, internal registration-file
  sharing, workspace members/guests, ordinary Slack Connect conversations,
  monetized personal X accounts used for everyday posts, and continued use of
  already-posted images and registered Slack emoji after distribution ends.
- If terms or PNGs change, recreate the downloadable ZIP with the same
  relative `images/` structure and `terms.txt`. The Slack ZIP has eight PNGs,
  `emoji-names.csv`, `README.txt`, and `terms.txt` at its root. Validate contents
  and matching hashes/sizes in `catalog.json`. The CSV is a name reference,
  not an automatic importer. Keep source and displayed names synchronized.
- Image copy is optional. Test success, permission rejection and the ordinary
  save-link fallback. Emoji-name copy must still work when PNG copying is
  unsupported. Preview on desktop and narrow phones, with both Slack preview
  backgrounds. Do not upload to a real Slack workspace without authorization.

No build step, third-party scripts, external fonts or X API access are needed.

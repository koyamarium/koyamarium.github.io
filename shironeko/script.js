(() => {
  'use strict';

  const status = document.getElementById('copy-status');
  let statusTimer;
  const announce = (message) => {
    clearTimeout(statusTimer);
    status.textContent = message;
    statusTimer = setTimeout(() => { status.textContent = ''; }, 8500);
  };

  // Emoji names can be copied even when PNG clipboard support is unavailable.
  if (window.isSecureContext && navigator.clipboard?.writeText) {
    document.querySelectorAll('[data-copy-name]').forEach((button) => {
      button.hidden = false;
      button.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(button.dataset.copyName);
          announce(`絵文字名「${button.dataset.copyName}」をコピーしました。Slackの登録画面で使えます。`);
        } catch {
          announce('絵文字名をコピーできませんでした。表示されている名前を選択してコピーしてください。');
        }
      });
    });
  }

  // Downloads remain ordinary links and work without JavaScript. Image copy
  // is an optional enhancement; it never sends a post or opens a composer.
  if (!window.isSecureContext || !navigator.clipboard?.write || !window.ClipboardItem) return;
  if (ClipboardItem.supports && !ClipboardItem.supports('image/png')) return;

  document.querySelectorAll('[data-copy-image]').forEach((button) => {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const imageURL = new URL(button.dataset.copyImage, document.baseURI);
      if (imageURL.origin !== location.origin) return;
      button.disabled = true;
      try {
        // Start clipboard.write during the click, keeping Safari's user
        // activation while the same-origin PNG is being fetched.
        const png = fetch(imageURL).then((response) => {
          if (!response.ok) throw new Error('Image could not be loaded');
          return response.blob();
        });
        const item = new ClipboardItem({ 'image/png': png });
        await navigator.clipboard.write([item]);
        announce(`「${button.dataset.label}」の画像をコピーしました。Xの投稿・返信欄に貼り付けて使えます。`);
      } catch {
        announce('この環境では画像をコピーできませんでした。「画像を保存」から保存し、Xで添付してください。');
      } finally {
        button.disabled = false;
      }
    });
  });
})();

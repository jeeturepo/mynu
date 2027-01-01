// mynu.in/share/: Copy buttons for the messages, and sending a video or picture itself through the phone's share sheet.
// Nothing is sent anywhere by this page: the phone's own share sheet or WhatsApp does the sending, when a grown-up chooses.
// Without this file, or on a phone that can't share files, every button still works as a plain link (WhatsApp, or a download).
(() => {
  const files = {}, busy = new Set();
  const label = b => (b.dataset.label ??= b.textContent);
  const show = (b, text, ms) => { label(b); b.textContent = text; clearTimeout(b._t); if (ms) b._t = setTimeout(() => { b.textContent = b.dataset.label; }, ms); };
  async function copy(b) {
    const text = document.getElementById(b.dataset.copy).textContent;
    try { await navigator.clipboard.writeText(text); }
    catch { const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
    show(b, b.dataset.done, 2500);
  }
  function fallback(b) {
    if (b.hasAttribute('download')) { // a picture: save it, and say where to go next
      const a = document.createElement('a'); a.href = b.href; a.download = ''; document.body.append(a); a.click(); a.remove();
      if (b.dataset.saved) show(b, b.dataset.saved, 4000);
    } else window.open(b.href, '_blank', 'noopener'); // WhatsApp with the message and the page's address
  }
  async function send(b) {
    const url = b.dataset.file, name = url.split('/').pop();
    if (!files[url]) {
      show(b, b.dataset.sending);
      const r = await fetch(url); if (!r.ok) throw new Error(r.status);
      const blob = await r.blob(); files[url] = new File([blob], name, {type: blob.type});
      b.textContent = b.dataset.label;
    }
    try { await navigator.share({files: [files[url]], text: b.dataset.text || ''}); b.textContent = b.dataset.label; }
    catch (e) {
      if (e.name === 'NotAllowedError') show(b, b.dataset.again); // the download used up the tap (iPhone): the next tap shares at once; this stays until then
      else if (e.name !== 'AbortError') { e.shareFailed = true; throw e; }
      else b.textContent = b.dataset.label;
    }
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-copy],[data-file]');
    if (!b) return;
    e.preventDefault();
    if (b.dataset.copy) return copy(b);
    if (busy.has(b)) return; // a second tap while it is getting ready does nothing
    // Check first, before any download, whether this phone can share a file of this kind, so the plain link opens at once if not
    const kind = b.dataset.file.endsWith('.mp4') ? 'video/mp4' : 'image/png';
    if (!(navigator.canShare && navigator.canShare({files: [new File([''], 'x', {type: kind})]}))) return fallback(b);
    busy.add(b);
    try { await send(b); }
    catch (err) { // the file didn't load (offline?) or the share sheet failed: a picture is saved instead; a video opens WhatsApp with the link, or says to use Download
      b.textContent = b.dataset.label;
      if (b.hasAttribute('download')) fallback(b); else if (err && err.shareFailed) location.href = b.href; else if (b.dataset.failed) show(b, b.dataset.failed, 4000);
    } finally { busy.delete(b); }
  });
})();

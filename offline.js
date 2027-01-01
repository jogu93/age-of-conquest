// Saves the whole game on this device the first time it is opened, so it plays with no signal.
(() => {
  const el = $('ready'), tell = t => { el.textContent = t; el.hidden = !t; }; if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { if (G.mode === 'title' && $('modal').hidden && $('sheet').hidden) location.reload(); });
  const alone = navigator.standalone || matchMedia('(display-mode: standalone)').matches, kept = alone || !iOS() ? 'Saved for offline play.' : 'Saved for offline play. Share, then Add to Home Screen, for an icon.';
  tell(navigator.serviceWorker.controller ? (navigator.onLine ? kept : 'Playing offline.') : 'Saving the game for offline play\u2026');
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { r.update().catch(() => { }); return navigator.serviceWorker.ready; }).then(() => { if (navigator.onLine) tell(kept); }).catch(() => { if (!navigator.serviceWorker.controller) tell('Could not save the game for offline play. Check the signal and open this page again.'); });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
})();

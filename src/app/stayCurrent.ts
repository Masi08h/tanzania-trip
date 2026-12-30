/**
 * The app opens from its saved copy, so right after an update that copy is the old one. This switches to the
 * new version as soon as it's ready, and looks for one whenever someone comes back to the app.
 * It never interrupts a card that's open: then it waits until the app is out of sight.
 */
export function stayCurrent(reload = () => window.location.reload()) {
  // On a first visit there's no older copy to move on from.
  if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return;
  let isReady = false;
  const isBusy = () => document.visibilityState === 'visible' && document.querySelector('dialog[open]') !== null;
  const switchOver = () => { if (isReady && !isBusy()) { isReady = false; reload(); } };

  navigator.serviceWorker.addEventListener('controllerchange', () => { isReady = true; switchOver(); });
  document.addEventListener('visibilitychange', () => {
    if (isReady) switchOver();
    else if (document.visibilityState === 'visible') void navigator.serviceWorker.getRegistration().then((saved) => saved?.update()).catch(() => { /* no internet, so next time */ });
  });
}

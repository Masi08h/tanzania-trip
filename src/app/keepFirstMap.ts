/**
 * On the very first visit, the map loads before the part of the app that saves it for later is running.
 * Once that starts, ask for the same map pieces again so they're saved too. The browser still has them, so this is quick.
 */
export function keepFirstMap() {
  if (!('serviceWorker' in navigator) || navigator.serviceWorker.controller) return;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    document.querySelectorAll<HTMLImageElement>('.leaflet-tile-loaded').forEach((tile) => void fetch(tile.src).catch(() => {}));
  }, { once: true });
}

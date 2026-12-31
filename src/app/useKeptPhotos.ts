import { useEffect } from 'react';
import { useTrip } from '../state/TripContext';
import { keepPhotos, photosFor } from './keepPhotos';

/** Lets the app open and settle first, in milliseconds. */
const LATER = 10_000;

/** Saves the pictures for our route while there's internet, and again after the route changes or the internet comes back. */
export function useKeptPhotos() {
  const { stops } = useTrip();
  useEffect(() => {
    // Only the installed app can use saved pictures.
    if (!('serviceWorker' in navigator) || !('caches' in window)) return;
    let isDone = false;
    let timer: ReturnType<typeof setTimeout>;
    const start = () => {
      clearTimeout(timer);
      timer = setTimeout(() => void navigator.serviceWorker.ready.then(() => keepPhotos(photosFor(stops), () => isDone)).catch(() => { /* no room on the phone, so they load when someone looks */ }), LATER);
    };
    start();
    window.addEventListener('online', start);
    return () => { isDone = true; clearTimeout(timer); window.removeEventListener('online', start); };
  }, [stops]);
}

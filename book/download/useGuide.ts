import { useEffect, useState } from 'react';
import type { PrintedGuide } from './photoPlaces';

/** Next to this page once the site is built. */
const PAGES = './pages.pdf';
const PHOTOS = './photos.json';

export type Progress =
  | { step: 'ready' }
  | { step: 'adding'; done: number; isOnBreak: boolean }
  | { step: 'finished'; file: string; size: number; missing: number }
  | { step: 'failed' };

async function get(address: string) {
  const answer = await fetch(address);
  if (!answer.ok) throw new Error(`${address} answered ${answer.status}`);
  return answer;
}

/** Puts the finished guide together here in the browser: the printed pages, with each photo from Wikimedia. */
export function useGuide() {
  const [printed, setPrinted] = useState<PrintedGuide>();
  const [progress, setProgress] = useState<Progress>({ step: 'ready' });

  useEffect(() => { void get(PHOTOS).then((answer) => answer.json()).then(setPrinted, () => setProgress({ step: 'failed' })); }, []);

  async function make() {
    if (!printed) return;
    setProgress({ step: 'adding', done: 0, isOnBreak: false });
    try {
      const [{ openPages }, { loadPhotos }, file] = await Promise.all([import('./addPhotos'), import('./loadPhotos'), get(PAGES).then((answer) => answer.arrayBuffer())]);
      const guide = await openPages(file);
      let missing = 0;
      const adding = (change: { isOnBreak: boolean } | 'one more') => setProgress((now) => (now.step !== 'adding' ? now
        : change === 'one more' ? { ...now, done: now.done + 1 } : { ...now, ...change }));
      await loadPhotos([...new Set(printed.photos.map(({ link }) => link))], {
        async onPhoto(link, picture) {
          for (const place of printed.photos.filter((other) => other.link === link)) await guide.add(place, picture);
          if (!picture) missing += 1;
          picture?.close();
          adding('one more');
        },
        onBreak: (isOnBreak) => adding({ isOnBreak }),
      });
      const finished = await guide.save();
      setProgress({ step: 'finished', file: URL.createObjectURL(finished), size: finished.size, missing });
    } catch (error) {
      console.error(error);
      setProgress({ step: 'failed' });
    }
  }
  return { printed, progress, make };
}

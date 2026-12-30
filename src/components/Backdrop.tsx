import { createContext, Fragment, useCallback, useContext, useLayoutEffect, useState, type ReactNode } from 'react';
import type { Photo } from '../data/photos';

const BackdropContext = createContext<(photo: Photo) => void>(() => {});

/** Shows the page's photo behind everything. A new photo fades in over the last one. */
export function BackdropProvider({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState<Photo[]>([]); // the last photo, then the current one
  const show = useCallback((photo: Photo) => {
    setShown((before) => (before.at(-1) === photo ? before : [...before.slice(-1), photo]));
  }, []);

  return (
    <BackdropContext value={show}>
      {shown.map((photo, i) => (
        <Fragment key={photo.large}>
          <img className="photo-soft" src={photo.large} alt="" />
          <img className="photo" src={photo.large} alt={i === shown.length - 1 ? photo.alt : ''} />
        </Fragment>
      ))}
      {children}
    </BackdropContext>
  );
}

export function useBackdrop(photo: Photo) {
  const show = useContext(BackdropContext);
  useLayoutEffect(() => show(photo), [show, photo]);
}

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { photos, type Photo } from '../data/photos';

const BackdropContext = createContext<(photo: Photo) => void>(() => {});

/** The photo, then the same photo flipped, so it carries on smoothly to the bottom of the page. */
function Scene({ photo, alt = '' }: { photo: Photo; alt?: string }) {
  return (
    <div className="scene">
      <img src={photo.large} alt={alt} />
      <img className="flipped" src={photo.large} alt="" />
    </div>
  );
}

/** Shows the page's photo behind everything, clear at the top and blurred under the glass.
 *  A new photo fades in over the last one. */
export function BackdropProvider({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState<Photo[]>([]); // the last photo, then the current one

  // Load every photo early, so none is missing when its page opens.
  useEffect(() => Object.values(photos).forEach((photo) => { new Image().src = photo.large; }), []);

  const show = useCallback((photo: Photo) => {
    setShown((before) => (before.at(-1) === photo ? before : [...before.slice(-1), photo]));
  }, []);

  return (
    <BackdropContext value={show}>
      <div className="backdrop">
        {shown.map((photo) => <Scene key={photo.large} photo={photo} alt={photo === shown.at(-1) ? photo.alt : ''} />)}
        <div className="sheet">
          {shown.map((photo) => <Scene key={photo.large} photo={photo} />)}
        </div>
      </div>
      {children}
    </BackdropContext>
  );
}

export function useBackdrop(photo: Photo) {
  const show = useContext(BackdropContext);
  useLayoutEffect(() => show(photo), [show, photo]);
}

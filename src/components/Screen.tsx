import type { ReactNode } from 'react';
import type { Photo } from '../data/photos';

interface ScreenProps {
  title: string;
  photo: Photo;
  /** The page's one main button, pinned above the tabs. */
  action: { label: string; onClick: () => void };
  children: ReactNode;
}

/** Layout shared by every page: photo behind, title on the photo, scrolling content, main button. */
export function Screen({ title, photo, action, children }: ScreenProps) {
  return (
    <>
      <img className="photo-soft" src={photo.small} alt="" />
      <img className="photo" key={photo.large} src={photo.large} alt={photo.alt} />
      <main className="screen">
        <header className="head"><h1 className="title">{title}</h1></header>
        <div className="scroll">{children}</div>
        <button className="btn primary" onClick={action.onClick}>{action.label}</button>
      </main>
    </>
  );
}

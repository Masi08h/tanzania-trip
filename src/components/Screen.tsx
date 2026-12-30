import type { ReactNode } from 'react';
import type { Photo } from '../data/photos';
import { SyncNote } from './SyncNote';
import { useBackdrop } from './Backdrop';

interface ScreenProps {
  title: string;
  photo: Photo;
  /** The page's one main button: above the tabs on a phone, beside the title on a computer. */
  action: { label: string; onClick: () => void } | { label: string; href: string };
  /** How panels sit on a computer. 'split' is a wide and a narrow column, 'grid' is equal columns. */
  layout?: 'single' | 'split' | 'grid';
  children: ReactNode;
}

/** Layout shared by every page. */
export function Screen({ title, photo, action, layout = 'single', children }: ScreenProps) {
  useBackdrop(photo);
  return (
    <main className="screen">
      <header className="head"><h1 className="title">{title}</h1></header>
      <div className="scroll">
        <SyncNote />
        <div className={`panels ${layout}`}>{children}</div>
        <footer className="glass credit">Photo: {photo.alt}. {photo.credit}</footer>
      </div>
      {'href' in action
        ? <a className="btn primary" href={action.href} target="_blank" rel="noreferrer">{action.label}</a>
        : <button className="btn primary" onClick={action.onClick}>{action.label}</button>}
    </main>
  );
}

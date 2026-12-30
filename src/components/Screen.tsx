import type { ReactNode } from 'react';
import type { Photo } from '../data/photos';
import { useBackdrop } from './Backdrop';
import { Icon } from './Icon';
import { SyncNote } from './SyncNote';

/** Longer titles than this need smaller letters to fit a phone. */
const LONG_TITLE = 11;

interface ScreenProps {
  title: string;
  photo: Photo;
  /** Makes the title a link, for choosing another place. */
  titleHref?: string;
  /** Read out before the title, when the title alone doesn't say which page this is. */
  page?: string;
  /** Pages further in have a way back beside the title. */
  back?: string;
  /** The page's one main button, if it has one: above the tabs on a phone, beside the title on a computer. */
  action?: { label: string; onClick: () => void };
  /** How panels sit on a computer. 'split' is a wide and a narrow column, 'narrow' is one short column.
   *  'full' leaves the whole page to its children, with the photo behind them and no big title on a phone. */
  layout?: 'single' | 'split' | 'narrow' | 'full';
  children: ReactNode;
}

/** Layout shared by every page. */
export function Screen({ title, photo, titleHref, page, back, action, layout = 'single', children }: ScreenProps) {
  useBackdrop(photo);
  return (
    <main className={`screen ${layout === 'full' ? 'full' : ''}`}>
      <header className="head">
        {back && <a className="btn quiet icon back" href={back} aria-label="Back"><Icon name="left" /></a>}
        <h1 className={`title ${title.length > LONG_TITLE ? 'long' : ''}`}>
          {page && <span className="only-read">{page}: </span>}
          {titleHref ? <a href={titleHref}>{title}<Icon name="down" /><span className="only-read">Choose another place</span></a> : title}
        </h1>
      </header>
      {layout === 'full' ? <><SyncNote />{children}</> : (
        <div className="scroll">
          <SyncNote />
          <div className={`panels ${layout}`}>{children}</div>
          <footer className="glass credit">Photo: {photo.alt}. {photo.credit}</footer>
        </div>
      )}
      {action && <button className="btn primary" onClick={action.onClick}>{action.label}</button>}
    </main>
  );
}

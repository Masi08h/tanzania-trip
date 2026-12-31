import type { ReactNode } from 'react';
import { Icon, type IconName } from '../../src/components/Icon';
import type { Suggestion } from '../../src/data/suggestions';
import { cover } from '../content/cover';
import { regions } from '../content';
import { detailsOf } from '../lib/details';
import { entriesOf } from '../lib/entries';
import type { Block } from '../lib/paginate';
import type { Entry, Region, WidePhoto } from '../types';
import { PlaceEntry, type EntrySize } from './PlaceEntry';

/** The page something is on, by its id. */
export type NumberOf = (id: string) => number | undefined;

/** A block that hasn't been measured yet. If something links to it, its id is where the link goes. */
export interface Piece extends Omit<Block, 'height'> {
  /** Has a large photo, which can use height that's left over on its page. */
  canGrow?: boolean;
  content: ReactNode;
}

/** Pieces that fill as many pages as they need. */
export interface Chapter {
  id: string;
  title: string;
  /** A region has its own first page. */
  region?: Region;
  pieces: Piece[];
}

const Heading = ({ id, icon, note, children }: { id: string; icon?: IconName; note?: string; children: string }) => (
  <div className="section-start" id={id}>
    <h2>{icon && <span className="badge"><Icon name={icon} size={20} /></span>}{children}</h2>
    {note && <p className="caption">{note}</p>}
  </div>
);

const entryPiece = (entry: Entry, size: EntrySize): Piece => ({
  id: detailsOf(entry).id, half: size === 'short', canGrow: size !== 'short' && size !== 'wide', content: <PlaceEntry entry={entry} size={size} />,
});

/** Headings with short entries under them, in two columns. One that's alone gets the whole width. */
function shortPieces(id: string, groups: { title: string; entries: Entry[] }[]): Piece[] {
  const isAlone = groups.reduce((sum, { entries }) => sum + entries.length, 0) === 1;
  return groups.filter(({ entries }) => entries.length > 0).flatMap(({ title, entries }) => [
    { id: `${id}: ${title}`, heading: true, half: !isAlone, content: <h3>{title}</h3> },
    ...entries.map((entry) => entryPiece(entry, isAlone ? 'wide' : 'short')),
  ]);
}

/** The one with the widest photo shouldn't be somewhere that's known to be bad for gluten, so those come last. */
const risksLast = (entries: Entry[]) => entries.toSorted((a, b) => Number(detailsOf(a).glutenDegree === 'risk') - Number(detailsOf(b).glutenDegree === 'risk'));

function regionChapter(region: Region): Chapter {
  const { id, title, todo, food } = region;
  /** The only place of its kind needs no heading. */
  const top = (kind: string, entries: Entry[], others: number): Piece[] => [
    ...(entries.length + others > 1 && entries.length > 0 ? [{ id: `${id}: top ${kind}`, heading: true, content: <h3>Top picks</h3> }] : []),
    // The best one gets the page's whole width. The photos of the others are on the left and right in turn.
    ...entries.map((entry, index) => entryPiece(entry, index === 0 ? 'feature' : index % 2 === 1 ? 'top' : 'flipped')),
  ];
  return {
    id, title, region,
    pieces: [
      { id: `${id}-todo`, heading: true, content: <Heading id={`${id}-todo`} icon="todo">Things to do</Heading> },
      ...top('todo', todo.top, todo.more.length),
      ...shortPieces(`${id} todo`, [{ title: 'More to do', entries: todo.more }]),
      {
        id: `${id}-food`, heading: true,
        content: <Heading id={`${id}-food`} icon="food" note="Photos show similar food or views, unless the caption names the place.">Places to eat</Heading>,
      },
      ...top('food', risksLast(food.top), food.groups.length),
      ...shortPieces(`${id} food`, food.groups.map(({ type, entries }) => ({ title: type, entries }))),
    ],
  };
}

const byName = (a: string, b: string) => a.localeCompare(b, 'en');

/** Every place by name. The first of each letter has that letter beside it. */
function indexChapter(numberOf: NumberOf): Chapter {
  const places = regions.flatMap((region) => entriesOf(region).map((entry) => ({ name: entry.place, id: detailsOf(entry).id }))).sort((a, b) => byName(a.name, b.name));
  const letterOf = (name = '') => /^[a-z]/i.exec(name)?.[0].toUpperCase();
  return {
    id: 'places', title: 'Every place, A to Z',
    pieces: [
      { id: 'places', heading: true, content: <Heading id="places">Every place, A to Z</Heading> },
      ...places.map(({ name, id }, index) => {
        const letter = letterOf(name);
        const isFirst = letter !== letterOf(places[index - 1]?.name);
        return {
          id: `places: ${id}`, half: true,
          content: <a className="line indexed" href={`#${id}`}><b>{isFirst && letter}</b><span>{name}</span><span className="dots" /><span>{numberOf(id)}</span></a>,
        };
      }),
    ],
  };
}

const licenceLinks: Record<string, string> = {
  'CC0': 'https://creativecommons.org/publicdomain/zero/1.0/',
  'Public domain': 'https://creativecommons.org/publicdomain/mark/1.0/',
};
/** "CC BY-SA 4.0" has its text at creativecommons.org/licenses/by-sa/4.0. A country's own version has its letters after that. */
const licenceLink = (name: string) => licenceLinks[name]
  ?? name.replace(/^CC ([A-Z-]+) (\d\.\d) ?(\w*)$/, (_, kind: string, ...rest: string[]) => `https://creativecommons.org/licenses/${[kind.toLowerCase(), ...rest.slice(0, 2)].filter(Boolean).join('/')}/`);

/** Who took each photo, in the order of the book. */
function creditsChapter(): Chapter {
  const photos: { name: string; photo: WidePhoto | NonNullable<Suggestion['photo']> }[] = [
    { name: 'Cover', photo: cover },
    ...regions.flatMap((region) => [{ name: `Start of ${region.title}`, photo: region.photo }, ...entriesOf(region).map((entry) => ({ name: entry.place, photo: detailsOf(entry).photo }))]),
  ];
  const credits = photos.map(({ name, photo: { shows, page, credit } }) => {
    // "Rod Waddington, CC BY-SA 2.0, Wikimedia Commons"
    const parts = credit.split(', ');
    return { name, shows, page, licence: parts.at(-2) ?? '', author: parts.slice(0, -2).join(', ') };
  });
  const licences = [...new Set(credits.map(({ licence }) => licence))].sort(byName);
  return {
    id: 'credits', title: 'Photo credits',
    pieces: [
      { id: 'credits', heading: true, content: <Heading id="credits" note="The photos are from Wikimedia Commons, cropped to fit. The maps are from Natural Earth and in the public domain.">Photo credits</Heading> },
      ...credits.map(({ name, shows, page, author, licence }) => ({
        id: `credit: ${name}`, half: true,
        content: <p className="credit"><strong>{name}.</strong> <a href={page}>{shows}</a>. {author}, {licence}</p>,
      })),
      { id: 'licences', half: true, content: <p className="credit"><strong>Licences.</strong> {licences.map((licence, index) => <span key={licence}>{index > 0 && ', '}{licence}: <a href={licenceLink(licence)}>{licenceLink(licence).replace(/^https:\/\/|\/$/g, '')}</a></span>)}</p> },
    ],
  };
}

export const chaptersOf = (numberOf: NumberOf): Chapter[] => [...regions.map(regionChapter), indexChapter(numberOf), creditsChapter()];

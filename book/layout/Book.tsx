import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { numberPages } from '../lib/numberPages';
import type { Page } from '../lib/paginate';
import { GlutenCard } from './BackPages';
import { chaptersOf, type Chapter, type NumberOf } from './chapters';
import { Contents, Cover, Marks } from './FrontPages';
import { Opener } from './Opener';

/** The height for words on a page, in pixels. The stylesheet leaves the same between its margins. */
const ROOM = 946;
/** What's left at the end of a region is for notes, if it's worth it. */
const ROOM_FOR_NOTES = 150;
/** On other pages the large photos share what's left, up to this much each. */
const MOST_GROWTH = 76;
const LINE = 30;

/** Pieces only have their real height once the browser has laid them out, so they're all drawn once, out of the way. */
function Measure({ chapters, onDone }: { chapters: Chapter[]; onDone: (heights: Map<string, number>) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    box.current!.getBoundingClientRect(); // makes the browser start on the fonts, so there's something to wait for
    void document.fonts.ready.then(() => {
      const pieces = [...box.current!.querySelectorAll<HTMLElement>('[data-piece]')];
      onDone(new Map(pieces.map((piece) => [piece.dataset.piece!, piece.getBoundingClientRect().height])));
    });
  }, [onDone]);
  return (
    <div className="measure" ref={box}>
      {chapters.flatMap(({ pieces }) => pieces).map(({ id, half, content }) => <div key={id} className={half ? 'piece half' : 'piece'} data-piece={id}>{content}</div>)}
    </div>
  );
}

function Leaf({ number, title, className = '', id, children }: { number: number; title?: string; className?: string; id?: string; children: ReactNode }) {
  return (
    <section className={`page ${className}`} id={id}>
      {children}
      {title && <footer><a href="#contents">Contents</a><span>{title}</span><span>{number}</span></footer>}
    </section>
  );
}

function Flow({ chapter, page, isLast }: { chapter: Chapter; page: Page; isLast: boolean }) {
  const pieceOf = new Map(chapter.pieces.map((piece) => [piece.id, piece]));
  const hasNotes = isLast && chapter.region && page.spare > ROOM_FOR_NOTES;
  const growing = page.rows.flat(2).filter((id) => pieceOf.get(id)!.canGrow).length;
  const growth = hasNotes || !growing ? 0 : Math.min(page.spare / growing, MOST_GROWTH);
  return (
    <div className="flow" style={{ '--growth': `${growth}px` } as CSSProperties}>
      {page.rows.map((columns) => (
        <div className="columns" key={columns[0][0]}>
          {columns.map((ids, index) => <div key={index}>{ids.map((id) => <div key={id} className="piece">{pieceOf.get(id)!.content}</div>)}</div>)}
        </div>
      ))}
      {hasNotes && <div className="notes"><h3>Notes</h3>{Array.from({ length: Math.floor((page.spare - 60) / LINE) }, (_, index) => <hr key={index} />)}</div>}
    </div>
  );
}

/** The pages before the first chapter. */
const FRONT = { contents: 2, marks: 3 };

/** The whole book as pages, ready to print. */
export function Book() {
  const [heights, setHeights] = useState<Map<string, number>>();
  const unnumbered = useMemo(() => chaptersOf(() => 88), []);
  if (!heights) return <Measure chapters={unnumbered} onDone={setHeights} />;

  const { chapters: numbered, numbers, next: last } = numberPages(
    unnumbered.map(({ id, region, pieces }) => ({
      id, hasOpener: Boolean(region), blocks: pieces.map(({ id: piece, half, heading }) => ({ id: piece, half, heading, height: heights.get(piece)! })),
    })),
    ROOM,
    FRONT.marks + 1,
  );
  for (const [id, number] of Object.entries({ ...FRONT, card: last })) numbers.set(id, number);
  const numberOf: NumberOf = (id) => numbers.get(id);
  const chapters = new Map(chaptersOf(numberOf).map((chapter) => [chapter.id, chapter]));
  return (
    <main data-ready>
      <Leaf number={1} className="on-photo cover"><Cover /></Leaf>
      <Leaf number={FRONT.contents} title="Tanzania" id="contents"><Contents numberOf={numberOf} /></Leaf>
      <Leaf number={FRONT.marks} title="Tanzania" id="marks"><Marks /></Leaf>
      {numbered.map(({ id, first, pages }) => {
        const chapter = chapters.get(id)!;
        return [
          chapter.region && <Leaf key={id} number={first - 1} title={chapter.title} className="on-photo" id={id}><Opener region={chapter.region} numberOf={numberOf} /></Leaf>,
          ...pages.map((page, index) => (
            <Leaf key={`${id} ${index}`} number={first + index} title={chapter.title}><Flow chapter={chapter} page={page} isLast={index === pages.length - 1} /></Leaf>
          )),
        ];
      })}
      <Leaf number={last} title="Gluten card" id="card"><GlutenCard /></Leaf>
    </main>
  );
}

import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { numberPages } from '../lib/numberPages';
import { SHORTER, type Page } from '../lib/paginate';
import { GlutenCard } from './BackPages';
import { chaptersOf, type Chapter, type NumberOf } from './chapters';
import { Contents, Cover, Marks } from './FrontPages';
import { Opener } from './Opener';

/** The height for words on a page, in pixels. The stylesheet leaves the same between its margins. */
const ROOM = 946;
/** The large photos on a page share the height that's left, up to this much each. */
const MOST_GROWTH = 140;

/** How tall each piece is, for every size its photo can have. */
type Heights = Map<number, Map<string, number>>;

/** Pieces only have their real height once the browser has laid them out, so they're all drawn once, out of the way. */
function Measure({ chapters, onDone }: { chapters: Chapter[]; onDone: (heights: Heights) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    box.current!.getBoundingClientRect(); // makes the browser start on the fonts, so there's something to wait for
    void document.fonts.ready.then(() => {
      const pieces = [...box.current!.querySelectorAll<HTMLElement>('[data-piece]')];
      onDone(new Map(SHORTER.map((shorter) => {
        box.current!.style.setProperty('--growth', `${-shorter}px`);
        return [shorter, new Map(pieces.map((piece) => [piece.dataset.piece!, piece.getBoundingClientRect().height]))];
      })));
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

function Flow({ chapter, page, shorter }: { chapter: Chapter; page: Page; shorter: number }) {
  const pieceOf = new Map(chapter.pieces.map((piece) => [piece.id, piece]));
  const growing = page.rows.flat(2).filter((id) => pieceOf.get(id)!.canGrow).length;
  const growth = growing ? Math.min(page.spare / growing, MOST_GROWTH) - shorter : 0;
  return (
    <div className="flow" style={{ '--growth': `${growth}px` } as CSSProperties}>
      {page.rows.map((columns) => (
        <div className="columns" key={columns[0][0]}>
          {columns.map((ids, index) => <div key={index}>{ids.map((id) => <div key={id} className="piece">{pieceOf.get(id)!.content}</div>)}</div>)}
        </div>
      ))}
    </div>
  );
}

/** The pages before the first chapter. */
const FRONT = { contents: 2, marks: 3 };

/** The whole book as pages, ready to print. */
export function Book() {
  const [heights, setHeights] = useState<Heights>();
  const unnumbered = useMemo(() => chaptersOf(() => 88), []);
  if (!heights) return <Measure chapters={unnumbered} onDone={setHeights} />;

  const { chapters: numbered, numbers, next: last } = numberPages(
    unnumbered.map(({ id, region, pieces }) => ({
      id, hasOpener: Boolean(region), 
      blocks: (shorter) => pieces.map(({ id: piece, half, heading }) => ({ id: piece, half, heading, height: heights.get(shorter)!.get(piece)! })),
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
      {numbered.map(({ id, first, pages, shorter }) => {
        const chapter = chapters.get(id)!;
        return [
          chapter.region && <Leaf key={id} number={first - 1} title={chapter.title} className="on-photo" id={id}><Opener region={chapter.region} numberOf={numberOf} /></Leaf>,
          ...pages.map((page, index) => (
            <Leaf key={`${id} ${index}`} number={first + index} title={chapter.title}><Flow chapter={chapter} page={page} shorter={shorter} /></Leaf>
          )),
        ];
      })}
      <Leaf number={last} title="Gluten card" id="card"><GlutenCard /></Leaf>
    </main>
  );
}

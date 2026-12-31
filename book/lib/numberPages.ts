import { paginateWell, type BlocksAt, type Page } from './paginate';

interface ChapterBlocks {
  id: string;
  /** Whether it starts with a page of its own, before its blocks. */
  hasOpener: boolean;
  blocks: BlocksAt;
}

interface NumberedChapter {
  id: string;
  /** The number of its first page of blocks. An opener is the page before that. */
  first: number;
  pages: Page[];
  /** How much shorter its large photos are than usual. */
  shorter: number;
}

/** Shares chapters out over pages, one after another, and notes which page each of their blocks is on. */
export function numberPages(chapters: ChapterBlocks[], room: number, start: number) {
  const numbers = new Map<string, number>();
  let next = start;
  const numbered = chapters.map(({ id, hasOpener, blocks }): NumberedChapter => {
    if (hasOpener) numbers.set(id, next++);
    const first = next;
    const { pages, shorter } = paginateWell(blocks, room);
    pages.forEach(({ rows }, index) => rows.flat(2).forEach((block) => numbers.set(block, first + index)));
    next += pages.length;
    return { id, first, pages, shorter };
  });
  return { chapters: numbered, numbers, next };
}

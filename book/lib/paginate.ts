/** A piece of a chapter, once we know how tall it is. */
export interface Block {
  id: string;
  height: number;
  /** Takes half the page's width. Several in a row share two columns. */
  half?: boolean;
  /** Never left at the bottom of a column without what it's a heading of. */
  heading?: boolean;
}

/** Block ids from top to bottom. */
type Column = string[];

export interface Page {
  /** From top to bottom. A row has one column, or two side by side. */
  rows: Column[][];
  /** The height that's left. */
  spare: number;
}

const heightOf = (blocks: Block[]) => blocks.reduce((sum, { height }) => sum + height, 0);

/** The room it takes to start here: a heading needs what follows it to fit too. */
function heightToStart(blocks: Block[], at: number): number {
  const block = blocks[at];
  if (!block) return 0;
  return block.height + (block.heading ? heightToStart(blocks, at + 1) : 0);
}

/** As many blocks as fit side by side in this room, split so that both columns end about level. */
function inTwoColumns(blocks: Block[], room: number): Block[][] | undefined {
  const canEnd = (count: number) => !blocks[count - 1].heading;
  for (let count = blocks.length; count > 0; count--) {
    if (!canEnd(count)) continue;
    const splits = Array.from({ length: count }, (_, index) => index + 1)
      .filter(canEnd)
      .map((first) => [blocks.slice(0, first), blocks.slice(first, count)])
      .map((columns) => ({ columns, tallest: Math.max(...columns.map(heightOf)) }))
      .filter(({ tallest }) => tallest <= room)
      .sort((a, b) => a.tallest - b.tallest);
    if (splits.length > 0) return splits[0].columns;
  }
  return undefined;
}

/** Fills pages of this height from top to bottom, in order. */
export function paginate(blocks: Block[], room: number): Page[] {
  const pages: Page[] = [{ rows: [], spare: room }];
  let at = 0;
  while (at < blocks.length) {
    const page = pages[pages.length - 1];
    const block = blocks[at];
    let columns: Block[][] | undefined;
    if (block.half) {
      const end = blocks.findIndex((other, index) => index > at && !other.half);
      columns = inTwoColumns(blocks.slice(at, end < 0 ? undefined : end), page.spare);
    } else if (heightToStart(blocks, at) <= page.spare) columns = [[block]];

    if (columns) {
      page.rows.push(columns.map((column) => column.map(({ id }) => id)));
      page.spare -= Math.max(...columns.map(heightOf));
      at += columns.flat().length;
    } else if (page.rows.length > 0) pages.push({ rows: [], spare: room });
    else throw new Error(`"${block.id}" is taller than a page`);
  }
  return pages;
}

/** How much shorter large photos may get, in pixels, if that saves a page. */
export const SHORTER = [0, 24, 48, 72];

/** Blocks as tall as they are with photos this much shorter. */
export type BlocksAt = (shorter: number) => Block[];

/** The fewest pages these blocks fit on, with the photos as large as that allows. */
export function paginateWell(blocksAt: BlocksAt, room: number) {
  const tries = SHORTER.map((shorter) => ({ shorter, pages: paginate(blocksAt(shorter), room) }));
  const fewest = Math.min(...tries.map(({ pages }) => pages.length));
  return tries.find(({ pages }) => pages.length === fewest)!;
}

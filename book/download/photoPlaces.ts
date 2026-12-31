/** Where a photo goes in the printed pages, in points from the top left of its page. */
export interface PhotoPlace {
  /** Counted from 0. */
  page: number;
  link: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** How round its corners are. */
  corner: number;
  /** True for the wide photo at the start of a region. It goes behind the words, and softly behind the glass below it too. */
  isStrip?: true;
  /** For a strip: the glass over the rest of the page. The soft photo fills exactly that. */
  glass?: { y: number; corner: number };
}

/** What `npm run book` writes beside the printed pages. */
export interface PrintedGuide {
  pages: number;
  photos: PhotoPlace[];
}

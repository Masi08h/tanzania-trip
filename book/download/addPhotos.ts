import {
  appendBezierCurve, clip, closePath, concatTransformationMatrix, drawObject, endPath, lineTo, moveTo, PDFArray, PDFDocument, popGraphicsState, pushGraphicsState,
  type PDFPage,
} from 'pdf-lib';
import type { PhotoPlace } from './photoPlaces';
import { cutToFit, plainColour, shaded, softPage, type Picture } from './pictures';

const TURQUOISE = '#0b6e70';
/** A quarter circle's handles sit this far from its corner, for a corner of 1. */
const HANDLE = 0.4477;

type Box = Pick<PhotoPlace, 'x' | 'y' | 'width' | 'height' | 'corner'>;

/** The outline of a box with round corners. In a PDF, up is up: `bottom` is measured from the bottom of the page. */
function outlineOf({ x: left, width, height, corner }: Box, bottom: number) {
  const [right, top, handle] = [left + width, bottom + height, corner * HANDLE];
  return [
    moveTo(left + corner, bottom), lineTo(right - corner, bottom),
    appendBezierCurve(right - handle, bottom, right, bottom + handle, right, bottom + corner), lineTo(right, top - corner),
    appendBezierCurve(right, top - handle, right - handle, top, right - corner, top), lineTo(left + corner, top),
    appendBezierCurve(left + handle, top, left, top - handle, left, top - corner), lineTo(left, bottom + corner),
    appendBezierCurve(left, bottom + handle, left + handle, bottom, left + corner, bottom), closePath(),
  ];
}

/** Draws a JPEG on a page: over what's there, or behind it. `inside` cuts it to another outline than its own. */
async function draw(document: PDFDocument, page: PDFPage, jpeg: Uint8Array, box: Box, { isBehind = false, inside = box } = {}) {
  const { ref } = await document.embedJpg(jpeg);
  const bottom = page.getHeight() - box.y - box.height;
  const name = page.node.newXObject('Photo', ref);
  const drawing = document.context.register(document.context.contentStream([
    pushGraphicsState(), ...outlineOf(inside, page.getHeight() - inside.y - inside.height), clip(), endPath(),
    concatTransformationMatrix(box.width, 0, 0, box.height, box.x, bottom), drawObject(name), popGraphicsState(),
  ]));
  if (isBehind) (page.node.Contents() as PDFArray).insert(0, drawing);
  else page.node.addContentStream(drawing);
}

/** The printed pages, for adding photos to one at a time. */
export async function openPages(file: ArrayBuffer) {
  const document = await PDFDocument.load(file);
  const pages = document.getPages();
  return {
    /** Without a picture, a small box keeps the sign that's printed in it. */
    async add(place: PhotoPlace, picture?: Picture) {
      const page = pages[place.page];
      if (place.isStrip) {
        const photo = picture ?? plainColour(TURQUOISE);
        const { width, height } = page.getSize();
        const whole = { x: 0, y: 0, corner: 0, width, height };
        // Below the page's edge, so only the glass's top corners show.
        const inside = place.glass && { x: 0, y: place.glass.y, width, height: height - place.glass.y + place.glass.corner, corner: place.glass.corner };
        // The last one drawn behind is furthest back. The clear photo goes there, so no edge of it shows through the glass.
        await draw(document, page, await softPage(photo, place, whole), whole, { isBehind: true, inside });
        await draw(document, page, await cutToFit(photo, place, shaded), place, { isBehind: true });
      } else if (picture) await draw(document, page, await cutToFit(picture, place), place);
    },
    save: async () => new Blob([await document.save() as Uint8Array<ArrayBuffer>], { type: 'application/pdf' }),
  };
}

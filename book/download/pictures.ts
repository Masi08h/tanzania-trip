/** What a canvas can draw, with its size. */
export type Picture = ImageBitmap | HTMLCanvasElement;

const QUALITY = 0.82;
/** Printers and good screens show about this many pixels per point, which is 288 to an inch. */
const SHARPEST = 4;
/** The widest a picture ever needs to be, to keep the file small enough to email. */
const WIDEST = 1600;
/** So few pixels across a page that only soft colours are left. */
const SOFT = 56;

function blank(width: number, height: number) {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [Math.max(1, Math.round(width)), Math.max(1, Math.round(height))];
  const context = canvas.getContext('2d')!;
  context.imageSmoothingQuality = 'high';
  return { canvas, context };
}

async function asJpeg(canvas: HTMLCanvasElement) {
  const file = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', QUALITY));
  if (!file) throw new Error('This browser couldn\'t save a photo');
  return new Uint8Array(await file.arrayBuffer());
}

/** The largest part from the middle of a picture that has a box's shape. */
export function middlePart(picture: { width: number; height: number }, box: { width: number; height: number }) {
  const scale = Math.min(picture.width / box.width, picture.height / box.height);
  const [width, height] = [box.width * scale, box.height * scale];
  return { x: (picture.width - width) / 2, y: (picture.height - height) / 2, width, height };
}

/** The middle of a picture, cut to fit a box that's measured in points. */
export function cutToFit(picture: Picture, box: { width: number; height: number }) {
  const part = middlePart(picture, box);
  const width = Math.min(part.width, box.width * SHARPEST, WIDEST);
  const { canvas, context } = blank(width, (width * box.height) / box.width);
  context.drawImage(picture, part.x, part.y, part.width, part.height, 0, 0, canvas.width, canvas.height);
  return asJpeg(canvas);
}

/** The photo for behind the glass: flipped again and again below itself, so it carries on down the page, then blurred. */
export function softPage(picture: Picture, strip: { width: number; height: number }, page: { width: number; height: number }) {
  const part = middlePart(picture, strip);
  const small = blank(SOFT, (SOFT * page.height) / page.width);
  const height = (SOFT * strip.height) / strip.width;
  for (let count = 0; count * height < small.canvas.height; count++) {
    const isFlipped = count % 2 === 1;
    small.context.setTransform(1, 0, 0, isFlipped ? -1 : 1, 0, (isFlipped ? count + 1 : count) * height);
    small.context.drawImage(picture, part.x, part.y, part.width, part.height, 0, 0, SOFT, height);
  }
  // Growing it in steps smooths it a little more each time.
  const canvas = [3, 3].reduce((before, times) => {
    const larger = blank(before.width * times, before.height * times);
    larger.context.drawImage(before, 0, 0, larger.canvas.width, larger.canvas.height);
    return larger.canvas;
  }, small.canvas);
  return asJpeg(canvas);
}

/** In place of a wide photo that couldn't be loaded, so the white title on it can still be read. */
export function plainColour(colour: string): Picture {
  const { canvas, context } = blank(SOFT, SOFT);
  context.fillStyle = colour;
  context.fillRect(0, 0, SOFT, SOFT);
  return canvas;
}

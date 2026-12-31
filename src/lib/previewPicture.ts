/** Where a website puts the picture it offers for link previews, best first. */
const NAMES = ['og:image:secure_url', 'og:image', 'og:image:url', 'twitter:image', 'twitter:image:src', 'image_src'];
/** The picture is named at the top of a page, so there's no need to look through a long one. */
const TOP = 300_000;

/** One part of a tag, such as `content`, however it's quoted. */
const partOf = (tag: string, part: string) => new RegExp(`\\s${part}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, 'i').exec(tag)?.slice(1).find((text) => text);

/** The full address of a picture, always the secure one. Anything else, such as a picture written into the page, is no use as a link. */
function addressOf(text: string, page: string): string | undefined {
  if (!URL.canParse(text, page)) return undefined;
  const address = new URL(text, page);
  if (address.protocol === 'http:') address.protocol = 'https:';
  return address.protocol === 'https:' ? address.href : undefined;
}

/** The picture a web page offers for link previews. `page` is the page's own address. */
export function previewPicture(html: string, page: string): string | undefined {
  const tags = html.slice(0, TOP).match(/<(?:meta|link)\b[^>]*>/gi) ?? [];
  for (const name of NAMES) {
    for (const tag of tags) {
      if (![partOf(tag, 'property'), partOf(tag, 'name'), partOf(tag, 'rel')].includes(name)) continue;
      const text = partOf(tag, 'content') ?? partOf(tag, 'href');
      const address = text && addressOf(text.replaceAll('&amp;', '&'), page);
      if (address) return address;
    }
  }
  return undefined;
}

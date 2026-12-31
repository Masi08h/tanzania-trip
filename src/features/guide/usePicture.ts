import { useEffect, useState } from 'react';
import { photoAt } from '../../data/photos';
import type { Idea } from '../../data/types';
import { slugOf } from '../../lib/slug';
import { researchOn } from '../../lib/suggestions';

/** The picture on top of a card about a place. */
export interface Picture {
  /** Where it could come from, best first. */
  sources: string[];
  /** What's in it. */
  shows: string;
  /** Said under a picture of something else. */
  caption?: string;
  /** Who it's from, and their page about it. */
  credit: string;
  page: string;
  /** Whether the phone may keep a copy to use without internet. */
  canKeep: boolean;
  /** To call when none of its sources would load. */
  onGone: () => void;
}

/** The link, once the picture behind it has loaded. Until then, or if it never does, undefined. */
function useLoaded(link?: string): string | undefined {
  const [loaded, setLoaded] = useState<string>();
  useEffect(() => {
    if (!link) return;
    const image = new Image();
    image.onload = () => setLoaded(link);
    image.src = link;
    return () => { image.onload = null; };
  }, [link]);
  return loaded === link ? link : undefined;
}

/**
 * The best picture we have of a place. If ours is only of something like it, the one its own website offers takes over
 * once it has loaded. That's a link too, which functions/picture finds. Undefined when there's nothing to show.
 */
export function usePicture(place?: Pick<Idea, 'name' | 'from'>): Picture | undefined {
  const { name = '', kind, photo, website = '', websitePicture } = (place && researchOn(place)) ?? {};
  const own = useLoaded(websitePicture && !photo?.isPlace ? `picture/${slugOf(name)}` : undefined);
  /** The link that wouldn't load. */
  const [gone, setGone] = useState('');
  if (own && own !== gone) return { sources: [own], shows: name, credit: 'Their own website', page: website, canKeep: false, onGone: () => setGone(own) };
  if (!photo || photo.link === gone) return undefined;
  const { shows, credit, page, isPlace } = photo;
  return {
    sources: [photoAt(photo, 960), photoAt(photo, 500)],
    shows, credit, page,
    caption: isPlace ? undefined : `Not this ${kind === 'food' ? 'restaurant' : 'place'}`,
    canKeep: true,
    onGone: () => setGone(photo.link),
  };
}

import { useState } from 'react';

interface LinkedPictureProps {
  /** Where it could come from, best first. */
  sources: string[];
  alt: string;
  /** Whether the phone may keep a copy to use without internet. Only works if the other website allows it. */
  canKeep?: boolean;
  /** Told when none of them would load, as without internet. Then there's nothing to see, rather than a broken picture. */
  onGone?: () => void;
  isLazy?: boolean;
}

/** A picture on another website that lets us show it. */
export function LinkedPicture({ sources, alt, canKeep, onGone, isLazy }: LinkedPictureProps) {
  const [tried, setTried] = useState(0);
  if (tried >= sources.length) return null;
  const next = () => { setTried(tried + 1); if (tried + 1 === sources.length) onGone?.(); };
  return <img key={tried} src={sources[tried]} alt={alt} crossOrigin={canKeep ? 'anonymous' : undefined} loading={isLazy ? 'lazy' : undefined} decoding="async" onError={next} />;
}

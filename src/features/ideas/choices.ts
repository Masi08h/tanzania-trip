import type { IconName } from '../../components/Icon';
import type { Choice } from '../../lib/ideas';

/** In the order they are shown. The thumbs say it all, and the words are read out by a screen reader. */
export const choices: { value: Choice; label: string; icon: IconName }[] = [
  { value: 'skip', label: 'Not for me', icon: 'thumbsDown' },
  { value: 'ok', label: "I'd go", icon: 'thumbsUp' },
  { value: 'love', label: 'Love it', icon: 'twoThumbsUp' },
];

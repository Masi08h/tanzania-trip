import type { IconName } from '../../components/Icon';
import type { Choice } from '../../lib/ideas';

/** In the order they are shown. */
export const choices: { value: Choice; label: string; icon: IconName }[] = [
  { value: 'skip', label: 'Skip', icon: 'skip' },
  { value: 'ok', label: 'Happy to', icon: 'ok' },
  { value: 'love', label: 'Love it', icon: 'love' },
];

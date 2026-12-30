import type { Choice } from '../../lib/ideas';

/** In the order they are shown. */
export const choices: { value: Choice; label: string }[] = [
  { value: 'skip', label: 'Skip' },
  { value: 'ok', label: 'Happy to go' },
  { value: 'love', label: 'Love it' },
];

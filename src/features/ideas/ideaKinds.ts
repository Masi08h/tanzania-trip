import type { IconName } from '../../components/Icon';
import type { IdeaKind } from '../../data/types';

/** What a place can be. */
export const ideaKinds: { value: IdeaKind; label: string; icon: IconName }[] = [
  { value: 'food', label: 'Food', icon: 'food' },
  { value: 'todo', label: 'Things to do', icon: 'todo' },
];

import type { IconName } from '../../components/Icon';
import type { IdeaKind } from '../../data/types';

/** The lists each stop has. */
export const ideaKinds: { value: IdeaKind; label: string; icon: IconName; empty: string }[] = [
  { value: 'food', label: 'Food', icon: 'food', empty: 'No food ideas yet.' },
  { value: 'todo', label: 'Things to do', icon: 'today', empty: 'Nothing to do yet.' },
];

import type { ComponentType } from 'react';
import type { IconName } from '../components/Icon';
import { DaysPage } from '../features/days/DaysPage';
import { ExplorePage } from '../features/explore/ExplorePage';
import { FamilyPage } from '../features/family/FamilyPage';

export interface Tab {
  id: string;
  label: string;
  icon: IconName;
  /** The page's colour. White text on it must reach 4.5:1 contrast. */
  accent: string;
  Page: ComponentType;
}

/** The pages, in tab order. The first one opens by default. */
export const tabs: Tab[] = [
  { id: 'explore', label: 'Explore', icon: 'map', accent: '#0b6e70', Page: ExplorePage },
  { id: 'days', label: 'Days', icon: 'days', accent: '#a8430a', Page: DaysPage },
  { id: 'family', label: 'Family', icon: 'family', accent: '#1e4e9c', Page: FamilyPage },
];

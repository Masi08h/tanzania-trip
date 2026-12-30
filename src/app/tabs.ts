import type { ComponentType } from 'react';
import type { IconName } from '../components/Icon';
import type { Trip } from '../data/types';
import { FamilyPage } from '../features/family/FamilyPage';
import { NowPage } from '../features/now/NowPage';
import { PlacesPage } from '../features/places/PlacesPage';
import { PlanPage } from '../features/plan/PlanPage';
import { isTripTime } from '../lib/itinerary';

export interface Tab {
  id: string;
  label: string;
  icon: IconName;
  /** The page's colour. White text on it must reach 4.5:1 contrast. */
  accent: string;
  Page: ComponentType;
  /** Leave out to always show the tab. */
  isShown?: (trip: Trip, today: string) => boolean;
}

/** The pages, in tab order. The first one shown opens by default. */
export const tabs: Tab[] = [
  { id: 'now', label: 'Now', icon: 'now', accent: '#2b6a3d', Page: NowPage, isShown: isTripTime },
  { id: 'places', label: 'Places', icon: 'map', accent: '#0b6e70', Page: PlacesPage },
  { id: 'plan', label: 'Plan', icon: 'days', accent: '#a8430a', Page: PlanPage },
  { id: 'family', label: 'Family', icon: 'family', accent: '#1e4e9c', Page: FamilyPage },
];

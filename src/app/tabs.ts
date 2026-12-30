import type { ComponentType } from 'react';
import type { IconName } from '../components/Icon';
import { MapPage } from '../features/map/MapPage';
import { PlanPage } from '../features/plan/PlanPage';
import { TodayPage } from '../features/today/TodayPage';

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
  { id: 'plan', label: 'Plan', icon: 'plan', accent: '#0b6e70', Page: PlanPage },
  { id: 'today', label: 'Today', icon: 'today', accent: '#a8430a', Page: TodayPage },
  { id: 'map', label: 'Map', icon: 'map', accent: '#1e4e9c', Page: MapPage },
];

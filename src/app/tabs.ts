import type { ComponentType } from 'react';
import type { IconName } from '../components/Icon';
import { BookingsPage } from '../features/bookings/BookingsPage';
import { PackingPage } from '../features/packing/PackingPage';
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
  { id: 'bookings', label: 'Bookings', icon: 'bookings', accent: '#1e4e9c', Page: BookingsPage },
  { id: 'packing', label: 'Packing', icon: 'packing', accent: '#2b6a3d', Page: PackingPage },
];

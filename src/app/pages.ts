import type { ComponentType } from 'react';
import { HomePage } from '../features/home/HomePage';
import { MapPage } from '../features/map/MapPage';
import { TripPage } from '../features/plan/TripPage';
import { WeekPage } from '../features/plan/WeekPage';
import { VotePage } from '../features/vote/VotePage';
import { WherePage } from '../features/where/WherePage';

export interface PageProps {
  /** The part of the address after the page, such as the date in #week/2027-06-04. Empty if there isn't one. */
  param: string;
}

export interface Page {
  /** The page's address, as in #home. */
  id: string;
  /** Pages with a label are tabs. */
  tab?: string;
  /** The tab to mark while a page further in is open. */
  under?: string;
  Page: ComponentType<PageProps>;
}

/** Every page. The first one opens by default. */
export const pages: Page[] = [
  { id: 'home', tab: 'Home', Page: HomePage },
  { id: 'vote', tab: 'Vote', Page: VotePage },
  { id: 'map', tab: 'Map', Page: MapPage },
  { id: 'week', under: 'home', Page: WeekPage },
  { id: 'trip', under: 'home', Page: TripPage },
  { id: 'where', Page: WherePage },
];
export const tabs = pages.filter((page) => page.tab);

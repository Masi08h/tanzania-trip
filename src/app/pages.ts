import type { ComponentType } from 'react';
import { HomePage } from '../features/home/HomePage';
import { MapPage } from '../features/map/MapPage';
import { CalendarPage } from '../features/calendar/CalendarPage';
import { IdeasPage } from '../features/guide/IdeasPage';
import { RoutePage } from '../features/route/RoutePage';
import { WherePage } from '../features/where/WherePage';

export interface PageProps {
  /** The part of the address after the page, such as the date in #calendar/2027-06-04. Empty if there isn't one. */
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
  { id: 'calendar', tab: 'Calendar', Page: CalendarPage },
  { id: 'map', tab: 'Map', Page: MapPage },
  { id: 'trip', under: 'calendar', Page: RoutePage },
  { id: 'ideas', under: 'calendar', Page: IdeasPage },
  { id: 'where', Page: WherePage },
];
export const tabs = pages.filter((page) => page.tab);

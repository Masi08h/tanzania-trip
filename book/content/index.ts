import type { Region } from '../types';
import { arusha } from './arusha';
import { dar } from './dar';
import { kilimanjaro } from './kilimanjaro';
import { mafiaKilwa } from './mafiaKilwa';
import { northernParks } from './northernParks';
import { south } from './south';
import { stoneTown } from './stoneTown';
import { usambara } from './usambara';
import { west } from './west';
import { zanzibarNorth } from './zanzibarNorth';
import { zanzibarSouthEast } from './zanzibarSouthEast';

/** The regions, in the order of the book: from the north round to the coast and islands, then the south and west. */
export const regions: Region[] = [arusha, kilimanjaro, northernParks, usambara, dar, stoneTown, zanzibarNorth, zanzibarSouthEast, mafiaKilwa, south, west];

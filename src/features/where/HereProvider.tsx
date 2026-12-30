import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Stop } from '../../data/types';
import { localNow } from '../../lib/dates';
import { stopNear, stopToShow, type SavedPlace } from '../../lib/here';
import { isTripTime } from '../../lib/itinerary';
import { useNow } from '../../lib/useNow';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';

const KEY = 'tanzania-trip/place';
/** A rough position is enough to tell one destination from another, and it's faster. */
const ROUGH: PositionOptions = { enableHighAccuracy: false, timeout: 15_000, maximumAge: 600_000 };

const problems = {
  blocked: "This app isn't allowed to see your location. Pick a place below instead.",
  unavailable: "Couldn't find your location. Pick a place below instead.",
};

interface Here {
  /** The destination every page is about. Missing only while the trip has none. */
  stop?: Stop;
  /** True until someone has said where they are on this phone. */
  isNew: boolean;
  choose: (stopId: string) => void;
  /** Works it out from the phone's location, which stays on the phone. */
  findMe: (onFound: () => void) => void;
  finding: boolean;
  /** Why the location didn't work, or empty. */
  problem: string;
}
const HereContext = createContext<Here | null>(null);
export const useHere = () => useContext(HereContext)!;

function load(): SavedPlace | undefined {
  try { return JSON.parse(localStorage.getItem(KEY) ?? 'null') ?? undefined; } catch { return undefined; }
}

export function HereProvider({ children }: { children: ReactNode }) {
  const trip = useTrip();
  const store = useTripStore();
  const toast = useToast();
  const today = localNow(new Date(useNow())).date;
  const [saved, setSaved] = useState(load);
  const [finding, setFinding] = useState(false);
  const [problem, setProblem] = useState('');

  const save = useCallback((place: SavedPlace) => {
    setSaved(place);
    try { localStorage.setItem(KEY, JSON.stringify(place)); } catch { /* we'll ask again next time */ }
  }, []);

  const saveSpot = useCallback(({ coords }: GeolocationPosition) => {
    const now = localNow().date;
    const near = stopNear(store.get(), { lat: coords.latitude, lng: coords.longitude });
    const stop = near ?? stopToShow(store.get(), now);
    if (stop) save({ stopId: stop.id, date: now, follow: true });
    return { near, stop };
  }, [store, save]);

  // Someone who used their location once is moved along with the trip, checked once a day.
  const isDue = saved?.follow === true && saved.date !== today && isTripTime(trip, today);
  useEffect(() => {
    if (isDue) navigator.geolocation?.getCurrentPosition(saveSpot, () => {}, ROUGH);
  }, [isDue, saveSpot]);

  const stop = stopToShow(trip, today, saved);
  const value = useMemo<Here>(() => ({
    stop,
    isNew: saved === undefined && stop !== undefined,
    finding,
    problem,
    choose: (stopId) => { setProblem(''); save({ stopId, date: localNow().date, follow: false }); },
    findMe(onFound) {
      setProblem('');
      if (!navigator.geolocation) return setProblem(problems.unavailable);
      setFinding(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFinding(false);
          const { near, stop: shown } = saveSpot(position);
          if (!near && shown) toast(`You're not near one of our stops yet, so this is ${shown.name}`);
          onFound();
        },
        (error) => {
          setFinding(false);
          setProblem(error.code === error.PERMISSION_DENIED ? problems.blocked : problems.unavailable);
        },
        ROUGH,
      );
    },
  }), [stop, saved, finding, problem, save, saveSpot, toast]);

  return <HereContext value={value}>{children}</HereContext>;
}

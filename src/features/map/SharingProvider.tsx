import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Share } from '../../data/types';
import { useNow } from '../../lib/useNow';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';

export const SHARE_HOURS = 4;
const REFRESH = 60_000;
const GPS: PositionOptions = { enableHighAccuracy: true, timeout: 20_000, maximumAge: 15_000 };

interface Sharing {
  /** This person's own location, while it's shared. */
  mine?: Share;
  /** Why the phone's location didn't work, or empty. */
  problem: string;
  finding: boolean;
  usePhone: (onShared: () => void) => void;
  useSpot: (lat: number, lng: number) => void;
  stop: () => void;
}
const SharingContext = createContext<Sharing | null>(null);
export const useSharing = () => useContext(SharingContext)!;

/**
 * Shares this person's location, and keeps it fresh on every page while the app is open.
 * Browsers don't let a website follow a phone once the app is closed.
 */
export function SharingProvider({ children }: { children: ReactNode }) {
  const store = useTripStore();
  const { shares } = useTrip();
  const { me, asMe } = useMe();
  const now = useNow();
  const [problem, setProblem] = useState('');
  const [finding, setFinding] = useState(false);

  const mine = shares.find((share) => share.id === me?.id && share.expiresAt > now);
  const following = mine?.live ? mine.id : undefined;

  const save = useCallback((id: string, lat: number, lng: number, live: boolean, restart: boolean) => {
    const time = Date.now();
    const before = store.get().shares.find((share) => share.id === id);
    const expiresAt = !restart && before ? before.expiresAt : time + SHARE_HOURS * 3_600_000;
    store.put('shares', { id, lat, lng, live, updatedAt: time, expiresAt });
  }, [store]);

  // Once it runs out, delete it, so no old location is kept.
  const ranOut = shares.some((share) => share.id === me?.id && share.expiresAt <= now);
  useEffect(() => { if (ranOut && me) store.remove('shares', me.id); }, [ranOut, me, store]);

  // Follow the phone for as long as this person is sharing live.
  useEffect(() => {
    if (!following || !navigator.geolocation) return;
    const watch = navigator.geolocation.watchPosition(({ coords }) => {
      const last = store.get().shares.find((share) => share.id === following);
      if (last?.live && Date.now() - last.updatedAt >= REFRESH) save(following, coords.latitude, coords.longitude, true, false);
    }, undefined, GPS);
    return () => navigator.geolocation.clearWatch(watch);
  }, [following, store, save]);

  const value: Sharing = {
    mine,
    problem,
    finding,
    usePhone(onShared) {
      setProblem('');
      if (!navigator.geolocation) return setProblem(problems.unavailable);
      setFinding(true);
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          setFinding(false);
          asMe((person) => save(person.id, coords.latitude, coords.longitude, true, true));
          onShared();
        },
        (error) => {
          setFinding(false);
          setProblem(error.code === error.PERMISSION_DENIED ? problems.blocked : problems.unavailable);
        },
        GPS,
      );
    },
    useSpot: (lat, lng) => asMe((person) => save(person.id, lat, lng, false, true)),
    stop() {
      setProblem('');
      if (me) store.remove('shares', me.id);
    },
  };

  return <SharingContext value={value}>{children}</SharingContext>;
}

const problems = {
  blocked: "This app isn't allowed to see your location. Allow it in your browser's settings, or pick a spot on the map.",
  unavailable: "Couldn't find your location. Try again outside, or pick a spot on the map.",
};

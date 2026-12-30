import { useState, type ReactNode } from 'react';
import { Icon } from '../../components/Icon';
import { localNow, onDay } from '../../lib/dates';
import { isSaved, suggestDay, type Gap, type GuideDay } from '../../lib/guide';
import type { Entry } from '../../lib/slots';
import { useTrip } from '../../state/TripContext';
import { GlutenLabel } from '../gluten/GlutenLabel';
import { useMe } from '../people/MeProvider';
import { useSuggest } from './useSuggest';

interface DayGuideProps {
  day: GuideDay;
  /** Shown across the top when this is the first thing on the page. */
  picture?: ReactNode;
  onOpen: (entry: Entry) => void;
}

/** A day planned for us: swap anything we don't fancy, then put it all to the vote. */
export function DayGuide({ day, picture, onOpen }: DayGuideProps) {
  const trip = useTrip();
  const { asMe } = useMe();
  const suggest = useSuggest();
  /** How many times each slot has been swapped. */
  const [swaps, setSwaps] = useState<Record<string, number>>({});

  const { date, stop } = day;
  const when = onDay(date, localNow().date);
  const pickFor = ({ entry, picks }: Gap) => picks[(swaps[entry.id] ?? 0) % picks.length];
  const gaps = day.gaps.filter(({ picks }) => picks.length > 0);

  const suggestAll = () => asMe((me) => {
    const plan = gaps.map((gap) => ({ slot: gap.entry.slot, place: pickFor(gap) }));
    suggest(suggestDay(trip, stop, plan, me.id), `Up for the vote: ${when}`, stop);
  });

  return (
    <section className={`glass day-guide ${picture ? 'first' : ''}`}>
      {picture}
      <div className="next-text">
        <h2 className="name">An idea for {when}</h2>
        <ul className="guide-rows">
          {gaps.map((gap) => {
            const { entry, picks } = gap;
            const place = pickFor(gap);
            return (
              <li key={entry.id}>
                <button className="entry" onClick={() => onOpen(entry)}>
                  <span className="time">{entry.time || 'Any time'}</span>
                  <span className="entry-text">
                    <span className="entry-title">{place.name}</span>
                    {place.note && <span className="sub">{place.note}</span>}
                    {place.kind === 'food' && !(isSaved(place) && place.atStay) && <GlutenLabel place={place} />}
                  </span>
                </button>
                {picks.length > 1 && <button className="btn icon" aria-label={`Swap ${place.name}`} onClick={() => setSwaps({ ...swaps, [entry.id]: (swaps[entry.id] ?? 0) + 1 })}><Icon name="swap" /></button>}
              </li>
            );
          })}
        </ul>
        <button className={`btn ${picture ? 'primary' : ''}`} onClick={suggestAll}>Put {gaps.length > 1 ? 'this day' : 'it'} to the vote</button>
        <a className="menu-row" href="#ideas">All ideas for {stop.name}<Icon name="right" /></a>
      </div>
    </section>
  );
}

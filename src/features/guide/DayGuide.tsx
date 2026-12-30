import { useState, type ReactNode } from 'react';
import { Icon } from '../../components/Icon';
import { clock, localNow, onDay } from '../../lib/dates';
import { isStay, suggestDay, type Gap, type GuideDay } from '../../lib/guide';
import { startOf, type Entry } from '../../lib/slots';
import { useTrip } from '../../state/TripContext';
import { GlutenLabel } from '../gluten/GlutenLabel';
import { useMe } from '../people/MeProvider';
import { isAlone, useSuggest } from './useSuggest';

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

  const { date, stop, gaps } = day;
  const what = gaps.length > 1 ? 'this day' : 'it';
  const when = onDay(date, localNow().date);
  const pickFor = ({ entry, picks }: Gap) => picks[(swaps[entry.id] ?? 0) % picks.length];

  const suggestAll = () => asMe((me) => {
    const plan = gaps.map((gap) => ({ slot: gap.entry.slot, place: pickFor(gap) }));
    suggest(suggestDay(trip, stop, plan, me.id), `Up for the vote: ${when}`, stop);
  });

  return (
    <section className={`glass day-guide ${picture ? 'first' : ''}`}>
      {picture}
      <div className="next-text">
        <div className="section">
          <h2 className="name">An idea for {when}</h2>
          <a className="link" href="#ideas" aria-label={`All ideas for ${stop.name}`}>All ideas<Icon name="right" /></a>
        </div>
        <ul className="guide-rows">
          {gaps.map((gap) => {
            const { entry, picks } = gap;
            const place = pickFor(gap);
            return (
              <li key={entry.id}>
                <button className="entry" onClick={() => onOpen(entry)}>
                  <span className="time">{clock(startOf(entry.slot, place)) || 'Any time'}</span>
                  <span className="entry-text">
                    <span className="entry-title">{place.name}</span>
                    {(place.note || place.price) && <span className="sub">{[place.note, place.price].filter(Boolean).join(' ')}</span>}
                    {place.kind === 'food' && !isStay(place) && <GlutenLabel place={place} />}
                  </span>
                </button>
                {picks.length > 1 && <button className="btn swap" aria-label={`Swap ${place.name}`} onClick={() => setSwaps({ ...swaps, [entry.id]: (swaps[entry.id] ?? 0) + 1 })}><Icon name="swap" />Swap</button>}
              </li>
            );
          })}
        </ul>
        <button className={`btn ${picture ? 'primary' : ''}`} onClick={suggestAll}>{isAlone(trip) ? `Add ${what} to the calendar` : `Put ${what} to the vote`}</button>
      </div>
    </section>
  );
}

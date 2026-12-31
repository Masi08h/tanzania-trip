import { useState } from 'react';
import { Icon } from '../../components/Icon';
import { pictureFor } from '../../data/photos';
import { clock, localNow, onDay } from '../../lib/dates';
import { suggestDay, type Gap, type GuideDay } from '../../lib/guide';
import { startOf, type Entry } from '../../lib/slots';
import { researchOn } from '../../lib/suggestions';
import { useTrip } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';
import { PlacePicture } from './PlacePicture';
import { PlaceSummary } from './PlaceSummary';
import { usePicture } from './usePicture';
import { isAlone, useSuggest } from './useSuggest';

interface DayGuideProps {
  day: GuideDay;
  /** The first thing on the page gets a picture across the top, and the main button. */
  isFirst?: boolean;
  onOpen: (entry: Entry) => void;
}

/** A day planned for us: swap anything we don't fancy, then put it all to the vote. */
export function DayGuide({ day, isFirst, onOpen }: DayGuideProps) {
  const trip = useTrip();
  const { asMe } = useMe();
  const suggest = useSuggest();
  /** How many times each slot has been swapped. */
  const [swaps, setSwaps] = useState<Record<string, number>>({});

  const { date, stop, gaps } = day;
  const what = gaps.length > 1 ? 'this day' : 'it';
  const when = onDay(date, localNow().date);
  const pickFor = ({ entry, picks }: Gap) => picks[(swaps[entry.id] ?? 0) % picks.length];
  // The first place we have a real picture of. A picture of something similar would leave you guessing which place it isn't.
  const picture = usePicture(gaps.map(pickFor).find((place) => researchOn(place)?.photo?.isPlace));

  const suggestAll = () => asMe((me) => {
    const plan = gaps.map((gap) => ({ slot: gap.entry.slot, place: pickFor(gap) }));
    suggest(suggestDay(trip, stop, plan, me.id), `Up for the vote: ${when}`, stop);
  });

  return (
    <section className={`glass day-guide ${isFirst ? 'first' : ''}`}>
      {isFirst && <PlacePicture picture={picture} area={pictureFor(stop.name)} />}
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
                    <PlaceSummary place={place} stop={stop} />
                  </span>
                </button>
                {picks.length > 1 && <button className="btn swap" aria-label={`Swap ${place.name}`} onClick={() => setSwaps({ ...swaps, [entry.id]: (swaps[entry.id] ?? 0) + 1 })}><Icon name="swap" />Swap</button>}
              </li>
            );
          })}
        </ul>
        <button className={`btn ${isFirst ? 'primary' : ''}`} onClick={suggestAll}>{isAlone(trip) ? `Add ${what} to the calendar` : `Put ${what} to the vote`}</button>
      </div>
    </section>
  );
}

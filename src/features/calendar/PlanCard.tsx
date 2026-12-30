import { useId, useRef, useState, type FormEvent } from 'react';
import { Dialog } from '../../components/Dialog';
import { Icon } from '../../components/Icon';
import type { Idea, Slot } from '../../data/types';
import { clock, localNow, mediumDate, minutesOf, onDay, timeOf } from '../../lib/dates';
import { asIdea, placesFor, type Place } from '../../lib/guide';
import { dailySlots, groupDays, stopOn } from '../../lib/itinerary';
import { newId } from '../../lib/newId';
import { changeEntry, decidePlace, entriesOn, entryOf, hasPlan, isFixed, removeSlot, suggestPlace, usualLength, type Entry } from '../../lib/slots';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { PlaceDetails } from '../guide/PlaceDetails';
import { isAlone, useSuggest } from '../guide/useSuggest';
import { useMe } from '../people/MeProvider';
import { Suggestions } from './Suggestions';

const LAST_MINUTE = 24 * 60 - 1;
const endAfter = (time: string, length: number) => timeOf(Math.min(minutesOf(time) + length, LAST_MINUTE));

interface PlanCardProps {
  /** What's being filled in or changed. Missing for something new. */
  entry?: Entry;
  /** Where the calendar was tapped, for something new. An empty time means nobody picked one. */
  date?: string;
  time?: string;
  /** Opens with an empty name and the suggestions showing, to put up something else. */
  isRival?: boolean;
  onClose: () => void;
  /** After it's saved. */
  onDone: () => void;
}

/** The one card for adding something to the calendar and for changing it: what, when, and ideas if you want them. */
export function PlanCard({ entry, date: tappedDate = '', time = '', isRival = false, onClose, onDone }: PlanCardProps) {
  const trip = useTrip();
  const store = useTripStore();
  const toast = useToast();
  const suggest = useSuggest();
  const { asMe } = useMe();

  /** Something with a plan or a vote on it already, rather than an open lunch or dinner. */
  const changing = entry && entry.phase !== 'empty' ? entry : undefined;
  const isNaming = changing !== undefined && isFixed(changing.slot);
  const nameNow = changing && !isRival && hasPlan(changing) ? changing.title : '';
  const startNow = entry ? entry.time : time;

  const [id] = useState(newId);
  const [name, setName] = useState(nameNow);
  /** The suggestion behind the name, if it came from one. */
  const [chosen, setChosen] = useState<Place>();
  const [date, setDate] = useState(entry?.date ?? tappedDate);
  const [start, setStart] = useState(startNow);
  /** How long it lasts, kept while the times are being typed. */
  const [length, setLength] = useState(entry?.length ?? usualLength('activity'));
  const [end, setEnd] = useState(startNow && endAfter(startNow, length));
  const [isDecided, setIsDecided] = useState(false);
  const [showsIdeas, setShowsIdeas] = useState(isRival);
  const [viewing, setViewing] = useState<Place>();
  const [error, setError] = useState<{ in: 'name' | 'time'; text: string }>();
  const nameBox = useRef<HTMLInputElement>(null);
  const nameId = useId();
  const errorId = useId();

  const stop = stopOn(trip, date);
  const days = groupDays(trip).flatMap((group) => group.days);
  const lasts = start && end && minutesOf(end) > minutesOf(start) ? minutesOf(end) - minutesOf(start) : undefined;
  const typed = name.trim();
  const isNew = typed !== '' && typed !== nameNow;

  const slot = slotToFill();
  const removed = entry ? [] : trip.slots.filter((item) => item.off && item.date === date);

  /** The open lunch or dinner this belongs in, or something extra on that day. */
  function slotToFill(): Slot {
    if (changing) return { ...changing.slot, time: start };
    const open = entriesOn(trip, date).filter(({ phase }) => phase === 'empty');
    const meal = !start || minutesOf(start) >= 16 * 60 ? 'dinner' : 'lunch';
    const wanted = entry ? open.find((other) => other.id === entry.id || other.kind === entry.kind) : chosen?.kind === 'food' ? open.find(({ kind }) => kind === meal) : undefined;
    return { ...(wanted?.slot ?? { id, date, kind: 'activity', title: '' }), time: start || wanted?.time || '', ...(lasts && lasts !== wanted?.length && { length: lasts }) };
  }

  function changeDate(value: string) {
    // A suggestion belongs to its own destination.
    if (chosen && stopOn(trip, value)?.id !== stop?.id) { setChosen(undefined); setName(nameNow); }
    setDate(value);
  }
  function changeStart(value: string) {
    setError(undefined);
    // Keeps how long it lasts, as calendars do.
    if (value) setEnd(endAfter(value, length));
    setStart(value);
  }
  function changeEnd(value: string) {
    setError(undefined);
    if (value && start && minutesOf(value) > minutesOf(start)) setLength(minutesOf(value) - minutesOf(start));
    setEnd(value);
  }
  function choose(place: Place) {
    setChosen(place);
    setName(place.name);
    setShowsIdeas(false);
    setViewing(undefined);
    setError(undefined);
  }

  function ideaBy(personId: string): Idea {
    const kind = slot.kind === 'activity' ? 'todo' : 'food';
    const known = chosen ?? (stop && placesFor(trip, stop, slot).find((place) => place.name.toLowerCase() === typed.toLowerCase()));
    return known ? asIdea(known, stop?.id ?? '', personId) : { id: newId(), stopId: stop?.id ?? '', kind, name: typed, note: '', price: '', link: '', addedBy: personId };
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (!typed && (!changing || nameNow || isRival)) {
      nameBox.current?.focus();
      return setError({ in: 'name', text: 'Type a name, or choose a suggestion.' });
    }
    if (start && end && !lasts) return setError({ in: 'time', text: 'It has to end after it starts.' });
    // A fixed thing nobody votes on, such as a flight, isn't a place anyone could suggest again.
    if (!changing && isDecided && !chosen) {
      suggest([{ collection: 'slots', id: slot.id, item: { ...slot, title: typed, choice: { ideaId: '' } } }], 'Added to the calendar');
      return onDone();
    }
    asMe((me) => {
      if (changing) {
        const idea = isNew && !(isNaming && !chosen) ? ideaBy(me.id) : undefined;
        const { changes, vote } = changeEntry(trip, changing, { date, time: start, length: lasts, idea, isRival, title: isNaming && isNew ? typed : undefined }, me.id);
        suggest(changes, vote === 'time' ? `${clock(start)} suggested. Everyone votes on it.` : vote === 'place' ? `${idea!.name} suggested. Everyone votes on it.` : 'Saved', stop, 'Saved');
      } else {
        const idea = ideaBy(me.id);
        suggest((isDecided ? decidePlace : suggestPlace)(trip, slot, idea, me.id), isDecided ? 'Added to the calendar' : `${idea.name} suggested. Everyone votes on it.`, stop);
      }
      onDone();
    });
  }

  if (viewing) return <PlaceDetails place={viewing} stop={stop} suggestLabel="Choose it" onSuggest={() => choose(viewing)} onClose={() => setViewing(undefined)} />;

  if (showsIdeas) {
    const leave = () => setShowsIdeas(false);
    return <Dialog title={stop ? `Suggestions for ${stop.name}` : 'Suggestions'} startAtTitle onBack={leave} onClose={leave}><Suggestions entry={entryOf(trip, { ...slot, date })} onChoose={choose} onOpen={setViewing} /></Dialog>;
  }

  const problemWith = (box: 'name' | 'time') => error?.in === box && <span id={errorId} role="alert" className="error">{error.text}</span>;
  const marks = (box: 'name' | 'time') => (error?.in === box ? { 'aria-invalid': true, 'aria-describedby': errorId } : {});

  const title = changing ? (isRival ? `Something else for ${changing.label === changing.slot.title ? changing.label : changing.label.toLowerCase()}` : `Change ${changing.title}`) : entry ? `${entry.label}, ${onDay(entry.date, localNow().date)}` : 'New plan';
  return (
    <Dialog title={title} startAtTitle onClose={onClose}>
      <form className="form" onSubmit={save} noValidate>
        <div className="form-label">
          <label htmlFor={nameId}>What</label>
          <input id={nameId} ref={nameBox} className="field" name="plan" autoComplete="off" value={name} {...marks('name')} onChange={(event) => { setName(event.target.value); setChosen(undefined); setError(undefined); }} />
          {problemWith('name')}
        </div>
        <button type="button" className="btn" onClick={() => setShowsIdeas(true)}><Icon name="idea" />Suggestions</button>
        <div className="fields times">
          <label>Day<select className="field" value={date} onChange={(event) => changeDate(event.target.value)}>{days.map((day) => <option key={day} value={day}>{mediumDate(day)}</option>)}</select></label>
          <label className="half">Starts<input className="field" type="time" value={start} {...marks('time')} onChange={(event) => changeStart(event.target.value)} /></label>
          <label className="half">Ends<input className="field" type="time" value={end} {...marks('time')} onChange={(event) => changeEnd(event.target.value)} /></label>
          {problemWith('time')}
        </div>
        {!changing && (
          <label className="tick-row filter">
            <input type="checkbox" checked={isDecided} onChange={(event) => setIsDecided(event.target.checked)} />
            <span>Already decided, such as a flight</span>
          </label>
        )}
        <button className="btn primary">{changing && !isRival ? 'Save' : isDecided || isAlone(trip) ? 'Add' : 'Suggest'}</button>
      </form>
      {removed.map((item) => {
        const label = dailySlots.find(({ kind }) => kind === item.kind)!.label;
        return <button key={item.id} type="button" className="btn" onClick={() => { toast(`${label} is back`, store.remove('slots', item.id)); onDone(); }}>Put {label.toLowerCase()} back</button>;
      })}
      <div className="form-end">
        {entry && !isRival && <button className="btn quiet" onClick={() => { toast(`${entry.title} taken off`, store.change(removeSlot(trip, entry.slot))); onClose(); }}>Take off the calendar</button>}
        <button className="btn quiet" onClick={onClose}>Cancel</button>
      </div>
    </Dialog>
  );
}

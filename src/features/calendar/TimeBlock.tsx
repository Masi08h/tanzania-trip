import type { CSSProperties, PointerEvent } from 'react';
import { Icon } from '../../components/Icon';
import { mediumDate } from '../../lib/dates';
import { warningFor } from '../../lib/gluten';
import { tipFor, type Place } from '../../lib/guide';
import { endOf, hasPlan, needsMe, type Entry } from '../../lib/slots';
import { useTrip } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';
import type { Dragged } from './useGridDrag';

interface TimeBlockProps {
  entry: Entry;
  /** What the guide would do with it, while it's empty. */
  pick?: Place;
  style?: CSSProperties;
  /** True while it's being dragged somewhere else. */
  isMoving?: boolean;
  onOpen: () => void;
  /** Without this it can't be dragged, as with things that have no time. */
  onDrag?: (event: PointerEvent, mode: Dragged['mode']) => void;
}

/** One thing on the time grid. Faint with a dashed edge while it's only an idea. */
export function TimeBlock({ entry, pick, style, isMoving, onOpen, onDrag }: TimeBlockProps) {
  const trip = useTrip();
  const { me } = useMe();
  const { phase, label, title, time, date, kind, slot } = entry;
  const warning = warningFor(trip, entry);
  const isMyTurn = needsMe(trip, entry, me?.id);
  const tip = phase === 'empty' ? (pick ? tipFor(pick) : 'Suggest a place') : phase === 'time' ? 'Pick a time first' : phase === 'voting' ? 'Vote on what to do' : phase === 'leading' ? 'Leading' : '';
  const gluten = warning && (warning === 'unsafe' ? 'Not safe for gluten' : 'Gluten: ask first');
  const spoken = [`${mediumDate(date)}, ${time ? `${time} to ${endOf(entry)}` : 'any time'}`, title, label !== title && label, tip, gluten, isMyTurn && 'Vote'].filter(Boolean).join('. ');

  return (
    <button className={`block ${phase} ${isMoving ? 'moving' : ''}`} style={style} aria-label={spoken} onClick={onOpen} onPointerDown={onDrag && ((event) => onDrag(event, 'move'))} onContextMenu={onDrag && ((event) => event.preventDefault())}>
      <span className="block-title">{phase === 'empty' && pick ? pick.name : title}</span>
      <span className="block-more">{[time, (hasPlan(entry) || pick) && label !== title && (kind !== 'activity' || slot.title) && label].filter(Boolean).join(' ')}</span>
      {warning && <Icon name="warn" />}
      {isMyTurn && <span className="block-vote">Vote</span>}
      {onDrag && <span className="block-end" onPointerDown={(event) => { event.stopPropagation(); onDrag(event, 'resize'); }} />}
    </button>
  );
}

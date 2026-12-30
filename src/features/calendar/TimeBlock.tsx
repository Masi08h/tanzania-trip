import type { CSSProperties, PointerEvent } from 'react';
import { Icon } from '../../components/Icon';
import { clock, mediumDate } from '../../lib/dates';
import { warningFor } from '../../lib/gluten';
import { endOf, hasPlan, needsMe, type Entry } from '../../lib/slots';
import { useTrip } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';
import type { Dragged } from './useGridDrag';

interface TimeBlockProps {
  entry: Entry;
  style?: CSSProperties;
  /** True while it's being dragged somewhere else. */
  isMoving?: boolean;
  onOpen: () => void;
  /** Without this it can't be dragged, as with things that have no time. */
  onDrag?: (event: PointerEvent, mode: Dragged['mode']) => void;
}

/** One thing on the time grid. Faint with a dashed edge while there's no plan for it. */
export function TimeBlock({ entry, style, isMoving, onOpen, onDrag }: TimeBlockProps) {
  const trip = useTrip();
  const { me } = useMe();
  const { phase, label, title, time, date, kind, slot } = entry;
  const warning = warningFor(trip, entry);
  const isMyTurn = needsMe(trip, entry, me?.id);
  const tip = phase === 'empty' ? 'Nothing planned' : phase === 'time' ? 'Pick a time first' : phase === 'voting' ? 'Vote on what to do' : phase === 'leading' ? 'Leading' : '';
  const gluten = warning && (warning === 'unsafe' ? 'Not safe for gluten' : 'Gluten: ask first');
  const spoken = [`${mediumDate(date)}, ${time ? `${clock(time)} to ${clock(endOf(entry))}` : 'any time'}`, title, label !== title && label, tip, gluten, isMyTurn && 'Vote'].filter(Boolean).join('. ');

  return (
    <button className={`block ${phase} ${isMoving ? 'moving' : ''}`} style={style} aria-label={spoken} onClick={onOpen} onPointerDown={onDrag && ((event) => onDrag(event, 'move'))} onContextMenu={onDrag && ((event) => event.preventDefault())}>
      <span className="block-title">{title}</span>
      {phase !== 'empty' && <span className="block-more">{[clock(time), hasPlan(entry) && label !== title && (kind !== 'activity' || slot.title) && label].filter(Boolean).join(' ')}</span>}
      {warning && <Icon name="warn" />}
      {isMyTurn && <span className="block-vote">Vote</span>}
      {onDrag && <span className="block-end" onPointerDown={(event) => { event.stopPropagation(); onDrag(event, 'resize'); }} />}
    </button>
  );
}

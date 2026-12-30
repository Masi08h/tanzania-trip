import { Icon } from '../../components/Icon';

interface CalendarBarProps {
  /** The days on show, such as '28 to 30 May'. */
  heading: string;
  /** Where those days are, when there's only one. */
  place?: string;
  /** Missing when there's nothing earlier or later to show. */
  onEarlier?: () => void;
  onLater?: () => void;
  /** Goes back to now, or to the start of the trip before it begins. Missing while that's already in view. */
  onHome?: () => void;
  isTripOn: boolean;
  /** 'day' is one day opened from the month. */
  view: 'week' | 'month' | 'day';
  onMonth: () => void;
  /** How many votes are waiting for this person. */
  votes: number;
  onVote: () => void;
  onAdd: () => void;
  onMore: () => void;
}

/** Everything that controls the calendar, in one slim row, or two on a phone. */
export function CalendarBar({ heading, place, onEarlier, onLater, onHome, isTripOn, view, onMonth, votes, onVote, onAdd, onMore }: CalendarBarProps) {
  return (
    <div className="calendar-bar">
      <div className="calendar-dates">
        {view !== 'month' && <button className="btn icon" aria-label="Earlier" disabled={!onEarlier} onClick={onEarlier}><Icon name="left" /></button>}
        <h2 aria-live="polite">{heading}{place && <span className="sub"> {place}</span>}</h2>
        {onHome && <button className="btn" onClick={onHome}>{isTripOn ? 'Today' : 'Back to start'}</button>}
        {view !== 'month' && <button className="btn icon" aria-label="Later" disabled={!onLater} onClick={onLater}><Icon name="right" /></button>}
      </div>
      <nav className="switch" aria-label="View">
        <a className={`btn ${view === 'week' ? 'on' : ''}`} href="#calendar" aria-current={view === 'week' ? 'true' : undefined}>Week</a>
        <a className={`btn ${view === 'month' ? 'on' : ''}`} href="#calendar/month" aria-current={view === 'month' ? 'true' : undefined} onClick={onMonth}>Month</a>
      </nav>
      {votes > 0 && <button className="btn primary" onClick={onVote}>Vote<span aria-hidden="true"> {votes}</span><span className="only-read"> on what's waiting: {votes}</span></button>}
      <button className="btn icon" aria-label="Add" onClick={onAdd}><Icon name="add" size={22} /></button>
      <button className="btn icon" aria-label="More" onClick={onMore}><Icon name="more" /></button>
    </div>
  );
}

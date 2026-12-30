import { Icon } from '../../components/Icon';
import type { Booking } from '../../data/types';
import { shortDate } from '../../lib/dates';
import { bookingName } from '../../lib/itinerary';
import { bookingKinds } from './bookingKinds';

/** Facts shown under the tear line. The name and place are already on top. */
const ON_TOP = ['title', 'place', 'from', 'to'];

export function Ticket({ booking, onEdit }: { booking: Booking; onEdit: () => void }) {
  const { label, icon, fields } = bookingKinds[booking.kind];
  const facts = fields.filter(({ name }) => !ON_TOP.includes(name) && booking[name]);

  return (
    <section className="glass card ticket">
      <div>
        <div className="section">
          <span className="kind"><Icon name={icon} />{label}</span>
          <button className="btn icon quiet" aria-label={`Edit ${bookingName(booking)}`} onClick={onEdit}><Icon name="edit" /></button>
        </div>
        {booking.kind === 'flight' ? (
          <div className="leg">
            <span className="name">{booking.from}</span><span className="path" aria-label="to" role="img" /><span className="name">{booking.to}</span>
          </div>
        ) : (
          <><div className="name">{booking.title}</div><div className="sub">{booking.place}</div></>
        )}
      </div>
      <dl className="facts">
        {facts.map(({ name, label: fact, type }) => (
          <div key={name}>
            <dt className="sub">{name === 'confirmation' ? 'Confirmation' : fact}</dt>
            <dd className={name === 'confirmation' ? 'code' : undefined}>{type === 'date' ? shortDate(booking[name]) : booking[name]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

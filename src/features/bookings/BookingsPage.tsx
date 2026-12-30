import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { photos } from '../../data/photos';
import { byDate } from '../../lib/itinerary';
import { useTrip } from '../../state/TripContext';
import { useEditor } from '../../state/useEditor';
import { BookingForm } from './BookingForm';
import { Ticket } from './Ticket';

export function BookingsPage() {
  const { bookings } = useTrip();
  const editor = useEditor('bookings', 'Booking');
  const sorted = [...bookings].sort((a, b) => byDate(a.date, b.date) || byDate(a.time, b.time));

  return (
    <>
      <Screen title="Bookings" photo={photos.stoneTown} layout="grid" action={{ label: 'Add a booking', onClick: () => editor.add() }}>
        {sorted.map((booking) => <Ticket key={booking.id} booking={booking} onEdit={() => editor.edit(booking)} />)}
        {!sorted.length && <Card><p className="sub">No bookings yet. Add a flight, stay or tour.</p></Card>}
      </Screen>
      {editor.isOpen && <BookingForm editor={editor} />}
    </>
  );
}

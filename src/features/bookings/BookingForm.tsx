import { useState } from 'react';
import { FormDialog } from '../../components/FormDialog';
import { Icon } from '../../components/Icon';
import type { BookingKind } from '../../data/types';
import type { useEditor } from '../../state/useEditor';
import { bookingKinds, type BookingField } from './bookingKinds';

const blank: Record<BookingField, string> = { title: '', place: '', from: '', to: '', date: '', endDate: '', time: '', confirmation: '' };

export function BookingForm({ editor }: { editor: ReturnType<typeof useEditor<'bookings'>> }) {
  const [kind, setKind] = useState<BookingKind>(editor.current?.kind ?? 'flight');

  return (
    <FormDialog
      title={editor.current ? 'Edit booking' : 'Add a booking'}
      fields={bookingKinds[kind].fields}
      initial={editor.current ?? blank}
      saveLabel="Save booking"
      check={({ date, endDate }) => (kind === 'stay' && endDate <= date ? 'Check-out must be after check-in.' : undefined)}
      onSave={(values) => editor.save({ ...values, kind })}
      onDelete={editor.remove}
      onClose={editor.close}
    >
      <div className="choices" role="group" aria-label="Type of booking">
        {(Object.keys(bookingKinds) as BookingKind[]).map((option) => (
          <button key={option} type="button" className={`btn ${option === kind ? 'on' : ''}`} aria-pressed={option === kind} onClick={() => setKind(option)}>
            <Icon name={bookingKinds[option].icon} />{bookingKinds[option].label}
          </button>
        ))}
      </div>
    </FormDialog>
  );
}

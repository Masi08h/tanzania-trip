import { useState } from 'react';
import { Choices } from '../../components/Choices';
import { FormDialog } from '../../components/FormDialog';
import type { BookingKind } from '../../data/types';
import type { Editor } from '../../state/useEditor';
import { bookingKinds, type BookingField } from './bookingKinds';

const blank: Record<BookingField, string> = { title: '', place: '', from: '', to: '', date: '', endDate: '', time: '', confirmation: '' };

export function BookingForm({ editor }: { editor: Editor<'bookings'> }) {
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
      <Choices
        label="Type of booking"
        value={kind}
        options={(Object.keys(bookingKinds) as BookingKind[]).map((value) => ({ value, ...bookingKinds[value] }))}
        onChange={setKind}
      />
    </FormDialog>
  );
}

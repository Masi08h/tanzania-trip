import type { Field } from '../../components/FormDialog';
import type { IconName } from '../../components/Icon';
import type { Booking, BookingKind } from '../../data/types';

export type BookingField = Exclude<keyof Booking, 'id' | 'kind'>;

interface KindInfo {
  label: string;
  icon: IconName;
  fields: Field<BookingField>[];
}

const confirmation: Field<BookingField> = { name: 'confirmation', label: 'Confirmation number' };

/** What each kind of booking asks for. To add a kind, add it to BookingKind and then here. */
export const bookingKinds: Record<BookingKind, KindInfo> = {
  flight: {
    label: 'Flight',
    icon: 'flight',
    fields: [
      { name: 'from', label: 'From', required: 'Type where the flight leaves from.' },
      { name: 'to', label: 'To', required: 'Type where the flight lands.' },
      { name: 'date', label: 'Date', type: 'date', required: 'Pick a date first.' },
      { name: 'time', label: 'Departs', type: 'time' },
      confirmation,
    ],
  },
  stay: {
    label: 'Stay',
    icon: 'stay',
    fields: [
      { name: 'title', label: 'Name', required: 'Type the name of the stay.' },
      { name: 'place', label: 'Place' },
      { name: 'date', label: 'Check in', type: 'date', required: 'Pick a check-in date.' },
      { name: 'endDate', label: 'Check out', type: 'date', required: 'Pick a check-out date.' },
      confirmation,
    ],
  },
  tour: {
    label: 'Tour',
    icon: 'tour',
    fields: [
      { name: 'title', label: 'Name', required: 'Type the name of the tour.' },
      { name: 'place', label: 'Meeting place' },
      { name: 'date', label: 'Date', type: 'date', required: 'Pick a date first.' },
      { name: 'time', label: 'Starts', type: 'time' },
      confirmation,
    ],
  },
};

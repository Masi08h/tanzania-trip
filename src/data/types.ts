/** Dates are 'YYYY-MM-DD' and times are 'HH:MM'. An empty string means "not decided yet". */
export interface Stop {
  id: string;
  name: string;
  arrive: string;
  leave: string;
  note: string;
}

export interface Idea {
  id: string;
  text: string;
}

export type BookingKind = 'flight' | 'stay' | 'tour';

export interface Booking {
  id: string;
  kind: BookingKind;
  /** Name of the stay or tour. Flights use `from` and `to` instead. */
  title: string;
  place: string;
  from: string;
  to: string;
  /** Flight or tour date, or check-in date for a stay. */
  date: string;
  /** Check-out date. Stays only. */
  endDate: string;
  time: string;
  confirmation: string;
}

/** Something planned for a day that isn't a booking, such as dinner. */
export interface DayPlan {
  id: string;
  date: string;
  time: string;
  title: string;
}

export interface PackingItem {
  id: string;
  name: string;
  packed: boolean;
}

export interface Trip {
  stops: Stop[];
  ideas: Idea[];
  bookings: Booking[];
  dayPlans: DayPlan[];
  packing: PackingItem[];
}

export type Collection = keyof Trip;
export type ItemOf<C extends Collection> = Trip[C][number];

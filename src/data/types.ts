/** Dates are 'YYYY-MM-DD' and times are 'HH:MM'. An empty string means "not decided yet". */
export interface Stop {
  id: string;
  name: string;
  arrive: string;
  leave: string;
  note: string;
}

export interface Person {
  id: string;
  name: string;
}

export type IdeaKind = 'food' | 'todo';

/** A place to eat or something to do at one stop. If the stop is deleted, its ideas are kept but not shown. */
export interface Idea {
  id: string;
  stopId: string;
  kind: IdeaKind;
  name: string;
  note: string;
  price: string;
  link: string;
  /** Person id. */
  addedBy: string;
}

/** One person's upvote. A separate item per vote, so two people voting at once can't overwrite each other. */
export interface Vote {
  id: string;
  ideaId: string;
  personId: string;
}

export type MealSlot = 'lunch' | 'dinner';

/** What we chose for a meal. No item means nothing is chosen yet. */
export interface Meal {
  id: string;
  date: string;
  slot: MealSlot;
  title: string;
  /** The food idea it came from, or empty. */
  ideaId: string;
  /** Person id. */
  chosenBy: string;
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

/** Something planned for a day that isn't a booking, such as a swim. */
export interface DayPlan {
  id: string;
  date: string;
  time: string;
  title: string;
  /** The idea it came from, if any. */
  ideaId?: string;
}

export interface PackingItem {
  id: string;
  name: string;
  packed: boolean;
}

export interface Trip {
  stops: Stop[];
  people: Person[];
  ideas: Idea[];
  votes: Vote[];
  meals: Meal[];
  bookings: Booking[];
  dayPlans: DayPlan[];
  packing: PackingItem[];
}

export type Collection = keyof Trip;
export type ItemOf<C extends Collection> = Trip[C][number];

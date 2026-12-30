/**
 * How safe a kitchen is for someone who gets sick from a shared fryer.
 * 'kitchen' means they told one of us they use a separate fryer and prep area.
 * 'food' means they have gluten-free food, but nobody has asked about the kitchen.
 * 'unsafe' means the fryer or prep area is shared, or someone reported that.
 */
export type GlutenLevel = 'kitchen' | 'food' | 'unsafe';

export interface GlutenCheck {
  level: GlutenLevel;
  /** Person id of who asked, or empty if it came from research. */
  by: string;
  /** When it was checked. */
  date: string;
  /** What a source said, in a sentence. */
  note?: string;
}

/**
 * Somewhere we stay. The app calls it a destination.
 * Dates are 'YYYY-MM-DD' and times are 'HH:MM'. An empty string means "not decided yet".
 */
export interface Stop {
  id: string;
  name: string;
  arrive: string;
  leave: string;
  note: string;
  /** Where it is on the map, when it isn't one of the places in places.ts. */
  lat?: number;
  lng?: number;
  /** The kitchen where we're staying. No check means nobody has asked. */
  gluten?: GlutenCheck;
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
  /** Where it is on the map, once known. */
  lat?: number;
  lng?: number;
  /** Whether we've been. Until someone says, the app goes by the days it was planned for. */
  done?: boolean;
  /** For food. No check means nobody has asked. */
  gluten?: GlutenCheck;
  /** Person id. */
  addedBy: string;
}

/** One person's vote. A separate item per vote, so two people voting at once can't overwrite each other. */
export interface Vote {
  id: string;
  ideaId: string;
  personId: string;
  /** Votes from before there was a choice count as 'love'. */
  choice?: 'love' | 'ok';
}

/** One person skipping an idea. Kept apart from votes, because the database only shows skips to the person who made them. */
export interface Skip {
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
  /** True when we're eating where we're staying. */
  atStay?: boolean;
  /** Person id. */
  chosenBy: string;
}

/** Something planned for a day that isn't a meal. */
export interface DayPlan {
  id: string;
  date: string;
  time: string;
  title: string;
  /** The idea it came from, if any. */
  ideaId?: string;
}

/** Someone not coming to a plan or meal. Everyone else is. */
export interface Absence {
  id: string;
  /** Id of the plan or meal. */
  eventId: string;
  personId: string;
}

/** Where someone is. The id is the person's id, so each person has one at most. */
export interface Share {
  id: string;
  lat: number;
  lng: number;
  /** True when it follows the phone, false when they picked a spot on the map. */
  live: boolean;
  /** Milliseconds, as from Date.now(). */
  updatedAt: number;
  expiresAt: number;
}

/** Where someone is going today. The id is the person's id. */
export interface Outing {
  id: string;
  place: string;
  backBy: string;
  /** Only shown on this date. */
  date: string;
}

export interface Trip {
  stops: Stop[];
  people: Person[];
  ideas: Idea[];
  votes: Vote[];
  skips: Skip[];
  meals: Meal[];
  dayPlans: DayPlan[];
  absences: Absence[];
  shares: Share[];
  outings: Outing[];
}

export type Collection = keyof Trip;
export type ItemOf<C extends Collection> = Trip[C][number];

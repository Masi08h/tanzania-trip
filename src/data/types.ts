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

export type Position = [lat: number, lng: number];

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
  /** Which suggestion it came from, as slug.ts writes its name. Its photo and details stay even if someone renames it. */
  from?: string;
  /** True for eating where we're staying, which goes by that kitchen's gluten check. */
  atStay?: boolean;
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

export type SlotKind = 'lunch' | 'dinner' | 'activity';

/**
 * A time on the shared calendar to fill, such as Friday's dinner. The family votes on its time if
 * anyone suggests another, then on what fills it. Every day has its usual slots, such as dinner, without
 * one of these being saved, until someone does something with it.
 */
export interface Slot {
  id: string;
  date: string;
  time: string;
  kind: SlotKind;
  /** How long it lasts, in minutes. Without one, it's the usual for its kind. */
  length?: number;
  /** What it's called. For something that was never up for a vote, such as a flight, this is the whole plan. */
  title: string;
  /** What fills it, once that's settled. Without an idea, the title says it all. */
  choice?: { ideaId: string };
  /** When someone asked to vote again. Answers from before that need confirming. */
  reopenedAt?: number;
  /** True for one of the day's usual slots that someone took off the calendar. */
  off?: boolean;
}

/** A place suggested for a slot. People vote on the idea itself, so one answer counts wherever it's suggested. */
export interface Option {
  id: string;
  slotId: string;
  ideaId: string;
  /** Person id. */
  addedBy: string;
  /** Milliseconds, as from Date.now(). */
  at: number;
}

/** Another time suggested for a slot. While there are any, that's what the family votes on first. */
export interface TimeOption {
  id: string;
  slotId: string;
  time: string;
  /** Milliseconds, as from Date.now(). */
  at: number;
}

/** The time one person picked. */
export interface TimeVote {
  id: string;
  slotId: string;
  personId: string;
  time: string;
  at: number;
}

/** Says that someone has answered for every place in a slot, without saying what they skipped. */
export interface Ballot {
  id: string;
  slotId: string;
  personId: string;
  at: number;
}

/** Someone not coming to a slot. Everyone else is. */
export interface Absence {
  id: string;
  /** Id of the slot. */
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
  slots: Slot[];
  options: Option[];
  times: TimeOption[];
  timeVotes: TimeVote[];
  ballots: Ballot[];
  absences: Absence[];
  shares: Share[];
  outings: Outing[];
}

export type Collection = keyof Trip;
export type ItemOf<C extends Collection> = Trip[C][number];

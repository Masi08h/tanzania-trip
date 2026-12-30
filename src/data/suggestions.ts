import type { GlutenCheck, IdeaKind } from './types';

export interface Suggestion {
  kind: IdeaKind;
  name: string;
  note: string;
  price: string;
  link: string;
  /** Where it is, if a source gave it. Others are looked up when someone adds them. */
  at?: [lat: number, lng: number];
  /** Only from a source, and never 'kitchen': that takes one of us asking. */
  gluten?: GlutenCheck & { level: 'food' };
}

/**
 * A small researched batch for the example route, checked in December 2026.
 * Places close and change, so check again before relying on one.
 * `words` are matched against a stop's name.
 */
export const suggestions: { words: string[]; items: Suggestion[] }[] = [
  {
    words: ['arusha'],
    items: [
      { kind: 'food', name: "Khan's Barbeque", note: 'Busy evening barbecue with chicken, kebabs and salads.', price: '', link: '' },
      { kind: 'food', name: 'The Blue Heron', note: 'Garden restaurant known for pizza, with a craft shop.', price: '', link: '' },
      { kind: 'food', name: "George's Tavern", note: "Greek-style grills, seafood, pizza and a kids' menu. Closed Mondays.", price: '', link: 'http://www.georges.co.tz/' },
      { kind: 'todo', name: 'Arusha National Park', note: 'Small park with forest, plains and a crater. Has walking safaris.', price: '', link: 'https://www.tanzaniaparks.go.tz/arusha/attractions' },
      { kind: 'todo', name: 'Cultural Heritage Centre', note: 'East African art, crafts and gemstones in one place.', price: '', link: '' },
      { kind: 'todo', name: 'Shanga workshop', note: 'Watch glass-blowing and beading by artists with disabilities.', price: '', link: 'https://elewanacollection.com/news-information/latest-news/empower-us-to-empower-others', at: [-3.3747, 36.6438] },
    ],
  },
  {
    words: ['serengeti'],
    items: [
      { kind: 'todo', name: 'Hot air balloon safari', note: 'About an hour over the plains. Ages 7 and up.', price: 'About US$660 each, plus transfer.', link: 'https://www.fourseasons.com/serengeti/services-and-amenities/safari-adventures/serengeti-balloon-safari/' },
      { kind: 'todo', name: 'Western Corridor game drive', note: 'Where the migrating herds often are in late May and early June.', price: '', link: 'https://yellowzebrasafaris.com/us/great-migration/the-serengeti-great-migration-part-2-rutting-season-and-the-push-north/' },
    ],
  },
  {
    words: ['zanzibar', 'stone town', 'nungwi'],
    items: [
      { kind: 'food', name: 'Emerson on Hurumzi Tea House', note: 'Rooftop Swahili dinner in Stone Town. Book ahead.', price: '', link: 'https://altezzatravel.com/articles/restaurants-in-zanzibar' },
      { kind: 'food', name: 'Lukmaan Restaurant', note: 'Cheap, popular local food in Stone Town.', price: '', link: 'https://altezzatravel.com/articles/restaurants-in-zanzibar' },
      { kind: 'food', name: '6 Degrees South', note: 'Waterfront restaurant with a rooftop for sunset.', price: '', link: 'https://6degreessouth.co.tz/home/' },
      { kind: 'todo', name: 'Jozani Chwaka Bay National Park', note: 'Guided forest walk to see red colobus monkeys.', price: '', link: 'https://altezzatravel.com/articles/jozani-forest-zanzibar', at: [-6.233, 39.404] },
      { kind: 'todo', name: 'Prison Island (Changuu)', note: 'Half-hour boat ride from Stone Town to see giant tortoises.', price: '', link: 'https://www.atlasobscura.com/places/changuu-prison-island', at: [-6.1195, 39.1664] },
      { kind: 'todo', name: 'Spice farm tour', note: "Walk a farm to see and taste the island's spices.", price: '', link: 'https://visitzanzibarisland.com/spice-farm-jozani-forest-tour/' },
    ],
  },
];

import type { GlutenCheck, IdeaKind } from './types';

export type PartOfDay = 'morning' | 'afternoon' | 'evening';

export interface Suggestion {
  kind: IdeaKind;
  name: string;
  note: string;
  price: string;
  link: string;
  /** Where it is, if a source gave it. Others are looked up when someone adds them. */
  at?: [lat: number, lng: number];
  /** The only parts of the day it suits. Missing means any time. */
  best?: PartOfDay[];
  /** For something to do: when it usually starts, if it isn't mid-morning. */
  start?: string;
  /** Only from a source, and never 'kitchen': that takes one of us asking. */
  gluten?: GlutenCheck & { level: 'food' | 'unsafe' };
}

/** What a source said about gluten on the day we looked. */
const found = (level: 'food' | 'unsafe', note: string) => ({ level, by: '', date: '2026-12-30', note });

/**
 * A small researched batch for the example route, checked in December 2026.
 * Places close and change, so check again before relying on one.
 * `words` are matched against a stop's name. `about` and `tips` are what a guide would tell us on arrival.
 */
export const suggestions: { words: string[]; about: string; tips: string[]; items: Suggestion[] }[] = [
  {
    words: ['arusha'],
    about: 'The town below Mount Meru where most northern safaris start.',
    tips: ['It sits high up, so evenings are cool in June. Bring a layer.'],
    items: [
      { kind: 'food', name: "Khan's Barbeque", note: 'Busy evening barbecue with chicken, kebabs and salads.', price: '', link: '', best: ['evening'] },
      { kind: 'food', name: 'The Blue Heron', note: 'Garden restaurant known for pizza, with a craft shop.', price: '', link: '' },
      { kind: 'food', name: "George's Tavern", note: "Greek-style grills, seafood, pizza and a kids' menu. Closed Mondays.", price: '', link: 'http://www.georges.co.tz/', gluten: found('unsafe', 'In 2019 a parent of a child with celiac disease reported flour in the area where gluten-free pizza was made.') },
      { kind: 'food', name: 'Five Chutneys', note: 'Vegetarian Indian street food by the central market.', price: '', link: 'https://fivechutneys.com/gluten-free-safari-dining-in-tanzania/', gluten: found('food', 'Its own website lists gluten-free dishes. Nobody independent has described the kitchen.') },
      { kind: 'food', name: 'Arusha Coffee Lodge', note: 'Lodge restaurant and cafe on a coffee farm.', price: '', link: 'https://www.findmeglutenfree.com/tz/arusha', at: [-3.3747, 36.6438], gluten: found('food', 'One diner said the menu had plenty of gluten-free choices and staff seemed to know about it.') },
      { kind: 'todo', name: 'Arusha National Park', note: 'Small park with forest, plains and a crater. Has walking safaris.', price: '', link: 'https://www.tanzaniaparks.go.tz/arusha/attractions' },
      { kind: 'todo', name: 'Cultural Heritage Centre', note: 'East African art, crafts and gemstones in one place.', price: '', link: '' },
      { kind: 'todo', name: 'Shanga workshop', note: 'Watch glass-blowing and beading by artists with disabilities.', price: '', link: 'https://elewanacollection.com/news-information/latest-news/empower-us-to-empower-others', at: [-3.3747, 36.6438] },
      { kind: 'todo', name: 'Lake Duluti canoeing', note: 'Quiet crater lake just east of town, good for birds. An easy day out.', price: '', link: 'https://www.roughguides.com/tanzania/things-to-do-arusha/' },
      { kind: 'todo', name: 'Coffee farm tour', note: 'See coffee go from bean to cup at Burka or Arusha Coffee Lodge, 15 to 20 minutes from the centre.', price: '', link: 'https://www.roughguides.com/tanzania/things-to-do-arusha/', at: [-3.3747, 36.6438] },
    ],
  },
  {
    words: ['serengeti'],
    about: 'Open plains with wildlife all year. In late May and June the big herds are often moving through the west.',
    tips: ['Animals are most active early and late in the day, and mornings are cold in an open car.'],
    items: [
      { kind: 'todo', name: 'Western Corridor game drive', note: 'Where the migrating herds often are in late May and early June.', start: '06:30', price: '', link: 'https://yellowzebrasafaris.com/us/great-migration/the-serengeti-great-migration-part-2-rutting-season-and-the-push-north/' },
      { kind: 'todo', name: 'Hot air balloon safari', note: 'About an hour over the plains at sunrise, with a pickup around 5 am. Ages 7 and up.', best: ['morning'], start: '05:00', price: 'About US$660 each, plus transfer.', link: 'https://www.fourseasons.com/serengeti/services-and-amenities/safari-adventures/serengeti-balloon-safari/' },
      { kind: 'todo', name: 'Retina Hippo Pool', note: 'A crowded hippo pool near Seronera. Bring binoculars.', price: '', link: 'https://www.myglobalviewpoint.com/things-to-do-in-serengeti-national-park/' },
      { kind: 'todo', name: 'Seronera Visitor Centre', note: 'A short stop to learn about the wildlife, with rock hyraxes on the boulders.', price: '', link: 'https://www.myglobalviewpoint.com/things-to-do-in-serengeti-national-park/' },
      { kind: 'todo', name: 'Naabi Hill viewpoint', note: 'Walk up the rocks by the main gate for a view over the plains.', price: '', link: 'https://www.nationalgeographic.com/travel/article/serengeti-national-park-tanzania' },
    ],
  },
  {
    words: ['zanzibar', 'stone town', 'nungwi'],
    about: 'Old trading streets in Stone Town, and white beaches around the coast.',
    tips: ['Most people here are Muslim. Cover shoulders and knees in Stone Town, and keep swimwear for the beach.', 'On the east coast the sea goes far out at low tide, so check the tide before planning a swim.'],
    items: [
      { kind: 'food', name: 'Emerson on Hurumzi Tea House', note: 'Rooftop Swahili dinner in Stone Town. Book ahead.', best: ['evening'], price: '', link: 'https://altezzatravel.com/articles/restaurants-in-zanzibar' },
      { kind: 'food', name: 'Lukmaan Restaurant', note: 'Cheap, popular local food in Stone Town.', price: '', link: 'https://altezzatravel.com/articles/restaurants-in-zanzibar', gluten: found('food', 'A gluten-free travel blog lists it, but says nothing about the kitchen.') },
      { kind: 'food', name: 'Beach House Zanzibar', note: 'Seafood and grills by the water in Stone Town, open from midday.', best: ['afternoon', 'evening'], price: '', link: 'https://hyattrestaurants.com/en/stone-town-zanzibar/restaurant/beach-house-1', gluten: found('food', 'A gluten-free travel blog says choices are labelled and staff are trained about cross-contamination. It also serves fries, so ask about the fryer.') },
      { kind: 'food', name: 'Taarab Restaurant', note: 'Seafood and grills in Stone Town.', price: '', link: 'https://en.tripadvisor.com.hk/Restaurant_Review-g488129-d9811787-Reviews-Taarab_Restaurant-Stone_Town_Zanzibar_City_Zanzibar_Island_Zanzibar_Archipelago.html', gluten: found('food', 'A diner with celiac disease said the staff knew what they needed. Still ask about the fryer.') },
      { kind: 'food', name: 'Forodhani night market', note: 'Food stalls by the sea in Stone Town, from about 6 pm.', best: ['evening'], price: '', link: 'https://globallysauced.com/gluten-free-zanzibar/', gluten: found('unsafe', 'Stalls usually share frying oil, and Zanzibar pizza is wheat. Fun to visit, but eat first.') },
      { kind: 'food', name: '6 Degrees South', note: 'Waterfront restaurant with a rooftop for sunset.', price: '', link: 'https://6degreessouth.co.tz/home/' },
      { kind: 'todo', name: 'Jozani Chwaka Bay National Park', note: 'Guided forest walk to see red colobus monkeys.', price: '', link: 'https://altezzatravel.com/articles/jozani-forest-zanzibar', at: [-6.233, 39.404] },
      { kind: 'todo', name: 'Prison Island (Changuu)', note: 'Half-hour boat ride from Stone Town to see giant tortoises.', price: '', link: 'https://www.atlasobscura.com/places/changuu-prison-island', at: [-6.1195, 39.1664] },
      { kind: 'todo', name: 'Spice farm tour', note: "Walk a farm to see and taste the island's spices.", price: '', link: 'https://visitzanzibarisland.com/spice-farm-jozani-forest-tour/' },
      { kind: 'todo', name: 'Nakupenda sandbank', note: 'Half a day on a strip of sand that only shows at low tide, 20 to 30 minutes by boat.', price: 'About US$85 each with one company.', link: 'https://www.jaynevytours.com/nakupenda-sandbank-tour-zanzibar.html' },
      { kind: 'todo', name: 'Stone Town walking tour', note: 'Old Fort, Darajani Market, carved doors and the former slave market.', price: '', link: 'https://www.weroad.com/blog/things-to-do-in-zanzibar' },
      { kind: 'todo', name: 'Sunset dhow cruise', note: 'Sail past Stone Town on a traditional wooden boat.', best: ['evening'], start: '17:00', price: '', link: 'https://www.travelocity.ca/things-to-do/zanzibar-stone-town-tour-sunset-night-food-market.a51913374.activity-details' },
    ],
  },
];

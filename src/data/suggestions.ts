import type { IconName } from '../components/Icon';
import type { GlutenCheck, IdeaKind } from './types';

export type PartOfDay = 'morning' | 'afternoon' | 'evening';

export interface Suggestion {
  kind: IdeaKind;
  name: string;
  note: string;
  price: string;
  link: string;
  /** Its sign on the map. */
  icon: IconName;
  /** Where it is on the map. Kept here so the app never has to look it up. */
  at: [lat: number, lng: number];
  /** True when we only know its street or area. Directions then go by name, so Google Maps finds the real spot. */
  rough?: boolean;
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
      { kind: 'food', name: "Khan's Barbeque", icon: 'food', at: [-3.37, 36.683], rough: true, note: 'Busy evening barbecue with chicken, kebabs and salads.', price: '', link: '', best: ['evening'] },
      { kind: 'food', name: 'The Blue Heron', icon: 'food', at: [-3.3775, 36.6965], rough: true, note: 'Garden restaurant known for pizza, with a craft shop.', price: '', link: '' },
      { kind: 'food', name: "George's Tavern", icon: 'food', at: [-3.3757, 36.6938], rough: true, note: "Greek-style grills, seafood, pizza and a kids' menu. Closed Mondays.", price: '', link: 'http://www.georges.co.tz/', gluten: found('unsafe', 'In 2019 a parent of a child with celiac disease reported flour in the area where gluten-free pizza was made.') },
      { kind: 'food', name: 'Five Chutneys', icon: 'food', at: [-3.3715, 36.6868], rough: true, note: 'Vegetarian Indian street food by the central market.', price: '', link: 'https://fivechutneys.com/gluten-free-safari-dining-in-tanzania/', gluten: found('food', 'Its own website lists gluten-free dishes. Nobody independent has described the kitchen.') },
      { kind: 'food', name: 'Arusha Coffee Lodge', icon: 'coffee', at: [-3.3747, 36.6438], note: 'Lodge restaurant and cafe on a coffee farm.', price: '', link: 'https://www.findmeglutenfree.com/tz/arusha', gluten: found('food', 'One diner said the menu had plenty of gluten-free choices and staff seemed to know about it.') },
      { kind: 'todo', name: 'Arusha National Park', icon: 'park', at: [-3.25, 36.833], note: 'Small park with forest, plains and a crater. Has walking safaris.', price: '', link: 'https://www.tanzaniaparks.go.tz/arusha/attractions' },
      { kind: 'todo', name: 'Cultural Heritage Centre', icon: 'shop', at: [-3.3763, 36.6598], note: 'East African art, crafts and gemstones in one place.', price: '', link: '' },
      { kind: 'todo', name: 'Shanga workshop', icon: 'shop', at: [-3.3747, 36.6438], note: 'Watch glass-blowing and beading by artists with disabilities.', price: '', link: 'https://elewanacollection.com/news-information/latest-news/empower-us-to-empower-others' },
      { kind: 'todo', name: 'Lake Duluti canoeing', icon: 'boat', at: [-3.386, 36.789], note: 'Quiet crater lake just east of town, good for birds. An easy day out.', price: '', link: 'https://www.roughguides.com/tanzania/things-to-do-arusha/' },
      { kind: 'todo', name: 'Coffee farm tour', icon: 'coffee', at: [-3.3747, 36.6438], note: 'See coffee go from bean to cup at Burka or Arusha Coffee Lodge, 15 to 20 minutes from the centre.', price: '', link: 'https://www.roughguides.com/tanzania/things-to-do-arusha/' },
    ],
  },
  {
    words: ['serengeti'],
    about: 'Open plains with wildlife all year. In late May and June the big herds are often moving through the west.',
    tips: ['Animals are most active early and late in the day, and mornings are cold in an open car.'],
    items: [
      { kind: 'todo', name: 'Western Corridor game drive', icon: 'wildlife', at: [-2.17, 34.22], rough: true, note: 'Where the migrating herds often are in late May and early June.', start: '06:30', price: '', link: 'https://yellowzebrasafaris.com/us/great-migration/the-serengeti-great-migration-part-2-rutting-season-and-the-push-north/' },
      { kind: 'todo', name: 'Hot air balloon safari', icon: 'balloon', at: [-2.42, 34.87], rough: true, note: 'About an hour over the plains at sunrise, with a pickup around 5 am. Ages 7 and up.', best: ['morning'], start: '05:00', price: 'About US$660 each, plus transfer.', link: 'https://www.fourseasons.com/serengeti/services-and-amenities/safari-adventures/serengeti-balloon-safari/' },
      { kind: 'todo', name: 'Retina Hippo Pool', icon: 'wildlife', at: [-2.364, 34.82], rough: true, note: 'A crowded hippo pool near Seronera. Bring binoculars.', price: '', link: 'https://www.myglobalviewpoint.com/things-to-do-in-serengeti-national-park/' },
      { kind: 'todo', name: 'Seronera Visitor Centre', icon: 'info', at: [-2.436, 34.821], rough: true, note: 'A short stop to learn about the wildlife, with rock hyraxes on the boulders.', price: '', link: 'https://www.myglobalviewpoint.com/things-to-do-in-serengeti-national-park/' },
      { kind: 'todo', name: 'Naabi Hill viewpoint', icon: 'view', at: [-2.834, 35.0], rough: true, note: 'Walk up the rocks by the main gate for a view over the plains.', price: '', link: 'https://www.nationalgeographic.com/travel/article/serengeti-national-park-tanzania' },
    ],
  },
  {
    words: ['zanzibar', 'stone town', 'nungwi'],
    about: 'Old trading streets in Stone Town, and white beaches around the coast.',
    tips: ['Most people here are Muslim. Cover shoulders and knees in Stone Town, and keep swimwear for the beach.', 'On the east coast the sea goes far out at low tide, so check the tide before planning a swim.'],
    items: [
      { kind: 'food', name: 'Emerson on Hurumzi Tea House', icon: 'food', at: [-6.16103, 39.19102], note: 'Rooftop Swahili dinner in Stone Town. Book ahead.', best: ['evening'], price: '', link: 'https://altezzatravel.com/articles/restaurants-in-zanzibar' },
      { kind: 'food', name: 'Lukmaan Restaurant', icon: 'food', at: [-6.1704, 39.1952], rough: true, note: 'Cheap, popular local food in Stone Town.', price: '', link: 'https://altezzatravel.com/articles/restaurants-in-zanzibar', gluten: found('food', 'A gluten-free travel blog lists it, but says nothing about the kitchen.') },
      { kind: 'food', name: 'Beach House Zanzibar', icon: 'food', at: [-6.1619, 39.1861], rough: true, note: 'Seafood and grills by the water in Stone Town, open from midday.', best: ['afternoon', 'evening'], price: '', link: 'https://hyattrestaurants.com/en/stone-town-zanzibar/restaurant/beach-house-1', gluten: found('food', 'A gluten-free travel blog says choices are labelled and staff are trained about cross-contamination. It also serves fries, so ask about the fryer.') },
      { kind: 'food', name: 'Taarab Restaurant', icon: 'food', at: [-6.1627, 39.1869], rough: true, note: 'Seafood and grills in Stone Town.', price: '', link: 'https://en.tripadvisor.com.hk/Restaurant_Review-g488129-d9811787-Reviews-Taarab_Restaurant-Stone_Town_Zanzibar_City_Zanzibar_Island_Zanzibar_Archipelago.html', gluten: found('food', 'A diner with celiac disease said the staff knew what they needed. Still ask about the fryer.') },
      { kind: 'food', name: 'Forodhani night market', icon: 'food', at: [-6.1606, 39.1896], rough: true, note: 'Food stalls by the sea in Stone Town, from about 6 pm.', best: ['evening'], price: '', link: 'https://globallysauced.com/gluten-free-zanzibar/', gluten: found('unsafe', 'Stalls usually share frying oil, and Zanzibar pizza is wheat. Fun to visit, but eat first.') },
      { kind: 'food', name: '6 Degrees South', icon: 'food', at: [-6.1643, 39.1856], rough: true, note: 'Waterfront restaurant with a rooftop for sunset.', price: '', link: 'https://6degreessouth.co.tz/home/' },
      { kind: 'todo', name: 'Jozani Chwaka Bay National Park', icon: 'wildlife', at: [-6.233, 39.404], note: 'Guided forest walk to see red colobus monkeys.', price: '', link: 'https://altezzatravel.com/articles/jozani-forest-zanzibar' },
      { kind: 'todo', name: 'Prison Island (Changuu)', icon: 'wildlife', at: [-6.1195, 39.1664], note: 'Half-hour boat ride from Stone Town to see giant tortoises.', price: '', link: 'https://www.atlasobscura.com/places/changuu-prison-island' },
      { kind: 'todo', name: 'Spice farm tour', icon: 'leaf', at: [-6.09, 39.26], rough: true, note: "Walk a farm to see and taste the island's spices.", price: '', link: 'https://visitzanzibarisland.com/spice-farm-jozani-forest-tour/' },
      { kind: 'todo', name: 'Nakupenda sandbank', icon: 'beach', at: [-6.21, 39.165], rough: true, note: 'Half a day on a strip of sand that only shows at low tide, 20 to 30 minutes by boat.', price: 'About US$85 each with one company.', link: 'https://www.jaynevytours.com/nakupenda-sandbank-tour-zanzibar.html' },
      { kind: 'todo', name: 'Stone Town walking tour', icon: 'walk', at: [-6.1622, 39.1893], rough: true, note: 'Old Fort, Darajani Market, carved doors and the former slave market.', price: '', link: 'https://www.weroad.com/blog/things-to-do-in-zanzibar' },
      { kind: 'todo', name: 'Sunset dhow cruise', icon: 'boat', at: [-6.1594, 39.1893], rough: true, note: 'Sail past Stone Town on a traditional wooden boat.', best: ['evening'], start: '17:00', price: '', link: 'https://www.travelocity.ca/things-to-do/zanzibar-stone-town-tour-sunset-night-food-market.a51913374.activity-details' },
    ],
  },
];

/** Offered where we have no research. These are only ideas, not places anyone checked. */
export const generalIdeas: Pick<Suggestion, 'name' | 'note'>[] = [
  { name: 'Walk around the area', note: 'Ask where we are staying which way is good.' },
  { name: 'Visit the local market', note: 'Good for fruit, fabric and gifts.' },
  { name: 'Watch the sunset', note: 'Usually between 18:00 and 19:00.' },
  { name: 'Rest and swim', note: 'If where we are staying has a pool or a beach.' },
];

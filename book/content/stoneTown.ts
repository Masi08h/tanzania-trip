import type { Region } from '../types';

export const stoneTown: Region = {
  id: 'stone-town',
  title: 'Stone Town and around',
  photo: {
    link: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Stone_Town_Waterfront%2C_Zanzibar_%2810163203685%29.jpg/960px-Stone_Town_Waterfront%2C_Zanzibar_%2810163203685%29.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Stone_Town_Waterfront%2C_Zanzibar_%2810163203685%29.jpg',
    shows: 'The waterfront of Stone Town',
    credit: 'Rod Waddington, CC BY-SA 2.0, Wikimedia Commons',
  },
  intro: 'Stone Town is the old quarter of Zanzibar City, a maze of lanes with a hard history and plenty of music and good food. Boats leave from here for the small islands offshore, and the forest and spice farms inland are an easy half day.',
  areas: [
    { name: 'Stone Town', text: 'Lanes, markets, museums and most of the restaurants.' },
    { name: 'Islands off Stone Town', text: 'Giant tortoises, snorkelling and a sandbank, each a boat ride from town.' },
    { name: 'Central Zanzibar', text: 'Monkeys in Jozani forest, spice farms and a ruined palace.' },
  ],
  tips: [
    'Dress modestly in town. Away from the beach resorts, women should cover their shoulders and not wear shorts.',
    'Watch your bags and phone in crowds and after dark.',
    'Rain can flood the lanes until May.',
    'Eid al-Adha falls about 16 May 2027, and Stone Town keeps shorter hours around it.',
  ],
  todo: {
    top: [
      {
        place: 'Stone Town walking tour',
        at: 'Stone Town',
        text: 'A guided walk of about three hours through the lanes and the former slave market. A guide makes sense of the maze. The score is for a listing called Gos tour. Go early, because heavy rain can flood the lanes for a while.',
        careful: 'Dress modestly, and watch your bags.',
      },
      {
        place: 'Former slave market and Anglican Cathedral',
        at: 'Stone Town',
        text: 'The cathedral stands on the site of the old slave market. You can go down into the holding chambers below it and see an exhibition. It\'s the most important history stop in town.',
        careful: 'The subject is heavy. Dress modestly.',
      },
      {
        place: 'Darajani Market',
        at: 'Stone Town',
        text: 'The town\'s everyday market for fish, produce and spices. It\'s liveliest from early morning to mid-afternoon. Expect mud after rain.',
        careful: 'It\'s crowded, so keep valuables out of reach.',
        hours: '',
      },
      {
        place: 'Nakupenda sandbank',
        at: 'Off Stone Town',
        text: 'A white sandbank that only shows at low tide, so have your boat timed to the tide. Boats may not run every day in May. Agree what happens if yours is cancelled.',
        careful: 'Pick a boat with life jackets, and expect strong sun.',
      },
      {
        place: 'Jozani Chwaka Bay National Park',
        at: 'Central Zanzibar',
        text: 'Guided walks through forest and along a mangrove boardwalk to see the red colobus, a monkey found only on Zanzibar. The walk is short and flat. Get there before 9 am to beat the crowds, and bring cash.',
        careful: 'Stay at least 3 m from the monkeys. Bring repellent, long sleeves and water. In May, check the forecast and don\'t walk while it rains.',
      },
    ],
    more: [
      { place: 'Prison Island (Changuu)', at: 'Off Stone Town', text: 'Half an hour by dhow to old quarantine buildings, giant tortoises and a small beach. Tripadvisor scores it lower, at 3.9, partly over how the tortoises are treated.', careful: 'It\'s an open boat and the sea can be choppy. Ask for a life jacket, skip an overloaded boat, and wait out rain. Feed the tortoises only what the keepers give you, and never sit on, lift or hold one, even if a guide suggests it.' },
      { place: 'Chumbe Island', at: 'South of Stone Town', text: 'A protected coral island with a guided day of snorkelling, walks and lunch. It\'s closed in May and usually reopens in early June, when wind can spoil the snorkelling. Day places are limited, so ask early.', gluten: 'Lunch is included. Ask what\'s in it when you book.' },
      { place: 'Sunset dhow cruise', at: 'Stone Town', text: 'Sail on a wooden dhow as the sun goes down. The Sultan Tours runs a private trip of about two and a half hours. Wind and rain can stop it, more so in May, so agree the cancellation terms.', careful: 'Ask for life jackets for everyone before you board.' },
      { place: 'Dhow Countries Music Academy', at: 'Stone Town', text: 'A school for taarab, the sung music of the Swahili coast, that has put on evening concerts. The newest review found is from 2022 and was poor, so ask whether concerts are running.', hours: 'Concerts have been around 8 pm' },
      { place: 'Princess Salme Museum', at: 'Stone Town', text: 'A small museum about a sultan\'s daughter who ran away with a German merchant, shown with a guided talk. It\'s good for a rainy hour.' },
      { place: 'Spice farm tour', at: 'Central Zanzibar', text: 'Walk a small farm, smelling and tasting spices, often with a Swahili lunch. Spice & Stone Town Tour, based in Tunguu, is well rated. Expect mud in the rains.', gluten: 'If lunch is included, ask what\'s in it.' },
      { place: 'Mtoni Palace Ruins', at: 'North of town', text: 'What\'s left of a sultan\'s palace from the 1830s, seen with a guide. Pick a dry spell.' },
    ],
  },
  food: {
    top: [
      { place: 'Lukmaan Restaurant', text: 'A busy local place where you pick dishes at the counter: biryani, coconut curries, fried fish and grilled skewers. It\'s cheap and filling.', gluten: 'One 2026 guide says there are several gluten-free options, but nothing about labels or staff training. Ask about bread: naan has been on the menu.' },
      { place: 'Emerson on Hurumzi Tea House', text: 'Dinner on the roof of an old merchant\'s house, with Persian, Omani and East African dishes and live Zanzibari music. Recent reviews of the food and service are mixed. Ask what happens if it rains.', gluten: 'Name any dietary needs when you book.' },
      { place: 'Taarab Restaurant', text: 'Zanzibari and Arabic food with live taarab music, at the Spice Tree Hotel in Shangani. Ask which nights have musicians.' },
      { place: 'Beach House Zanzibar', text: 'A well liked restaurant on Shangani Street, in the waterfront quarter.', gluten: 'A 2026 gluten-free guide says choices are labelled and staff are trained. It reports no visit of its own, and doesn\'t mention flour or fryers.' },
    ],
    groups: [
      {
        type: 'By the water or in a garden',
        entries: [
          { place: '6 Degrees South', text: 'Zanzibari dishes with a modern turn, plus burgers and steaks, on the Shangani waterfront.' },
          { place: 'Archipelago', text: 'A cafe and restaurant by the water on Shangani Street.' },
          { place: 'The Secret Garden at Emerson Spice', text: 'The garden restaurant of the Emerson Spice hotel. Ask about cover if it rains.', gluten: 'A 2026 guide that reports no visit says a "Secret Garden" has trained staff. It may not be this one.' },
        ],
      },
      {
        type: 'Cafes',
        entries: [
          { place: 'Zanzibar Coffee House', text: 'A coffee house on Mkunazini Street, among the best scored places in town.' },
          { place: 'Lazuli Cafe', text: 'A cafe on Shangani Street.' },
        ],
      },
      {
        type: 'Markets and cooking',
        entries: [
          { place: 'Forodhani night market', text: 'Food stalls on the seafront with grilled seafood, Zanzibar pizza and sugarcane juice. It\'s the best known evening out in town, though the gardens as a whole get middling scores. A downpour ends it early.', careful: 'Agree the price before you order. Reviews report overcharging, once about US$100 for skewers, and pushy sellers. Watch your bags.', price: 'Cheap', gluten: 'Stalls share frying oil, the batter is almost always wheat, and Zanzibar pizza and urojo soup may contain wheat too.' },
          { place: 'Zanzibar Spice Tour & Cooking Class', text: 'A spice walk and a hands-on cooking class for up to 10 people, booked on Airbnb. Ask whether the walk goes ahead in heavy rain.', gluten: 'Ask the host before you book.' },
        ],
      },
      {
        type: 'Indian, Italian and more',
        entries: [
          { place: 'Harbour Indian Kitchen', text: 'Indian food on Soko Muhogo Street.' },
          { place: 'Da Luigi Ristorante - Pizzeria', text: 'An Italian restaurant and pizzeria on Benjamin Mkapa Road.', gluten: 'Ask about flour in the kitchen and oven.' },
          { place: 'Abyssinian Maritim', text: 'Ethiopian food at the Vuga roundabout, next to the High Court.', gluten: 'Injera can be mixed with wheat. Don\'t eat it until someone confirms it\'s pure teff.' },
          { place: 'Masa Japanese Restaurant', text: 'Japanese food on the first floor of the Shangani Post Office building.', gluten: 'Japanese sauces, soy sauce included, often contain wheat, so ask.' },
        ],
      },
    ],
  },
};

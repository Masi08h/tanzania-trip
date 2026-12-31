import type { Region } from '../types';

export const zanzibarSouthEast: Region = {
  id: 'zanzibar-south-east',
  title: 'South-east Zanzibar',
  photo: {
    link: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Fullsizeoutput_123b.jpg/960px-Fullsizeoutput_123b.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Fullsizeoutput_123b.jpg',
    shows: 'A pier with a restaurant at Jambiani',
    credit: 'Vickileewhite, CC BY-SA 4.0, Wikimedia Commons',
  },
  intro: 'Paje is a lively kitesurfing village with a shallow lagoon. Jambiani is a long, quieter village shore where people farm seaweed, and the Michamvi peninsula lies to the north. The tide goes out hundreds of metres at Paje, so along this coast you swim near high tide.',
  areas: [
    { name: 'Paje and Michamvi', text: 'Kitesurfing at Paje, and sunsets on the Michamvi side.' },
    { name: 'Jambiani and Makunduchi', text: 'Sandbars and seaweed plots at low tide, and a cave you can swim in.' },
    { name: 'Kizimkazi and Menai Bay', text: 'The south coast, for dhow days and sandbanks.' },
  ],
  tips: [
    'Trade winds pick up from about June. That suits kitesurfers, but the sea gets choppier.',
    'The heaviest drift seaweed usually comes from December to March. June to October is said to be the cleanest.',
    'Some dolphin boats at Kizimkazi chase the animals hard. Skip any trip that does.',
    'Canada\'s travel advice asks for extra care about petty crime in Paje and Jambiani, and warns of strong currents.',
  ],
  todo: {
    top: [
      {
        place: 'Jambiani Beach',
        at: 'Jambiani',
        price: '',
        text: 'A long, wide beach along a village, with seaweed farms you can see when the tide is out. Good for low-tide walks.',
        careful: 'The tide swings a long way, so swim near high tide. Watch for sea urchins, and take care with your things.',
      },
      {
        place: 'Paje Beach',
        at: 'Paje',
        price: '',
        text: 'A wide beach with a shallow lagoon, and the island\'s kitesurfing spot. Come to watch or to try it.',
        careful: 'At low tide the sea is far out, so swim near high tide. Sellers are frequent. Take care with your things.',
      },
      {
        place: 'Kuza Cave',
        at: 'Jambiani',
        text: 'A coral cave with a freshwater pool you can swim in at any tide, and drumming on some evenings. Some visitors find the fee high for a small cave.',
        careful: 'The pool is up to 3 m deep, so non-swimmers should stay out. The rocks are slippery, and fresh water can carry schistosomiasis.',
      },
      {
        place: 'Safari Blue',
        at: 'Fumba',
        text: 'A full day on a dhow with snorkelling, time on a sandbank and a seafood lunch. One seller runs it in April and May unless the weather stops it, but a guide advises against those months because the sea is rough and murky. Choose June if you can.',
        careful: 'The sandbanks can have 25 or more boats on busy days, and there are copycat operators. Ask how the trip behaves around dolphins.',
        gluten: 'Lunch may come off shared grills, so ask first.',
      },
    ],
    more: [
      { place: 'Mwani Zanzibar Seaweed Centre', at: 'Paje', text: 'A seaweed farm and skincare workshop on the tidal flats, with tours about the women who farm it. Tours follow the tide, so the time changes daily. Book ahead.' },
      { place: 'Michamvi Sunset Beach', at: 'Michamvi', price: '', text: 'The place on this side of the island to watch the sun go down. Some visitors mention sellers and new building work.' },
    ],
  },
  food: {
    top: [
      { place: 'The Rock Restaurant', at: 'Pingwe', text: 'A restaurant on a lone rock off the beach. You wade out at low tide and take a boat at high tide. The setting is the reason to go. Book ahead, above all for sunset. Rain or rough water can spoil the crossing.' },
      { place: 'Hello Capitano', at: 'Paje', text: 'An affordable beachfront cafe with local dishes and seafood. No alcohol. One review mentions a Swahili night with live music on Thursdays.', gluten: 'The breakfast buffet brings a risk of cross-contact.' },
      { place: 'Fadhil Restaurant', at: 'Jambiani', text: 'Grilled fish, curries and chapati, a little back from the beach.', gluten: 'It makes chapati and mandazi, so there\'s wheat flour in the kitchen.' },
    ],
    groups: [
      {
        type: 'By the beach',
        entries: [
          { place: 'Mr. Kahawa', at: 'Paje', text: 'Breakfast, juice and seafood, with plenty for vegetarians. Happy hour is 5 to 7 pm.', hours: '', gluten: 'A 2026 guide says gluten-free dishes are marked, but advises asking about cross-contamination.' },
          { place: 'Ocean Restaurant', at: 'Paje', text: 'Live music on some Fridays, according to one review.' },
          { place: 'Matlai Restaurant', at: 'Michamvi', text: 'Seafood with an ocean view, and bonfire evenings. The prawns are recommended. A guide says its hotel shuts from mid-April to mid-May 2027, so ask whether the restaurant does too.' },
          { place: 'Blue Pontile Dongwe', at: 'Dongwe', text: 'On the way up the Michamvi peninsula, with a high score from over 400 reviews.' },
          { place: 'Sharazad The View', at: 'Jambiani', text: 'Open-air and on the beach at Kibigija, with local and international dishes. Some visitors mention musicians. Check before you go in rainy May.' },
          { place: 'Lost Soles Bar and Lodge', at: 'Jambiani', text: 'Seafood and barbecue right on the sand.' },
          { place: 'Zanzi Barbar', at: 'Jambiani', text: 'A relaxed bar with a live band, reported on Saturdays. Tripadvisor scores it lower, at 4.0 from 23 reviews.' },
        ],
      },
      {
        type: 'Local food and stalls',
        entries: [
          { place: 'Lustania', at: 'Jambiani', text: 'Swahili cooking near the beach at Kikadini, with a buffet option.', gluten: 'A buffet brings a risk of cross-contact.' },
          { place: 'Bento Paje Food Court', at: 'Paje', text: 'Stalls on the road to the beach with seafood, Asian, Mexican and pizza, so everyone can choose. There\'s live music at weekends.', gluten: 'Stalls sell pizza, crepes and pancakes. Ask about flour and shared equipment.' },
        ],
      },
      {
        type: 'Pizza and Italian',
        entries: [
          { place: 'Peter Pan Beach Lodge Restaurant', at: 'Jambiani', text: 'Italian food at a beach lodge. Ask whether you need to book.', gluten: 'Italian cooking uses wheat flour, so ask how it\'s kept apart.' },
          { place: 'Bahari Pizza Restaurant', at: 'Jambiani', text: 'Pizza, with over 500 reviews.', gluten: 'Flour may be in the air and on surfaces.' },
        ],
      },
    ],
  },
};

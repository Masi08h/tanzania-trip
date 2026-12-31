import type { Region } from '../types';

export const mafiaKilwa: Region = {
  id: 'mafia-kilwa',
  title: 'Mafia and Kilwa',
  photo: {
    link: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/Great_Mosque_of_Kilwa_Kisiwani%2C_11th_-_18th_cents_%282%29_%2828963560112%29.jpg/960px-Great_Mosque_of_Kilwa_Kisiwani%2C_11th_-_18th_cents_%282%29_%2828963560112%29.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Great_Mosque_of_Kilwa_Kisiwani%2C_11th_-_18th_cents_%282%29_%2828963560112%29.jpg',
    shows: 'The Great Mosque of Kilwa Kisiwani',
    credit: 'Richard Mortel, CC BY 2.0, Wikimedia Commons',
  },
  intro: 'South of Dar es Salaam the coast gets quiet. Mafia is an island with a marine park, and Kilwa is the base for the ruins of a medieval Swahili trading city.',
  areas: [
    { name: 'Mafia', text: 'Reefs, sandbanks, Chole island and turtles.' },
    { name: 'Kilwa', text: 'The ruins of Kilwa Kisiwani, a short boat ride from the mainland, with Songo Mnara nearby.' },
  ],
  tips: [
    'Fly to Mafia from Dar es Salaam, about 30 to 45 minutes. Canada\'s travel advice says boats other than the main Dar to Zanzibar ferries are less reliable and often overloaded.',
    'Don\'t plan a May or June trip around whale sharks. They\'re generally there from November to March.',
    'Turtle hatchings on Juani usually start in June, with better odds from the middle of the month.',
    'At Kilwa the crossing and the walks can depend on the tide, so ask your guide about timing.',
  ],
  todo: {
    top: [
      {
        place: 'Kilwa Kisiwani ruins',
        at: 'Kilwa',
        text: 'A boat takes you to a ruined medieval port with a mosque, a palace and a fort. It\'s a UNESCO site, and visitors praise the guides and the lack of crowds. You can add Songo Mnara: both together cost about US$148 for one person or US$247 for two. It\'s hot, so carry water, and the long rains can last into May.',
        careful: 'Choose a boat in good condition with life jackets, and don\'t cross in an overloaded one.',
        price: 'From about US$40 with guide, boat and entry',
      },
      {
        place: 'Snorkelling in Mafia Island Marine Park',
        at: 'Chole Bay, Mafia',
        text: 'Boats go to reefs and sandbanks inside the marine park. It\'s the main reason to come to Mafia, though reviews from 2025 and 2026 disagree about how good the snorkelling is. June should be better than May, when rain may cloud the water. The outer sites are best from October to March.',
        careful: 'Reviews report litter and boats anchoring on coral. Pick one that uses moorings or keeps its anchor off the reef, and check for life jackets.',
        price: 'Park fee about US$20 to 25 a day, plus the boat',
      },
    ],
    more: [],
  },
  food: {
    top: [
      { place: 'Swahili Local Restaurants', at: 'Utende, Mafia', text: 'Cheap fresh seafood, grilled fish, vegetarian and chicken dishes, close to the Chole Bay boats. Check locally that it\'s serving.', price: 'Budget' },
    ],
    groups: [],
  },
};

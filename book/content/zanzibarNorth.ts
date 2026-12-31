import type { Region } from '../types';

export const zanzibarNorth: Region = {
  id: 'zanzibar-north',
  title: 'North Zanzibar',
  photo: {
    link: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/Nungwi%2C_Zanzibar_%2851553981452%29.jpg/960px-Nungwi%2C_Zanzibar_%2851553981452%29.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Nungwi%2C_Zanzibar_%2851553981452%29.jpg',
    shows: 'The sea at Nungwi',
    credit: 'Nina R, CC BY 2.0, Wikimedia Commons',
  },
  intro: 'The north tip has the easiest swimming on the island, because the tide hardly moves there. Along the north-east coast the sea goes out a long way, so you plan the day around high tide.',
  areas: [
    { name: 'Nungwi and Kendwa', text: 'Beaches at the north tip where you can usually swim at any hour. Nungwi is the lively one.' },
    { name: 'Matemwe and Mnemba', text: 'A quieter shore facing the Mnemba reef, with a wide reef flat at low tide.' },
    { name: 'Kiwengwa and Pongwe', text: 'East-coast beaches where swimming depends on the tide.' },
  ],
  tips: [
    'Check a tide table before you plan a swim at Matemwe, Kiwengwa or Pongwe.',
    'June beats May here. May is likely to be rainy, with rough seas and poor visibility for snorkelling.',
    'Few restaurants say whether they stay open through the May rains, so ask before you travel for one.',
    'Canada\'s travel advice asks for extra care about petty crime in Nungwi and warns of strong currents.',
  ],
  todo: {
    top: [
      {
        place: 'Kendwa Beach',
        at: 'Kendwa',
        price: '',
        text: 'The easiest swimming at any time of day, with little drift seaweed.',
        careful: 'Visitors mention pushy sellers and some jellyfish.',
      },
      {
        place: 'Nungwi Beach',
        at: 'Nungwi',
        price: '',
        text: 'A lively beach for swimming, snorkelling and sunsets. You can usually swim at any tide.',
        careful: 'Canada\'s travel advice warns of strong currents and petty crime here. Sellers can be persistent, and some visitors report seaweed.',
      },
      {
        place: 'Mnemba atoll snorkelling',
        at: 'Matemwe',
        text: 'A boat trip to the best known reef off this coast. Choose June, when the sea is reported calm and clear. Go early on a weekday: it gets very crowded, and afternoons can be breezy.',
        careful: 'Some boats go to a dead reef instead, so ask first. Don\'t join a boat that chases or crowds dolphins.',
        price: 'US$45 half day, US$60 full, maybe US$25 more for the area fee',
      },
    ],
    more: [
      { place: 'Matemwe Beach', at: 'Matemwe', price: '', text: 'A quiet beach facing Mnemba, and a good base for snorkelling and diving trips. Swim near high tide.', careful: 'Visitors mention sea urchins, seaweed, plastic litter and persistent sellers.' },
      { place: 'Kiwengwa Beach', at: 'Kiwengwa', price: '', text: 'Good for long walks at low tide, when almost 1 km of seabed can be exposed. There are Italian restaurants along it.', careful: 'Sea urchins, and persistent sellers.' },
      { place: 'Pongwe Beach', at: 'Pongwe', price: '', text: 'A small beach for a slow, quiet day. Swim at high tide. At low tide expect seaweed and some litter.' },
    ],
  },
  food: {
    top: [
      { place: 'Maisha Beach', at: 'Nungwi', text: 'Seafood and cocktails on the beach, with a view of the sunset.', gluten: 'A map made by coeliacs says staff help, and that one hotel guest was catered for. That may not have been in this restaurant.' },
      { place: 'Fisherman\'s Seafood & Grill', at: 'Nungwi', text: 'Seafood and grilled dishes, with a high score from nearly 2,900 people.', hours: 'Daily, 1 to 11 pm, Sunday from 3 pm', gluten: 'One guest says there are no gluten-free options.' },
      { place: 'Cinnamon And Rooftops Restaurant', at: 'Nungwi', text: 'A rooftop restaurant at the Z Hotel, rated highly by nearly 1,900 people. The hotel shut its restaurants from 1 April to 31 May in 2026, so plan on June.', gluten: 'The menu marks several mains gluten-free, such as the catch of the day and steak. It also serves fish and chips, and nothing confirms a separate fryer.', price: 'Mains US$12 to 20', hours: 'Daily, 12 to 10 pm' },
    ],
    groups: [
      {
        type: 'Seafood and by the beach',
        entries: [
          { place: 'Sexy Fish', at: 'Nungwi', text: 'Seafood and sushi on the beach. Its hotel shut the restaurants from 1 April to 31 May in 2026, so plan on June. Google visitors score it lower, at 4.2.', hours: 'Daily, 12 to 3 pm and 6:30 to 10:30 pm', gluten: 'The lunch menu marks several mains gluten-free, such as the catch of the day and steak. It also has beer-battered fish, and sushi sauces often contain wheat.', price: 'Mains US$12 to 25' },
          { place: 'Bin Jabir Restaurant', at: 'Matemwe', text: 'African and seafood cooking beside the beach, in large portions.' },
          { place: 'Garden Bob Swahili Restaurant', at: 'Matemwe', text: 'Swahili dishes, octopus and grilled fish, with a good choice for people who don\'t eat fish.' },
          { place: 'Makuti Beach Restaurant', at: 'Matemwe', text: 'Fresh seafood and curries with a sea view.' },
          { place: 'Zanzibar Sunrise', at: 'Matemwe', text: 'The restaurant of a beach hotel. One review mentions live music on Tuesdays and Fridays. Ask whether you need to book.' },
          { place: 'The Island - Pongwe Restaurant', at: 'Pongwe', text: 'A restaurant with a high score from over 500 people. Ask how to get there and whether to book.' },
          { place: 'Poa Poa', at: 'Kiwengwa', text: 'On the beach, with live music on some nights. One review says Mondays and Thursdays at 7:30 pm.', hours: '', price: 'About US$45 for two with drinks' },
        ],
      },
      {
        type: 'Local and street food',
        entries: [
          { place: 'Furaha Local Restaurant', at: 'Matemwe', text: 'Cheap local food at Kinazini. No alcohol.', price: 'About US$5 to 6' },
          { place: 'Eciaa local restaurant', at: 'Kiwengwa', text: 'Local food, scored higher on Tripadvisor than on Google, where it gets 4.4.', gluten: 'It makes chapati rolls, so expect wheat flour.' },
          { place: 'Passion & Thyme', at: 'Nungwi', text: 'Street food, coffee and sandwiches at a small spot near Nungwi House.', gluten: 'A map made by coeliacs praises its gluten-free choices. It also bakes ciabatta and pastries, and nothing says how those are kept apart.', price: 'Mid-range' },
        ],
      },
      {
        type: 'Other restaurants',
        entries: [
          { place: 'La Capannina', at: 'Kiwengwa', text: 'At the Lapili residence in Kairo village. It has a perfect Tripadvisor score.', hours: 'Tuesday to Sunday, 8 am to 2 pm and 6 to 9 pm', gluten: 'It makes pizza and pasta, so expect flour in the kitchen.' },
          { place: 'MOYO Restaurant & Bar', at: 'Kiwengwa', text: 'A restaurant and bar with the same high score on Google and Tripadvisor.' },
        ],
      },
    ],
  },
};

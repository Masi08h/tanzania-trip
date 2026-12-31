import type { Region } from '../types';

export const dar: Region = {
  id: 'dar',
  title: 'Dar es Salaam and Bagamoyo',
  photo: {
    link: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Mbudya_Island_3.jpg/960px-Mbudya_Island_3.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Mbudya_Island_3.jpg',
    shows: 'Mbudya Island from above',
    credit: 'Daniel Msirikale, CC BY-SA 4.0, Wikimedia Commons',
  },
  intro: 'Dar es Salaam is Tanzania\'s biggest city, hot and busy, with museums, a working fish market and boats to island beaches. Bagamoyo, up the coast, is an old Swahili town at the end of the slave and ivory caravan route.',
  areas: [
    { name: 'Dar es Salaam', text: 'Many of the restaurants are in the city centre, or in Masaki and Oyster Bay on the peninsula to the north.' },
    { name: 'Bagamoyo', text: 'Old streets, two museums and the Kaole ruins.' },
  ],
  tips: [
    'Use a ride app or a well-known cab firm, and check the number plate. Never hail a taxi on the street or share one with a stranger.',
    'Don\'t walk after dark. By day, walk facing traffic and don\'t strap a bag across your body, because thieves snatch bags from passing vehicles.',
    'Canada\'s travel advice asks for a high degree of caution in Masaki and Oyster Bay, especially on Toure Drive. Take a taxi door to door.',
    'The Kaole ruins are about 6 km out of Bagamoyo. Take a bajaji (tuk-tuk) or motorbike taxi and agree the price first.',
  ],
  todo: {
    top: [
      {
        place: 'Mbudya Island',
        at: 'Dar es Salaam',
        text: 'An uninhabited island about half an hour away by boat, with sandy beaches, snorkelling and grilled seafood. It\'s the best reviewed easy beach day from the city. Boats can be rough or cancelled on rainy May days.',
        careful: 'Ask for life jackets. At low tide you may have to wade to the boat. Canada\'s travel advice warns of strong currents along this coast.',
        price: 'Entry about US$19 and boat US$4 in 2025',
        hours: 'Boats from about 9:30 am, last one back 6 to 7 pm',
      },
      {
        place: 'Bagamoyo old town and museums',
        at: 'Bagamoyo',
        text: 'Old Swahili and German streets with carved doors, the Caravan Serai museum and the Catholic mission museum. Come for the history of the slave and caravan trade on this coast. Lanes may be muddy in May.',
        careful: 'Arrange transport if you stay after dark.',
        price: 'Museums about US$3 to 5 each',
      },
      {
        place: 'Village Museum',
        at: 'Dar es Salaam',
        text: 'Traditional homes from many of Tanzania\'s peoples, in the open air, with traditional dance. Ask when the dancing is, and bring rain cover in May.',
        price: 'US$6, or about US$18 with a guide',
        hours: 'Daily, 9:30 am to 6 pm',
      },
      {
        place: 'Nafasi Art Space',
        at: 'Mikocheni, Dar es Salaam',
        text: 'A contemporary art centre with studios, exhibitions and concerts. It\'s a good way to hear live music without going to a club. Check what\'s on before you go.',
        price: 'Free',
        hours: 'Monday to Friday 9 am to 5 pm, Saturday 10 am to 4 pm',
      },
    ],
    more: [
      { place: 'Bongoyo Island', at: 'Dar es Salaam', text: 'A small uninhabited island with a white beach and clear water, for a swim and a seafood lunch. Boats leave from the Slipway. Check they\'re running if it rains.', careful: 'Ask for life jackets, and take care with currents.', price: 'Boat and entry about US$10 to 18' },
      { place: 'National Museum and House of Culture', at: 'Dar es Salaam', text: 'Human origins, colonial and independence history, and Tanzanian art. It\'s good for a rainy day, though Tripadvisor reviewers give it only 3.3.', price: 'US$6', hours: 'Daily, 9:30 am to 6 pm' },
      { place: 'Mzizima (Kivukoni) Fish Market', at: 'Dar es Salaam', text: 'A busy waterfront market with fish auctions every day, close to the old centre. Wear shoes that can get wet.', careful: 'Watch your belongings, especially after dark. The smell is strong.' },
      { place: 'Pugu Hills Forest Reserve', at: 'About 20 km from Dar', text: 'Old coastal forest with walks, birds, monkeys and a view of the city. Trails are likely to be muddy in May.', price: 'Forest fee about US$10 a day, tours from US$99' },
      { place: 'Kaole Ruins', at: 'Bagamoyo', text: 'What\'s left of two 13th-century mosques and a group of pillar tombs, with a small museum. Go in the morning. If the rains run into May, expect a muddy track and mosquitoes.' },
      { place: 'Jumatano Groove at Alliance Française', at: 'Dar es Salaam', text: 'A relaxed concert on Wednesday evenings with musicians from the region, at the French cultural centre. It was still running in March 2026, in the garden. Check it\'s on, and ask what happens if it rains.' },
      { place: 'Level 8 Rooftop Bar', at: 'Dar es Salaam', text: 'Live music on the roof of the Hyatt Regency, by the harbour. Ask which nights, and pick a dry one.' },
    ],
  },
  food: {
    top: [
      { place: 'Karambezi Cafe', at: 'Masaki', text: 'A broad menu at the Sea Cliff Hotel on Toure Drive. Go by taxi, door to door.', price: 'Mid-range', hours: 'Daily, from 6 am until late', gluten: 'It makes pizza and burgers, so expect flour in the kitchen.' },
      { place: '305 Karafuu Restaurant', at: 'Dar es Salaam', text: 'Vegetarian and meat thalis on Zambia Road, and a strong choice for an Indian dinner.', price: 'Mid-range' },
      { place: 'Addis in Dar', at: 'Dar es Salaam', text: 'Injera, tibs, vegetable dishes and Ethiopian coffee on Ursino Street.', hours: '6 to 10:30 pm, closed Tuesday', gluten: 'Its own site calls all its food gluten-free, and two guests in 2022 said the injera was made with rice. Ask which flour is used that day.', price: 'Dishes US$6 to 13' },
    ],
    groups: [
      {
        type: 'Seafood by the water',
        entries: [
          { place: 'The Waterfront', at: 'The Slipway', text: 'Seafood where the Bongoyo boats leave. Go by taxi, door to door.' },
          { place: 'Cape Town Fish Market', at: 'Msasani Bay', text: 'Seafood by the sea with a South African style menu that suits families. Go by taxi, door to door.', price: 'Higher priced' },
        ],
      },
      {
        type: 'Local and street food',
        entries: [
          { place: 'Chili and Lime', at: 'City centre', text: 'A street-food style restaurant with local flavours, on Kisutu Street.', price: 'Budget', hours: 'Daily, 9 am to 10 pm, Sunday from 7 am' },
          { place: 'Chef\'s Pride Restaurant', at: 'City centre', text: 'A cheap East African place on Chagga Street, good for breakfast and brunch. Tripadvisor reviewers are cooler, at 3.8.', price: 'Budget' },
        ],
      },
      {
        type: 'Indian, Chinese and Mediterranean',
        entries: [
          { place: 'Grand Restaurant', at: 'City centre', text: 'Indian and Chinese food on Samora Avenue, handy for the National Museum.' },
          { place: 'Mediterraneo Hotel and Restaurant', at: 'Tuari Road', text: 'A hotel restaurant with Mediterranean food in a Swahili coast setting.', hours: 'Breakfast 7 to 10:30 am, then noon to 11 pm', gluten: 'It makes its own pasta and wood-fired pizza, so expect flour.' },
        ],
      },
      {
        type: 'Cafes and lighter food',
        entries: [
          { place: 'Epi d\'or', at: 'Masaki', text: 'Breakfast and light meals on Haile Selassie Road. Go by taxi, door to door.', gluten: 'It\'s a bakery, so expect wheat flour in the same space.', hours: 'Tuesday to Sunday, 7:30 am to 10:30 pm' },
          { place: 'Kind Earth Eatery', at: 'Kahama Road', text: 'Mostly plant-based food. Check the hours before you go in the long rains.', price: 'Higher priced', hours: 'Monday to Saturday, 1 to 10 pm', gluten: 'Guests described gluten-free dishes in 2017 and 2024. Nothing says how the kitchen keeps them apart.' },
        ],
      },
      {
        type: 'In Bagamoyo',
        entries: [
          { place: 'Poa Poa Restaurant', at: 'Bagamoyo', text: 'Swahili and continental food in a garden.' },
          { place: 'Nashe\'s Café', at: 'Bagamoyo', text: 'Coffee and rooftop seats, with one of the best scores in town.' },
        ],
      },
    ],
  },
};

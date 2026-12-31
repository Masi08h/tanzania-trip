import type { Region } from '../types';

export const arusha: Region = {
  id: 'arusha',
  title: 'Arusha',
  photo: {
    link: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/Arusha_National_Park-_Flamingos_at_Momella_Lake_2.jpg/960px-Arusha_National_Park-_Flamingos_at_Momella_Lake_2.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Arusha_National_Park-_Flamingos_at_Momella_Lake_2.jpg',
    shows: 'Flamingos on the Momella Lakes in Arusha National Park',
    credit: 'Roman Boed, CC BY 2.0, Wikimedia Commons',
  },
  intro: 'Most northern safaris start from Arusha, a large, busy city with good food, markets and museums. Arusha National Park is close enough for a day trip, and it is one of the few parks where you can walk and canoe.',
  areas: [
    { name: 'Arusha', text: 'The city, with Lake Duluti, Tengeru and Usa River just to the east.' },
    { name: 'Arusha National Park', text: 'Giraffe, zebra and buffalo, seen on foot, by car or from a canoe.' },
  ],
  tips: [
    'Greet people before you ask for anything. A handshake and "habari" go down well.',
    'The city is spread out. Take a taxi, tuk-tuk or motorbike taxi between places, and don\'t walk after dark.',
    'Park fees go up on 16 May. On the official 2023/24 list, the newest one found, an adult then pays US$59 at Arusha National Park instead of US$53.10.',
  ],
  todo: {
    top: [
      {
        place: 'Arusha National Park walk and canoeing',
        text: 'Walk with a ranger, drive through the park and paddle on the Momella Lakes, all within about an hour of Arusha. May can still be in the long rains, when paths are slippery, so ask whether canoeing is running. June is usually drier.',
        careful: 'Hippos live in the lakes. Canoe only with a guide.',
        price: 'Tours US$215 to 340. Park fee US$53.10, or US$59 from 16 May',
      },
      {
        place: 'Tengeru Cultural Tourism Programme',
        text: 'Meru guides walk you through their village, make coffee from bean to cup, and take you to Songota waterfall and a local lunch. Paths may be muddy in May. The reviews have no dates, so check that it still runs before you go.',
        careful: 'Ask before you swim or wade at the waterfall. Fresh water can carry schistosomiasis.',
        gluten: 'Lunch is included. Ask what\'s in it before you book.',
      },
      {
        place: 'Via Via Cultural Cafe',
        text: 'Live Tanzanian music beside the history museum, in the old German fort. Thursday is the main night, and is said to turn into late dancing. One guide also lists acoustic music on Tuesdays. Ask about the start time and cover charge.',
        careful: 'Arrange a taxi both ways after dark.',
      },
      {
        place: 'Cultural Heritage Centre',
        text: 'A large private gallery of African art and crafts, with a cafe. It fills an hour or two and works on a wet day. Much of it may also be a shop.',
      },
    ],
    more: [
      { place: 'Shanga workshop', text: 'A workshop that employs people with disabilities and makes crafts from recycled materials. You can watch things being made.', price: 'Free tour, donations welcome', hours: '9 am to 4:30 pm, may vary' },
      { place: 'National Natural History Museum', text: 'Exhibits on human origins in the old German fort. It\'s the best short history stop in town, and it works on a wet day.', price: 'About US$6' },
      { place: 'Arusha Declaration Museum', text: 'A small museum about independence and the 1967 Arusha Declaration, Nyerere\'s plan for a socialist Tanzania.', price: 'About US$6' },
      { place: 'Arusha Central Market', text: 'A real local market for produce, spices and household goods. The open-air parts can get muddy in May.', careful: 'It\'s crowded, so keep valuables out of sight.' },
      { place: 'Lake Duluti canoeing', text: 'A calm half day of paddling and birdwatching on a small crater lake just east of the city. Paths can be slippery in May.', careful: 'Fresh water can carry schistosomiasis.' },
    ],
  },
  food: {
    top: [
      { place: 'Khan\'s Barbeque', text: 'By day it\'s a motor-parts shop on Mosque Street. In the evening it turns into a cheap, lively street barbecue with chicken, kebabs and salads. It\'s said to open around sunset.', price: 'Mixed plate US$9 to 10', hours: 'Daily, 6 pm to midnight' },
      { place: 'Five Chutneys', text: 'Cheap vegetarian and vegan Indian street food on Azimio Street, dosas included. No Wednesday hours are listed, so check first.', price: 'Budget', hours: 'About 8:30 am to 8:30 pm, Sunday 9 am to 5 pm' },
      { place: 'Chinese Whispers', text: 'Chinese and international dishes upstairs at Njiro Complex, with plenty for vegetarians.', price: 'Mid-range', hours: 'Monday to Thursday 11 am to 3 pm and 6 to 10:30 pm, Friday to Sunday 11 am to 11 pm' },
    ],
    groups: [
      {
        type: 'Indian',
        entries: [
          { place: 'George\'s Tavern', text: 'Nepalese and Indian food, plus pizza, on Haile Selassie Road.', gluten: 'The menu has a gluten-free pizza base, but a 2019 report found flour beside that pizza.', price: 'Mains about US$10 to 12', hours: 'Tuesday to Sunday, 11 am to 11 pm' },
          { place: 'Tandoori Bites', text: 'Indian food with a high score from a small number of reviews.' },
        ],
      },
      {
        type: 'Gardens and lunch stops',
        entries: [
          { place: 'The Blue Heron', text: 'Pizza in a garden, with a small workshop and clothes shop on site. Ask for a covered table if it rains.', gluten: 'It bakes pizza in a wood oven, so expect flour in the kitchen.', price: 'Mid-range to higher', hours: 'Sunday to Friday 10 am to 10 pm, Saturday from 9 am' },
          { place: 'Themi Living Garden', text: 'A daytime garden restaurant with an outdoor gallery, by the Themi bridge on Old Moshi Road. Lunch may only be served from about 1 to 3 pm.', price: 'Budget', hours: 'Monday to Saturday, about 9 am to 4 pm' },
          { place: 'Rivertrees Restaurant', text: 'At Usa River, east of the city, so it works as a lunch stop on the way to Arusha National Park.', hours: 'Breakfast, lunch and dinner', gluten: 'It bakes pizza in a wood oven, so expect flour in the kitchen.' },
        ],
      },
      {
        type: 'Cafes',
        entries: [
          { place: 'Artisan Coffee and Patissier', text: 'Coffee and pastries, with a very high score.', gluten: 'It\'s a pastry shop, so expect wheat flour in the kitchen.', price: 'Mid-range' },
          { place: 'Kitamu Coffee', text: 'A coffee shop on Goliondoi Avenue.', price: 'Mid-range' },
          { place: 'Kitamu Picasso', text: 'A cafe and restaurant with several hundred good reviews.', price: 'Mid-range to higher', gluten: 'It bakes pizza in a wood oven, so expect flour in the kitchen.' },
          { place: 'Africafe', text: 'A mixed menu on Boma Road, handy for the museums.', price: 'Mid-range to higher' },
        ],
      },
      {
        type: 'Hotels and special dinners',
        entries: [
          { place: 'Machweo Fine Dining at Onsea House', text: 'Fine dining, for one special evening. Ask whether you need to book.', price: 'Dinner about US$65', gluten: 'A guide says the house bakes its own bread. Ask well ahead.' },
          { place: 'The Baobab Restaurant', text: 'The restaurant of the African Tulip hotel, on Serengeti Road.' },
        ],
      },
    ],
  },
};

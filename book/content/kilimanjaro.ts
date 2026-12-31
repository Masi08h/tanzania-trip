import type { Region } from '../types';

export const kilimanjaro: Region = {
  id: 'kilimanjaro',
  title: 'Moshi and Kilimanjaro',
  photo: {
    link: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Mlima_Kilimanjaro.jpg/960px-Mlima_Kilimanjaro.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Mlima_Kilimanjaro.jpg',
    shows: 'Kilimanjaro above the trees',
    credit: 'Alfred Shauri, CC BY-SA 4.0, Wikimedia Commons',
  },
  intro: 'Moshi is a small, relaxed town at the foot of Kilimanjaro. You don\'t have to climb the mountain to enjoy it: its green lower slopes have waterfalls, coffee farms and a day walk to the first hut.',
  areas: [
    { name: 'Moshi', text: 'The town and its restaurants, with hot springs and a crater lake within a day trip.' },
    { name: 'Kilimanjaro foothills', text: 'Villages and forest on the lower slopes, around Materuni and Marangu.' },
  ],
  tips: [
    'Look for Kilimanjaro on a clear morning. Cloud and rain make the view less reliable in May, and the dry season starts in late June.',
    'Paths are slippery and muddy after rain. Bring hiking boots, above all in May.',
    'Moshi is easy to walk by day. After dark, take a taxi.',
    'Ask before you photograph anyone.',
  ],
  todo: {
    top: [
      {
        place: 'Materuni waterfall and coffee',
        at: 'Materuni',
        text: 'Walk through a village on Kilimanjaro\'s slopes to a tall waterfall, then make coffee and have lunch. One tour that combines all three scores 5.0 from over 800 Tripadvisor reviews, and people were still doing it in May 2026.',
        careful: 'The path can be muddy and the rocks are slick. Fresh water can carry schistosomiasis.',
      },
      {
        place: 'Mandara Hut day walk',
        at: 'Marangu',
        text: 'A day\'s hike through forest from Marangu Gate to Maundi Crater and the first hut on Kilimanjaro. It gives you a taste of the mountain without the climb. Bring a rain jacket.',
        careful: 'Tell the guide at once if the height makes you feel unwell.',
        price: 'Tours US$100 to 275. Park fee US$82.60, so check it\'s included',
      },
      {
        place: 'Kikuletwa hot springs',
        at: 'About an hour from Moshi',
        text: 'Clear, warm pools under trees, also called Chemka, for an easy swim day. The water may be less clear in May.',
        careful: 'There are no lifeguards, and the water has a current and deep spots. Paths are slippery after rain, and visitors report pushy sellers. Fresh water can carry schistosomiasis.',
        price: 'Entry about US$15',
      },
    ],
    more: [
      { place: 'Lake Chala', at: 'Kenyan border', text: 'A deep crater lake with walks and views along its rim.', careful: 'Don\'t swim: there may be crocodiles, and fresh water can carry schistosomiasis.' },
      { place: 'Ndoro waterfall', at: 'Marangu', text: 'A waterfall you can visit as part of a day in the villages.', careful: 'Fresh water can carry schistosomiasis, so think twice before swimming or wading.' },
    ],
  },
  food: {
    top: [
      { place: 'Jackfruit Cafe', text: 'Italian food and pizza on Peter\'s Road, and one of the best liked places in Moshi.', gluten: 'It makes pizza and pasta, so expect flour in the kitchen.', price: 'Mains US$6 to 10', hours: 'Daily, kitchen 11 am to 8 pm' },
      { place: 'Milan\'s', text: 'Cheap Indian food on Mawenzi Road, with pizza too.', gluten: 'It makes pizza, so expect flour in the kitchen.', price: 'Curry about US$3', hours: 'Daily, 9 am to 9:30 pm' },
      { place: 'Kuonana', text: 'African and European dishes on Kibongoto Road.', hours: 'Daily, 11:30 am to 10 pm' },
    ],
    groups: [
      {
        type: 'Indian and Italian',
        entries: [
          { place: 'Moshi Delight', text: 'Both Italian and Indian dishes, on Boma Road.', gluten: 'Its site mentions a gluten-free menu, but names no dishes. It also makes bread and pasta, and nothing says how they\'re kept apart.', price: 'About US$5 to 15' },
          { place: 'Indoitaliano', text: 'Both Indian and Italian dishes, on Lindi Street.', gluten: 'It makes pizza, pasta and naan, so expect flour in the kitchen.', price: 'Mid-range' },
        ],
      },
      {
        type: 'Cafes',
        entries: [
          { place: 'Union Coffee', text: 'A coffee house on Arusha Road. The local coffee growers\' cooperative seems to run it.', price: 'Budget', hours: 'Daily, 8 am to 10 pm', gluten: 'It makes pizza, cakes and pastries, so expect flour in the kitchen.' },
          { place: 'Courage Cafe', text: 'A cafe on Lema Road.', price: 'Lunch box US$6', hours: 'Monday to Saturday, 8 am to 8 pm', gluten: 'The menu has a gluten-free lunch box, but the kitchen also makes pizza and cakes.' },
        ],
      },
      {
        type: 'Other restaurants',
        entries: [
          { place: 'Jay\'s Kitchen', text: 'Korean and other Asian food on Boma Road, with a coffee shop.', price: 'Mains US$6 to 12', hours: 'Daily, 11 am to 9 pm', gluten: 'Its online menu marks nothing gluten-free. Korean sauces often contain wheat.' },
          { place: 'More Than A Drop', text: 'The restaurant of a small hotel, liked on both Tripadvisor and Google.', price: 'Mid-range', hours: 'Monday to Saturday 7 am to 10 pm, Sunday from 8 am' },
        ],
      },
    ],
  },
};

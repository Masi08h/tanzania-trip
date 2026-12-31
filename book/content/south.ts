import type { Region } from '../types';

export const south: Region = {
  id: 'south',
  title: 'Southern parks and highlands',
  photo: {
    link: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Ruaha_National_Park_landscape_%2812%29_%2828745370620%29.jpg/960px-Ruaha_National_Park_landscape_%2812%29_%2828745370620%29.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Ruaha_National_Park_landscape_%2812%29_%2828745370620%29.jpg',
    shows: 'Bush and hills in Ruaha National Park',
    credit: 'Richard Mortel, CC BY 2.0, Wikimedia Commons',
  },
  intro: 'The south has big parks with fewer visitors than the north, and cool hill country beyond them. Plan it for June: in May most camps in Ruaha and many in Nyerere are shut.',
  areas: [
    { name: 'Nyerere', text: 'A river park with boat safaris. Book the national park side, not the hunting reserve.' },
    { name: 'Mikumi and Udzungwa', text: 'A savanna park on the main road, near the new railway to Morogoro, with rainforest hiking beside it.' },
    { name: 'Ruaha and Iringa', text: 'Iringa is a highland town with good food and Stone Age history. The road to the Ruaha park gate takes about 3 to 4 hours, so stay overnight.' },
    { name: 'Southern highlands', text: 'Hills around Mbeya and Tukuyu, with tea, markets and crater lakes.' },
  ],
  tips: [
    'Many Nyerere camps shut from about mid-March to mid-May and reopen around June. Ask each camp for its 2027 date.',
    'In May some tracks in Ruaha can be impassable.',
    'May is the end of Udzungwa\'s wettest season, and June starts the better hiking months.',
    'Pack a warm layer for Mbeya and Tukuyu. Mornings and nights are cool in May and June.',
  ],
  todo: {
    top: [
      {
        place: 'Nyerere boat safari',
        at: 'Nyerere',
        text: 'See hippos, crocodiles and birds from the water, on the Rufiji River and the lakes beside it. June suits it well.',
        careful: 'Don\'t swim: crocodiles and hippos live in the water. Do what the boat guide says.',
        price: 'Park about US$83 a day and boating US$24, with VAT',
      },
      {
        place: 'Ruaha National Park',
        at: 'Ruaha',
        text: 'A large park along the Great Ruaha River, seen on game drives and, from some camps, on foot. In June animals gather near the river and there are fairly few visitors. In May the river floods.',
        price: 'Park fee US$35.40 an adult a day on the 2023/24 list. One guide says US$70',
        hours: 'Gates 6 am to 6 pm',
      },
      {
        place: 'Sanje Waterfall hike, Udzungwa',
        at: 'Udzungwa',
        text: 'A guided rainforest hike to the Sanje falls, with pools to swim in near the top. Allow 4 to 5 hours there and back. Expect slippery paths in May.',
        careful: 'It\'s steep, and tiring if you\'re not used to long walks. The pools are fresh water, which can carry schistosomiasis.',
        hours: '',
        price: 'Park fee US$35.40, guide about US$20, maybe a walking fee too',
      },
    ],
    more: [
      { place: 'Mikumi National Park', at: 'Near Morogoro', text: 'Savanna game drives in the easiest southern park to reach from Dar es Salaam. Tour companies run visits using the new railway.', careful: 'The highway crosses the park, so watch for animals if you drive.', price: 'Park fee US$35.40 an adult a day (2023/24)' },
      { place: 'Isimila Stone Age Site', at: 'Near Iringa', text: 'Stone Age tools and tall pillars of eroded earth, seen on a guided walk of about an hour. It\'s about 22 km south of town.', price: 'About US$10, plus transport' },
      { place: 'Lake Ngozi', at: 'Near Tukuyu', text: 'One of Africa\'s largest crater lakes, ringed by forest. Rain may still affect the road and path in May.', careful: 'The crater walls are high and steep, and scientists suggest a risk of sudden gas release from the lake. Don\'t swim without local advice: fresh water can carry schistosomiasis.' },
    ],
  },
  food: {
    top: [
      { place: 'Mama Iringa Pizzeria and Italian Restaurant', at: 'Iringa', text: 'Italian food in the courtyard of a former convent, about 3 km from the centre.', price: 'About US$16 to 20', gluten: 'It\'s a pizza and pasta kitchen, so expect wheat flour.', hours: 'Tuesday to Sunday, noon to 9:30 pm' },
    ],
    groups: [
      {
        type: 'Cafes',
        entries: [
          { place: 'Neema Crafts Cafe', at: 'Iringa', text: 'European and Swahili dishes, coffee and baking at a crafts centre in town.', gluten: 'It bakes cakes, cookies and buns, so expect wheat flour.', hours: 'Monday to Saturday, 8 am to 6:30 pm' },
          { place: 'Clock Tower Cafe', at: 'Iringa', text: 'Coffee and light meals near the clock tower, open from early to late.' },
          { place: 'Maua Cafe', at: 'Mbeya', text: 'Top of Tripadvisor\'s restaurant list for Mbeya.', gluten: 'Carrot cake is on the menu, so expect some flour.' },
        ],
      },
    ],
  },
};

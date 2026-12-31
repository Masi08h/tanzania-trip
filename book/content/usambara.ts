import type { Region } from '../types';

export const usambara: Region = {
  id: 'usambara',
  title: 'Usambara and the north coast',
  photo: {
    link: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Ranges_of_the_Usambara.jpg/960px-Ranges_of_the_Usambara.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Ranges_of_the_Usambara.jpg',
    shows: 'Sun through the clouds over the Usambara Mountains',
    credit: 'Erasmus Kamugisha, CC BY-SA 4.0, Wikimedia Commons',
  },
  intro: 'The Usambara Mountains are cool, green highlands for walking between villages, forests and cliff-edge viewpoints. The coast below them is quiet, with the port of Tanga, the old river town of Pangani and long beaches.',
  areas: [
    { name: 'Usambara Mountains', text: 'Walks from Lushoto in the west, and old rainforest at Amani in the east.' },
    { name: 'Tanga', text: 'A quiet port city with caves and a local market.' },
    { name: 'Saadani and Pangani', text: 'Beaches, an old river town, and a national park that meets the sea.' },
  ],
  tips: [
    'The long rains run from March into May and bring downpours and mud. Ask locally about trails before a May hike. June is better.',
    'Hire a guide for forest walks, because paths branch and mist comes in fast. Agree the price first.',
    'One guide advises against the coast road through Saadani park, even if a map app suggests it.',
  ],
  todo: {
    top: [
      {
        place: 'Shambaa Eco Tours',
        at: 'Lushoto',
        text: 'Guides who run day walks to waterfalls, forest and viewpoints, and longer hikes from village to village towards Mambo. Walkers praise how much they know about plants and birds.',
        careful: 'Some routes are steep. One 2024 review reported trouble arranging meals, so settle food before you set out.',
        gluten: 'Ask whether they can pack a gluten-free lunch.',
      },
      {
        place: 'Irente Viewpoint walk',
        at: 'Lushoto',
        text: 'Walk from Lushoto to a cliff edge with the Maasai plains far below. It takes about 3 to 4 hours there and back. Go early, because cloud often hides the view later in the day.',
        careful: 'There\'s a steep drop at the viewpoint.',
        price: 'Entry US$2 to 4, guide US$10 to 15',
      },
      {
        place: 'Amani Nature Forest Reserve',
        at: 'East Usambaras',
        text: 'Old rainforest with short paths, night walks, waterfalls, a botanical garden and hundreds of bird species. Look for chameleons. Expect mud and slow roads in May.',
        careful: 'Ask before you swim at the waterfalls. Fresh water can carry schistosomiasis.',
        price: 'Forest fee about US$10 a day',
      },
      {
        place: 'Maziwe Island boat trip',
        at: 'Pangani',
        text: 'About an hour by boat to a bare sandbank in a marine reserve, for snorkelling and swimming in clear water. You may see dolphins. One guide says the rains stop some trips in April and May.',
        careful: 'Ask about life jackets, bring your own shade, and don\'t let the boat chase dolphins.',
      },
    ],
    more: [
      { place: 'Magamba Forest Reserve', at: 'Lushoto', text: 'Cool mountain forest with colobus monkeys and chameleons. Allow half a day and take a guide.', price: 'Guide US$10 to 20, forest fee about US$10' },
      { place: 'Amboni Caves', at: 'Tanga', text: 'A large limestone cave system a few kilometres north of the city, seen by torchlight with a guide.', careful: 'The floor can be slippery, more so after rain. Wear shoes with grip, and stay with the guide.', price: 'About US$27 for three with a guide in 2022', hours: 'About 8 am to 6 pm, so check first' },
      { place: 'Tanga town and Ndumi Village Market', at: 'Tanga', text: 'A quiet port city to stroll, with a market for spices, baskets, fresh juice and grilled meat skewers.', gluten: 'Nothing was found about the market food, so ask what\'s in it.' },
      { place: 'Ushongo Beach', at: 'Near Pangani', text: 'A long white beach with coconut palms, far less busy than Zanzibar\'s. You cross the Pangani River by ferry, and the last one leaves around 6:00 to 6:30 pm.', careful: 'Canada\'s travel advice warns of strong currents along this coast. Don\'t walk alone at night.', price: 'Free' },
    ],
  },
  food: {
    top: [
      { place: 'Irente Farm', at: 'Lushoto', text: 'Lunch built on the farm\'s own cheese, bread, jam and juice, near the viewpoint. The cheese gets good marks and the rest is mixed. Book ahead, especially at weekends, and ask whether it serves people who aren\'t staying.', hours: '', gluten: 'The farm bakes and sells its own bread, so expect flour.', price: 'Lunch US$5 to 10' },
    ],
    groups: [],
  },
};

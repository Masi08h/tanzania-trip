import type { Region } from '../types';

export const west: Region = {
  id: 'west',
  title: 'The west and Lake Victoria',
  photo: {
    link: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/The_Bismarck_Rock_%28cropped%29.jpg/960px-The_Bismarck_Rock_%28cropped%29.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:The_Bismarck_Rock_%28cropped%29.jpg',
    shows: 'Bismarck Rock, in Lake Victoria at Mwanza',
    credit: 'Kitwee Kisai, CC BY-SA 4.0, Wikimedia Commons',
  },
  intro: 'People come this far for chimpanzees and for parks with almost nobody in them. It\'s remote and expensive, and the lodges checked close in April and May, so plan it for June.',
  areas: [
    { name: 'Mwanza', text: 'A city on Lake Victoria among granite rocks, with a small island park and the Sukuma cultural centre at Bujora nearby.' },
    { name: 'Rubondo Island', text: 'A forested island park in the lake. Its main camp shuts in April and May.' },
    { name: 'Mahale', text: 'A mountain park on Lake Tanganyika. One lodge checked opens on 1 June.' },
    { name: 'Katavi and Kipili', text: 'A very remote safari park in the far south-west.' },
  ],
  tips: [
    'Check flights before you fix dates. One Mahale lodge has flights only on Mondays and Thursdays, and visitors to Katavi report two a week.',
    'Both chimpanzee camps checked ask trekkers to be 12 or older. Rubondo also asks for at least two nights, and its permit is extra.',
    'The Bulabo dance festival at Bujora is listed for June, around Corpus Christi. Confirm the 2027 dates.',
    'Canada\'s travel advice says ferries away from the Zanzibar route are less reliable and often overcrowded. Check for life jackets.',
  ],
  todo: {
    top: [
      {
        place: 'Mahale chimpanzee trek',
        at: 'Mahale',
        text: 'Walk through forest with a guide to find wild chimpanzees, and go out on Lake Tanganyika by boat. Visitors in 2025 rated their time near the chimpanzees highly.',
        careful: 'Canada\'s travel advice asks for caution around Lake Tanganyika near the Congo border, because of a kidnapping risk. Treks can be long, hot and steep. The lake can carry schistosomiasis.',
        price: 'Park fee US$94.40 an adult a day (2023/24), plus boat and flights',
      },
      {
        place: 'Rubondo Island chimpanzee and forest walks',
        at: 'Rubondo',
        text: 'Track chimpanzees with a guide, walk in the forest and go out by boat. The chimpanzees can be wary, so you may not get a clear view.',
        careful: 'Tracking can mean pushing through dense undergrowth. The lake can carry schistosomiasis.',
        price: 'Camp US$690 to 940 a night, plus fees and flights',
      },
    ],
    more: [
      { place: 'Katavi National Park safari', at: 'Katavi', text: 'A large, wild park with few visitors and few camps. A visitor in September 2026 saw fewer lions and put it down to illegal fishing pushing them into remote areas. Aim for June, and ask which camps are open.', price: 'Park fee US$35.40 an adult a day (2023/24), plus camp and flights' },
    ],
  },
  food: {
    top: [],
    groups: [
      {
        type: 'In Mwanza',
        entries: [
          { place: 'Salma Cone', at: 'Mwanza', text: 'Casual Italian and American food on Bantu Street.', gluten: 'Italian cooking uses wheat flour, so ask how it\'s kept apart.' },
          { place: 'Mo & Pragz Kitchen', at: 'Mwanza', text: 'Chinese, Indian and Italian dishes by the lake, next to the yacht club. Travellers like the view. Word on the prawns is mixed.', gluten: 'It makes naan, so expect wheat flour in the kitchen.', price: 'Mid-range to higher', hours: 'Daily, about 12:30 to 10:30 pm' },
        ],
      },
    ],
  },
};

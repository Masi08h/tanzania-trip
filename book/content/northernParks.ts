import type { Region } from '../types';

export const northernParks: Region = {
  id: 'northern-parks',
  title: 'Northern parks',
  photo: {
    link: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Lake_in_Ngorongoro_crater.jpg/960px-Lake_in_Ngorongoro_crater.jpg',
    page: 'https://commons.wikimedia.org/wiki/File:Lake_in_Ngorongoro_crater.jpg',
    shows: 'A lake in the Ngorongoro Crater',
    credit: 'James Wagner, CC BY-SA 4.0, Wikimedia Commons',
  },
  intro: 'This is the classic safari country, from Tarangire\'s elephants to the Ngorongoro Crater and the wildebeest of the Serengeti. June is the safer month: May still counts as wet season, tracks get muddy, and some Serengeti camps close or move.',
  areas: [
    { name: 'Tarangire', text: 'Baobabs and elephants along the Tarangire River.' },
    { name: 'Karatu and Lake Manyara', text: 'A highland town with cafes and a farm to visit, and a small green park by the lake.' },
    { name: 'Ngorongoro', text: 'A huge volcanic crater full of wildlife, with Olduvai Gorge and two smaller craters to walk in nearby.' },
    { name: 'Lake Natron', text: 'A remote soda lake below the volcano Ol Doinyo Lengai, up to 5 hours by road from Arusha. Flamingos start to build up in June.' },
    { name: 'Serengeti', text: 'In May the herds are usually in the centre and moving north-west. By June many are in the Western Corridor.' },
  ],
  tips: [
    'Park fees go up on 16 May. Those here are from the official 2023/24 list, except at Ngorongoro.',
    'Tsetse flies live in the wooded western parts of the Serengeti. Avoid dark blue and black clothes.',
    'Lake Natron is very hot. One guide says midday can pass 40 °C, so go out early or near sunset.',
    'In January 2024 a parent wrote that guides and lodges fed their coeliac teenager well in Tarangire, Ngorongoro and the central Serengeti, after arranging it with the operator. That\'s one account.',
  ],
  todo: {
    top: [
      {
        place: 'Ngorongoro Crater floor game drive',
        at: 'Ngorongoro',
        text: 'A full day on the crater floor, down a steep, winding road, taking in Lake Magadi and Lerai Forest. In June the grass is shorter, which makes smaller animals easier to see. May can still be rainy.',
        careful: 'Stay with your vehicle except at permitted stops. Birds at the picnic spot snatch food.',
        gluten: 'Lunch is usually a packed picnic. Arrange gluten-free food with the lodge or operator beforehand.',
        price: 'US$70.80 an adult a day, plus US$295 a vehicle',
        hours: 'Go down from 6 am, out by 6 pm',
      },
      {
        place: 'Western Corridor game drive',
        at: 'Serengeti',
        text: 'Drive along the Grumeti River, where the migration usually is in June and the first river crossings are possible. Herds start arriving in May, when the black soil tracks can be muddy.',
        careful: 'Tsetse flies: avoid dark blue and black clothes.',
        price: 'Park fee US$70.80 an adult a day, or US$82.60 from 16 May',
      },
      {
        place: 'Tarangire game drive',
        at: 'Tarangire',
        text: 'Baobab trees and large numbers of elephants. From June the animals gather near the river. In May they may be more spread out.',
        price: 'Park fee US$53.10 an adult a day, or US$59 from 16 May',
      },
      {
        place: 'Hot air balloon safari',
        at: 'Serengeti',
        text: 'An hour over the plains at sunrise, then breakfast in the bush. Balloons fly from the central Serengeti all year, but not from Ndutu in April or May. Western Corridor flights start in mid-May or June, depending on who you ask. Weather can cancel a flight.',
        careful: 'You leave in the dark. The minimum age is 6 or 7, depending on the company.',
        gluten: 'Nothing was found about the bush breakfast, so ask the operator ahead.',
        price: 'About US$599 in 2026, said to rise to US$660 in 2027',
      },
      {
        place: 'Ngare Sero waterfall walk',
        at: 'Lake Natron',
        text: 'About 5 km there and back up a narrow gorge, wading the river several times, to a natural pool below the falls. You need a guide. Heavy rain can make the road hard in early May, so ask about the river level too.',
        careful: 'It\'s very hot at midday, the rocks are slippery and the flow is strong under the upper falls. Fresh water can carry schistosomiasis. Never swim in Lake Natron itself: it\'s caustic and can be scalding.',
      },
    ],
    more: [
      { place: 'Olduvai Gorge museum', at: 'Ngorongoro', text: 'Fossils and early human finds in a modern museum on the rim of the gorge. It\'s a short stop between the crater and the Serengeti.', price: 'Ngorongoro entry US$70.80 an adult a day' },
      { place: 'Olmoti crater walk', at: 'Ngorongoro', text: 'One to two hours with a Maasai guide and an armed ranger, less than 20 km from the main crater. It\'s easier than Empakaai. Expect mud if the rains run late.', price: 'Ngorongoro entry US$70.80 an adult a day, plus a ranger' },
      { place: 'Empakaai crater hike', at: 'Ngorongoro', text: 'A full day out, walking down into a smaller crater with a lake. An armed ranger and a Maasai guide go with you, and the road in can take hours.', careful: 'The path is steep and at altitude. Bring hiking boots and a rain jacket.', price: 'Ngorongoro entry US$70.80 an adult a day, plus a ranger' },
      { place: 'Lake Manyara game drive', at: 'Lake Manyara', text: 'A small, green park with monkeys, baboons, elephants and many birds. Expect less than in the bigger parks: there are no rhinos, high water has covered the shore track, and afternoons can be crowded. June is dry.', price: 'Park fee US$53.10 an adult a day, or US$59 from 16 May' },
      { place: 'Mto wa Mbu village and market walk', at: 'Lake Manyara', text: 'A guided walk past banana farms and woodcarvers to the local market.', price: 'About €17' },
      { place: 'Engare Sero footprints', at: 'Lake Natron', text: 'Hundreds of ancient human footprints in hardened volcanic ash, near the waterfall walk. Go early or late in the day.', careful: 'Very hot and exposed. Carry water, and walk only where the guide allows, because the prints are eroding.' },
      { place: 'Retina Hippo Pool', at: 'Serengeti', text: 'Crowds of hippos in one pool, watched from the bank during a game drive.', careful: 'Hippos are dangerous. Stay where your guide tells you.', price: 'With the Serengeti park fee' },
      { place: 'Naabi Hill viewpoint', at: 'Serengeti', text: 'A rocky hill at the entrance from Ngorongoro, with views over the plains, picnic tables and toilets.', price: 'With the Serengeti park fee' },
    ],
  },
  food: {
    top: [
      { place: 'Gibbs Farm coffee tour and lunch', at: 'Karatu', text: 'A working farm and lodge where day visitors can have a buffet lunch from the garden and tour the farm and its coffee. Ask about prices and whether to book. The score is for the whole property.', gluten: 'Ask ahead about flour and shared serving spoons at the buffet.' },
      { place: 'Lilac Cafe', at: 'Karatu', text: 'Coffee, juice, pizza, burgers and local rice dishes in the middle of town, next to Exim Bank. It\'s an easy stop between the crater and Lake Manyara.', gluten: 'It makes pizza, burgers and chapati, so expect flour in the kitchen.', price: 'Budget', hours: 'Sunday to Wednesday 8 am to 7 pm, other days to 10 pm' },
    ],
    groups: [
      { type: 'Cafes', entries: [{ place: 'Cafe Kabisa', at: 'Mto wa Mbu', text: 'Espresso and iced coffee on the main road. It sells beans too.', price: 'Budget', hours: 'Daily, 8 am to 5 pm', gluten: 'It sells pastries too, so ask.' }] },
    ],
  },
};

/** Rough map positions for places we might stay, found by words in a stop's name. More specific names go first. */
const places: { words: string[]; at: [lat: number, lng: number] }[] = [
  { words: ['stone town'], at: [-6.162, 39.189] },
  { words: ['nungwi'], at: [-5.727, 39.295] },
  { words: ['paje', 'jambiani'], at: [-6.27, 39.54] },
  { words: ['zanzibar'], at: [-6.165, 39.2] },
  { words: ['pemba'], at: [-5.03, 39.77] },
  { words: ['mafia'], at: [-7.85, 39.75] },
  { words: ['arusha'], at: [-3.387, 36.683] },
  { words: ['moshi'], at: [-3.335, 37.34] },
  { words: ['kilimanjaro'], at: [-3.067, 37.356] },
  { words: ['tarangire'], at: [-3.85, 36.0] },
  { words: ['manyara'], at: [-3.5, 35.83] },
  { words: ['karatu'], at: [-3.34, 35.67] },
  { words: ['ngorongoro'], at: [-3.2, 35.5] },
  { words: ['serengeti'], at: [-2.33, 34.83] },
  { words: ['dar es salaam'], at: [-6.8, 39.28] },
  { words: ['dodoma'], at: [-6.17, 35.74] },
  { words: ['ruaha'], at: [-7.7, 34.9] },
];

export function positionOf(name: string): [number, number] | undefined {
  const place = name.toLowerCase();
  return places.find(({ words }) => words.some((word) => place.includes(word)))?.at;
}

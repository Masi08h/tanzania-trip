/** True if a stop's name contains any of the words, such as 'Nungwi, Zanzibar' for 'zanzibar'. */
export function matchPlace(name: string, words: string[]) {
  const place = name.toLowerCase();
  return words.some((word) => place.includes(word));
}

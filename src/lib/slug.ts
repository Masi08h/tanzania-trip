/** A name as a web address writes it: "Nashe's Café" is 'nashes-cafe'. Names that only differ in capitals, accents or punctuation come out the same. */
export const slugOf = (name: string) =>
  name.normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

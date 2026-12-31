/** The card to show a kitchen, in both languages. Someone who speaks Swahili should check it before anyone relies on it. */
interface CardText {
  language: string;
  hello: string;
  illness: string;
  cannotEat: { intro: string; items: string[] };
  canEat: string;
  please: { intro: string; items: string[] };
  question: string;
  unsure: string;
}

export const card: CardText[] = [
  {
    language: 'English',
    hello: 'Hello. I have coeliac disease.',
    illness: 'Even a tiny amount of gluten can make me very ill. Gluten is in wheat, barley and rye.',
    cannotEat: {
      intro: 'I can\'t eat:',
      items: [
        'wheat flour, bread, chapati, mandazi, samosas or pasta',
        'anything coated or thickened with wheat flour',
        'soy sauce, or packet spices that contain wheat',
        'food fried in oil that was used for chapati, mandazi, samosas or anything with wheat flour',
      ],
    },
    canEat: 'I can eat rice, maize ugali, potatoes, cassava, beans, vegetables, fruit, eggs, meat and fish, if no wheat flour has touched them.',
    please: {
      intro: 'Please:',
      items: ['use a clean pan, clean utensils and a clean board', 'use fresh oil', 'wash your hands before you prepare my food'],
    },
    question: 'Do you have a separate fryer, and a separate place to prepare my food?',
    unsure: 'If you aren\'t sure, please tell me. I would rather not eat. Thank you.',
  },
  {
    language: 'Kiswahili',
    hello: 'Habari. Nina ugonjwa wa seliaki (coeliac).',
    illness: 'Hata kiasi kidogo sana cha gluteni kinaweza kunifanya niugue sana. Gluteni iko kwenye ngano, shayiri na rai (rye).',
    cannotEat: {
      intro: 'Siwezi kula:',
      items: [
        'unga wa ngano, mkate, chapati, maandazi, sambusa au tambi',
        'chakula chochote kilichopakwa au kuongezwa unga wa ngano',
        'sosi ya soya (soy sauce), au viungo vya pakiti vyenye ngano',
        'chakula kilichokaangwa kwenye mafuta yaliyotumika kukaanga chapati, maandazi, sambusa au kitu chochote chenye unga wa ngano',
      ],
    },
    canEat: 'Ninaweza kula wali, ugali wa mahindi, viazi, mihogo, maharage, mboga, matunda, mayai, nyama na samaki, kama havijagusana na unga wa ngano.',
    please: {
      intro: 'Tafadhali:',
      items: ['tumia sufuria, vyombo na ubao safi', 'tumia mafuta mapya', 'nawa mikono kabla ya kuandaa chakula changu'],
    },
    question: 'Je, mna kikaango tofauti, na sehemu tofauti ya kuandaa chakula changu?',
    unsure: 'Kama huna uhakika, tafadhali niambie. Ni afadhali nisile. Asante.',
  },
];

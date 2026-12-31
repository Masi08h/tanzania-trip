import { card } from '../content/card';

/** To cut out along the line and fold in the middle. */
export const GlutenCard = () => (
  <>
    <h1 className="title">Gluten card</h1>
    <p>Cut along the line, fold it in the middle and show it to whoever is cooking. Before the trip, ask someone who speaks Swahili to check the Swahili side.</p>
    <p className="mark"><span className="tick" /><span>Checked by a Swahili speaker</span></p>
    <div className="cut-out">
      {card.map(({ language, hello, illness, cannotEat, canEat, please, question, unsure }) => (
        <section key={language} lang={language === 'English' ? 'en' : 'sw'}>
          <h2>{hello}</h2>
          <p>{illness}</p>
          <p><strong>{cannotEat.intro}</strong></p>
          <ul>{cannotEat.items.map((item) => <li key={item}>{item}</li>)}</ul>
          <p>{canEat}</p>
          <p><strong>{please.intro}</strong></p>
          <ul>{please.items.map((item) => <li key={item}>{item}</li>)}</ul>
          <p><strong>{question}</strong></p>
          <p>{unsure}</p>
        </section>
      ))}
    </div>
  </>
);

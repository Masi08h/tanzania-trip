import { Icon } from '../../src/components/Icon';
import { photoAt } from '../../src/data/photos';
import { cover } from '../content/cover';
import { regions } from '../content';
import { entriesOf } from '../lib/entries';
import type { WidePhoto } from '../types';
import { askedWords, GlutenMark, TickBox } from './GlutenMark';
import { CountryMap } from './Maps';
import type { NumberOf } from './chapters';

/** The strip of clear photo along the top. Its title goes on it, and the glass covers the rest of the page. */
export const Strip = ({ photo, title }: { photo: WidePhoto; title: string }) => <div className="strip" data-photo={photoAt(photo, 1920)} data-strip><h1 className="title">{title}</h1></div>;

export const Cover = () => (
  <>
    <Strip photo={cover} title="Tanzania" />
    <div className="sheet">
      <p className="lead">{regions.flatMap(entriesOf).length} things to do and places to eat, with notes for May and June.</p>
      <p className="sub">Checked online in December 2026</p>
    </div>
  </>
);

export function Contents({ numberOf }: { numberOf: NumberOf }) {
  const row = (id: string, name: string) => <a className="line" href={`#${id}`}><span>{name}</span><span className="dots" /><span>{numberOf(id)}</span></a>;
  return (
    <>
      <h1 className="title">Contents</h1>
      <div className="contents">
        <ol>
          {regions.map(({ id, title, todo, food }) => (
            <li key={id}>
              <div className="name">{row(id, title)}</div>
              <p className="sub">
                {todo.top.length > 0 && <a href={`#${id}-todo`}>Things to do {numberOf(`${id}-todo`)}</a>}
                {(food.top.length > 0 || food.groups.length > 0) && <a href={`#${id}-food`}>Places to eat {numberOf(`${id}-food`)}</a>}
              </p>
            </li>
          ))}
        </ol>
        <div>
          <CountryMap regions={regions} width={330} height={352} />
          <div className="extras">
            {row('marks', 'The marks and what they mean')}
            {row('places', 'Every place, A to Z')}
            {row('credits', 'Photo credits')}
            {row('card', 'Gluten card, English and Swahili')}
          </div>
        </div>
      </div>
    </>
  );
}

/** What the reader needs to know once, before relying on an entry. */
export const Marks = () => (
  <>
    <h1 className="title">The marks</h1>
    <div className="marks">
      <section>
        <h2>Check before you go</h2>
        <p>Everything here was found online in December 2026, and nobody has visited these places for this book. Prices are from 2026 or earlier. Look up hours, prices and fees again before you rely on them.</p>
        <p>Some places close for the rains in April and May. Where one of them says so, it has a mark like <span className="tag">Closed in May</span>. Many others don't say, so ask.</p>
        <p>Scores are out of 5, with the number of reviews in brackets.</p>
      </section>
      <section>
        <h2>Finding a place</h2>
        <p>On a screen, a name with <Icon name="map" size={14} /> opens that place in Google Maps, with its hours, photos and phone number. On paper, search for its name and town.</p>
      </section>
      <section>
        <h2>Gluten</h2>
        <p>No kitchen in this book has been asked yet, so none of these marks means that a place is safe.</p>
        <GlutenMark known="unsafe">Someone has described flour or shared fryers there. Leave it out if you can't have any gluten.</GlutenMark>
        <GlutenMark known="food">A review site or a guide lists gluten-free options. That says nothing about flour or fryers.</GlutenMark>
        <GlutenMark known="none">Ask before you order.</GlutenMark>
        <TickBox><strong>{askedWords}.</strong> For you to tick once the kitchen has told you it has both.</TickBox>
        <p>The <a href="#card">card on the last page</a> asks the kitchen in English and Swahili.</p>
      </section>
    </div>
  </>
);

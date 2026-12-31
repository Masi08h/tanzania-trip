import { photoAt } from '../../src/data/photos';
import { cover } from '../content/cover';
import { regions } from '../content';
import { detailsOf } from '../lib/details';
import { entriesOf } from '../lib/entries';
import type { WidePhoto } from '../types';
import { GlutenBadge } from './GlutenBadge';
import { CountryMap } from './Maps';
import type { NumberOf } from './chapters';

/** The strip of clear photo along the top. Its title goes on it, and the glass covers the rest of the page. */
export const Strip = ({ photo, title }: { photo: WidePhoto; title: string }) => <div className="strip" data-photo={photoAt(photo, 1920)} data-strip><h1 className="title">{title}</h1></div>;

const places = (kind: string) => regions.flatMap(entriesOf).filter((entry) => detailsOf(entry).kind === kind).length;

export const Cover = () => (
  <>
    <Strip photo={cover} title="Tanzania" />
    <div className="sheet">
      <p className="lead">A guide to {places('todo')} things to do and {places('food')} places to eat, for travelling in May and June.</p>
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
            {row('marks', 'How to use this guide')}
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
    <h1 className="title">Using this guide</h1>
    <div className="marks">
      <section>
        <h2>Finding your way</h2>
        <p>Each part of the country starts with a page about its areas and a few local tips. Things to do come first, then places to eat by kind of food. The best of each are at the front, with the largest photos.</p>
        <p>On a screen, <strong>Map</strong> opens a place in Google Maps and the address beside it opens its own website. On paper, search for its name and town.</p>
      </section>
      <section>
        <h2>Prices, hours and scores</h2>
        <p>All of it comes from what was published online up to December 2026. Prices are for 2026 or earlier, so look them up again before you go. Scores are out of 5, with the number of reviews in brackets.</p>
        <p>Some places close for the rains in April and May. Where one says so, it has a label like <span className="tag">Closed in May</span>. Many others don't say, so ask.</p>
      </section>
      <section>
        <h2>Gluten</h2>
        <p>The badge beside a restaurant's name shows how much is known about eating gluten-free there. More filled dots mean stronger evidence.</p>
        <dl>
          <dt><GlutenBadge known="reports" /></dt><dd>Someone who has to avoid gluten ate well there, or a source describes how the kitchen keeps food apart.</dd>
          <dt><GlutenBadge known="menu" /></dt><dd>The place offers gluten-free dishes, or guests were served them. How they're cooked isn't known.</dd>
          <dt><GlutenBadge known="tag" /></dt><dd>Only a review site's label or a passing mention.</dd>
          <dt><GlutenBadge known="nothing" /></dt><dd>Nothing was found.</dd>
          <dt><GlutenBadge known="risk" /></dt><dd>The kitchen makes pizza, pasta or bread, or a source describes flour or shared fryers. Leave it out if you can't have any gluten.</dd>
        </dl>
        <p>These come from menus, guides and reviews. No kitchen was inspected, and kitchens change, so if a trace makes you ill, always ask before you order. The <a href="#card">card on the last page</a> asks in English and Swahili.</p>
      </section>
    </div>
  </>
);

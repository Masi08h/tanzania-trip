import { Icon } from '../../src/components/Icon';
import type { Region } from '../types';
import type { NumberOf } from './chapters';
import { Strip } from './FrontPages';
import { RegionMap } from './Maps';

/** About as tall as the words beside it. */
const mapHeight = (areas: unknown[]) => Math.max(210, areas.length * 74);

/** The first page of a region: what it's like, where its areas are and what to know. */
export function Opener({ region, numberOf }: { region: Region; numberOf: NumberOf }) {
  const { id, title, photo, intro, areas, tips } = region;
  return (
    <>
      <Strip photo={photo} title={title} />
      <div className="sheet">
        <p className="lead">{intro}</p>
        <div className="where">
          <dl className="panel">{areas.map(({ name, text }) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
          <RegionMap region={region} width={300} height={mapHeight(areas)} />
        </div>
        <section className="panel">
          <h2>Good to know</h2>
          <ul>{tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
        </section>
        <nav className="jump">
          <a href={`#${id}-todo`}><Icon name="todo" size={20} />Things to do<span>Page {numberOf(`${id}-todo`)}</span></a>
          <a href={`#${id}-food`}><Icon name="food" size={20} />Places to eat<span>Page {numberOf(`${id}-food`)}</span></a>
        </nav>
      </div>
    </>
  );
}

import type { GlutenDegree } from '../../src/data/suggestions';

type Known = GlutenDegree | 'nothing';

/** How far the evidence goes. None of them says a kitchen is safe: only the kitchen can. */
export const glutenWords: Record<Known, string> = {
  reports: 'Good gluten-free reports',
  menu: 'Gluten-free dishes',
  tag: 'Ask first',
  nothing: 'No gluten info',
  risk: 'Gluten risk',
};
const dots: Record<Known, number> = { reports: 3, menu: 2, tag: 1, nothing: 0, risk: 0 };

/** Three dots that fill up, or a cross for a risk. */
const Sign = ({ known }: { known: Known }) => (
  <svg width="27" height="9" viewBox="0 0 27 9" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
    {known === 'risk'
      ? <path d="M10 1l7 7M17 1l-7 7" strokeWidth="2" strokeLinecap="round" />
      : [4.5, 13.5, 22.5].map((x, index) => <circle key={x} cx={x} cy="4.5" r="3.300" fill={index < dots[known] ? 'currentColor' : 'none'} />)}
  </svg>
);

export const GlutenBadge = ({ known }: { known: Known }) => <span className={`badge-gluten ${known === 'tag' ? 'tag-only' : known}`}><Sign known={known} />{glutenWords[known]}</span>;

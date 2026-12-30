import { Icon } from '../../components/Icon';
import type { Idea, Stop } from '../../data/types';
import { glutenLabels, levelOf } from '../../lib/gluten';

/** Says how safe a kitchen is, in words as well as with a sign. */
export function GlutenLabel({ place }: { place?: Pick<Idea | Stop, 'gluten'> }) {
  const level = levelOf(place);
  return <span className={`gluten ${level}`}>{level !== 'none' && <Icon name={level === 'kitchen' ? 'ok' : 'warn'} />}{glutenLabels[level]}</span>;
}

/** Shown with any picked meal whose kitchen nobody has confirmed. */
export function GlutenWarning() {
  return <span className="gluten food"><Icon name="warn" />Kitchen not confirmed for gluten</span>;
}

import { Icon } from '../../components/Icon';
import type { GlutenLevel, Idea, Stop } from '../../data/types';
import { glutenLabels, levelOf } from '../../lib/gluten';

/** Says how safe a kitchen is, in words as well as with a sign. Not knowing is a reason to ask, so it gets the warning too. */
export function GlutenLabel({ place }: { place?: Pick<Idea | Stop, 'gluten'> }) {
  const level = levelOf(place);
  return <span className={`gluten ${level}`}><Icon name={level === 'kitchen' ? 'ok' : 'warn'} />{glutenLabels[level]}</span>;
}

/** Shown with any picked meal that isn't from a confirmed kitchen. */
export function GlutenWarning({ level }: { level: GlutenLevel | 'none' }) {
  if (level === 'unsafe') return <GlutenLabel place={{ gluten: { level, by: '', date: '' } }} />;
  return <span className="gluten food"><Icon name="warn" />Gluten: ask first</span>;
}

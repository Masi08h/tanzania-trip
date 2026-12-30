import { Icon } from '../../components/Icon';
import type { Choice } from '../../lib/ideas';
import { choices } from './choices';

/** The three answers to "Do you want to go?". */
export function Answers({ mine, about, onAnswer }: { mine?: Choice; about: string; onAnswer: (choice: Choice) => void }) {
  return (
    <div className="answers" role="group" aria-label={`Do you want to go to ${about}?`}>
      {choices.map(({ value, label, icon }) => (
        <button key={value} className={`btn answer ${mine === value ? 'on' : ''}`} aria-pressed={mine === value} onClick={() => onAnswer(value)}>
          <Icon name={icon} />{label}
        </button>
      ))}
    </div>
  );
}

import { Icon, type IconName } from './Icon';

interface ChoicesProps<Value extends string> {
  label: string;
  /** Undefined while nothing is picked yet. */
  value?: Value;
  options: { value: Value; label: string; icon?: IconName }[];
  onChange: (value: Value) => void;
}

/** A row of buttons where one can be picked. */
export function Choices<Value extends string>({ label, value, options, onChange }: ChoicesProps<Value>) {
  return (
    <div className="choices" role="group" aria-label={label}>
      {options.map((option) => (
        <button key={option.value} type="button" className={`btn ${option.value === value ? 'on' : ''}`} aria-pressed={option.value === value} onClick={() => onChange(option.value)}>
          {option.icon && <Icon name={option.icon} />}{option.label}
        </button>
      ))}
    </div>
  );
}

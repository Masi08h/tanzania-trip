import { useState, type FormEvent } from 'react';
import { Dialog } from '../../components/Dialog';
import type { GlutenCheck, GlutenLevel } from '../../data/types';
import { localNow } from '../../lib/dates';
import { glutenLabels } from '../../lib/gluten';
import { useMe } from '../people/MeProvider';

type Answer = GlutenLevel | 'none';
const answers: Answer[] = ['kitchen', 'food', 'unsafe', 'none'];

interface GlutenFormProps {
  /** The restaurant or destination. */
  name: string;
  current?: GlutenCheck;
  onSave: (check: GlutenCheck | undefined) => void;
  onClose: () => void;
}

/** Records what a kitchen told us. "Confirmed" needs the two things that matter ticked. */
export function GlutenForm({ name, current, onSave, onClose }: GlutenFormProps) {
  const { asMe } = useMe();
  const [answer, setAnswer] = useState<Answer>(current?.level ?? 'none');
  const [told, setTold] = useState(false);
  const [error, setError] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    if (answer === 'kitchen' && !told) return setError('Tick the box only if they told you both things.');
    asMe((me) => onSave(answer === 'none' ? undefined : { level: answer, by: me.id, date: localNow().date }));
    onClose();
  }

  return (
    <Dialog title={`Gluten at ${name}`} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <div className="form" role="group" aria-label="What we know">
          {answers.map((item) => (
            <button key={item} type="button" className={`btn wide ${item === answer ? 'on' : ''}`} aria-pressed={item === answer} onClick={() => { setAnswer(item); setError(''); }}>{glutenLabels[item]}</button>
          ))}
        </div>
        {answer === 'kitchen' && (
          <>
            <label className="tick-row">
              <input type="checkbox" checked={told} onChange={(event) => { setTold(event.target.checked); setError(''); }} />
              <span>They told me they use a separate fryer and a separate area to prepare gluten-free food</span>
            </label>
            <p className="sub">Kitchens and staff change, so ask again when you order.</p>
          </>
        )}
        {error && <p role="alert" className="error">{error}</p>}
        <button className="btn primary">Save</button>
        <button type="button" className="btn quiet" onClick={onClose}>Cancel</button>
      </form>
    </Dialog>
  );
}

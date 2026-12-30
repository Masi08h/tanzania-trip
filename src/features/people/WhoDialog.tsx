import { useState, type FormEvent } from 'react';
import { Dialog } from '../../components/Dialog';
import type { Person } from '../../data/types';
import { useTripStore } from '../../state/TripContext';
import { newId } from '../../state/useEditor';

interface WhoDialogProps {
  people: Person[];
  onChoose: (person: Person) => void;
  onClose: () => void;
}

export function WhoDialog({ people, onChoose, onClose }: WhoDialogProps) {
  const store = useTripStore();
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  function add(event: FormEvent) {
    event.preventDefault();
    const typed = name.trim();
    if (!typed) return setError('Type your name first.');
    const existing = people.find((person) => person.name.toLowerCase() === typed.toLowerCase());
    if (existing) return onChoose(existing);
    const person = { id: newId(), name: typed };
    store.put('people', person);
    onChoose(person);
  }

  return (
    <Dialog title="Who are you?" onClose={onClose}>
      {people.map((person) => <button key={person.id} className="btn wide" onClick={() => onChoose(person)}>{person.name}</button>)}
      <form className="form" onSubmit={add} noValidate>
        <label className="form-label">
          {people.length ? 'Someone else' : 'Your name'}
          <input className="field" name="person" autoComplete="off" value={name} onChange={(event) => { setName(event.target.value); setError(''); }} />
        </label>
        {error && <p role="alert" className="error">{error}</p>}
        <button className="btn primary">Continue</button>
        <button type="button" className="btn quiet" onClick={onClose}>Cancel</button>
      </form>
    </Dialog>
  );
}

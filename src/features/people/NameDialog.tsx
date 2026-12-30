import { FormDialog } from '../../components/FormDialog';
import type { Person } from '../../data/types';
import type { Account } from '../../state/AccountContext';
import { useTripStore } from '../../state/TripContext';

interface NameDialogProps {
  account: Account;
  me?: Person;
  onSaved: (me: Person) => void;
  onClose: () => void;
}

export function NameDialog({ account, me, onSaved, onClose }: NameDialogProps) {
  const store = useTripStore();
  return (
    <FormDialog
      title={me ? 'Your name' : 'Welcome! What should we call you?'}
      fields={[{ name: 'name', label: 'Name the family will see', required: 'Type your name first.' }]}
      initial={{ name: me?.name ?? '' }}
      saveLabel="Save name"
      onSave={({ name }) => {
        const person = { id: account.id, name };
        store.put('people', person);
        onSaved(person);
      }}
      onClose={onClose}
    >
      {me && <button type="button" className="btn" onClick={account.signOut}>Sign out</button>}
    </FormDialog>
  );
}

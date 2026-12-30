import { useAccount } from '../state/AccountContext';

const notes = {
  waiting: 'No connection. Your changes are saved here and will send later.',
  refused: "A change couldn't be saved, so it was undone.",
};

export function SyncNote() {
  const status = useAccount()?.status ?? 'ok';
  return <div role="status">{status !== 'ok' && <p className="glass sync-note">{notes[status]}</p>}</div>;
}

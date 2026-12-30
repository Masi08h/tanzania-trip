import { FormDialog } from '../../components/FormDialog';
import { suggestTime, type Entry } from '../../lib/slots';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';

/** Suggests another time, which starts a vote on it. */
export function TimeForm({ entry, onClose }: { entry: Entry; onClose: () => void }) {
  const trip = useTrip();
  const store = useTripStore();
  const toast = useToast();
  const { asMe } = useMe();
  return (
    <FormDialog
      title={`Another time for ${entry.label.toLowerCase()}`}
      fields={[{ name: 'time', label: 'Time', type: 'time', required: 'Pick a time first.' }]}
      initial={{ time: '' }}
      saveLabel="Suggest this time"
      check={({ time }) => (time === entry.time ? "That's the time we have now." : undefined)}
      onSave={({ time }) => asMe((me) => toast(`${time} suggested`, store.change(suggestTime(trip, { ...entry.slot, time: entry.time }, me.id, time))))}
      onClose={onClose}
    >
      <p className="sub">Everyone votes on the time, then on the place.</p>
    </FormDialog>
  );
}

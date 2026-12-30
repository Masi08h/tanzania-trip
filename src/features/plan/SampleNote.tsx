import { useToast } from '../../state/ToastContext';
import { useTripStore } from '../../state/TripContext';

/** Shown until every sample item has been changed or removed. */
export function SampleNote() {
  const store = useTripStore();
  const toast = useToast();
  return (
    <section className="glass card full sample-note">
      <p>Parts of this trip are made up. Edit them, or remove them all.</p>
      <button className="btn" onClick={() => toast('Sample removed', store.removeSample())}>Remove the sample</button>
    </section>
  );
}

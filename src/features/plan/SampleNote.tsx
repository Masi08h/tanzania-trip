import { Card } from '../../components/Card';
import { useClearTrip } from '../../state/useClearTrip';

/** Shown until someone makes the first change. */
export function SampleNote() {
  const clearTrip = useClearTrip();
  return (
    <Card>
      <p>This is a sample trip. Edit it, or start with an empty one.</p>
      <button className="btn" onClick={clearTrip}>Start our own</button>
    </Card>
  );
}

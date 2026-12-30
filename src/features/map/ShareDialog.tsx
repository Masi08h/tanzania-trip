import { Dialog } from '../../components/Dialog';
import { SHARE_HOURS, useSharing } from './SharingProvider';

export function ShareDialog({ onPickSpot, onClose }: { onPickSpot: () => void; onClose: () => void }) {
  const { problem, finding, usePhone } = useSharing();
  return (
    <Dialog title="Share where I am" onClose={onClose}>
      <p>Your family sees your pin for {SHARE_HOURS} hours, or until you stop. It only moves while this app is open.</p>
      {problem && <p role="alert" className="error">{problem}</p>}
      <button className="btn primary" disabled={finding} onClick={() => usePhone(onClose)}>{finding ? 'Finding you…' : 'Use my location'}</button>
      <button className="btn" onClick={onPickSpot}>Pick a spot on the map</button>
      <button className="btn quiet" onClick={onClose}>Cancel</button>
    </Dialog>
  );
}

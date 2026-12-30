import { Dialog } from '../../components/Dialog';
import { photos } from '../../data/photos';
import { useClearTrip } from '../../state/useClearTrip';

interface SettingsDialogProps {
  readable: boolean;
  onReadableChange: (on: boolean) => void;
  onClose: () => void;
}

export function SettingsDialog({ readable, onReadableChange, onClose }: SettingsDialogProps) {
  const clearTrip = useClearTrip();

  return (
    <Dialog title="Settings" onClose={onClose}>
      <button className="btn wide" role="switch" aria-checked={readable} onClick={() => onReadableChange(!readable)}>
        Dyslexia-friendly font<span className="switch" />
      </button>
      <button className="btn wide" onClick={() => { clearTrip(); onClose(); }}>Clear the trip and start fresh</button>
      <p className="sub">For now, changes are saved on this device only.</p>
      <div className="credits">
        <h3>Photo credits</h3>
        {Object.values(photos).map((photo) => <p key={photo.large} className="sub">{photo.alt}: {photo.credit}</p>)}
      </div>
      <button className="btn primary" onClick={onClose}>Done</button>
    </Dialog>
  );
}

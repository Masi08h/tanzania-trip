import type { ReactNode } from 'react';

/** A short message or button over the map, with a way out. */
export function MapHint({ text, children, onCancel }: { text?: string; children?: ReactNode; onCancel: () => void }) {
  return (
    <div className="map-hint" role="status">
      {text}
      {children}
      <button className="btn quiet" onClick={onCancel}>Cancel</button>
    </div>
  );
}

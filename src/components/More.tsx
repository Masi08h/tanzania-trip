import type { ReactNode } from 'react';

/** Keeps things people rarely need out of the way until they ask. */
export function More({ label, startOpen, children }: { label: string; startOpen?: boolean; children: ReactNode }) {
  return (
    <details className="more" open={startOpen}>
      <summary>{label}</summary>
      <div className="more-body">{children}</div>
    </details>
  );
}

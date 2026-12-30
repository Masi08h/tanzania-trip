import type { ReactNode } from 'react';

interface CardProps {
  title?: string;
  /** Small text or a button beside the title. */
  aside?: ReactNode;
  children: ReactNode;
}

export function Card({ title, aside, children }: CardProps) {
  return (
    <section className="glass card">
      {title && (
        <div className="section">
          <h2>{title}</h2>
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

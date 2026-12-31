import type { ReactNode } from 'react';

type GlutenKnown = 'unsafe' | 'food' | 'none';

/** What we know about gluten somewhere. None of them means it's safe: only the kitchen can say that. */
const glutenWords: Record<GlutenKnown, string> = {
  unsafe: 'Known gluten problem',
  food: 'Gluten-free food listed, kitchen not confirmed',
  none: 'Nothing found about gluten',
};
export const askedWords = 'Asked: separate fryer and prep area';

/** A full, half or empty circle, so the marks differ in black and white too. */
const signs: Record<GlutenKnown, ReactNode> = {
  unsafe: <><circle cx="8" cy="8" r="7" fill="currentColor" /><path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="#fff" /></>,
  food: <><circle cx="8" cy="8" r="6.2" /><path d="M8 1.800a6.200 6.200 0 0 1 0 12.400z" fill="currentColor" /></>,
  none: <circle cx="8" cy="8" r="6.2" />,
};

export function GlutenMark({ known, children }: { known: GlutenKnown; children?: ReactNode }) {
  return (
    <p className={`mark ${known}`}>
      <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">{signs[known]}</svg>
      <span><strong>{glutenWords[known]}{known !== 'unsafe' && '.'}</strong> {children}</span>
    </p>
  );
}

/** Empty, to tick with a pen. */
export const TickBox = ({ children }: { children: ReactNode }) => <p className="mark"><span className="tick" /><span>{children}</span></p>;

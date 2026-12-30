import { useLayoutEffect, useId, useRef, type ReactNode } from 'react';

interface DialogProps {
  title: string;
  onClose: () => void;
  className?: string;
  /** A picture across the top. */
  picture?: ReactNode;
  /** Starts on the title, when the first field would open a picker or keyboard nobody asked for. */
  startAtTitle?: boolean;
  children: ReactNode;
}

/** Uses the browser's own dialog, which keeps focus inside, closes with Escape and returns focus. */
export function Dialog({ title, onClose, className = '', picture, startAtTitle, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // A layout effect closes the dialog while it is still on the page, which is what returns focus.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    if (startAtTitle) dialog?.querySelector('h2')?.focus();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={`dialog ${className}`}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === ref.current) onClose(); }}
    >
      {picture}
      <div className="dialog-body">
        <h2 id={titleId} tabIndex={startAtTitle ? -1 : undefined}>{title}</h2>
        {children}
      </div>
    </dialog>
  );
}

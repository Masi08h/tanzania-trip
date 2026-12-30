import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Undo } from './tripStore';

const SHOWN_FOR = 5000;

type ShowToast = (message: string, undo?: Undo) => void;
const ToastContext = createContext<ShowToast>(() => {});
export const useToast = () => useContext(ToastContext);

/** Shows one short message at a time, with an Undo button when the change can be undone. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ message: string; undo?: Undo } | null>(null);
  const show = useCallback<ShowToast>((message, undo) => setToast({ message, undo }), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), SHOWN_FOR);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext value={show}>
      {children}
      <div role="status">
        {toast && (
          <div className="toast">
            <span>{toast.message}</span>
            {toast.undo && (
              <button className="btn quiet" onClick={() => { toast.undo?.(); setToast(null); }}>Undo</button>
            )}
          </div>
        )}
      </div>
    </ToastContext>
  );
}

import { useState } from 'react';
import type { Collection, ItemOf } from '../data/types';
import { useToast } from './ToastContext';
import { useTripStore } from './TripContext';

/** What every list page needs: which item is open in the form, and saving or deleting it with Undo. */
export function useEditor<C extends Collection>(collection: C, noun: string) {
  const store = useTripStore();
  const toast = useToast();
  const [editing, setEditing] = useState<ItemOf<C> | 'new' | null>(null);
  const current = editing === 'new' || editing === null ? undefined : editing;

  return {
    isOpen: editing !== null,
    /** The item being edited, or undefined when adding a new one. */
    current,
    add: () => setEditing('new'),
    edit: (item: ItemOf<C>) => setEditing(item),
    close: () => setEditing(null),
    save(values: Omit<ItemOf<C>, 'id'>) {
      const item = { ...current, ...values, id: current?.id ?? newId() } as ItemOf<C>;
      toast(`${noun} ${current ? 'saved' : 'added'}`, store.put(collection, item));
    },
    /** Passed to the form only when there is something to delete. */
    remove: current && (() => toast(`${noun} deleted`, store.remove(collection, current.id))),
  };
}

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

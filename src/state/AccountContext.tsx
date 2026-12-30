import { createContext, useContext } from 'react';

/** How sending changes to the family is going. */
export type SyncStatus = 'ok' | 'waiting' | 'refused';

export interface Account {
  id: string;
  /** False until the family's trip has loaded for the first time. */
  loaded: boolean;
  status: SyncStatus;
  signOut: () => void;
}

/** The signed-in person, or null when the app isn't shared. */
export const AccountContext = createContext<Account | null>(null);
export const useAccount = () => useContext(AccountContext);

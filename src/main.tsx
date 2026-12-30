import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { keepFirstMap } from './app/keepFirstMap';
import { stayCurrent } from './app/stayCurrent';
import { sharedDatabase } from './shared/config';
import { deviceStorage } from './state/tripStorage';
import { createTripStore } from './state/tripStore';
import { TripProvider } from './state/TripContext';
import './styles/index.css';

keepFirstMap();
stayCurrent();
const show = (app: ReactNode) => createRoot(document.getElementById('root')!).render(<StrictMode>{app}</StrictMode>);

if (sharedDatabase) {
  const { url, key } = sharedDatabase;
  void import('./shared/SharedApp').then(({ SharedApp }) => show(<SharedApp url={url} databaseKey={key} />));
} else {
  show(<TripProvider store={createTripStore({ storage: deviceStorage })}><App /></TripProvider>);
}

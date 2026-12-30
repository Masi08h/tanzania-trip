import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { deviceStorage } from './state/tripStorage';
import { createTripStore } from './state/tripStore';
import { TripProvider } from './state/TripContext';
import './styles/index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TripProvider store={createTripStore(deviceStorage)}>
      <App />
    </TripProvider>
  </StrictMode>,
);

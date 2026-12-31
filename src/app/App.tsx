import { BackdropProvider } from '../components/Backdrop';
import { useUpkeep } from '../features/calendar/useUpkeep';
import { useVotesWaiting } from '../features/calendar/useVotesWaiting';
import { SharingProvider } from '../features/family/SharingProvider';
import { MeProvider } from '../features/people/MeProvider';
import { HereProvider, useHere } from '../features/where/HereProvider';
import { WherePage } from '../features/where/WherePage';
import { count } from '../lib/dates';
import { ToastProvider } from '../state/ToastContext';
import { tabs } from './pages';
import { useKeptPhotos } from './useKeptPhotos';
import { usePage } from './usePage';

export function App() {
  return (
    <div className="app">
      <BackdropProvider>
        <ToastProvider>
          <MeProvider>
            <HereProvider>
              <SharingProvider>
                <Pages />
              </SharingProvider>
            </HereProvider>
          </MeProvider>
        </ToastProvider>
      </BackdropProvider>
    </div>
  );
}

function Pages() {
  const { page, param } = usePage();
  const { isNew } = useHere();
  const waiting = useVotesWaiting().length;
  useUpkeep();
  useKeptPhotos();

  // The first thing anyone is asked is where they are. The trip page stays open, for setting the route.
  if (isNew && page.id !== 'trip') return <WherePage param="" />;

  return (
    <>
      <page.Page key={page.id} param={param} />
      <nav className="glass nav" aria-label="Main">
        {tabs.map(({ id, tab }) => (
          <a key={id} className="btn quiet" href={`#${id}`} aria-current={id === page.id ? 'page' : id === page.under ? 'true' : undefined}>
            {tab}
            {id === 'calendar' && waiting > 0 && <span className="badge"><span aria-hidden="true">{waiting}</span><span className="only-read">, {count(waiting, 'vote')} waiting</span></span>}
          </a>
        ))}
      </nav>
    </>
  );
}

import { BackdropProvider } from '../components/Backdrop';
import { SharingProvider } from '../features/family/SharingProvider';
import { MeProvider } from '../features/people/MeProvider';
import { useUnvoted } from '../features/vote/useUnvoted';
import { HereProvider, useHere } from '../features/where/HereProvider';
import { WherePage } from '../features/where/WherePage';
import { count } from '../lib/dates';
import { ToastProvider } from '../state/ToastContext';
import { tabs } from './pages';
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
  const unvoted = useUnvoted().length;

  // The first thing anyone is asked is where they are. The trip page stays open, for setting the route.
  if (isNew && page.id !== 'trip') return <WherePage param="" />;

  return (
    <>
      <page.Page key={page.id} param={param} />
      <nav className="glass nav" aria-label="Main">
        {tabs.map(({ id, tab }) => (
          <a key={id} className="btn quiet" href={`#${id}`} aria-current={id === page.id ? 'page' : id === page.under ? 'true' : undefined}>
            {tab}
            {id === 'vote' && unvoted > 0 && <span className="badge"><span aria-hidden="true">{unvoted}</span><span className="only-read">, {count(unvoted, 'place')} to vote on</span></span>}
          </a>
        ))}
      </nav>
    </>
  );
}

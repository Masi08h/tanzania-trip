import type { CSSProperties } from 'react';
import { BackdropProvider } from '../components/Backdrop';
import { Icon } from '../components/Icon';
import { SharingProvider } from '../features/family/SharingProvider';
import { MeProvider } from '../features/people/MeProvider';
import { ToastProvider } from '../state/ToastContext';
import { useTab } from './useTab';

export function App() {
  const { shown, tab } = useTab();

  return (
    <div className="app" style={{ '--accent': tab.accent } as CSSProperties}>
      <BackdropProvider>
        <ToastProvider>
          <MeProvider>
            <SharingProvider>
              <tab.Page key={tab.id} />
              <nav className="glass nav" aria-label="Main">
                {shown.map(({ id, label, icon }) => (
                  <a key={id} className="btn quiet" href={`#${id}`} aria-current={id === tab.id ? 'page' : undefined}>
                    <Icon name={icon} />{label}
                  </a>
                ))}
              </nav>
            </SharingProvider>
          </MeProvider>
        </ToastProvider>
      </BackdropProvider>
    </div>
  );
}

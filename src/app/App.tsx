import type { CSSProperties } from 'react';
import { BackdropProvider } from '../components/Backdrop';
import { Icon } from '../components/Icon';
import { ToastProvider } from '../state/ToastContext';
import { tabs } from './tabs';
import { useTab } from './useTab';

export function App() {
  const tab = useTab();

  return (
    <div className="app" style={{ '--accent': tab.accent } as CSSProperties}>
      <BackdropProvider>
        <ToastProvider>
          <tab.Page key={tab.id} />
          <nav className="glass nav" aria-label="Main">
            {tabs.map(({ id, label, icon }) => (
              <a key={id} className="btn quiet" href={`#${id}`} aria-current={id === tab.id ? 'page' : undefined}>
                <Icon name={icon} />{label}
              </a>
            ))}
          </nav>
        </ToastProvider>
      </BackdropProvider>
    </div>
  );
}

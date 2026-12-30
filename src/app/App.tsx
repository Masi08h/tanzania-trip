import { useState, type CSSProperties } from 'react';
import { Icon } from '../components/Icon';
import { SettingsDialog } from '../features/settings/SettingsDialog';
import { ToastProvider } from '../state/ToastContext';
import { useSetting } from '../state/useSetting';
import { tabs } from './tabs';
import { useTab } from './useTab';

export function App() {
  const tab = useTab();
  const [readable, setReadable] = useSetting('readable-font');
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className={`app ${readable ? 'readable' : ''}`} style={{ '--accent': tab.accent } as CSSProperties}>
      <ToastProvider>
        <tab.Page key={tab.id} />
        <button className="btn icon settings-button" aria-label="Settings" onClick={() => setSettingsOpen(true)}><Icon name="settings" /></button>
        <nav className="glass nav" aria-label="Main">
          {tabs.map(({ id, label, icon }) => (
            <a key={id} className="btn quiet" href={`#${id}`} aria-current={id === tab.id ? 'page' : undefined}>
              <Icon name={icon} />{label}
            </a>
          ))}
        </nav>
        {settingsOpen && <SettingsDialog readable={readable} onReadableChange={setReadable} onClose={() => setSettingsOpen(false)} />}
      </ToastProvider>
    </div>
  );
}

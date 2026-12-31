import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BackdropProvider } from '../../src/components/Backdrop';
import '../../src/styles/index.css';
import { DownloadPage } from './DownloadPage';
import './download.css';

createRoot(document.getElementById('root')!).render(<StrictMode><div className="app"><BackdropProvider><DownloadPage /></BackdropProvider></div></StrictMode>);

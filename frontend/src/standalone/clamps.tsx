import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { api, type ClampIndex } from '../api';
import { ClampsPage } from '../ClampsView';
import '../styles.css';
import '../explorer.css';
import './standalone.css';

// Offline clamp table: opened straight from disk (file://) and pinned to the Windows taskbar, no
// server needed. The data comes from data/processed/clamps.js, which every processing run writes
// next to clamps.json; standalone/clamp-table.html loads it before this bundle.
declare global { interface Window { __CLAMPS__?: ClampIndex } }

api.clamps = async () => {
  if (!window.__CLAMPS__) throw new Error('data/processed/clamps.js fehlt. Einmal „npm run process“ ausführen.');
  return window.__CLAMPS__;
};

const routeOf = () => {
  const hash = window.location.hash.replace(/^#/, '');
  return hash.startsWith('/clamps') ? hash : '/clamps';
};

function StandaloneClamps() {
  const [route, setRoute] = useState(routeOf);
  useEffect(() => {
    const sync = () => setRoute(routeOf());
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  const stamp = window.__CLAMPS__?.generatedAt ? new Date(window.__CLAMPS__.generatedAt) : null;
  return <div className="app-shell explorer-shell standalone-clamps">
    <main className="explorer-main">
      <ClampsPage route={route} />
      {stamp && <p className="standalone-stamp" lang="de">Offline-Version · Datenstand {stamp.toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' })} · wird bei jedem „npm run process“ und Serverstart aktualisiert</p>}
    </main>
  </div>;
}

// Profile pages need the full app and its server; offline the profile links stay inert.
document.addEventListener('click', event => {
  if ((event.target as Element | null)?.closest?.('a[href^="#/profiles"]')) event.preventDefault();
});

createRoot(document.getElementById('root')!).render(<StrictMode><StandaloneClamps /></StrictMode>);

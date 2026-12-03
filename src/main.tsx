import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { registerShafiServiceWorker } from './lib/registerSw';
import './styles/tokens.css';
import './styles/fonts-clinical.css';
import './index.css';
import './roster/live-gujranwala.css';
import './roster/roster-site.css';

// The AI Studio pack verifier (?verify=PACK-NN) now lives in the Honey Bee Code Studio repository,
// under archive/shafishifa-dev-tools/.
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);

// Offline support (src/sw.ts) registers after the page has loaded, production only.
registerShafiServiceWorker();

import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { registerShafiServiceWorker } from './lib/registerSw';
import { initialTheme } from './theme/useTheme';
import { loadNeonStyles } from './theme/loadNeonStyles';
import './styles/tokens.css';
import './styles/fonts-clinical.css';
import './index.css';
import './roster/live-gujranwala.css';

// The AI Studio pack verifier (?verify=PACK-NN) now lives in the Honey Bee Code Studio repository,
// under archive/shafishifa-dev-tools/.
const render = () =>
  ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
  );

// Neon starts only after its stylesheet is in, so the page never flashes the light theme first.
if (initialTheme() === 'neon') loadNeonStyles().then(render, render);
else render();

// Offline support (src/sw.ts) registers after the page has loaded, production only.
registerShafiServiceWorker();

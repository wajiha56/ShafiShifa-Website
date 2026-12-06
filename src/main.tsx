import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { registerShafiServiceWorker } from './lib/registerSw';
import './styles/fonts-clinical.css';
import './styles/tokens.css';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);

registerShafiServiceWorker();

// Recover once if a deployment or dev-server restart invalidates a dynamically imported chunk.
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  try {
    const key = 'ss_chunk_reloaded';
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, '1');
      window.location.reload();
    }
  } catch {
    window.location.reload();
  }
});

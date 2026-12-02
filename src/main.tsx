import React, { Suspense, lazy } from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';
import './roster/live-gujranwala.css';
import './roster/tv-channel.css';
import './roster/roster-site.css';

// AI Studio change-pack verifier: dev preview only (?verify=PACK-01 or ?verify=all).
// import.meta.env.DEV is false in production builds, so the verifier and the raw
// source text it reads are never shipped to shafishifa.com.
const verifyParam = new URLSearchParams(window.location.search).get('verify');
const PackVerifier = import.meta.env.DEV ? lazy(() => import('./dev/PackVerifier')) : null;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      {PackVerifier && verifyParam ? (
        <Suspense fallback={<div style={{ padding: 24 }}>Loading verifier…</div>}>
          <PackVerifier requested={verifyParam} />
        </Suspense>
      ) : (
        <App />
      )}
    </ErrorBoundary>
  </React.StrictMode>
);

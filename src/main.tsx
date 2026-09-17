import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { AppAccessGate } from './components/auth/AppAccessGate.js';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppAccessGate>
      <App />
    </AppAccessGate>
  </StrictMode>,
);

// Register PWA service worker across all modern browsers
if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .catch((err) => {
        console.warn('Service worker registration failed:', err);
      });
  });
}

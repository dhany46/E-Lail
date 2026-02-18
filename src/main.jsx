import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import GlobalErrorBoundary from './components/ui/common/GlobalErrorBoundary';
import { registerSW } from 'virtual:pwa-register';

// Periodic Update Check (Every 1 hour)
const updateSW = registerSW({
  onRegistered(r) {
    if (r) {
      setInterval(() => {
        r.update(); // Check for updates every hour
        console.log('Checking for PWA updates...');
      }, 60 * 60 * 1000);
    }
  },
  onNeedRefresh() {
    // Silent update - let the autoUpdate config handle it
    console.log('New content available, auto-updating...');
  },
  onOfflineReady() {
    console.log('App ready to work offline');
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GlobalErrorBoundary>
      <App />
    </GlobalErrorBoundary>
  </React.StrictMode>
);

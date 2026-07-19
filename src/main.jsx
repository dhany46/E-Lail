import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import GlobalErrorBoundary from './components/ui/common/GlobalErrorBoundary';
import { registerSW } from 'virtual:pwa-register';
import { createClientUpdateManager } from './services/pwa/clientUpdateManager';

registerSW({
  immediate: true,
  onRegistered(registration) {
    if (!registration) return;

    createClientUpdateManager({
      registration,
      currentBuildId: import.meta.env.APP_BUILD_ID,
    }).start();
  },
  onOfflineReady() {
    console.log('[PWA] App ready to work offline');
  },
  onRegisterError(error) {
    console.error('[PWA] Service worker registration failed:', error);
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GlobalErrorBoundary>
      <App />
    </GlobalErrorBoundary>
  </React.StrictMode>
);

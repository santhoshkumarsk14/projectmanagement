import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import App from './App';
import theme from './theme';
import { AuthProvider } from './context/AuthContext';
import { CapabilityProvider } from './context/CapabilityContext';
import { register as registerSW, unregister as unregisterSW } from './utils/registerSW';
import { createAriaLiveRegion } from './utils/accessibility';
import './index.css';

// In dev mode, unregister any stale service workers to prevent request interception.
// In production, register the SW for PWA/offline support.
if (import.meta.env.PROD) {
  registerSW();
} else {
  unregisterSW();
}

// Create ARIA live region for accessibility
createAriaLiveRegion();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <CapabilityProvider>
            <App />
          </CapabilityProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);

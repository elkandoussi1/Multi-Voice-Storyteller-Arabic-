import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import '@fontsource/cairo/400.css';
import '@fontsource/cairo/600.css';
import '@fontsource/cairo/700.css';
import '@fontsource/amiri/400.css';
import '@fontsource/amiri/700.css';
import App from './App';
import './index.css';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Root element #root was not found.');
}

// Drop the static splash shown in index.html before React takes over.
document.getElementById('boot')?.remove();

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// The service worker precaches the shell so the app keeps working offline.
registerSW({ immediate: true });

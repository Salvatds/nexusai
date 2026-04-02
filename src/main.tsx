import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { initCapacitor } from './utils/capacitor';
import './styles/globals.css';
import './styles/animations.css';

// Initialize native plugins when running in Capacitor
initCapacitor();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

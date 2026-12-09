import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import './stil.css';
import { App } from './App';
import { SprakTilbyder } from './i18n';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SprakTilbyder>
      <HashRouter>
        <App />
      </HashRouter>
    </SprakTilbyder>
  </StrictMode>,
);

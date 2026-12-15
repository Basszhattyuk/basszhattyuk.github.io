import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { applyAdminLink } from './bingo/admin';
import { getRedirectTarget } from './redirect';

// restore the address a visitor asked for before GitHub Pages sent them through 404.html
const redirectTarget = getRedirectTarget(window.location.search);
if (redirectTarget) window.history.replaceState(null, '', redirectTarget);

applyAdminLink();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

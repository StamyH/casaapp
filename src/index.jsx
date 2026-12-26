import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import * as serviceWorkerRegistration from './serviceWorkerRegistration';

// 404.html di GitHub Pages rimanda qui i link diretti, con il percorso dopo "?/"
const { search, pathname, hash } = window.location;
if (search[1] === '/') {
  const [percorso, query] = search
    .slice(1)
    .split('&')
    .map((s) => s.replace(/~and~/g, '&'));
  window.history.replaceState(null, '', pathname.slice(0, -1) + percorso + (query ? `?${query}` : '') + hash);
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

serviceWorkerRegistration.register({
  onUpdate: (registration) => {
    window.dispatchEvent(new CustomEvent('swUpdateAvailable', { detail: registration }));
  },
});

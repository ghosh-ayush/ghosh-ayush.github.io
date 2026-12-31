import './styles.css';
import { start } from './behaviors.js';

// Production ships prerendered HTML and no React, so the page behaviours can
// attach to the markup straight away. `npm run dev` serves an empty shell:
// mount the component tree there for hot reload, then attach. The dynamic
// imports are dropped from the production bundle.
if (import.meta.env.DEV) {
  Promise.all([import('react'), import('react-dom/client'), import('react-dom'), import('./App.jsx')]).then(
    ([{ createElement }, { createRoot }, { flushSync }, { default: PortfolioApp }]) => {
      flushSync(() => createRoot(document.getElementById('root')).render(createElement(PortfolioApp, { path: location.pathname })));
      start();
    }
  );
} else {
  start();
}

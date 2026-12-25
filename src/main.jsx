import './styles.css';
import './behaviors.js';

// Production ships prerendered HTML and no React. `npm run dev` serves an empty
// shell, so mount the component tree there for hot reload. The dynamic import
// is dropped from the production bundle.
if (import.meta.env.DEV) {
  Promise.all([import('react'), import('react-dom/client'), import('./App.jsx')]).then(
    ([{ createElement }, { createRoot }, { default: PortfolioApp }]) => {
      createRoot(document.getElementById('root')).render(createElement(PortfolioApp));
    }
  );
}

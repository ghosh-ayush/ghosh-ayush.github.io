import React from 'react';
import { renderToString } from 'react-dom/server';
import PortfolioApp, { pages } from './App.jsx';

export { notes, work } from './content.js';

// One entry per URL: { path, title, description, item, html }.
export function renderAll() {
  return pages.map(({ view, ...page }) => ({ ...page, html: renderToString(<PortfolioApp path={page.path} />) }));
}

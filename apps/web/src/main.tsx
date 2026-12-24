import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import '../../../packages/ui/styles.css';
import './hero-demo.css';
import './marketing.css';
import '../../../packages/ui/accessibility.css';
import '@fontsource-variable/dm-sans/wght.css';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './site-theme.css';
import './companion.css';
import './ambient.css';
import './responsive.css';
import './page-motion.css';

const root = document.getElementById('root')!;
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);

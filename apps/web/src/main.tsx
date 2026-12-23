import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import '../../../packages/ui/styles.css';
import './hero-demo.css';
import './marketing.css';
import '../../../packages/ui/accessibility.css';
import './page-motion.css';

const root = document.getElementById('root')!;
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);

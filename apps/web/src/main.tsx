import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import '../../../packages/ui/styles.css';
import './hero-demo.css';
import '../../../packages/ui/accessibility.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

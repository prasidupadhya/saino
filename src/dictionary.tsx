import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/app.css';
import './styles/dictionary.css';
import './styles/motion.css';
import { DictionaryPage } from './DictionaryPage.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DictionaryPage />
  </StrictMode>
);

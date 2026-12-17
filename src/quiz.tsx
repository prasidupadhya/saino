import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/app.css';
import './styles/quiz.css';
import './styles/motion.css';
import { QuizPage } from './QuizPage.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QuizPage />
  </StrictMode>
);

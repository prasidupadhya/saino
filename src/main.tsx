import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/app.css';
import './styles/dictionary.css';
import './styles/quiz.css';
import './styles/motion.css';
import { App } from './App.tsx';
import { DictionaryPage } from './DictionaryPage.tsx';
import { QuizPage } from './QuizPage.tsx';
import { RouterProvider, useRouter } from './router.tsx';

function Root() {
  const { route } = useRouter();
  if (route.page === 'dictionary') return <DictionaryPage />;
  if (route.page === 'quiz') return <QuizPage key={route.search} />;
  return <App />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider>
      <Root />
    </RouterProvider>
  </StrictMode>
);

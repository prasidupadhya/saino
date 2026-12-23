import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/app.css';
import './styles/ask.css';
import './styles/dictionary.css';
import './styles/quiz.css';
import './styles/sources.css';
import './styles/motion.css';
import { App } from './App.tsx';
import { AskPage } from './AskPage.tsx';
import { DictionaryPage } from './DictionaryPage.tsx';
import { QuizPage } from './QuizPage.tsx';
import { SourcesPage } from './SourcesPage.tsx';
import { RouterProvider, useRouter } from './router.tsx';
import { tickOnTap } from './utils/sound.ts';
import { followDevice } from './utils/theme.ts';
import { countVisits } from './utils/visits.ts';

function Root() {
  const { route } = useRouter();
  if (route.page === 'ask') return <AskPage key={route.visit ?? 0} />;
  if (route.page === 'dictionary') return <DictionaryPage />;
  if (route.page === 'quiz') return <QuizPage key={`${route.search} ${route.visit ?? 0}`} />;
  if (route.page === 'sources') return <SourcesPage />;
  return <App />;
}

tickOnTap();
followDevice();
countVisits();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider>
      <Root />
    </RouterProvider>
  </StrictMode>
);

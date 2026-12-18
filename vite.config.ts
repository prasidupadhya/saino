import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function rewriteCleanUrl(url: string | undefined): string | undefined {
  if (!url) return url;
  const qIndex = url.indexOf('?');
  const path = qIndex === -1 ? url : url.slice(0, qIndex);
  const query = qIndex === -1 ? '' : url.slice(qIndex);
  if (path === '/dictionary' || path === '/dictionary/') return `/dictionary.html${query}`;
  if (path === '/quiz' || path === '/quiz/') return `/quiz.html${query}`;
  return url;
}

function cleanUrlsPlugin(): Plugin {
  return {
    name: 'saino-clean-urls',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        req.url = rewriteCleanUrl(req.url);
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        req.url = rewriteCleanUrl(req.url);
        next();
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), cleanUrlsPlugin()],
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      input: ['index.html', 'dictionary.html', 'quiz.html']
    }
  }
});

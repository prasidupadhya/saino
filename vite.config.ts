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

/** Link previews need full addresses, so change this when the site moves. */
const SITE_URL = 'https://nepalisaino.vercel.app';

/** Link previews reuse each page's own title and description. */
function linkPreviewPlugin(): Plugin {
  return {
    name: 'saino-link-preview',
    transformIndexHtml(html, { path }) {
      const title = html.match(/<title>(.*?)<\/title>/)?.[1];
      const description = html.match(/name="description"\s+content="(.*?)"/)?.[1];
      if (!title || !description) throw new Error(`${path} needs a title and a description`);
      const page = path.replace(/(index)?\.html$/, '');
      const og = (property: string, content: string) => ({
        tag: 'meta',
        attrs: { property, content },
        injectTo: 'head' as const
      });
      return [
        og('og:type', 'website'),
        og('og:site_name', 'Saino'),
        og('og:title', title),
        og('og:description', description),
        og('og:url', SITE_URL + page),
        og('og:image', `${SITE_URL}/share.png`),
        og('og:image:width', '1200'),
        og('og:image:height', '630'),
        og('og:image:alt', 'साइनो Saino: What do I call them? Nepali family words'),
        { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' }
      ];
    }
  };
}

export default defineConfig({
  plugins: [react(), cleanUrlsPlugin(), linkPreviewPlugin()],
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      input: ['index.html', 'dictionary.html', 'quiz.html']
    }
  }
});

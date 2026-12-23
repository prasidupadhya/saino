import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** /quiz is served from quiz.html, as the real host does. */
function rewriteCleanUrl(url: string | undefined): string | undefined {
  return url?.replace(/^\/(ask|dictionary|quiz|sources)\/?(?=\?|$)/, '/$1.html');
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

/** What every page has in its head: theme, icons and fonts. Kept once, so no page falls behind. */
function sharedHeadPlugin(): Plugin {
  return {
    name: 'saino-shared-head',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.replace('<!-- head.html -->', () => readFileSync('head.html', 'utf8').trim())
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
        { tag: 'link', attrs: { rel: 'canonical', href: SITE_URL + page }, injectTo: 'head' },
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
  plugins: [react(), cleanUrlsPlugin(), sharedHeadPlugin(), linkPreviewPlugin()],
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      input: ['index.html', 'ask.html', 'dictionary.html', 'quiz.html', 'sources.html']
    }
  }
});

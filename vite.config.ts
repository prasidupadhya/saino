import { createHash } from 'node:crypto';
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

/**
 * Tells the browser what these pages may do: run and show their own files, and nothing else.
 * connect-src allows Vercel's visit counter (utils/visits.ts) and no other address, here or
 * elsewhere. vercel.json says the same. The two small inline pieces in
 * head.html are allowed by their exact content, so this is worked out after everything else is in place.
 */
function contentPolicyPlugin(): Plugin {
  return {
    name: 'saino-content-policy',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const hashes = (tag: string) =>
          [...html.matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'g'))]
            .map(([, text]) => ` 'sha256-${createHash('sha256').update(text!).digest('base64')}'`)
            .join('');
        const policy = [
          "default-src 'none'",
          `script-src 'self'${hashes('script')}`,
          `style-src 'self'${hashes('style')}`,
          "img-src 'self' data:",
          "font-src 'self'",
          "manifest-src 'self'",
          `connect-src ${SITE_URL}/_vercel/insights/`,
          "base-uri 'none'",
          "form-action 'none'"
        ].join('; ');
        const charset = '<meta charset="UTF-8" />';
        if (!html.includes(charset)) throw new Error('No place for the content policy');
        return html.replace(charset, `${charset}\n<meta http-equiv="Content-Security-Policy" content="${policy}" />`);
      }
    }
  };
}

export default defineConfig({
  plugins: [react(), cleanUrlsPlugin(), sharedHeadPlugin(), linkPreviewPlugin(), contentPolicyPlugin()],
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: false,
    // Its only job is to fetch files for old browsers, and there is one file.
    modulePreload: { polyfill: false },
    rollupOptions: {
      input: ['index.html', 'ask.html', 'dictionary.html', 'quiz.html', 'sources.html']
    }
  }
});

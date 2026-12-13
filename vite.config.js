import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';
import { readFileSync, readdirSync } from 'node:fs';

const pageDirectory = resolve(process.cwd(), 'src/pages');
const pageMetadata = JSON.parse(readFileSync(resolve(process.cwd(), 'src/pageMetadata.json'), 'utf8'));

function escapeAttribute(value = '') {
  return String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

function writeMeta(html, selector, value, attribute = 'content') {
  if (!value) return html;
  const escaped = escapeAttribute(value);
  if (selector === 'title') return html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</title>`);
  const separator = selector.indexOf(':');
  const kind = selector.slice(0, separator);
  const key = selector.slice(separator + 1);
  const matcher = new RegExp(`<meta ${kind}="${key}"[^>]*>`, 'i');
  if (selector.startsWith('link:')) {
    const link = new RegExp(`<link rel="${key}"[^>]*>`, 'i');
    return html.replace(link, `<link rel="${key}" ${attribute}="${escaped}">`);
  }
  const tag = html.match(matcher)?.[0];
  if (!tag) return html;
  const updated = tag.replace(new RegExp(`${attribute}="[^"]*"`, 'i'), `${attribute}="${escaped}"`);
  return html.replace(tag, updated);
}

function prerenderPage(shell, filename, mainMarkup) {
  const info = pageMetadata[filename] || pageMetadata['404.html'];
  let html = shell.replace('<body data-page="index.html">', `<body data-page="${filename}">`);
  html = html.replace(/(<div id="root" class="min-h-screen">)[\s\S]*?(<\/div>)/, (_match, open, close) => `${open}<main id="main">${mainMarkup}</main>${close}`);
  html = writeMeta(html, 'title', info.title);
  html = writeMeta(html, 'name:description', info.description);
  html = writeMeta(html, 'link:canonical', info.canonical, 'href');
  html = writeMeta(html, 'property:og:title', info.ogTitle);
  html = writeMeta(html, 'property:og:description', info.ogDescription);
  html = writeMeta(html, 'property:og:url', info.ogUrl);
  html = writeMeta(html, 'property:og:image', info.ogImage);
  html = writeMeta(html, 'name:twitter:title', info.twitterTitle);
  html = writeMeta(html, 'name:twitter:description', info.twitterDescription);
  html = writeMeta(html, 'name:twitter:image', info.twitterImage);

  if (filename !== 'index.html') {
    html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi, (script, body) => {
      try { return JSON.parse(body)['@type'] === 'FAQPage' ? '' : script; } catch { return script; }
    });
  }
  const webpage = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: info.title,
    description: info.description,
    url: info.canonical,
    inLanguage: 'en-IN',
  };
  html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(webpage)}</script>\n</head>`);
  return html;
}

function staticRoutes() {
  return {
    name: 'hindulze-static-routes',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const index = bundle['index.html'];
      if (!index || index.type !== 'asset') return;
      const shell = String(index.source);
      for (const filename of readdirSync(pageDirectory).filter((file) => file.endsWith('.html'))) {
        const content = readFileSync(resolve(pageDirectory, filename), 'utf8');
        const html = prerenderPage(shell, filename, content);
        if (filename === 'index.html') index.source = html;
        else this.emitFile({ type: 'asset', fileName: filename, source: html });
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), staticRoutes()],
  appType: 'spa',
  build: { rollupOptions: { input: resolve(process.cwd(), 'index.html') } },
});

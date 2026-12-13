import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { useEffect } from 'react';
import './tailwind.css';
import metadata from './pageMetadata.json';

const pages = import.meta.glob('./pages/*.html', { query: '?raw', import: 'default' });
const route = decodeURIComponent(window.location.pathname.split('/').filter(Boolean).pop() || 'index.html');
const pageName = route.endsWith('.html') ? route : '404.html';
const pageInfo = metadata[pageName] || metadata['404.html'];

function App({ page }) {
  useEffect(() => {
    document.title = pageInfo.title;
    document.body.dataset.page = pageName;
    const setMeta = (selector, value, attribute = 'content') => {
      const element = document.querySelector(selector);
      if (element && value) element.setAttribute(attribute, value);
    };
    setMeta('meta[name="description"]', pageInfo.description);
    setMeta('link[rel="canonical"]', pageInfo.canonical, 'href');
    setMeta('meta[property="og:title"]', pageInfo.ogTitle);
    setMeta('meta[property="og:description"]', pageInfo.ogDescription);
    setMeta('meta[property="og:url"]', pageInfo.ogUrl);
    setMeta('meta[property="og:image"]', pageInfo.ogImage);
    setMeta('meta[name="twitter:title"]', pageInfo.twitterTitle);
    setMeta('meta[name="twitter:description"]', pageInfo.twitterDescription);
    setMeta('meta[name="twitter:image"]', pageInfo.twitterImage);
    document.querySelectorAll('.nav-links a[aria-current="page"], .mobile-menu a[aria-current="page"]')
      .forEach((link) => link.removeAttribute('aria-current'));
    document.querySelectorAll(`.nav-links a[href="${pageName}"], .mobile-menu a[href="${pageName}"]`)
      .forEach((link) => link.setAttribute('aria-current', 'page'));
  }, []);

  return (
    <main id="main" dangerouslySetInnerHTML={{ __html: page }} />
  );
}

const root = createRoot(document.getElementById('root'));
const loadPage = pages[`./pages/${pageName}`] || pages['./pages/404.html'];
loadPage().then(async (content) => {
  flushSync(() => root.render(<App page={content} />));
  await import('../assets/main.js');
});

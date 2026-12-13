import React, { useEffect, useState } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './tailwind.css';
import metadata from './pageMetadata.json';

const pages = import.meta.glob('./pages/*.html', { query: '?raw', import: 'default' });
const rootElement = document.getElementById('root');
const prerenderedMain = rootElement.querySelector('#main');
const initialPage = prerenderedMain?.innerHTML || null;
const initialRoute = routeFromLocation();
let currentRoute = initialRoute;

function routeFromLocation() {
  const path = decodeURIComponent(window.location.pathname.split('/').filter(Boolean).pop() || 'index.html');
  return path.endsWith('.html') ? path : '404.html';
}

function updateMeta(route) {
  const info = metadata[route] || metadata['404.html'];
  document.title = info.title;
  document.body.dataset.page = route;
  const set = (selector, value, attribute = 'content') => {
    const element = document.querySelector(selector);
    if (element && value) element.setAttribute(attribute, value);
  };
  set('meta[name="description"]', info.description);
  set('link[rel="canonical"]', info.canonical, 'href');
  set('meta[property="og:title"]', info.ogTitle);
  set('meta[property="og:description"]', info.ogDescription);
  set('meta[property="og:url"]', info.ogUrl);
  set('meta[property="og:image"]', info.ogImage);
  set('meta[name="twitter:title"]', info.twitterTitle);
  set('meta[name="twitter:description"]', info.twitterDescription);
  set('meta[name="twitter:image"]', info.twitterImage);
  document.querySelectorAll('.nav-links a[aria-current="page"], .mobile-menu a[aria-current="page"]')
    .forEach((link) => link.removeAttribute('aria-current'));
  document.querySelectorAll(`.nav-links a[href="${route}"], .mobile-menu a[href="${route}"]`)
    .forEach((link) => link.setAttribute('aria-current', 'page'));
}

function App() {
  const [route, setRoute] = useState(initialRoute);
  const [page, setPage] = useState(initialPage);

  useEffect(() => {
    updateMeta(route);
    const mobileMenu = document.getElementById('mobileMenu');
    const menuButton = document.getElementById('menuBtn');
    mobileMenu?.classList.remove('open');
    if (menuButton) { menuButton.setAttribute('aria-expanded', 'false'); menuButton.textContent = 'Menu'; }
    if (route === initialRoute && initialPage) return undefined;
    let active = true;
    const load = pages[`./pages/${route}`] || pages['./pages/404.html'];
    load().then((markup) => { if (active) setPage(markup); });
    return () => { active = false; };
  }, [route]);

  useEffect(() => {
    if (!page) return undefined;
    let active = true;
    import('../assets/main.js').then(() => {
      if (!active) return;
      window.hindulzeRefreshPage?.();
      if (window.location.hash) {
        const id = decodeURIComponent(window.location.hash.slice(1));
        requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }));
      }
    });
    return () => { active = false; };
  }, [page, route]);

  useEffect(() => {
    const onPopState = () => {
      const next = routeFromLocation();
      currentRoute = next;
      setPage(null);
      setRoute(next);
      window.scrollTo(0, 0);
    };
    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.('a[href]');
      if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || !url.pathname.endsWith('.html')) return;
      const next = decodeURIComponent(url.pathname.split('/').filter(Boolean).pop() || 'index.html');
      if (!pages[`./pages/${next}`]) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (next === currentRoute) {
        if (url.hash) document.getElementById(url.hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      currentRoute = next;
      window.history.pushState({}, '', `${url.pathname}${url.search}${url.hash}`);
      setPage(null);
      setRoute(next);
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPopState);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('popstate', onPopState);
      document.removeEventListener('click', onClick, true);
    };
  }, []);

  return <main id="main" dangerouslySetInnerHTML={{ __html: page || '' }} />;
}

const app = <App />;
if (prerenderedMain) hydrateRoot(rootElement, app);
else createRoot(rootElement).render(app);

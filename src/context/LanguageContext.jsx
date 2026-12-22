import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import siteContent from '../data/siteContent.json';
import { pageMeta } from '../seo/pageMeta';
import { langFromPath, pathForLang, locales, languages, sections } from '../seo/languages';

const LanguageContext = createContext(null);
const isBrowser = typeof window !== 'undefined';
const useIsomorphicLayoutEffect = isBrowser ? useLayoutEffect : useEffect;

const setMeta = (selector, attr, value) => {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

/**
 * The URL decides the language. The root always opens in Dari.
 * `initialLang` is passed only when rendering at build time.
 */
export const LanguageProvider = ({ children, initialLang }) => {
  const [lang, setLangState] = useState(
    () => initialLang || (isBrowser ? langFromPath(window.location.pathname) : 'fa')
  );
  const alignSection = useRef(null);
  const isRTL = locales[lang].dir === 'rtl';

  const setLang = useCallback((next) => {
    if (!languages.includes(next) || next === lang) return;
    const { hash } = window.location;
    const section = sections.has(hash) ? hash : '';
    // Text reflows when moving between scripts. Re-align a visible section
    // heading, but do not jump back if the visitor has scrolled past it.
    const target = section && document.getElementById(section.slice(1));
    if (target) {
      const top = target.getBoundingClientRect().top;
      if (top >= 0 && top < 150) alignSection.current = target;
    }
    window.history.pushState({}, '', pathForLang(next) + section);
    setLangState(next);
  }, [lang]);

  useEffect(() => {
    const onPop = () => setLangState(langFromPath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useIsomorphicLayoutEffect(() => {
    const meta = pageMeta(lang, siteContent[lang]);
    document.documentElement.lang = meta.htmlLang;
    document.documentElement.dir = meta.dir;
    if (alignSection.current) {
      alignSection.current.scrollIntoView?.({ block: 'start', behavior: 'instant' });
      alignSection.current = null;
    }
    document.title = meta.title;
    const graph = document.head.querySelector('script[type="application/ld+json"]');
    if (graph) graph.textContent = JSON.stringify(meta.jsonLd);
    const social = {
      image: meta.ogImage, site_name: meta.siteName, url: meta.canonical, title: meta.title,
      description: meta.description, 'image:alt': meta.ogImageAlt,
      locale: meta.ogLocale,
    };
    document.head.querySelectorAll('meta[property="og:locale:alternate"]').forEach((el, i) => {
      el.content = meta.ogLocaleAlternates[i];
    });
    for (const [key, value] of Object.entries(social)) {
      setMeta(`meta[property="og:${key}"]`, 'content', value);
      setMeta(`meta[name="twitter:${key}"]`, 'content', value);
    }
    setMeta('meta[name="description"]', 'content', meta.description);
    setMeta('link[rel="canonical"]', 'href', meta.canonical);
  }, [lang]);

  const value = { lang, isRTL, content: siteContent[lang], setLang };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

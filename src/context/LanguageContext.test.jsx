import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { LanguageProvider, useLanguage } from './LanguageContext.jsx';
import siteContent from '../data/siteContent.json';

const KEY = 'doctor_website_language';

function Probe() {
  const { lang, isRTL, setLang } = useLanguage();
  return (
    <button type="button" data-testid="probe" onClick={() => setLang('en')}>
      {`${lang}|${isRTL}`}
    </button>
  );
}

const renderProbe = (props) =>
  render(
    <LanguageProvider {...props}>
      <Probe />
    </LanguageProvider>
  );

const goTo = (path) => window.history.replaceState({}, '', path);

beforeEach(() => {
  window.localStorage.clear();
  goTo('/');
});

test('defaults to Dari at the root URL', () => {
  renderProbe();
  expect(screen.getByTestId('probe')).toHaveTextContent('fa|true');
  expect(document.documentElement.lang).toBe('fa-AF');
  expect(document.documentElement.dir).toBe('rtl');
});

test('serves English at /en/ with nothing stored', () => {
  goTo('/en/');
  renderProbe();
  expect(screen.getByTestId('probe')).toHaveTextContent('en|false');
  expect(document.documentElement.lang).toBe('en');
  expect(document.documentElement.dir).toBe('ltr');
});

test('the root stays in Dari even with a previous English preference', () => {
  window.localStorage.setItem(KEY, 'en');
  renderProbe();
  expect(screen.getByTestId('probe')).toHaveTextContent('fa|true');
  expect(window.location.pathname).toBe('/');
});

test('ignores garbage stored value', () => {
  window.localStorage.setItem(KEY, 'de');
  renderProbe();
  expect(screen.getByTestId('probe')).toHaveTextContent('fa|true');
  expect(window.location.pathname).toBe('/');
});

test('switching language changes the URL and title without persisting a redirect', () => {
  renderProbe();
  act(() => screen.getByTestId('probe').click());
  expect(window.location.pathname).toBe('/en/');
  expect(document.title).toBe(siteContent.en.seo.title);
  expect(window.localStorage.getItem(KEY)).toBeNull();
});

test('browser back returns to the previous language', () => {
  renderProbe();
  act(() => screen.getByTestId('probe').click());
  act(() => {
    goTo('/');
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  expect(screen.getByTestId('probe')).toHaveTextContent('fa|true');
});

test('initialLang prop wins (used for build-time rendering)', () => {
  renderProbe({ initialLang: 'en' });
  expect(screen.getByTestId('probe')).toHaveTextContent('en|false');
});

test('content has 22 procedures in all three languages with identical ids and regions', () => {
  const shape = (lang) => siteContent[lang].procedures.map((p) => [p.id, p.specialty, p.regions.join(',')]);
  expect(siteContent.en.procedures).toHaveLength(22);
  expect(siteContent.fa.procedures).toHaveLength(22);
  expect(shape('ps')).toEqual(shape('en'));
  expect(shape('fa')).toEqual(shape('en'));
  const regionIds = siteContent.en.regions.map((r) => r.id);
  siteContent.en.procedures.forEach((p) => p.regions.forEach((r) => expect(regionIds).toContain(r)));
});

test('no forbidden copy', () => {
  expect(JSON.stringify(siteContent)).not.toMatch(
    /24\/7|۲۴\/۷|under 10 minutes|Specialized in General Medicine/i
  );
});

test('Pashto deep links are RTL and only the public section follows a language change', () => {
  goTo('/ps/?test=discard#locations');
  renderProbe();
  expect(document.documentElement.lang).toBe('ps-AF');
  expect(screen.getByTestId('probe')).toHaveTextContent('ps|true');
  act(() => screen.getByTestId('probe').click());
  expect(window.location.pathname).toBe('/en/');
  expect(window.location.hash).toBe('#locations');
  expect(window.location.search).toBe('');
});

test('visitor fragments are excluded when switching pages', () => {
  goTo('/ps/#unrecognized');
  renderProbe();
  act(() => screen.getByTestId('probe').click());
  expect(window.location.hash).toBe('');
});

test.each(['ps', 'fa'])('%s covers the English content and public facts', (lang) => {
  const data = siteContent[lang];
  const shape = (value) => {
    if (Array.isArray(value)) return value.map(shape);
    if (typeof value !== 'object') return typeof value === 'string' ? value.length > 0 : typeof value;
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]));
  };
  expect(shape(data)).toEqual(shape(siteContent.en));
  expect(data.hours).toEqual(siteContent.en.hours);
  expect(data.locations.map(l => l.coords)).toEqual(siteContent.en.locations.map(l => l.coords));
  expect(data.regions.map(r => r.id)).toEqual(siteContent.en.regions.map(r => r.id));
  for (const key of ['phone', 'phoneDisplay', 'whatsapp', 'email', 'socialLinks']) {
    expect(data.contact[key]).toEqual(siteContent.en.contact[key]);
  }
});

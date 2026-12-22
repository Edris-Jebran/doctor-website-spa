/**
 * @jest-environment node
 */
import { renderPage } from './renderPage';

const TEMPLATE = `<!DOCTYPE html><html lang="fa-AF" dir="rtl"><head><meta charset="utf-8" />
<title>placeholder</title>
<meta name="description" content="placeholder" />
<link rel="canonical" href="https://drjebran.com/" />
<meta name="x-seo-head" content="">
</head><body><div id="root"></div><script src="/static/js/main.js"></script></body></html>`;

test('English page is fully rendered with English head', () => {
  const html = renderPage('en', TEMPLATE);
  expect(html).toContain('<html lang="en" dir="ltr">');
  expect(html).toContain('<title>Kabul Orthopedic &amp; General Surgeon | Dr. Ehsan Jebran Clinic</title>');
  expect(html).toContain('<link rel="canonical" href="https://drjebran.com/en/" />');
  expect(html).toContain('<link rel="alternate" hreflang="fa-AF" href="https://drjebran.com/" />');
  expect(html).toContain('<link rel="alternate" hreflang="x-default" href="https://drjebran.com/" />');
  expect(html).toContain('<meta property="og:url" content="https://drjebran.com/en/" />');
  expect(html).toContain('"@type":"IndividualPhysician"');
  expect(html).toMatch(/<div id="root"><header/);
  expect(html).toContain('Dr. Mohammad Ehsan Wardak');
  expect(html).toContain('Hernia repair');
  expect(html).toContain('/static/js/main.js');
});

test('Dari page is fully rendered right-to-left', () => {
  const html = renderPage('fa', TEMPLATE);
  expect(html).toContain('<html lang="fa-AF" dir="rtl">');
  expect(html).toContain('<link rel="canonical" href="https://drjebran.com/" />');
  expect(html).toContain('داکتر محمد احسان وردک');
  expect(html).toContain('عملیات فتق');
  expect(html).not.toContain('placeholder');
});

test('time-dependent opening status is not baked into the HTML', () => {
  const html = renderPage('en', TEMPLATE);
  expect(html).not.toMatch(/Open now|Opens today|Opens tomorrow/);
});

test('the head marker is replaced', () => {
  expect(renderPage('fa', TEMPLATE)).not.toContain('x-seo-head');
});

test('Pashto prerenders the local script, localized count and sharing metadata', () => {
  const html = renderPage('ps', TEMPLATE);
  expect(html).toContain('<html lang="ps-AF" dir="rtl">');
  expect(html).toContain('ډاکټر محمد احسان وردګ');
  expect(html).toContain('۲۲ عملیات');
  expect(html).toContain('د اپنډېکس ایستل');
  expect(html).toContain('<link rel="canonical" href="https://drjebran.com/ps/" />');
  expect(html).toContain('<meta property="og:image" content="https://drjebran.com/images/clinic-ps.jpg" />');
  expect(html).toContain('<meta property="og:locale" content="ps_AF" />');
  expect(html).not.toMatch(/نن د مازدیګر|سبا د مازدیګر|اوس پرانیستی دی/);
});

test.each(['ps', 'fa', 'en'])('static %s guide includes the warning and uses only the local menu', (lang) => {
  const html = renderPage(lang, TEMPLATE, 'appendectomy');
  expect(html).toContain('MedicalWebPage');
  expect(html).toContain('BreadcrumbList');
  expect(html).toContain('/guide-menu.js');
  expect(html).not.toContain('/static/js/main.js');
  expect(html).not.toContain('googletagmanager');
  expect(html.indexOf('guide-alert')).toBeGreaterThan(0);
  expect(html.indexOf('guide-alert')).toBeLessThan(html.indexOf('https://wa.me/'));
});

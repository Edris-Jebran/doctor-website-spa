import { analyticsPage } from './analytics';

test.each(['/', '/ps/', '/en/'])('analytics allowlists the canonical path %s', (path) => {
  const visitor = new URL('https://www.drjebran.com' + path + '#surgery');
  expect(analyticsPage(visitor)).toEqual({
    page_location: 'https://drjebran.com' + path,
    page_path: path,
    page_referrer: '',
    ignore_referrer: true,
  });
});

test.each([
  'https://drjebran.com/ps/?example=demo',
  'https://drjebran.com/ps/#unknown',
  'https://drjebran.com/?example=demo',
  'https://drjebran.com/en/?example=demo#contact',
  'https://drjebran.com/#unknown',
  'https://drjebran.com/unrecognized',
  'http://localhost:3000/',
  'https://drjebran.com.example.org/',
])('skip analytics on noncanonical or parameterized visits (%s)', (url) => {
  expect(analyticsPage(new URL(url))).toBeNull();
});

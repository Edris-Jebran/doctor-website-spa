import React from 'react';
import { render, screen } from '@testing-library/react';
import Hero from './Hero';
import { LanguageProvider } from '../context/LanguageContext.jsx';

beforeEach(() => {
  window.localStorage.clear();
  jest.useFakeTimers();
});
afterEach(() => jest.useRealTimers());

const renderHero = () =>
  render(
    <LanguageProvider>
      <Hero />
    </LanguageProvider>
  );

test('main heading is the full Dari name', () => {
  jest.setSystemTime(Date.UTC(2026, 10, 7, 13, 10));
  renderHero();
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('داکتر محمد احسان وردک');
});

test('shows open status in Kabul time', () => {
  jest.setSystemTime(Date.UTC(2026, 10, 7, 13, 10)); // 17:40 Kabul
  renderHero();
  expect(screen.getByText(/اکنون باز است تا ۸:۰۰ شب/)).toBeInTheDocument();
});

test('shows when the clinic opens later today', () => {
  jest.setSystemTime(Date.UTC(2026, 10, 7, 6, 0)); // 10:30 Kabul
  renderHero();
  expect(screen.getByText(/امروز ساعت ۵:۳۰ عصر باز می‌شود/)).toBeInTheDocument();
});

test('WhatsApp is the primary action', () => {
  jest.setSystemTime(Date.UTC(2026, 10, 7, 13, 10));
  renderHero();
  const wa = screen.getByRole('link', { name: /گرفتن وقت در واتساپ/ });
  expect(wa.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/93789158627/);
});

test('phones get a small photo file', () => {
  jest.setSystemTime(Date.UTC(2026, 10, 7, 13, 10));
  const { container } = renderHero();
  const webp = container.querySelector('source[type="image/webp"]');
  expect(webp.getAttribute('srcset')).toMatch(/dr-wardak-480\.webp 480w/);
  expect(webp.getAttribute('srcset')).toMatch(/dr-wardak-960\.webp 960w/);
  expect(webp.getAttribute('sizes')).toBeTruthy();
});

test.each([
  [12, 59, 'نن د مازدیګر ۵:۳۰ بجې پرانیستل کېږي'],
  [13, 0, 'اوس پرانیستی دی، د شپې ۸:۰۰ بجې تړل کېږي'],
  [15, 30, 'سبا د مازدیګر ۵:۳۰ بجې پرانیستل کېږي'],
])('Pashto clinic status at %i:%i UTC', (hour, minute, expected) => {
  jest.setSystemTime(Date.UTC(2026, 10, 7, hour, minute));
  render(<LanguageProvider initialLang="ps"><Hero /></LanguageProvider>);
  expect(screen.getByText(expected)).toBeVisible();
});

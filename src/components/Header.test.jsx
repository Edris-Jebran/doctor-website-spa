import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Header from './Header';
import { LanguageProvider } from '../context/LanguageContext.jsx';

beforeEach(() => window.localStorage.clear());

const renderHeader = () =>
  render(
    <LanguageProvider>
      <Header />
    </LanguageProvider>
  );

test('shows the Dari brand by default', () => {
  renderHeader();
  expect(screen.getByRole('link', { name: 'کلینیک داکتر احسان جبران' })).toBeInTheDocument();
});

test('language button switches to English', () => {
  renderHeader();
  const toggles = screen.getAllByRole('link', { name: 'English' });
  expect(toggles[0]).toHaveAttribute('href', '/en/');
  expect(toggles[0]).toHaveAttribute('hreflang', 'en');
  userEvent.click(toggles[0]);
  expect(screen.getByRole('link', { name: 'Dr. Ehsan Jebran Clinic' })).toBeInTheDocument();
});

test('call link dials the number without spaces', () => {
  renderHeader();
  const calls = screen.getAllByRole('link', { name: /تماس/ }).filter((a) => a.getAttribute('href')?.startsWith('tel:'));
  expect(calls[0]).toHaveAttribute('href', 'tel:+93789158627');
});

test('brand link shows the logo mark without changing its name', () => {
  const { container } = renderHeader();
  const brand = screen.getByRole('link', { name: 'کلینیک داکتر احسان جبران' });
  expect(brand.querySelector('img[data-logo="mark"]')).not.toBeNull();
  expect(container).toBeTruthy();
});

test('in English the brand link is the full clinic logo, named by its alt text', () => {
  window.history.replaceState({}, '', '/en/');
  renderHeader();
  const brand = screen.getByRole('link', { name: 'Dr. Ehsan Jebran Clinic' });
  expect(brand.querySelector('img[data-logo="full"]')).not.toBeNull();
});

test.each(['/', '/ps/', '/en/'])('a touch on the X survives WebKit blur and allows reopening at %s', (path) => {
  window.history.replaceState({}, '', path);
  const { container } = renderHeader();
  const button = container.querySelector('.menu-button');
  const icon = button.querySelector('path');
  const menu = container.querySelector('#mobile-nav-panel');
  for (let i = 0; i < 2; i++) {
    fireEvent.click(icon);
    expect(menu).toBeVisible();
    const first = menu.querySelector('a');
    expect(first).toHaveFocus();
    fireEvent.pointerDown(icon, { pointerType: 'touch' });
    fireEvent.blur(first, { relatedTarget: null });
    fireEvent.click(icon);
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(menu).not.toBeVisible();
    expect(button).toHaveFocus();
    expect(window.location.pathname).toBe(path);
  }
});

test('Escape returns focus, and outside interaction dismisses the mobile menu', () => {
  const { container } = renderHeader();
  const button = container.querySelector('.menu-button');
  fireEvent.click(button);
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(button).toHaveFocus();
  expect(button).toHaveAttribute('aria-expanded', 'false');
  fireEvent.click(button);
  fireEvent.pointerDown(document.body);
  expect(button).toHaveAttribute('aria-expanded', 'false');
  fireEvent.click(button);
  fireEvent.focusIn(document.body);
  expect(button).toHaveAttribute('aria-expanded', 'false');
});

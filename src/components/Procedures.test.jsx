import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Procedures from './Procedures';
import { LanguageProvider } from '../context/LanguageContext.jsx';


const renderEn = () =>
  render(
    <LanguageProvider initialLang="en">
      <Procedures />
    </LanguageProvider>
  );

const section = () => screen.getByRole('region', { name: 'Orthopedic and general surgery' });
const items = () => within(section()).queryAllByRole('listitem');
const names = () => items().map((li) => li.textContent);
const chips = () => screen.getByRole('group', { name: 'Body area' });

test('shows all 22 operations at first', () => {
  renderEn();
  expect(items()).toHaveLength(22);
});

test('Groin filter shows groin operations only', () => {
  renderEn();
  const groin = within(chips()).getByRole('button', { name: 'Groin' });
  userEvent.click(groin);
  const items = names().join('|');
  expect(items).toMatch('Hernia repair');
  expect(items).toMatch('Hydrocele and varicocele repair');
  expect(items).not.toMatch('Clubfoot correction');
  expect(groin).toHaveAttribute('aria-pressed', 'true');
});

test('choosing the active region again shows everything', () => {
  renderEn();
  const groin = within(chips()).getByRole('button', { name: 'Groin' });
  userEvent.click(groin);
  userEvent.click(groin);
  expect(items()).toHaveLength(22);
  expect(within(chips()).getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
});

test('Neck shows exactly the thyroid operation', () => {
  renderEn();
  userEvent.click(within(chips()).getByRole('button', { name: 'Neck' }));
  expect(names()).toHaveLength(1);
  expect(names()[0]).toMatch('Thyroid surgery for goiter');
});

test('all eight body areas have text controls', () => {
  renderEn();
  const filters = chips();
  expect(within(filters).getAllByRole('button')).toHaveLength(9);
  userEvent.click(within(filters).getByRole('button', { name: 'Feet' }));
  expect(names().join('|')).toMatch('Clubfoot correction');
  expect(names().join('|')).not.toMatch('Appendectomy');
});

test('operations are grouped under Orthopedic and General surgery', () => {
  renderEn();
  const ortho = screen.getByRole('list', { name: 'Orthopedic surgery' });
  const general = screen.getByRole('list', { name: 'General surgery' });
  expect(within(ortho).getAllByRole('listitem')).toHaveLength(10);
  expect(within(general).getAllByRole('listitem')).toHaveLength(12);
});

test('a group with no matching operations is hidden', () => {
  renderEn();
  userEvent.click(within(chips()).getByRole('button', { name: 'Neck' }));
  expect(screen.queryByRole('list', { name: 'Orthopedic surgery' })).not.toBeInTheDocument();
  expect(screen.getByRole('list', { name: 'General surgery' })).toBeInTheDocument();
});

test('an operation opens to show what it is and a neutral appointment link', () => {
  renderEn();
  const toggle = within(section()).getByRole('button', { name: 'Hernia repair' });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(within(section()).queryByRole('link', { name: /Request a visit via WhatsApp/ })).toBeNull();
  userEvent.click(toggle);
  expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const ask = within(section()).getByRole('link', { name: /Request a visit via WhatsApp/ });
  expect(new URL(ask.href).searchParams.get('text')).toMatch(/appointment for an examination/);
  expect(decodeURIComponent(ask.href)).not.toMatch(/Hernia|Groin/i);
});

test('a filtered guide is keyboard reachable before the general appointment link', () => {
  renderEn();
  userEvent.click(within(chips()).getByRole('button', { name: 'Groin' }));
  const op = within(section()).getByRole('button', { name: 'Hernia repair' });
  op.focus();
  userEvent.keyboard('{Enter}');
  userEvent.tab();
  const link = screen.getByRole('link', { name: /Read the guide Hernia repair/ });
  expect(link).toHaveFocus();
  expect(link).toHaveAttribute('href', '/en/treatments/hernia-repair/');
  expect(link).toHaveAttribute('rel', 'noreferrer');
  userEvent.tab();
  expect(document.activeElement.href).toMatch(/^https:\/\/wa\.me\//);
});

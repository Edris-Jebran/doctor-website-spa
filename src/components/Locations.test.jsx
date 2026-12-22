import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import Locations from './Locations';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import siteContent from '../data/siteContent.json';

test('the hospital card shows where the hospital is', () => {
  render(
    <LanguageProvider>
      <Locations />
    </LanguageProvider>
  );
  const hospital = siteContent.fa.locations.find((l) => l.type === 'hospital');
  const card = screen.getByRole('heading', { name: hospital.name }).closest('article');
  expect(card).toHaveTextContent(hospital.address);
});

test('the hospital card has directions to the hospital pin', () => {
  render(
    <LanguageProvider>
      <Locations />
    </LanguageProvider>
  );
  const hospital = siteContent.fa.locations.find((l) => l.type === 'hospital');
  const card = screen.getByRole('heading', { name: hospital.name }).closest('article');
  const link = card.querySelector('a[href^="https://www.google.com/maps/dir/"]');
  expect(link).not.toBeNull();
  expect(link.getAttribute('href')).toContain(`${hospital.coords.lat},${hospital.coords.lng}`);
});

test('the hospital card has its own map pin, loaded on tap', () => {
  render(
    <LanguageProvider>
      <Locations />
    </LanguageProvider>
  );
  const hospital = siteContent.fa.locations.find((l) => l.type === 'hospital');
  const card = screen.getByRole('heading', { name: hospital.name }).closest('article');
  fireEvent.click(within(card).getByRole('button', { name: siteContent.fa.ui.locations.showMap }));
  const map = card.querySelector('iframe');
  expect(map.getAttribute('src')).toContain(`q=${hospital.coords.lat},${hospital.coords.lng}`);
  expect(map.getAttribute('title')).toContain(hospital.name);
  fireEvent.click(within(card).getByRole('button', { name: siteContent.fa.ui.locations.hideMap }));
  expect(card.querySelector('iframe')).toBeNull();
});

test('clinic and hospital cards share one style and the same actions', () => {
  render(
    <LanguageProvider>
      <Locations />
    </LanguageProvider>
  );
  const { ui, locations } = siteContent.fa;
  const cards = locations.map((loc) => screen.getByRole('heading', { name: loc.name }).closest('article'));
  expect(cards[0].className).toBe(cards[1].className);
  cards.forEach((card) => {
    expect(within(card).getByRole('button', { name: ui.locations.showMap })).toBeInTheDocument();
    expect(within(card).getByRole('link', { name: ui.locations.directions })).toBeInTheDocument();
    expect(within(card).getByRole('button', { name: ui.locations.copyAddress })).toBeInTheDocument();
  });
});

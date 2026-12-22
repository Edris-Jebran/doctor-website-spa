import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import siteContent from './data/siteContent.json';
import { treatmentPath } from './seo/treatmentPaths';

beforeEach(() => window.localStorage.clear());

test('renders in Dari by default', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 2, name: 'جراحی ارتوپیدی و عمومی' })).toBeInTheDocument();
  expect(document.documentElement.dir).toBe('rtl');
});

test('switches the whole page to English', () => {
  render(<App />);
  userEvent.click(screen.getAllByRole('link', { name: 'English' })[0]);
  expect(screen.getByRole('heading', { level: 2, name: 'Orthopedic and general surgery' })).toBeInTheDocument();
  expect(document.documentElement.dir).toBe('ltr');
});

test.each(['fa', 'ps', 'en'])('page makes no unsupported claims (%s)', (lang) => {
  const { container } = render(<App initialLang={lang} />);
  const sections = Array.from(container.querySelectorAll('main section'));
  expect(sections[1]).toHaveAttribute('id', 'locations');
  expect(sections[4]).toHaveAttribute('id', 'surgery');
  expect(container.querySelectorAll('.specialties li')).toHaveLength(22);
  expect(container.querySelector('.hero')).toHaveTextContent(lang === 'ps' ? 'د قمبر څلورلاره' : lang === 'fa' ? 'چهارراهی قمبر' : 'Chahrahi Qambar');
  expect(container).not.toHaveTextContent(/24\/7|۲۴\/۷|Emergency Care Available|under 10 minutes|Family physician|پزشک خانواده/i);
});

test.each(['fa', 'ps', 'en'])('all guides are reachable without opening a summary (%s)', (lang) => {
  const { container } = render(<App initialLang={lang} />);
  const { procedures, hero, locations, ui } = siteContent[lang];
  const clinic = locations.find((loc) => loc.type === 'clinic');
  expect(container.querySelector('.hero .city')).toHaveTextContent(clinic.address);
  const shortcut = screen.getByRole('link', { name: hero.guides });
  expect(shortcut).toHaveAttribute('href', '#surgery');
  expect(container.querySelector('.hero')).toContainElement(shortcut);
  const finder = container.querySelector('#surgery');
  expect(finder.querySelectorAll('button[aria-expanded="false"]')).toHaveLength(22);
  for (const { id, name } of procedures) {
    const link = finder.querySelector(`a[href="${treatmentPath(lang, id)}"]`);
    expect(link).toBeVisible();
    expect(link).toHaveAccessibleName(`${ui.procedures.guide} ${name}`);
    expect(link).toHaveAttribute('rel', 'noreferrer');
    expect(link.closest('li').querySelector('button')).toHaveTextContent(name);
  }
});

test.each(['fa', 'ps', 'en'])('clinic booking uses a localized appointment inquiry (%s)', (lang) => {
  const { container } = render(<App initialLang={lang} />);
  const links = Array.from(container.querySelectorAll('a[href^="https://wa.me/"]'));
  expect(links).toHaveLength(2);
  const panels = container.querySelectorAll('.specialties button');
  expect(panels).toHaveLength(22);
  for (const button of panels) {
    userEvent.click(button);
    expect(container.querySelector('.specialties a[href^="https://wa.me/"]').href).toBe(links[0].href);
  }
  links.forEach((link) => {
    const url = new URL(link.href);
    expect(url.pathname).toBe('/93789158627');
    const message = url.searchParams.get('text');
    expect(message).toContain(lang === 'ps' ? 'د معاینې لپاره' : lang === 'fa' ? 'معاینه در کلینیک' : 'appointment for an examination');
    expect(message).not.toMatch(/X-ray|report|اکسری|راپور/i);
  });
  expect(container.querySelector('#locations')).toHaveTextContent(
    lang === 'ps' ? 'د اړتیا په صورت کې درمل درته لیکلی شي' : lang === 'fa' ? 'در صورت ضرورت دوا تجویز می‌کند' : 'prescribe medication after an examination if needed'
  );
});

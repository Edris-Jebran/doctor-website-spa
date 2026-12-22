import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { LanguageProvider } from '../context/LanguageContext';
import siteContent from '../data/siteContent.json';
import Locations from './Locations';

const originalClipboard = navigator.clipboard;
const originalShare = navigator.share;
const writeText = jest.fn();

beforeEach(() => {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  navigator.share = undefined;
});
afterEach(() => {
  Object.defineProperty(navigator, 'clipboard', { value: originalClipboard, configurable: true });
  navigator.share = originalShare;
  writeText.mockReset();
});

function requestShare(lang) {
  window.history.replaceState({}, '', '/?visitor=discard#unrecognized');
  render(<LanguageProvider initialLang={lang}><Locations /></LanguageProvider>);
  const labels = siteContent[lang].ui.locations;
  fireEvent.click(screen.getByRole('button', { name: labels.share }));
  return labels;
}

test.each([['fa', '/'], ['ps', '/ps/'], ['en', '/en/']])('only public clinic directions are shared in %s', (lang, path) => {
  navigator.share = jest.fn().mockResolvedValue(undefined);
  requestShare(lang);
  const clinic = siteContent[lang].locations[0];
  expect(navigator.share).toHaveBeenCalledWith({
    title: clinic.name, text: clinic.name + '\n' + clinic.address,
    url: 'https://drjebran.com' + path + '#locations',
  });
  expect(writeText).not.toHaveBeenCalled();
});

test('when sharing is unavailable the clipboard receives a clean localized link', async () => {
  const labels = requestShare('ps');
  expect(await screen.findByText(labels.shareCopied)).toBeVisible();
  const clinic = siteContent.ps.locations[0];
  expect(writeText).toHaveBeenCalledWith(clinic.name + '\n' + clinic.address + '\nhttps://drjebran.com/ps/#locations');
});

test('a denied clipboard still allows selecting the clinic address and link', async () => {
  writeText.mockRejectedValue(new Error('blocked'));
  requestShare('en');
  const manual = await screen.findByRole('textbox');
  expect(manual).toHaveAttribute('readonly');
  expect(manual.value).toContain('https://drjebran.com/en/#locations');
  expect(manual.value).not.toContain('visitor');
});

test('cancelling the share sheet does not change the clipboard', async () => {
  navigator.share = jest.fn().mockRejectedValue(new DOMException('cancelled', 'AbortError'));
  requestShare('fa');
  await Promise.resolve();
  expect(writeText).not.toHaveBeenCalled();
});

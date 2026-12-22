/**
 * @jest-environment node
 */
import content from '../data/siteContent.json';
import guides from '../data/treatments.json';
import ui from '../data/guideUI.json';
import sources from '../data/medicalSources.json';
import slugs from '../data/treatmentSlugs.json';
import { analyticsPage } from '../utils/analytics';
import { languages, pathForLang } from './languages';
import { SITE_URL } from './pageMeta';
import { treatmentMeta } from './treatmentMeta';
import { treatmentPath } from './treatmentPaths';

const ids = Object.keys(slugs);

test('all treatments have stable unique routes and reviewed references', () => {
  expect(ids).toHaveLength(22);
  expect(Object.keys(guides).sort()).toEqual([...ids].sort());
  expect(new Set(Object.values(slugs)).size).toBe(ids.length);
  expect(() => treatmentPath('ps', 'unknown')).toThrow();
  const citations = Object.values(guides).flatMap((g) => g.sources);
  expect(new Set(citations)).toEqual(new Set(Object.keys(sources)));
  Object.values(sources).forEach((source) => {
    expect(source.url).toMatch(/^https:\/\/[^?#]+$/);
    expect(source.label).toContain(' · ');
  });
});

test.each(ids)('%s has distinct, localized content, related guides and a neutral analytics boundary', (id) => {
  const guide = guides[id];
  expect(slugs[id]).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(guide.sources.length).toBeGreaterThan(0);
  expect(guide.related.length).toBeGreaterThan(0);
  expect(new Set(guide.related).size).toBe(guide.related.length);
  expect(guide.related).not.toContain(id);
  expect(ids).toEqual(expect.arrayContaining(guide.related));
  expect(guide.ps.answer).not.toBe(guide.fa.answer);
  for (const lang of languages) {
    const t = guide[lang];
    const path = treatmentPath(lang, id);
    expect(path).toEqual(pathForLang(lang) + 'treatments/' + slugs[id] + '/');
    expect(analyticsPage(new URL(SITE_URL + path))).toBeNull();
    expect(ui[lang][guide.notice]).toBeTruthy();
    expect(new Set(t.questions).size).toBe(2);
    for (const value of [t.answer, t.assessment, t.discuss, ...t.questions]) {
      expect(value).toMatch(lang === 'en' ? /[a-z]/ : /[\u0600-\u06FF]/);
      if (lang !== 'en') expect(value).not.toMatch(/[a-z]/i);
    }
    const m = treatmentMeta(lang, content[lang], id);
    expect(m.canonical).toEqual(SITE_URL + path);
    expect(m.description).toContain(t.answer);
    expect(m.alternates.map((item) => item.href)).toEqual(
      [...languages, 'fa'].map((key) => SITE_URL + treatmentPath(key, id))
    );
  }
});

test.each(languages)('finder and guide content stay in sync for %s', (lang) => {
  expect(content[lang].procedures.map((p) => p.id).sort()).toEqual([...ids].sort());
  for (const key of ['answer', 'assessment', 'discuss']) {
    expect(new Set(ids.map((id) => guides[id][lang][key])).size).toEqual(ids.length);
  }
});

test('acute abdominal conditions give urgent hospital guidance before booking', () => {
  expect(guides.laparotomy.notice).toBe('abdomen');
  expect(guides.volvulus.notice).toBe('twist');
  expect(guides.appendectomy.notice).toBe('appendix');
});

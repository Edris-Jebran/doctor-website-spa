import treatments from '../data/treatments.json';
import sources from '../data/medicalSources.json';
import labels from '../data/guideUI.json';
import { htmlLang, languages } from './languages';
import { pageMeta, SITE_URL } from './pageMeta';
import { treatmentPath } from './treatmentPaths';

export function treatmentMeta(lang, content, id) {
  const base = pageMeta(lang, content);
  const guide = treatments[id];
  const { name } = content.procedures.find((p) => p.id === id);
  const local = labels[lang];
  const url = (key) => SITE_URL + treatmentPath(key, id);
  const canonical = url(lang);
  const title = name + ' | ' + local.place + ' · ' + base.siteName;
  const description = local.location + ' — ' + guide[lang].answer;
  const alternates = [
    ...languages.map((key) => ({ hreflang: htmlLang(key), href: url(key) })),
    { hreflang: 'x-default', href: url('fa') },
  ];
  const graph = base.jsonLd['@graph'];
  const procedure = { '@id': canonical + '#procedure' };
  const crumbs = { '@id': canonical + '#breadcrumbs' };
  const doctor = graph.find((node) => node['@type'] === 'IndividualPhysician');
  doctor.availableService = [procedure];
  const page = graph.find((node) => node['@type'] === 'WebPage');
  Object.assign(page, {
    '@type': 'MedicalWebPage', '@id': canonical + '#page', url: canonical,
    name: title, description, breadcrumb: crumbs, mainEntity: procedure,
    about: [procedure, ...page.about], citation: guide.sources.map((key) => sources[key].url),
    relatedLink: guide.related.map((key) => SITE_URL + treatmentPath(lang, key)),
  });
  graph.push(
    { ...procedure, '@type': 'MedicalProcedure', name, url: canonical, description: guide[lang].answer },
    {
      ...crumbs, '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: local.home, item: base.canonical },
        { '@type': 'ListItem', position: 2, name: content.ui.nav.surgery, item: base.canonical + '#surgery' },
        { '@type': 'ListItem', position: 3, name, item: canonical },
      ],
    }
  );
  return { ...base, title, description, canonical, alternates, ogType: 'article' };
}

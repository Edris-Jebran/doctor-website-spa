// Per-language <head> data. Used at build time (scripts/prerender.js) and in the
// browser when the visitor switches language.

import { treatmentPath } from './treatmentPaths';
import { languages, locales, htmlLang, pathForLang } from './languages';
export { langFromPath, htmlLang, pathForLang } from './languages';

export const SITE_URL = 'https://drjebran.com';
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function pageMeta(lang, content) {
  const canonical = `${SITE_URL}${pathForLang(lang)}`;
  const alternates = [
    ...languages.map((key) => ({ hreflang: htmlLang(key), href: SITE_URL + pathForLang(key) })),
    { hreflang: 'x-default', href: `${SITE_URL}/` },
  ];
  const { contact, hours, hero, brand, procedures, locations } = content;
  const clinic = locations.find((l) => l.type === 'clinic');
  const hospital = locations.find((l) => l.type === 'hospital');
  const sameAs = Object.values(contact.socialLinks || {});
  const image = `${SITE_URL}/${hero.imageUrl}`;
  const logo = `${SITE_URL}/logo512.png`;

  const ref = (id) => ({ '@id': `${SITE_URL}/#${id}` });
  const address = (loc) => ({
    '@type': 'PostalAddress',
    streetAddress: loc.address,
    addressLocality: lang === 'en' ? 'Kabul' : 'کابل',
    addressCountry: 'AF',
  });
  const place = (loc) => ({
    ...ref(loc.type),
    name: loc.name,
    address: address(loc),
    // Approximate pins are only useful alongside the visible directions notice.
    ...(!loc.approximatePinNote && {
      geo: { '@type': 'GeoCoordinates', latitude: loc.coords.lat, longitude: loc.coords.lng },
      hasMap: `https://www.google.com/maps/search/?api=1&query=${loc.coords.lat},${loc.coords.lng}`,
    }),
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'IndividualPhysician',
        ...ref('doctor'),
        name: brand.full,
        description: content.about.bio,
        url: canonical,
        image,
        logo,
        telephone: contact.phone,
        email: contact.email,
        address: address(clinic),
        medicalSpecialty: ['https://schema.org/Surgical', 'https://schema.org/Musculoskeletal'],
        knowsLanguage: languages.map(htmlLang),
        sameAs,
        practicesAt: [ref('clinic'), ref('hospital')],
        hospitalAffiliation: ref('hospital'),
        availableService: procedures.map((p) => ({ '@type': 'MedicalProcedure', name: p.name, url: SITE_URL + treatmentPath(lang, p.id) })),
      },
      {
        '@type': 'MedicalClinic',
        ...place(clinic),
        areaServed: { '@type': 'City', name: lang === 'en' ? 'Kabul' : 'کابل' },
        description: hero.intro,
        url: canonical,
        logo,
        telephone: contact.phone,
        email: contact.email,
        openingHoursSpecification: [
          { '@type': 'OpeningHoursSpecification', dayOfWeek: DAYS, opens: hours.open, closes: hours.close },
        ],
      },
      { '@type': 'Hospital', ...place(hospital) },
      {
        '@type': 'WebSite',
        ...ref('website'),
        url: `${SITE_URL}/`,
        name: clinic.name,
        inLanguage: languages.map(htmlLang),
        publisher: ref('clinic'),
      },
      {
        '@type': 'WebPage',
        '@id': `${canonical}#page`,
        url: canonical,
        name: content.seo.title,
        description: content.seo.description,
        inLanguage: htmlLang(lang),
        isPartOf: ref('website'),
        mainEntity: ref('doctor'),
        about: [ref('doctor'), ref('clinic')],
      },
    ],
  };

  return {
    lang,
    htmlLang: htmlLang(lang),
    dir: locales[lang].dir,
    siteName: clinic.name,
    title: content.seo.title,
    description: content.seo.description,
    ogImage: `${SITE_URL}/images/clinic-${lang}.jpg`,
    ogImageAlt: content.seo.ogImageAlt,
    ogLocale: locales[lang].og,
    ogLocaleAlternates: languages.filter((key) => key !== lang).map((key) => locales[key].og),
    canonical,
    alternates,
    jsonLd,
  };
}

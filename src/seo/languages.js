export const locales = {
  fa: { name: 'دری', tag: 'fa-AF', path: '/', dir: 'rtl', og: 'fa_AF' },
  ps: { name: 'پښتو', tag: 'ps-AF', path: '/ps/', dir: 'rtl', og: 'ps_AF' },
  en: { name: 'English', tag: 'en', path: '/en/', dir: 'ltr', og: 'en_US' },
};

export const languages = Object.keys(locales);
export const pathForLang = (lang) => locales[lang]?.path || '/';
export const langFromPath = (pathname = '/') =>
  languages.find((key) => key !== 'fa' && (pathname + '/').startsWith(pathForLang(key))) || 'fa';
export const htmlLang = (lang) => locales[lang].tag;

// Only preserve public sections, never an arbitrary query or visitor fragment.
export const sections = new Set(['', '#main', '#locations', '#about', '#surgery', '#contact']);

import React from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import { trackLanguageChange } from '../utils/analytics';
import { languages, locales } from '../seo/languages';

export default function LanguageToggle({ onChange, pathForTreatment }) {
  const { lang, content, setLang } = useLanguage();

  const handleClick = (event, target) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    if (target !== lang) {
      setLang(target);
      trackLanguageChange(target);
    }
    onChange?.();
  };

  return (
    <nav className="languages" aria-label={content.ui.language} dir="rtl">
      {languages.map((key) => {
        const { path, tag, name, dir } = locales[key];
        return (
          <a
            key={key}
            href={pathForTreatment ? pathForTreatment(key) : path}
            hrefLang={tag}
            lang={tag}
            dir={dir}
            className="language"
            aria-current={key === lang ? 'page' : undefined}
            onClick={pathForTreatment ? undefined : (event) => handleClick(event, key)}
          >
            {name}
          </a>
        );
      })}
    </nav>
  );
}

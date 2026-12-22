import React from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import { trackLanguageChange } from '../utils/analytics';
import Icon from './Icon';
import { pathForLang } from '../seo/pageMeta';

// A real link to the other language's URL, so search engines can follow it.
const LanguageToggle = ({ onChange }) => {
  const { lang, content, setLang } = useLanguage();
  const { ui } = content;
  const target = lang === 'fa' ? 'en' : 'fa';

  const handleClick = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return;
    event.preventDefault();
    trackLanguageChange(target);
    setLang(target);
    onChange?.();
  };

  return (
    <a
      href={pathForLang(target)}
      hrefLang={target === 'fa' ? 'fa-AF' : 'en'}
      onClick={handleClick}
      lang={target === 'fa' ? 'fa-AF' : 'en'}
      aria-label={ui.switchLang}
      className="language"
    >
      <Icon name="globe" className="w-[18px] h-[18px]" />
      <span>{ui.langButton}</span>
    </a>
  );
};

export default LanguageToggle;

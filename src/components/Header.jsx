import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import { trackPhoneCall } from '../utils/analytics';
import { telHref } from '../utils/contactLinks';
import LanguageToggle from './LanguageToggle.jsx';
import Icon from './Icon';
import { LogoFull, LogoMark } from './Logo';

const Header = () => {
  const { lang, content } = useLanguage();
  const { ui, brand, contact, locations } = content;
  const clinic = locations.find((loc) => loc.type === 'clinic');
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const toggleRef = useRef(null);

  const links = [
    { href: '#locations', label: ui.nav.locations },
    { href: '#about', label: ui.nav.about },
    { href: '#surgery', label: ui.nav.surgery },
    { href: '#contact', label: ui.nav.contact },
  ];

  useEffect(() => {
    if (!open) return undefined;
    const first = menuRef.current?.querySelector('a, button');
    if (first instanceof HTMLElement) first.focus();
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <header
      className="site-header"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <a className="skip" href="#main">{ui.skip}</a>
      <div className="container-page masthead">
        <a href="#main" className="brand" onClick={() => setOpen(false)}>
          {lang === 'en' ? <LogoFull alt={brand.short} /> : (
            <>
              <LogoMark />
              <span>{clinic.name}</span>
            </>
          )}
        </a>
        <nav className="main-nav" aria-label={ui.menu}>
          {links.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <div className="tools">
          <LanguageToggle onChange={() => setOpen(false)} />
          <a href={telHref(contact)} onClick={trackPhoneCall} className="header-phone">
            <Icon name="phone" />
            <span className="sr-only">{ui.call}</span>
            <bdi dir="ltr">{contact.phoneDisplay}</bdi>
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="menu-button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="mobile-nav-panel"
            aria-label={open ? ui.closeMenu : ui.menu}
          >
            <Icon name={open ? 'close' : 'menu'} className="w-6 h-6" />
          </button>
        </div>
      </div>
      <nav id="mobile-nav-panel" hidden={!open} ref={menuRef} aria-label={ui.menu}>
        {links.map(({ href, label }) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
        ))}
      </nav>
    </header>
  );
};

export default Header;

import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import { trackPhoneCall } from '../utils/analytics';
import { telHref } from '../utils/contactLinks';
import LanguageToggle from './LanguageToggle.jsx';
import Icon from './Icon';
import { LogoFull, LogoMark } from './Logo';

const Header = ({ home = '', pathForTreatment }) => {
  const { lang, content } = useLanguage();
  const { ui, brand, contact, locations } = content;
  const clinic = locations.find((loc) => loc.type === 'clinic');
  const [open, setOpen] = useState(false);
  const headerRef = useRef(null);
  const menuRef = useRef(null);
  const toggleRef = useRef(null);

  const links = [
    { href: '#locations', label: ui.nav.locations },
    { href: home + '#about', label: ui.nav.about },
    { href: home + '#surgery', label: ui.nav.surgery },
    { href: '#contact', label: ui.nav.contact },
  ];

  const dismissMenu = () => {
    setOpen(false);
    toggleRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return undefined;
    const first = menuRef.current?.querySelector('a, button');
    if (first instanceof HTMLElement) first.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') dismissMenu();
    };
    // WebKit can blur a link with no relatedTarget before the X receives its
    // click. Dismiss on an actual outside target, never on that transient blur.
    const onOutside = (event) => {
      if (!headerRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onOutside, true);
    document.addEventListener('focusin', onOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onOutside, true);
      document.removeEventListener('focusin', onOutside);
    };
  }, [open]);

  return (
    <header className="site-header" ref={headerRef}>
      <a className="skip" href="#main">{ui.skip}</a>
      <div className="container-page masthead">
        <a href={home || '#main'} className="brand" onClick={() => setOpen(false)}>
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
          <LanguageToggle pathForTreatment={pathForTreatment} onChange={() => setOpen(false)} />
          <a href={telHref(contact)} onClick={trackPhoneCall} className="header-phone">
            <Icon name="phone" />
            <span className="sr-only">{ui.call}</span>
            <bdi dir="ltr">{contact.phoneDisplay}</bdi>
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="menu-button"
            onClick={open ? dismissMenu : () => setOpen(true)}
            data-close-label={home ? ui.closeMenu : undefined}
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

import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import AppointmentActions from './AppointmentActions';

export default function StickyCTA() {
  const { content } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById('hero-actions');
    const contact = document.getElementById('contact-actions');
    const header = document.querySelector('header');
    const update = () => {
      setVisible(
        window.innerWidth < 800 &&
        hero.getBoundingClientRect().bottom < header.offsetHeight &&
        contact.getBoundingClientRect().top > window.innerHeight
      );
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return visible && (
    <div className="quick" role="region" aria-label={content.ui.quickActions}>
      <AppointmentActions origin="quick" />
    </div>
  );
}

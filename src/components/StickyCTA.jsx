import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import AppointmentActions from './AppointmentActions';

export default function StickyCTA() {
  const { content, lang } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const locations = document.getElementById('locations');
    const contact = document.getElementById('contact-actions');
    // Keep both sets of directions and expandable maps clear of the fixed bar.
    const update = () => {
      setVisible(
        window.innerWidth < 800 &&
        locations.getBoundingClientRect().bottom < window.innerHeight - 110 &&
        contact.getBoundingClientRect().top > window.innerHeight
      );
    };
    const observer = window.ResizeObserver && new ResizeObserver(update);
    observer?.observe(locations);
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [lang]);

  return visible && (
    <div className="quick" role="region" aria-label={content.ui.quickActions}>
      <AppointmentActions origin="quick" />
    </div>
  );
}

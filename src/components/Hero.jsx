import React, { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import AppointmentActions from './AppointmentActions';
import Portrait from './Portrait';
import { getOpenStatus, formatTime } from '../utils/clinicHours';
import Icon from './Icon';

// null until mounted, so build-time HTML never contains a stale "open now".
const useNow = (intervalMs = 60000) => {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
};

const Hero = () => {
  const { lang, content } = useLanguage();
  const { hero, ui, hours, locations } = content;
  const clinic = locations.find((loc) => loc.type === 'clinic');
  const now = useNow();
  const status = now ? getOpenStatus(now, hours) : null;
  const statusText = status
    ? ui.status[status.state].replace('{time}', formatTime(status.state === 'open' ? status.close : status.open, lang))
    : '\u00a0';
  return (
    <section className="hero" aria-labelledby="doctor-name">
      <div className="container-page hero-grid">
        <div className="intro">
          <a href="#locations" className="city"><Icon name="map" />{clinic.address}</a>
          <h1 id="doctor-name">{hero.title}</h1>
          <p className="specialty">{hero.specialty}</p>
          <p className="visit-summary">{hero.services}</p>
          <p className="summary">{hero.intro}</p>
        </div>
        <Portrait hero={hero} />
        <div className="booking">
          <AppointmentActions origin="hero" />
          <a href="#surgery" className="guide-jump">
            <Icon name="book" />{hero.guides}<Icon name="chevron" />
          </a>
          <a href="#locations" className="schedule">
            <Icon name="clock" className="w-6 h-6" />
            <div>
              <strong>{ui.locations.hours}</strong>
              <span>{ui.locations.everyDay} <time dateTime={hours.open}>{formatTime(hours.open, lang)}</time> {ui.locations.to} <time dateTime={hours.close}>{formatTime(hours.close, lang)}</time></span>
              <small className={status?.state === 'open' ? 'is-open' : ''}>{statusText}</small>
            </div>
            <Icon name="chevron" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default Hero;

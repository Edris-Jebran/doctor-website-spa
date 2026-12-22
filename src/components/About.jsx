import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { formatTime } from '../utils/clinicHours';
import Icon from './Icon';

export default function About() {
  const { lang, content: { ui, about, hours, whatToBring } } = useLanguage();
  return (
    <section id="about" aria-labelledby="about-title">
      <h2 id="about-title">{ui.about.title}</h2>
      <h3 className="mt-5">{ui.about.treats}</h3>
      <p>{about.bio}</p>
      <p className="mt-3">{about.languages}</p>
      <h3 className="mt-5">{ui.about.visit}</h3>
      <p>{about.visit} {about.schedule
        .replace('{open}', formatTime(hours.open, lang))
        .replace('{close}', formatTime(hours.close, lang))}</p>
      <a className="text-link" href="#locations"><Icon name="route" />{ui.nav.locations}</a>
      <details>
        <summary>{ui.locations.whatToBring}<Icon name="chevron" /></summary>
        <ul className="list-disc ps-6">
          {whatToBring.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </details>
    </section>
  );
}

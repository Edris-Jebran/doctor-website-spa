import React from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function Consultations() {
  const { content } = useLanguage();
  return (
    <section aria-labelledby="visits-title">
      <h2 id="visits-title">{content.ui.consultations.title}</h2>
      <h3 className="mt-5">{content.ui.consultations.question}</h3>
      <p>{content.ui.consultations.answer}</p>
      <ul>
        {content.consultations.map(({ id, name, plain }) => (
          <li key={id} className="mt-5">
            <h3>{name}</h3>
            <p className="text-steel">{plain}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

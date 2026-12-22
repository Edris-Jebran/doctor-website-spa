import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { trackWhatsAppClick } from '../utils/analytics';
import { whatsappHref } from '../utils/contactLinks';
import { localDigits } from '../utils/numbers';
import Icon from './Icon';
import { treatmentPath } from '../seo/treatmentPaths';

export default function Procedures() {
  const { lang, content } = useLanguage();
  const { regions, procedures, contact, ui } = content;
  const t = ui.procedures;
  const [active, setActive] = useState(null);
  const [open, setOpen] = useState(null);
  const shown = active ? procedures.filter((p) => p.regions.includes(active)) : procedures;
  const count = shown.length === 1 ? t.one :
    t.count.replace('{n}', localDigits(shown.length, lang));

  return (
    <section id="surgery" className="section bg-muted" aria-labelledby="surgery-title">
      <div className="container-page">
        <h2 id="surgery-title">{t.title}</h2>
        <p className="mt-2">{t.where}</p>
        <p className="mt-2">{contact.emergencyNote}</p>
        <p className="filter-help mt-2 text-steel">{t.intro}</p>
        <div className="filters" role="group" aria-label={t.filterLabel}>
          {[{ id: null, label: t.all }, ...regions].map(({ id, label }) => (
            <button
              type="button"
              key={id ?? 'all'}
              aria-pressed={active === id}
              onClick={() => {
                setActive(id === active ? null : id);
                setOpen(null);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="result-count" role="status">{count}</p>
        <div className="specialties">
          {['orthopedic', 'general'].map((specialty) => {
            const group = shown.filter((p) => p.specialty === specialty);
            if (!group.length) return null;
            return (
              <div key={specialty}>
                <h3 id={`group-${specialty}`}>{t[specialty]}</h3>
                <ul aria-labelledby={`group-${specialty}`}>
                  {group.map((p) => {
                    const isOpen = open === p.id;
                    return (
                      <li key={p.id}>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={`op-${p.id}`}
                          onClick={() => setOpen(isOpen ? null : p.id)}
                        >
                          {p.name}
                          <Icon name={isOpen ? 'minus' : 'plus'} />
                        </button>
                        <div id={`op-${p.id}`} hidden={!isOpen}>
                          <p>{p.plain}</p>
                          <a className="guide-link" href={treatmentPath(lang, p.id)} rel="noreferrer">
                            {t.guide}<span className="sr-only"> {p.name}</span>
                            <Icon name="chevron" />
                          </a>
                          {isOpen && (
                            <a
                              href={whatsappHref(contact)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={trackWhatsAppClick}
                            >
                              <Icon name="whatsapp" />{ui.whatsappLong}
                            </a>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

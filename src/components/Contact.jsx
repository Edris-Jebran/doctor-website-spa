import React from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import AppointmentActions from './AppointmentActions';
import useCopy from '../utils/useCopy';
import Icon from './Icon';

const Contact = () => {
  const { content } = useLanguage();
  const { contact, ui } = content;
  const t = ui.contact;
  const [copyStatus, copy] = useCopy();

  return (
    <section id="contact" className="section on-dark bg-primary text-white" aria-labelledby="contact-title">
      <div className="container-page contact-grid">
        <div>
          <h2 id="contact-title" className="text-white">
            {t.title}
          </h2>
          <p className="mt-3 max-w-measure text-white/85">{t.intro}</p>

          <p className="mt-3 text-white/85">{contact.abroadNote}</p>
        </div>
        <div>
          <AppointmentActions origin="contact" />

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="ltr-number text-xl font-bold text-white">{contact.phoneDisplay}</span>
            <button
              type="button"
              onClick={() => copy(contact.phoneDisplay)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md px-3 text-accent hover:underline underline-offset-4"
            >
              <Icon name={copyStatus === 'copied' ? 'check' : 'copy'} className="w-4 h-4" />
              <span>{t.copyPhone}</span>
            </button>
            <span aria-live="polite" className="text-sm text-white/80">
              {copyStatus === 'copied' && ui.copied}
              {copyStatus === 'failed' && ui.copyFailed}
            </span>
          </div>
        </div>
        <p className="emergency">{contact.emergencyNote}</p>
      </div>
    </section>
  );
};

export default Contact;

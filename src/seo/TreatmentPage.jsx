// Build-time only. The guide body, sources and metadata never enter the home JS bundle.
import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Icon from '../components/Icon';
import Portrait from '../components/Portrait';
import AppointmentActions from '../components/AppointmentActions';
import { LanguageProvider } from '../context/LanguageContext';
import content from '../data/siteContent.json';
import labels from '../data/guideUI.json';
import treatments from '../data/treatments.json';
import sources from '../data/medicalSources.json';
import { formatTime } from '../utils/clinicHours';
import { pathForLang } from './languages';
import { treatmentPath } from './treatmentPaths';

export default function TreatmentPage({ lang, id }) {
  const { procedures, brand, hero, locations, ui, hours } = content[lang];
  const local = labels[lang];
  const guide = treatments[id];
  const copy = guide[lang];
  const procedure = (key) => procedures.find((item) => item.id === key);
  const current = procedure(id);
  const home = pathForLang(lang);
  const clinic = locations.find((item) => item.type === 'clinic');
  const hospital = locations.find((item) => item.type === 'hospital');
  const notice = (
    <div className="guide-alert">
      <strong>{local[guide.notice]}</strong>
      <p>{local.now}</p>
    </div>
  );

  return (
    <LanguageProvider initialLang={lang}>
      <Header home={home} pathForTreatment={(key) => treatmentPath(key, id)} />
      <main id="main" tabIndex={-1} className="guide">
        <article>
          <div className="guide-intro">
            <div className="container-page">
              <nav className="crumbs" aria-label={local.nav}>
                <a href={home}>{local.home}</a><Icon name="chevron" />
                <a href={home + '#surgery'}>{ui.nav.surgery}</a><Icon name="chevron" />
                <span>{ui.procedures[current.specialty]}</span>
              </nav>
              <h1>{current.name}</h1>
              <p>{copy.answer}</p>
              {guide.notice !== 'general' && notice}
              <a className="text-link" href="#locations">
                <Icon name="map" />
                <span>{local.booking} <span className="guide-place">{local.location}</span></span>
              </a>
            </div>
          </div>
          <div className="container-page guide-grid">
            <div className="guide-body">
              <section>
                <h2>{local.assessment}</h2>
                <p>{copy.assessment}</p>
                <p>{copy.discuss}</p>
              </section>
              <section>
                <h2>{local.ask}</h2>
                <ul className="questions">
                  {copy.questions.map((q) => <li key={q}>{q}</li>)}
                </ul>
              </section>
              <p className="guide-note">{local.disclaimer}</p>
              {guide.notice === 'general' && notice}
            </div>
            <aside id="locations" tabIndex={-1} aria-labelledby="visit-title">
              <div className="guide-doctor">
                <Portrait hero={hero} />
                <div>
                  <p>{local.location}</p>
                  <h2 id="visit-title">{brand.full}</h2>
                  <p>{hero.specialty}</p>
                </div>
              </div>
              <div className="guide-visit">
                <h3>{clinic.name}</h3>
                <p>{clinic.address}</p>
                <p className="guide-hours">
                  {ui.locations.everyDay} <time dateTime={hours.open}>{formatTime(hours.open, lang)}</time>
                  {' '}{ui.locations.to} <time dateTime={hours.close}>{formatTime(hours.close, lang)}</time>
                </p>
                <p>{local.consult} {clinic.detail}</p>
                <div id="contact">
                  <p>{local.clinic}</p>
                  <AppointmentActions origin="guide" />
                </div>
                <h3>{local.hospital}</h3>
                <p>{local.planned}</p>
                <p className="guide-note">{hospital.approximatePinNote}</p>
                <a className="text-link" href={home + '#locations'} rel="noreferrer">
                  <Icon name="route" />{local.direction}
                </a>
              </div>
            </aside>
            <div className="more-reading">
              <section>
                <h2>{local.related}</h2>
                <ul>
                  {guide.related.map((key) => (
                    <li key={key}>
                      <a href={treatmentPath(lang, key)} className="guide-link">
                        {procedure(key).name} <Icon name="chevron" />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="guide-sources">
                <h2>{local.sources}</h2>
                <ul>
                  {guide.sources.map((key) => (
                    <li key={key}>
                      <a lang="en" dir="ltr" href={sources[key].url} rel="noreferrer noopener">
                        {sources[key].label}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </LanguageProvider>
  );
}

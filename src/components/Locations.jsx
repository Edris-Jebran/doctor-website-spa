import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { telHref } from '../utils/contactLinks';
import { trackMapInteraction, trackPhoneCall } from '../utils/analytics';
import { formatTime } from '../utils/clinicHours';
import useCopy from '../utils/useCopy';
import ShareClinic from './ShareClinic';
import Icon from './Icon';

function Location({ loc }) {
  const { lang, content: { ui, hours, contact } } = useLanguage();
  const t = ui.locations;
  const [copyStatus, copy] = useCopy();
  const [showMap, setShowMap] = useState(false);
  const clinic = loc.type === 'clinic';
  const point = `${loc.coords.lat},${loc.coords.lng}`;
  const id = `place-${loc.type}`;
  const mapDescription = loc.approximatePinNote ? `${id} ${id}-notice` : id;

  return (
    <article aria-labelledby={id}>
      <div className="place-heading">
        <Icon name={loc.type} className="place-icon" />
        <div>
          <p>{loc.note}</p>
          <h3 id={id}>{loc.name}</h3>
        </div>
      </div>
      <p className="address">{loc.address}</p>
      {loc.detail && <p className="text-steel">{loc.detail}</p>}
      {clinic && (
        <div className="clinic-details">
          <p className="hours">
            <Icon name="clock" />
            {t.everyDay} <time dateTime={hours.open}>{formatTime(hours.open, lang)}</time> {t.to} <time dateTime={hours.close}>{formatTime(hours.close, lang)}</time>
          </p>
          <a href={telHref(contact)} onClick={trackPhoneCall} className="text-link">
            <Icon name="phone" />
            <bdi dir="ltr">{contact.phoneDisplay}</bdi>
          </a>
          <ShareClinic key={lang} clinic={loc} />
        </div>
      )}
      {loc.approximatePinNote && (
        <p id={id + '-notice'} className="text-steel">{loc.approximatePinNote}</p>
      )}
      <div className="place-actions">
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${point}`}
          aria-describedby={mapDescription}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackMapInteraction(clinic ? 'locations_directions' : 'hospital_directions')}
        >
          <Icon name="route" />{t.directions}
        </a>
        <button type="button" aria-describedby={id} onClick={() => copy(loc.address)}>
          <Icon name={copyStatus === 'copied' ? 'check' : 'copy'} />
          {t.copyAddress}
        </button>
        <button
          type="button"
          aria-describedby={mapDescription}
          aria-expanded={showMap}
          aria-controls={id + '-map'}
          onClick={() => {
            if (!showMap) trackMapInteraction('locations_tap_load_map');
            setShowMap(!showMap);
          }}
        >
          <Icon name="map" />{showMap ? t.hideMap : t.showMap}
        </button>
      </div>
      <p role="status">
        {copyStatus === 'copied' && ui.copied}
        {copyStatus === 'failed' && ui.copyFailed}
      </p>
      <div id={id + '-map'}>
        {showMap && (
          <iframe
            aria-describedby={mapDescription}
            title={t.mapOf.replace('{name}', loc.name)}
            src={`https://www.google.com/maps?q=${point}&z=16&hl=${lang}&output=embed`}
            className="mt-3 w-full h-64 border-0"
            referrerPolicy="no-referrer"
          />
        )}
      </div>
    </article>
  );
}

export default function Locations() {
  const { content: { locations, ui } } = useLanguage();
  return (
    <section id="locations" className="container-page section" aria-labelledby="locations-title">
      <h2 id="locations-title">{ui.locations.title}</h2>
      <div className="places">
        {locations.map((loc) => <Location key={loc.type} loc={loc} />)}
      </div>
    </section>
  );
}

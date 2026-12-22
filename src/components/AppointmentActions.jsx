import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { trackAppointmentClick, trackPhoneCall, trackWhatsAppClick } from '../utils/analytics';
import { telHref, whatsappHref } from '../utils/contactLinks';
import Icon from './Icon';

export default function AppointmentActions({ origin }) {
  const { content: { contact, ui } } = useLanguage();
  return (
    <div className="appointment-actions" id={origin + '-actions'}>
      <a
        href={whatsappHref(contact, contact.whatsappMessage)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={origin === 'hero' ? () => trackAppointmentClick('hero_whatsapp') : trackWhatsAppClick}
        className="btn btn-primary"
      >
        <Icon name="whatsapp" className="w-6 h-6" />
        <span className="wide-label">{ui.whatsappLong}</span>
        <span className="compact-label">{ui.whatsappShort}</span>
      </a>
      <a href={telHref(contact)} onClick={trackPhoneCall} className="btn btn-secondary">
        <Icon name="phone" />
        <span>{ui.call}</span>
        {origin === 'hero' && <bdi dir="ltr">{contact.phoneDisplay}</bdi>}
      </a>
    </div>
  );
}

import { SITE_URL } from '../seo/pageMeta';

const GA_TRACKING_ID = 'G-PREHWT9P6B';
const pages = new Set(['/', '/en/']);
const sections = new Set(['', '#main', '#locations', '#about', '#surgery', '#contact']);

// Never pass through an arbitrary path, campaign string, fragment or referrer.
export function analyticsPage({ hostname, pathname, search, hash }) {
  if (hostname !== 'drjebran.com' && hostname !== 'www.drjebran.com') return null;
  if (!pages.has(pathname) || search || !sections.has(hash)) return null;
  return {
    page_location: SITE_URL + pathname,
    page_path: pathname,
    page_referrer: '',
    ignore_referrer: true,
  };
}

function gtag() {
  window.dataLayer.push(arguments);
}

let started = false;

function event(name, category, label) {
  if (!started) return;
  const page = analyticsPage(window.location);
  if (page) gtag('event', name, { ...page, event_category: category, event_label: label });
}

export const trackPhoneCall = () => event('phone_call', 'engagement', 'clinic_phone');
export const trackEmailClick = () => event('email_click', 'engagement', 'clinic_email');
export const trackWhatsAppClick = () => event('whatsapp_click', 'engagement', 'whatsapp_contact');
export const trackMapInteraction = (action) => event('map_interaction', 'engagement', action);
export const trackLanguageChange = (language) => event('language_change', 'user_preference', language);
export const trackAppointmentClick = () => event('appointment_click', 'conversion', 'hero_whatsapp');

export function initializeAnalytics() {
  if (!analyticsPage(window.location)) return undefined;

  const triggers = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
  const cleanup = () => {
    clearTimeout(timer);
    triggers.forEach((type) => window.removeEventListener(type, load));
  };
  const load = () => {
    cleanup();
    const page = analyticsPage(window.location);
    if (!page || started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    gtag('js', new Date());
    gtag('config', GA_TRACKING_ID, {
      ...page,
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    gtag('event', 'page_view', page);
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`;
    document.head.appendChild(script);
  };
  const timer = setTimeout(load, 3500);
  triggers.forEach((type) => window.addEventListener(type, load, { passive: true }));
  return cleanup;
}

// Browser support for ps-AF number formatting differs from Node's ICU data.
// Render the same digits in static HTML and during browser hydration.
const digits = '۰۱۲۳۴۵۶۷۸۹';
export const localDigits = (value, lang) =>
  lang === 'en' ? String(value) : String(value).replace(/\d/g, (digit) => digits[digit]);

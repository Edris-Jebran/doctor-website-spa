/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#09253C', // logo navy: brand, buttons, dark bands
        lapis: '#09253C', // links and focus on light (same navy)
        ink: '#041A2E', // body text
        steel: '#4F5A73', // secondary text
        muted: '#EFF8FC', // tinted section background
        accent: '#2FD6E0', // logo teal, brightened: buttons and marks on navy
        accentInk: '#00697C', // logo teal for text and marks on white (AA)
      },
      fontFamily: {
        sans: ['Vazirmatn', 'system-ui', 'sans-serif'],
        arabic: ['Vazirmatn', 'Tahoma', 'sans-serif'],
      },
      fontSize: {
        sm: '0.875rem',
        base: '1rem',
        lg: '1.25rem',
        xl: '1.5625rem',
        '2xl': '1.9375rem',
        '3xl': '2.4375rem',
      },
      maxWidth: {
        measure: '70ch',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};

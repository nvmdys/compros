/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        body: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      colors: {
        // Brand accent — Garuda Farm red replaces Apple's Action Blue
        accent: {
          DEFAULT: '#D32F2F',
          hover: '#B71C1C',
          light: '#EF5350',
          'on-dark': '#FF6659',
        },
        // Surface palette (Apple-style)
        canvas: {
          DEFAULT: '#ffffff',
          parchment: '#f5f5f7',
        },
        surface: {
          pearl: '#fafafc',
          'tile-1': '#1d1d1f',
          'tile-2': '#2a2a2c',
          'tile-3': '#252527',
          black: '#000000',
          chip: '#d2d2d7',
        },
        // Text ink
        ink: {
          DEFAULT: '#1d1d1f',
          muted80: '#333333',
          muted48: '#6e6e73',
        },
        // Hairlines & borders
        hairline: {
          DEFAULT: '#d2d2d7',
          soft: '#f0f0f0',
        },
      },
      fontSize: {
        'hero-display': ['56px', { lineHeight: '1.07', letterSpacing: '-0.03em', fontWeight: '600' }],
        'display-lg': ['40px', { lineHeight: '1.1', letterSpacing: '-0.01em', fontWeight: '600' }],
        'display-md': ['34px', { lineHeight: '1.12', letterSpacing: '-0.01em', fontWeight: '600' }],
        'lead': ['28px', { lineHeight: '1.14', letterSpacing: '0.007em', fontWeight: '400' }],
        'lead-airy': ['24px', { lineHeight: '1.5', letterSpacing: '0', fontWeight: '300' }],
        'tagline': ['21px', { lineHeight: '1.19', letterSpacing: '0.011em', fontWeight: '600' }],
        'body-strong': ['17px', { lineHeight: '1.24', letterSpacing: '-0.022em', fontWeight: '600' }],
        'body-apple': ['17px', { lineHeight: '1.47', letterSpacing: '-0.022em', fontWeight: '400' }],
        'caption-apple': ['14px', { lineHeight: '1.43', letterSpacing: '-0.016em', fontWeight: '400' }],
        'caption-strong': ['14px', { lineHeight: '1.29', letterSpacing: '-0.016em', fontWeight: '600' }],
        'fine-print': ['12px', { lineHeight: '1.33', letterSpacing: '-0.01em', fontWeight: '400' }],
        'nav-link': ['12px', { lineHeight: '1.0', letterSpacing: '-0.01em', fontWeight: '400' }],
      },
      borderRadius: {
        'apple-xs': '5px',
        'apple-sm': '8px',
        'apple-md': '11px',
        'apple-lg': '18px',
        'pill': '9999px',
      },
      spacing: {
        'section': '80px',
      },
      boxShadow: {
        'product': '3px 5px 30px rgba(0, 0, 0, 0.22)',
      },
      maxWidth: {
        'content': '980px',
        'grid': '1440px',
      },
    },
  },
  plugins: [],
};

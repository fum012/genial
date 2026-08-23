/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Acento de marca GENIAL: negro/grafito monocromo (siguiendo el logo).
        genial: {
          50: '#f6f6f7',
          100: '#ededee',
          200: '#d9dadc',
          300: '#b4b6ba',
          400: '#85888e',
          500: '#5b5e65',
          600: '#1b1d22',
          700: '#111317',
          800: '#0b0c0f',
          900: '#070809',
          950: '#000000',
        },
        ink: {
          50: '#f6f7f9',
          100: '#eceef2',
          200: '#d4d9e1',
          300: '#aeb7c6',
          400: '#8290a5',
          500: '#63718a',
          600: '#4e5a71',
          700: '#40495c',
          800: '#373e4e',
          900: '#1c2230',
          950: '#11151e',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Avenir', 'Helvetica', 'Arial', 'sans-serif'],
        display: ['"Archivo"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(17,21,30,0.08), 0 8px 24px -12px rgba(17,21,30,0.2)',
      },
    },
  },
  plugins: [],
};

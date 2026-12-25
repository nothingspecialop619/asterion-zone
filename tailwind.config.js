/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        void: '#070B12',
        slatecard: '#0F1724',
        edge: '#22314A',
        cyanfx: '#22D3EE',
        amberfx: '#F59E0B',
        crimsonfx: '#F43F5E',
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Orbitron"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        cyan: '0 0 28px rgba(34, 211, 238, 0.25)',
        amber: '0 0 28px rgba(245, 158, 11, 0.28)',
      },
    },
  },
  plugins: [],
};

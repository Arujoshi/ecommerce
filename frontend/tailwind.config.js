/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        pastel: {
          lavender: '#EDE9FE',
          sky: '#E0F2FE',
          mint: '#D1FAE5',
          peach: '#FFEDD5',
          rose: '#FCE7F3',
        },
      },
      boxShadow: {
        glass: '0 8px 32px rgba(139, 92, 246, 0.10)',
        'glass-lg': '0 16px 48px rgba(139, 92, 246, 0.16)',
      },
    },
  },
  plugins: [],
}

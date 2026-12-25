export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        maroon: { DEFAULT: '#5b0f1a', dark: '#3a0910', light: '#7d1a2a' },
        gold: { DEFAULT: '#c9a227', light: '#ecd079', dark: '#97790f' },
        saffron: { DEFAULT: '#ff9933', dark: '#e07b12' },
        cream: { DEFAULT: '#fff7e6', dark: '#f6e7c4' },
      },
      fontFamily: {
        display: ['"Cinzel"', '"Noto Serif Tamil"', 'serif'],
        serif: ['"Playfair Display"', '"Noto Serif Tamil"', 'serif'],
        sans: ['"Poppins"', '"Noto Sans Tamil"', 'system-ui', 'sans-serif'],
      },
      boxShadow: { gold: '0 10px 30px -10px rgba(201,162,39,.55)', temple: '0 20px 50px -20px rgba(91,15,26,.45)' },
    },
  },
  plugins: [],
};

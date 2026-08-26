export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        resort: {
          50: '#fbf8f3',
          100: '#f5efe4',
          200: '#eadbc6',
          300: '#dec2a2',
          400: '#cfa37c',
          500: '#b88155',
          600: '#9e6741',
          700: '#804e33',
          800: '#673f2c',
          900: '#543426',
        },
        forest: {
          500: '#2b533e',
          600: '#234433',
          700: '#1b3528',
          800: '#13281e',
        }
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}

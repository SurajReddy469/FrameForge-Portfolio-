import type { Config } from 'tailwindcss';
export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: '#24382B',
        clay: '#C65D36',
        sun: '#E9B949',
        sand: '#F5EFDF',
        beige: '#D8C7A6',
        ink: '#26251F',
      },
      fontFamily: {
        display: ['Fraunces Variable', 'Georgia', 'serif'],
        sans: ['Manrope Variable', 'sans-serif'],
      },
    },
  },
} satisfies Config;

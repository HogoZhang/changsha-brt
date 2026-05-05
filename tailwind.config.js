/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        'tech-blue': '#00ffff',
        'tech-dark': '#0a192f',
        'tech-darker': '#050d1a',
        'tech-light': '#1a3a5c',
        'tech-glow': 'rgba(0, 255, 255, 0.3)'
      },
      boxShadow: {
        'glow': '0 0 10px rgba(0, 255, 255, 0.3), 0 0 20px rgba(0, 255, 255, 0.1)',
        'glow-sm': '0 0 5px rgba(0, 255, 255, 0.3)',
        'glow-lg': '0 0 20px rgba(0, 255, 255, 0.5), 0 0 40px rgba(0, 255, 255, 0.2)'
      }
    }
  },
  plugins: []
}

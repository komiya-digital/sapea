/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sapea: {
          green: {
            deep: '#004429',      // Deep brand anchor
            primary: '#0B5D3B',   // Vert SAPÉA officiel
            light: '#8AD4A8',     // Pastel highlights
            surface: '#EBF7F0',   // Light green background badge
          },
          orange: {
            DEFAULT: '#F7931E',   // Orange Énergie
            dark: '#8D4F00',      // Secondary deep
            container: '#FE9824',
            light: '#FFF4E8',
          },
          teal: {
            DEFAULT: '#16A085',   // Vert Frais (Styliste IA)
            dark: '#005C4B',
            light: '#E2F7F2',
          },
          charcoal: {
            DEFAULT: '#1F1F1F',   // Corps de texte contrasté
            muted: '#404942',     // Textes secondaires
            light: '#707A72',     // Bordures / outlines
          },
          cream: {
            DEFAULT: '#F8F6F1',   // Surface principale chaude
            light: '#FCF9F8',
            dim: '#DCD9D9',
          },
          wave: {
            blue: '#1BA4F5',      // Wave Mobile Money badge
            bg: '#EAF6FF',
          }
        },
      },
      fontFamily: {
        heading: ['Montserrat', 'sans-serif'],
        body: ['Open Sans', 'sans-serif'],
      },
      borderRadius: {
        'sapea': '0.5rem',     // 8px - standard composants SAPÉA
        'sapea-card': '1rem',  // 16px - cartes produits et boutiques
        'sapea-pill': '9999px',
      },
      boxShadow: {
        'sapea-card': '0px 2px 8px rgba(31, 31, 31, 0.06)',
        'sapea-float': '0px 4px 16px rgba(31, 31, 31, 0.10)',
        'sapea-modal': '0px -4px 20px rgba(11, 93, 59, 0.08)',
      },
    },
  },
  plugins: [],
}

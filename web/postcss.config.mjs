// Tailwind arma los estilos de la página. Va por PostCSS, que leen tanto Turbopack (Vercel y npm run dev)
// como webpack (Hostinger pide `next build --webpack` desde Next.js 16.3.3). Con el cargador propio de
// Turbopack, armada con webpack la página salía sin estilos.
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;

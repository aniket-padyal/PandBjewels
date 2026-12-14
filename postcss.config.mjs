// Tailwind CSS v4 runs through PostCSS in Next.js (replaces the old @tailwindcss/vite plugin)
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;

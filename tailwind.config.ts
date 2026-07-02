import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: { extend: { colors: { brand: { 50:'#eef7ff',100:'#d8edff',500:'#2485ff',600:'#1668df',700:'#124fb0' } } } },
  plugins: []
};
export default config;

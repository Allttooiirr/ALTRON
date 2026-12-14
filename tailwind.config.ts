import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: { colors: { void: "#070a10", panel: "#0d1420", cyan: "#69e4f5" } } },
  plugins: []
};
export default config;

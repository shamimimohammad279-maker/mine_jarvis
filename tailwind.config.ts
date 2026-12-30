import type { Config } from "tailwindcss";
const config: Config = { content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"], theme: { extend: { colors: { ink: "#090B12", panel: "#111522", line: "#252B3A", violet: "#8B7CFF", cyan: "#58D6E8" }, boxShadow: { glow: "0 0 40px rgba(139,124,255,.16)" } } }, plugins: [] };
export default config;
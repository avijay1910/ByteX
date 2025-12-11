import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: "#00f3ff", // Neon Blue
                    hover: "#00c2cc",
                    foreground: "#000000",
                },
                background: "#0a0a0a", // Very dark
                surface: "#1a1a1a", // Slightly lighter
                border: "#333333",
                text: {
                    primary: "#ffffff",
                    secondary: "#a1a1aa",
                }
            },
            fontFamily: {
                sans: ['var(--font-inter)', 'sans-serif'],
                mono: ['var(--font-roboto-mono)', 'monospace'],
            },
            backgroundImage: {
                'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
                'hero-glow': 'conic-gradient(from 180deg at 50% 50%, #00f3ff33 0deg, #0a0a0a 360deg)',
            },
        },
    },
    plugins: [],
};
export default config;

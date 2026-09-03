import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#ff5722",
          dark: "#c41c00",
          light: "#ffd8cc",
        },
      },
    },
  },
  plugins: [],
};

export default config;

import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Arial", "Tahoma", "sans-serif"]
      },
      colors: {
        ink: "#172321",
        muted: "#72807b",
        brand: "#126b55",
        "brand-soft": "#e9f4ef",
        canvas: "#f5f7f5"
      }
    }
  },
  plugins: []
};

export default config;

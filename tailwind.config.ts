import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "Helvetica Neue",
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
      },
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: "hsl(var(--card))",
        "card-foreground": "hsl(var(--card-foreground))",
        popover: "hsl(var(--popover))",
        "popover-foreground": "hsl(var(--popover-foreground))",
        primary: "hsl(var(--primary))",
        "primary-foreground": "hsl(var(--primary-foreground))",
        secondary: "hsl(var(--secondary))",
        "secondary-foreground": "hsl(var(--secondary-foreground))",
        muted: "hsl(var(--muted))",
        "muted-foreground": "hsl(var(--muted-foreground))",
        accent: "hsl(var(--accent))",
        "accent-foreground": "hsl(var(--accent-foreground))",
        destructive: "hsl(var(--destructive))",
        "destructive-foreground": "hsl(var(--destructive-foreground))",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",

        /* Uber grays */
        "uber-black": "#000000",
        "uber-body": "#4b4b4b",
        "uber-muted": "#afafaf",
        "uber-chip": "#efefef",
        "uber-hover": "#e2e2e2",
        "uber-hover-light": "#f3f3f3",
      },
      borderRadius: {
        lg: "12px",    /* featured cards */
        md: "8px",     /* standard cards, inputs */
        sm: "6px",
        pill: "999px", /* all buttons, chips, nav */
      },
      boxShadow: {
        subtle: "0 4px 16px rgba(0, 0, 0, 0.12)",
        medium: "0 4px 16px rgba(0, 0, 0, 0.16)",
        float: "0 2px 8px rgba(0, 0, 0, 0.16)",
        pressed: "inset 0 0 0 999px rgba(0, 0, 0, 0.08)",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        shimmer: "shimmer 1.6s ease infinite",
        "fade-in": "fade-in 0.3s ease forwards",
      },
    },
  },
  plugins: [],
};

export default config;

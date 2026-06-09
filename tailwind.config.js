/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "on-primary-fixed": "#400010",
        "primary-fixed-dim": "#ffb2b9",
        "inverse-surface": "#30302f",
        "error": "#ba1a1a",
        "on-tertiary": "#ffffff",
        "surface-container-low": "#f6f3f1",
        "on-background": "#1b1c1b",
        "surface-container-high": "#eae8e6",
        "on-tertiary-fixed-variant": "#474746",
        "tertiary-container": "#2d2d2d",
        "primary-fixed": "#ffdadc",
        "secondary-fixed": "#ffdeae",
        "inverse-on-surface": "#f3f0ee",
        "surface-container-lowest": "#ffffff",
        "error-container": "#ffdad6",
        "surface-tint": "#9e3e4d",
        "surface-container-highest": "#e5e2e0",
        "tertiary-fixed": "#e5e2e1",
        "on-secondary-fixed": "#281900",
        "tertiary": "#181818",
        "on-secondary": "#ffffff",
        "on-primary": "#ffffff",
        "secondary": "#7f5700",
        "on-tertiary-fixed": "#1c1b1b",
        "primary": "#3a000d",
        "surface-bright": "#fcf9f7",
        "on-primary-fixed-variant": "#7f2736",
        "surface-dim": "#dcd9d8",
        "on-error-container": "#93000a",
        "on-tertiary-container": "#969494",
        "outline-variant": "#dbc0c1",
        "secondary-container": "#feb62f",
        "on-primary-container": "#e17280",
        "background": "#fcf9f7",
        "inverse-primary": "#ffb2b9",
        "on-surface": "#1b1c1b",
        "on-error": "#ffffff",
        "outline": "#887273",
        "on-secondary-container": "#6d4a00",
        "on-surface-variant": "#554243",
        "surface": "#fcf9f7",
        "surface-container": "#f0edeb",
        "on-secondary-fixed-variant": "#604100",
        "secondary-fixed-dim": "#ffba3e",
        "primary-container": "#5c0a1e",
        "surface-variant": "#e5e2e0",
        "tertiary-fixed-dim": "#c8c6c5"
      },
      borderRadius: {
        "DEFAULT": "0.25rem",
        "lg": "0.5rem",
        "xl": "0.75rem",
        "full": "9999px"
      },
      spacing: {
        "topbar_height": "64px",
        "stack_lg": "1.5rem",
        "stack_md": "1rem",
        "gutter": "1.5rem",
        "margin_mobile": "1rem",
        "margin_desktop": "2rem",
        "sidebar_width": "260px",
        "stack_sm": "0.5rem"
      },
      fontFamily: {
        "headline-lg": ["Inter", "sans-serif"],
        "headline-lg-mobile": ["Inter", "sans-serif"],
        "headline-xl": ["Inter", "sans-serif"],
        "label-sm-caps": ["Inter", "sans-serif"],
        "body-md": ["Inter", "sans-serif"],
        "body-lg": ["Inter", "sans-serif"],
        "headline-md": ["Inter", "sans-serif"]
      },
      fontSize: {
        "headline-xl": ["2rem", { lineHeight: "2.25rem", fontWeight: "800", letterSpacing: "-0.025em" }],
        "headline-lg": ["1.625rem", { lineHeight: "2rem", fontWeight: "800", letterSpacing: "-0.02em" }],
        "headline-md": ["1.125rem", { lineHeight: "1.5rem", fontWeight: "700" }],
        "body-lg": ["1rem", { lineHeight: "1.625rem" }],
        "body-md": ["0.875rem", { lineHeight: "1.375rem" }],
        "label-sm-caps": ["0.6875rem", { lineHeight: "1rem", fontWeight: "600", letterSpacing: "0.08em" }]
      }
    }
  },
  plugins: [],
}

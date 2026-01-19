/**
 * SocialPulse Brand Kit
 * Complete branding constants for the SMM Panel
 */

export const BRAND = {
  // Brand Name
  name: "SocialPulse",
  shortName: "SP",
  
  // Taglines
  taglines: {
    primary: "Amplify Your Social Impact",
    secondary: "Grow Smarter, Engage Faster",
    tertiary: "Power Your Social Success",
  },
  
  // Full Tagline Options (choose one)
  taglineOptions: [
    "Amplify Your Social Impact",
    "Grow Smarter, Engage Faster", 
    "Power Your Social Success",
  ],
  
  // Colors (HSL format for Tailwind compatibility)
  colors: {
    // Primary - Electric Blue
    primary: {
      hsl: "217 91% 60%",
      hex: "#0d6efd",
      rgb: "13, 110, 253",
    },
    // Secondary - Deep Navy
    secondary: {
      hsl: "220 70% 12%",
      hex: "#0a1628",
      rgb: "10, 22, 40",
    },
    // Accent - Vivid Cyan
    accent: {
      hsl: "188 100% 50%",
      hex: "#00d4ff",
      rgb: "0, 212, 255",
    },
    // Success - Emerald
    success: {
      hsl: "142 76% 45%",
      hex: "#22c55e",
      rgb: "34, 197, 94",
    },
    // Warning - Amber
    warning: {
      hsl: "38 95% 55%",
      hex: "#f59e0b",
      rgb: "245, 158, 11",
    },
    // Error - Rose
    error: {
      hsl: "0 84% 60%",
      hex: "#ef4444",
      rgb: "239, 68, 68",
    },
    // Background Light
    backgroundLight: {
      hsl: "220 20% 97%",
      hex: "#f5f7fa",
      rgb: "245, 247, 250",
    },
    // Background Dark
    backgroundDark: {
      hsl: "220 70% 8%",
      hex: "#060d1a",
      rgb: "6, 13, 26",
    },
  },
  
  // Typography
  fonts: {
    // Display/Headlines - Space Grotesk
    display: "'Space Grotesk', system-ui, sans-serif",
    // Body Text - Inter
    body: "'Inter', system-ui, sans-serif",
    // Monospace - For code/numbers
    mono: "'JetBrains Mono', 'Fira Code', monospace",
  },
  
  // Font Weights
  fontWeights: {
    light: 300,
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  
  // Gradients
  gradients: {
    primary: "linear-gradient(135deg, #0d6efd 0%, #00d4ff 100%)",
    hero: "linear-gradient(135deg, #0a1628 0%, #1e3a5f 50%, #0d6efd 100%)",
    card: "linear-gradient(145deg, rgba(13, 110, 253, 0.1) 0%, rgba(0, 212, 255, 0.05) 100%)",
    accent: "linear-gradient(90deg, #0d6efd 0%, #00d4ff 50%, #0d6efd 100%)",
  },
  
  // Shadows
  shadows: {
    sm: "0 2px 8px rgba(13, 110, 253, 0.08)",
    md: "0 4px 16px rgba(13, 110, 253, 0.12)",
    lg: "0 8px 32px rgba(13, 110, 253, 0.16)",
    glow: "0 0 40px rgba(13, 110, 253, 0.3)",
  },
  
  // Border Radius
  borderRadius: {
    sm: "0.5rem",
    md: "0.75rem",
    lg: "1rem",
    xl: "1.5rem",
    full: "9999px",
  },
  
  // Assets
  assets: {
    favicon: "/favicon.png",
    logoFull: "/src/assets/logo-full.png",
    logoIcon: "/src/assets/logo-icon.png",
  },
  
  // Social Links (customize as needed)
  social: {
    twitter: "",
    instagram: "",
    telegram: "",
    discord: "",
  },
  
  // SEO
  seo: {
    title: "SocialPulse - SMM Panel | Boost Your Social Growth",
    description: "SocialPulse is the #1 SMM Panel for social media marketing. Get real followers, likes, views & engagement at affordable prices.",
    keywords: "SMM Panel, social media marketing, buy followers, buy likes, instagram followers, youtube views",
  },
} as const;

// Export individual constants for convenience
export const BRAND_NAME = BRAND.name;
export const BRAND_TAGLINE = BRAND.taglines.primary;
export const BRAND_COLORS = BRAND.colors;
export const BRAND_FONTS = BRAND.fonts;

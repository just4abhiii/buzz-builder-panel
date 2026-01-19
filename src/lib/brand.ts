/**
 * DigitalFame Brand Kit
 * Complete branding constants for the SMM Panel
 */

export const BRAND = {
  // Brand Name
  name: "Digital Fame",
  shortName: "DF",
  
  // Website URL
  url: "https://digitalfame.store",
  
  // Taglines
  taglines: {
    primary: "Your Gateway to Social Success",
    secondary: "Real Growth, Real Results",
    tertiary: "Elevate Your Digital Presence",
  },
  
  // Full Tagline Options
  taglineOptions: [
    "Your Gateway to Social Success",
    "Real Growth, Real Results", 
    "Elevate Your Digital Presence",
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
  
  // Social Links
  social: {
    twitter: "",
    instagram: "",
    telegram: "",
    discord: "",
    email: "support@digitalfame.store",
  },
  
  // SEO
  seo: {
    title: "Digital Fame - #1 SMM Panel for Social Media Growth",
    description: "Digital Fame is the most trusted SMM panel offering real Instagram followers, YouTube views, TikTok likes & more. Affordable prices, instant delivery, 24/7 support.",
    keywords: "SMM Panel, buy Instagram followers, buy YouTube views, TikTok likes, social media marketing, Instagram likes, YouTube subscribers, Twitter followers, real followers, cheap SMM panel, digital fame",
    ogTitle: "Digital Fame - Grow Your Social Media Presence",
    ogDescription: "Get real followers, likes, views & engagement. Trusted by thousands. Start growing today with Digital Fame!",
  },
  
  // Contact
  contact: {
    email: "support@digitalfame.store",
    responseTime: "24 hours",
  },
} as const;

// Export individual constants for convenience
export const BRAND_NAME = BRAND.name;
export const BRAND_TAGLINE = BRAND.taglines.primary;
export const BRAND_COLORS = BRAND.colors;
export const BRAND_FONTS = BRAND.fonts;
export const BRAND_URL = BRAND.url;

/**
 * RussianSMMPanel Brand Kit
 * Snow & Vodka — pure white + bold Russian red + jet black
 */

export const BRAND = {
  name: "RussianSMMPanel",
  shortName: "RSP",

  url: "https://russiansmmpanel.com",

  taglines: {
    primary: "Unrivaled Social Power",
    secondary: "Industrial-Grade SMM",
    tertiary: "Engineered for Growth",
  },

  taglineOptions: [
    "Unrivaled Social Power",
    "Industrial-Grade SMM",
    "Engineered for Growth",
  ],

  // Snow & Vodka palette
  colors: {
    primary: { hsl: "4 75% 48%", hex: "#d52b1e", rgb: "213, 43, 30" },     // Russian red
    secondary: { hsl: "0 0% 4%", hex: "#0a0a0a", rgb: "10, 10, 10" },       // Jet ink
    accent: { hsl: "4 75% 48%", hex: "#d52b1e", rgb: "213, 43, 30" },
    success: { hsl: "142 70% 40%", hex: "#1fa256", rgb: "31, 162, 86" },
    warning: { hsl: "38 95% 50%", hex: "#f59e0b", rgb: "245, 158, 11" },
    error: { hsl: "4 75% 48%", hex: "#d52b1e", rgb: "213, 43, 30" },
    backgroundLight: { hsl: "220 14% 98%", hex: "#fafbfc", rgb: "250, 251, 252" },
    backgroundDark: { hsl: "0 0% 4%", hex: "#0a0a0a", rgb: "10, 10, 10" },
    fog: { hsl: "214 19% 93%", hex: "#e8ecf1", rgb: "232, 236, 241" },
  },

  fonts: {
    display: "'Bebas Neue', Impact, system-ui, sans-serif",
    body: "'Barlow', system-ui, sans-serif",
    mono: "'JetBrains Mono', 'Fira Code', monospace",
  },

  fontWeights: {
    light: 300,
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },

  gradients: {
    primary: "linear-gradient(135deg, #d52b1e 0%, #a8231a 100%)",
    hero: "linear-gradient(180deg, #fafbfc 0%, #e8ecf1 100%)",
    card: "linear-gradient(145deg, rgba(213, 43, 30, 0.08) 0%, rgba(10, 10, 10, 0.02) 100%)",
    accent: "linear-gradient(90deg, #d52b1e 0%, #0a0a0a 100%)",
  },

  shadows: {
    sm: "0 2px 6px rgba(10, 10, 10, 0.06)",
    md: "0 4px 12px rgba(10, 10, 10, 0.08)",
    lg: "0 8px 24px rgba(10, 10, 10, 0.10)",
    glow: "4px 4px 0 #0a0a0a",
  },

  borderRadius: {
    sm: "0.125rem",
    md: "0.25rem",
    lg: "0.5rem",
    xl: "0.75rem",
    full: "9999px",
  },

  assets: {
    favicon: "/favicon.png",
    logoFull: "/src/assets/logo-full.png",
    logoIcon: "/src/assets/logo-icon.png",
  },

  social: {
    twitter: "",
    instagram: "",
    telegram: "",
    discord: "",
    email: "support@russiansmmpanel.com",
  },

  seo: {
    title: "RussianSMMPanel — Unrivaled Social Power",
    description: "RussianSMMPanel delivers industrial-grade SMM services: real Instagram, YouTube, TikTok, Telegram & VK growth. Instant delivery, drip-feed, 24/7 support.",
    keywords: "Russian SMM panel, SMM panel, buy Instagram followers, YouTube views, TikTok likes, Telegram members, VK growth, drip-feed, social media marketing",
    ogTitle: "RussianSMMPanel — Industrial-Grade Social Growth",
    ogDescription: "Real engagement, instant delivery, precision drip-feed. Built for creators, resellers, and agencies.",
  },

  contact: {
    email: "support@russiansmmpanel.com",
    responseTime: "24 hours",
  },
} as const;

export const BRAND_NAME = BRAND.name;
export const BRAND_TAGLINE = BRAND.taglines.primary;
export const BRAND_COLORS = BRAND.colors;
export const BRAND_FONTS = BRAND.fonts;
export const BRAND_URL = BRAND.url;

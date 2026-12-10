export type NavVariant = "bar" | "glass" | "center" | "chunky";
export type HeroVariant = "split" | "center" | "stack";
export type DashVariant = "sidebar" | "topnav" | "blocks" | "tabbar";

export interface PanelTheme {
  slug: string;
  label: string;
  fonts: { display: string; body: string; href: string };
  vars: Record<string, string>;
  nav: NavVariant;
  hero: HeroVariant;
  dash: DashVariant;
  card: string;
  heroBg: string;
}

export interface ThemeSettings {
  brandName: string;
  logoUrl: string;
  primary: string;
  accent: string;
  headline: string;
  subtext: string;
  whatsapp: string;
  telegram: string;
  language: "en" | "hi";
}

const gf = (q: string) => `https://fonts.googleapis.com/css2?${q}&display=swap`;

interface Palette {
  bg: string; fg: string; card: string; primary: string; primaryFg: string; accent: string; accentFg: string;
  muted: string; mutedFg: string; border: string; secondary: string; secondaryFg: string; radius: string;
}

/** Builds a theme from a compact palette so every theme defines the same token set. */
function mk(
  slug: string, label: string, display: string, body: string, fontQuery: string, c: Palette,
  nav: NavVariant, hero: HeroVariant, dash: DashVariant, card: string, heroBg: string,
): PanelTheme {
  return {
    slug, label, fonts: { display, body, href: gf(fontQuery) },
    vars: {
      "--background": c.bg, "--foreground": c.fg, "--card": c.card, "--card-foreground": c.fg,
      "--primary": c.primary, "--primary-foreground": c.primaryFg, "--accent": c.accent, "--accent-foreground": c.accentFg,
      "--muted": c.muted, "--muted-foreground": c.mutedFg, "--border": c.border,
      "--secondary": c.secondary, "--secondary-foreground": c.secondaryFg, "--input": c.border, "--ring": c.primary, "--radius": c.radius,
    },
    nav, hero, dash, card, heroBg,
  };
}

export const PANEL_THEMES: PanelTheme[] = [
  {
    slug: "buzz-builder", label: "Buzz Builder",
    fonts: { display: "'Bebas Neue', sans-serif", body: "'Manrope', sans-serif", href: gf("family=Bebas+Neue&family=Manrope:wght@400;600;800") },
    vars: { "--background": "147.82 70.05% 4.46%", "--foreground": "77.71 23.24% 93.79%", "--card": "151.53 66.04% 7.60%", "--card-foreground": "77.71 23.24% 93.79%", "--primary": "38.33 94.49% 56.15%", "--primary-foreground": "148.91 63.31% 5.19%", "--accent": "152.04 82.72% 34.24%", "--accent-foreground": "240.00 0.00% 97.37%", "--muted": "148.13 30.60% 11.44%", "--muted-foreground": "109.09 10.52% 66.66%", "--border": "148.38 28.69% 17.43%", "--secondary": "149.63 39.94% 12.45%", "--secondary-foreground": "77.71 23.24% 93.79%", "--input": "148.38 28.69% 17.43%", "--ring": "38.33 94.49% 56.15%", "--radius": "0.75rem" },
    nav: "bar", hero: "split", dash: "sidebar", card: "rounded-xl border bg-card", heroBg: "radial-gradient(circle at 80% 20%, color-mix(in oklab, hsl(var(--primary)) 25%, transparent), transparent 60%)",
  },
  {
    slug: "pulse-neon", label: "Pulse Neon",
    fonts: { display: "'Space Grotesk', sans-serif", body: "'Inter', sans-serif", href: gf("family=Space+Grotesk:wght@500;700&family=Inter:wght@400;600") },
    vars: { "--background": "256.77 62.12% 5.71%", "--foreground": "245.19 97.52% 96.99%", "--card": "257.59 43.63% 11.46% / 0.6", "--card-foreground": "245.19 97.52% 96.99%", "--primary": "184.42 99.73% 46.92%", "--primary-foreground": "257.42 56.77% 6.50%", "--accent": "266.98 98.11% 65.97%", "--accent-foreground": "240.00 0.00% 97.37%", "--muted": "256.98 38.07% 13.38%", "--muted-foreground": "246.44 22.24% 69.47%", "--border": "264.69 41.08% 34.91% / 0.5", "--secondary": "257.59 39.75% 15.81%", "--secondary-foreground": "245.19 97.52% 96.99%", "--input": "264.35 40.32% 28.52%", "--ring": "184.42 99.73% 46.92%", "--radius": "1rem" },
    nav: "glass", hero: "center", dash: "sidebar", card: "rounded-2xl border bg-card backdrop-blur-md shadow-[0_0_30px_-8px_hsl(var(--primary))]", heroBg: "radial-gradient(circle at 20% 10%, color-mix(in oklab, hsl(var(--accent)) 45%, transparent), transparent 50%), radial-gradient(circle at 85% 40%, color-mix(in oklab, hsl(var(--primary)) 30%, transparent), transparent 50%)",
  },
  {
    slug: "orbit-clean", label: "Orbit Clean",
    fonts: { display: "'Plus Jakarta Sans', sans-serif", body: "'Plus Jakarta Sans', sans-serif", href: gf("family=Plus+Jakarta+Sans:wght@400;500;600;700;800") },
    vars: { "--background": "210.25 100.00% 97.68%", "--foreground": "221.46 44.49% 12.27%", "--card": "0.00 0.00% 100.00%", "--card-foreground": "221.46 44.49% 12.27%", "--primary": "209.13 100.00% 47.68%", "--primary-foreground": "0.00 0.00% 98.68%", "--accent": "203.13 100.00% 44.75%", "--accent-foreground": "0.00 0.00% 98.68%", "--muted": "217.04 46.25% 95.41%", "--muted-foreground": "220.54 12.54% 40.74%", "--border": "217.04 21.45% 90.21%", "--secondary": "220.35 74.24% 95.91%", "--secondary-foreground": "225.45 49.86% 22.39%", "--input": "217.04 16.88% 87.63%", "--ring": "209.13 100.00% 47.68%", "--radius": "0.75rem", "--panel-navy": "219.31 91.04% 10.87%", "--panel-navy-foreground": "214.00 64.84% 96.60%" },
    nav: "bar", hero: "split", dash: "topnav", card: "rounded-xl border bg-card shadow-sm", heroBg: "linear-gradient(180deg, color-mix(in oklab, hsl(var(--primary)) 7%, transparent), transparent)",
  },
  {
    slug: "hype-brutal", label: "Hype Brutal",
    fonts: { display: "'Archivo Black', sans-serif", body: "'DM Sans', sans-serif", href: gf("family=Archivo+Black&family=DM+Sans:wght@400;700") },
    vars: { "--background": "47.82 50.17% 94.54%", "--foreground": "0.00 0.00% 4.35%", "--card": "0.00 0.00% 100.00%", "--card-foreground": "0.00 0.00% 4.35%", "--primary": "51.63 93.86% 51.57%", "--primary-foreground": "0.00 0.00% 4.35%", "--accent": "328.09 96.69% 57.71%", "--accent-foreground": "0.00 0.00% 98.68%", "--muted": "47.68 44.88% 87.81%", "--muted-foreground": "0.00 0.00% 22.90%", "--border": "0.00 0.00% 4.35%", "--secondary": "328.09 96.69% 57.71%", "--secondary-foreground": "0.00 0.00% 98.68%", "--input": "0.00 0.00% 4.35%", "--ring": "0.00 0.00% 4.35%", "--radius": "0.25rem" },
    nav: "chunky", hero: "stack", dash: "blocks", card: "rounded-md border-[3px] bg-card shadow-[6px_6px_0_0_hsl(var(--border))]", heroBg: "none",
  },
  {
    slug: "royal-gold", label: "Royal Gold",
    fonts: { display: "'Playfair Display', serif", body: "'Manrope', sans-serif", href: gf("family=Playfair+Display:wght@500;700&family=Manrope:wght@400;600") },
    vars: { "--background": "35.50 19.34% 2.69%", "--foreground": "43.80 46.39% 91.63%", "--card": "37.15 19.87% 5.64%", "--card-foreground": "43.80 46.39% 91.63%", "--primary": "41.35 64.63% 59.55%", "--primary-foreground": "35.50 19.34% 2.69%", "--accent": "43.72 46.44% 83.30%", "--accent-foreground": "35.50 19.34% 2.69%", "--muted": "37.16 18.00% 8.12%", "--muted-foreground": "40.27 15.27% 62.16%", "--border": "41.35 64.63% 59.55% / 0.35", "--secondary": "37.16 18.00% 8.12%", "--secondary-foreground": "43.80 46.39% 91.63%", "--input": "41.35 64.63% 59.55% / 0.4", "--ring": "41.35 64.63% 59.55%", "--radius": "0.125rem" },
    nav: "center", hero: "center", dash: "sidebar", card: "rounded-sm border bg-card transition-transform duration-500 hover:-translate-y-0.5", heroBg: "linear-gradient(180deg, transparent, color-mix(in oklab, hsl(var(--primary)) 8%, transparent))",
  },
  {
    slug: "reelz-sunset", label: "Reelz Sunset",
    fonts: { display: "'Poppins', sans-serif", body: "'Poppins', sans-serif", href: gf("family=Poppins:wght@400;600;800") },
    vars: { "--background": "16.78 100.00% 97.54%", "--foreground": "305.04 31.96% 13.92%", "--card": "0.00 0.00% 100.00%", "--card-foreground": "305.04 31.96% 13.92%", "--primary": "341.88 91.47% 57.59%", "--primary-foreground": "0.00 0.00% 98.68%", "--accent": "27.47 98.61% 58.36%", "--accent-foreground": "304.36 46.50% 9.16%", "--muted": "9.29 76.33% 94.58%", "--muted-foreground": "306.60 13.10% 40.19%", "--border": "1.93 57.89% 90.57%", "--secondary": "277.35 53.57% 52.08%", "--secondary-foreground": "0.00 0.00% 98.68%", "--input": "1.92 50.75% 89.27%", "--ring": "341.88 91.47% 57.59%", "--radius": "1.5rem" },
    nav: "bar", hero: "stack", dash: "tabbar", card: "rounded-3xl border bg-card shadow-md", heroBg: "linear-gradient(135deg, hsl(var(--accent)), hsl(var(--primary)) 55%, hsl(var(--secondary)))",
  },
  // Additional looks. Each keeps its own palette, type pairing and layout combination.
  mk("midnight-signal", "Midnight Signal", "'Sora', sans-serif", "'Inter', sans-serif", "family=Sora:wght@500;700&family=Inter:wght@400;600",
    { bg: "222 47% 7%", fg: "210 40% 96%", card: "222 40% 11%", primary: "160 84% 45%", primaryFg: "222 47% 7%", accent: "199 89% 55%", accentFg: "222 47% 7%", muted: "222 32% 15%", mutedFg: "215 20% 68%", border: "222 28% 20%", secondary: "222 34% 16%", secondaryFg: "210 40% 96%", radius: "0.875rem" },
    "glass", "split", "topnav", "rounded-2xl border bg-card backdrop-blur-md",
    "radial-gradient(circle at 15% 0%, color-mix(in oklab, hsl(var(--primary)) 22%, transparent), transparent 55%)"),
  mk("ink-minimal", "Ink Minimal", "'Fraunces', serif", "'Inter', sans-serif", "family=Fraunces:wght@500;700&family=Inter:wght@400;600",
    { bg: "40 20% 98%", fg: "0 0% 7%", card: "0 0% 100%", primary: "0 0% 7%", primaryFg: "40 20% 98%", accent: "8 78% 52%", accentFg: "0 0% 100%", muted: "40 12% 93%", mutedFg: "0 0% 36%", border: "40 8% 84%", secondary: "40 14% 90%", secondaryFg: "0 0% 7%", radius: "0.125rem" },
    "center", "stack", "sidebar", "rounded-sm border bg-card", "none"),
  mk("gazette-press", "Gazette Press", "'Libre Baskerville', serif", "'Source Sans 3', sans-serif", "family=Libre+Baskerville:wght@400;700&family=Source+Sans+3:wght@400;600",
    { bg: "42 38% 92%", fg: "215 28% 15%", card: "42 42% 96%", primary: "211 44% 36%", primaryFg: "42 42% 96%", accent: "14 62% 45%", accentFg: "42 42% 96%", muted: "42 26% 86%", mutedFg: "215 12% 36%", border: "38 20% 72%", secondary: "42 28% 84%", secondaryFg: "215 28% 15%", radius: "0.25rem" },
    "center", "split", "blocks", "rounded border-2 bg-card",
    "linear-gradient(180deg, color-mix(in oklab, hsl(var(--primary)) 6%, transparent), transparent)"),
  mk("coral-pop", "Coral Pop", "'Nunito', sans-serif", "'Nunito', sans-serif", "family=Nunito:wght@400;600;800",
    { bg: "20 100% 98%", fg: "350 30% 16%", card: "0 0% 100%", primary: "6 88% 62%", primaryFg: "0 0% 100%", accent: "178 62% 38%", accentFg: "0 0% 100%", muted: "18 80% 94%", mutedFg: "350 12% 40%", border: "14 62% 88%", secondary: "178 45% 90%", secondaryFg: "178 60% 18%", radius: "1.25rem" },
    "bar", "center", "tabbar", "rounded-3xl border bg-card shadow-sm",
    "linear-gradient(160deg, color-mix(in oklab, hsl(var(--primary)) 16%, transparent), color-mix(in oklab, hsl(var(--accent)) 10%, transparent))"),
  mk("emerald-desk", "Emerald Desk", "'Outfit', sans-serif", "'Inter', sans-serif", "family=Outfit:wght@500;700&family=Inter:wght@400;600",
    { bg: "150 30% 97%", fg: "160 40% 10%", card: "0 0% 100%", primary: "158 72% 30%", primaryFg: "0 0% 100%", accent: "84 62% 42%", accentFg: "160 40% 8%", muted: "150 24% 92%", mutedFg: "160 12% 36%", border: "150 18% 85%", secondary: "150 30% 90%", secondaryFg: "160 40% 14%", radius: "0.625rem" },
    "bar", "center", "topnav", "rounded-lg border bg-card shadow-sm",
    "linear-gradient(180deg, color-mix(in oklab, hsl(var(--primary)) 9%, transparent), transparent)"),
  mk("sapphire-corp", "Sapphire Corp", "'IBM Plex Sans', sans-serif", "'IBM Plex Sans', sans-serif", "family=IBM+Plex+Sans:wght@400;500;700",
    { bg: "216 33% 97%", fg: "222 47% 11%", card: "0 0% 100%", primary: "224 76% 40%", primaryFg: "0 0% 100%", accent: "199 89% 42%", accentFg: "0 0% 100%", muted: "216 28% 93%", mutedFg: "220 12% 38%", border: "216 22% 86%", secondary: "222 47% 14%", secondaryFg: "216 40% 96%", radius: "0.375rem" },
    "bar", "stack", "sidebar", "rounded-md border bg-card",
    "linear-gradient(180deg, color-mix(in oklab, hsl(var(--primary)) 12%, transparent), transparent)"),
  mk("violet-aurora", "Violet Aurora", "'Urbanist', sans-serif", "'Urbanist', sans-serif", "family=Urbanist:wght@400;600;800",
    { bg: "265 60% 98%", fg: "265 40% 14%", card: "0 0% 100%", primary: "262 78% 58%", primaryFg: "0 0% 100%", accent: "316 78% 60%", accentFg: "0 0% 100%", muted: "265 44% 94%", mutedFg: "265 12% 42%", border: "265 34% 88%", secondary: "265 50% 92%", secondaryFg: "265 50% 24%", radius: "1rem" },
    "glass", "split", "tabbar", "rounded-2xl border bg-card shadow-md",
    "radial-gradient(circle at 80% 0%, color-mix(in oklab, hsl(var(--accent)) 22%, transparent), transparent 55%), radial-gradient(circle at 10% 30%, color-mix(in oklab, hsl(var(--primary)) 18%, transparent), transparent 50%)"),
  mk("ember-eclipse", "Ember Eclipse", "'Rajdhani', sans-serif", "'Inter', sans-serif", "family=Rajdhani:wght@600;700&family=Inter:wght@400;600",
    { bg: "220 8% 9%", fg: "40 20% 94%", card: "220 8% 13%", primary: "38 96% 54%", primaryFg: "220 8% 8%", accent: "18 90% 55%", accentFg: "0 0% 100%", muted: "220 7% 17%", mutedFg: "40 8% 66%", border: "220 7% 23%", secondary: "220 7% 18%", secondaryFg: "40 20% 94%", radius: "0.375rem" },
    "chunky", "split", "topnav", "rounded-md border bg-card",
    "radial-gradient(circle at 85% 15%, color-mix(in oklab, hsl(var(--primary)) 20%, transparent), transparent 55%)"),
  mk("obsidian-lava", "Obsidian Lava", "'Unbounded', sans-serif", "'DM Sans', sans-serif", "family=Unbounded:wght@500;700&family=DM+Sans:wght@400;700",
    { bg: "0 0% 4%", fg: "20 20% 95%", card: "12 10% 8%", primary: "14 96% 54%", primaryFg: "0 0% 100%", accent: "42 98% 56%", accentFg: "0 0% 6%", muted: "12 8% 12%", mutedFg: "20 8% 64%", border: "12 14% 18%", secondary: "12 10% 13%", secondaryFg: "20 20% 95%", radius: "1.125rem" },
    "glass", "stack", "blocks", "rounded-2xl border bg-card shadow-[0_0_40px_-12px_hsl(var(--primary))]",
    "radial-gradient(ellipse at 50% 110%, color-mix(in oklab, hsl(var(--primary)) 45%, transparent), transparent 60%)"),
  mk("wine-blush", "Wine & Blush", "'Cormorant Garamond', serif", "'Jost', sans-serif", "family=Cormorant+Garamond:wght@600;700&family=Jost:wght@400;500;600",
    { bg: "20 40% 97%", fg: "340 40% 14%", card: "0 0% 100%", primary: "340 62% 30%", primaryFg: "20 40% 97%", accent: "350 70% 78%", accentFg: "340 50% 16%", muted: "350 40% 94%", mutedFg: "340 12% 40%", border: "350 30% 87%", secondary: "350 50% 92%", secondaryFg: "340 50% 22%", radius: "1.5rem" },
    "center", "split", "tabbar", "rounded-3xl border bg-card",
    "linear-gradient(180deg, color-mix(in oklab, hsl(var(--accent)) 30%, transparent), transparent)"),
  mk("mosaic-clay", "Mosaic Clay", "'Lexend', sans-serif", "'Lexend', sans-serif", "family=Lexend:wght@400;600;800",
    { bg: "30 10% 91%", fg: "24 14% 12%", card: "30 14% 96%", primary: "22 96% 50%", primaryFg: "0 0% 100%", accent: "24 14% 14%", accentFg: "30 14% 96%", muted: "30 8% 85%", mutedFg: "24 8% 36%", border: "30 8% 74%", secondary: "30 9% 82%", secondaryFg: "24 14% 12%", radius: "0.5rem" },
    "chunky", "center", "sidebar", "rounded-lg border-2 bg-card", "none"),
  mk("arctic-frost", "Arctic Frost", "'Manrope', sans-serif", "'Manrope', sans-serif", "family=Manrope:wght@400;600;800",
    { bg: "200 60% 96%", fg: "215 45% 14%", card: "0 0% 100%", primary: "192 90% 38%", primaryFg: "0 0% 100%", accent: "232 76% 60%", accentFg: "0 0% 100%", muted: "200 44% 91%", mutedFg: "215 14% 40%", border: "200 36% 84%", secondary: "200 50% 89%", secondaryFg: "215 45% 18%", radius: "1.25rem" },
    "glass", "center", "blocks", "rounded-3xl border bg-card backdrop-blur-md shadow-sm",
    "radial-gradient(circle at 20% 0%, color-mix(in oklab, hsl(var(--accent)) 18%, transparent), transparent 50%), radial-gradient(circle at 90% 30%, color-mix(in oklab, hsl(var(--primary)) 20%, transparent), transparent 50%)"),
  mk("terminal-matrix", "Terminal Matrix", "'JetBrains Mono', monospace", "'JetBrains Mono', monospace", "family=JetBrains+Mono:wght@400;600;800",
    { bg: "140 20% 4%", fg: "130 60% 82%", card: "140 18% 7%", primary: "132 90% 50%", primaryFg: "140 30% 4%", accent: "168 80% 45%", accentFg: "140 30% 4%", muted: "140 14% 11%", mutedFg: "130 16% 58%", border: "132 40% 18%", secondary: "140 16% 12%", secondaryFg: "130 60% 82%", radius: "0rem" },
    "bar", "stack", "topnav", "border bg-card", "none"),
  mk("candy-sticker", "Candy Sticker", "'Fredoka', sans-serif", "'Nunito', sans-serif", "family=Fredoka:wght@500;700&family=Nunito:wght@400;700",
    { bg: "48 100% 94%", fg: "240 30% 12%", card: "0 0% 100%", primary: "330 90% 60%", primaryFg: "0 0% 100%", accent: "214 92% 58%", accentFg: "0 0% 100%", muted: "48 80% 88%", mutedFg: "240 12% 34%", border: "240 30% 12%", secondary: "160 70% 46%", secondaryFg: "240 30% 10%", radius: "1rem" },
    "chunky", "split", "tabbar", "rounded-2xl border-2 bg-card shadow-[4px_4px_0_0_hsl(var(--border))]", "none"),
];

export const DEFAULT_THEME_SLUG = "buzz-builder";

export function getPanelTheme(slug: string | null | undefined): PanelTheme {
  return PANEL_THEMES.find((t) => t.slug === slug) ?? PANEL_THEMES[0]!;
}

const HEX = /^#[0-9a-f]{6}$/i;
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const safeUrl = (v: unknown) => {
  const s = str(v, 200_000);
  if (/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(s)) return s;
  return /^https:\/\/\S{1,500}$/i.test(s) ? s : "";
};

/** Cleans untrusted saved settings into a safe, complete object. */
export function normalizeSettings(raw: unknown, fallbackName: string): ThemeSettings {
  const o: Record<string, unknown> = raw && typeof raw === "object" && !Array.isArray(raw) ? { ...raw } : {};
  const primary = str(o["primary"], 7);
  const accent = str(o["accent"], 7);
  return {
    brandName: str(o["brandName"], 60) || fallbackName,
    logoUrl: safeUrl(o["logoUrl"]),
    primary: HEX.test(primary) ? primary : "",
    accent: HEX.test(accent) ? accent : "",
    headline: str(o["headline"], 120),
    subtext: str(o["subtext"], 240),
    whatsapp: str(o["whatsapp"], 20).replace(/[^\d+]/g, ""),
    telegram: str(o["telegram"], 40).replace(/[^\w@]/g, ""),
    language: o["language"] === "hi" ? "hi" : "en",
  };
}

export function hexToHsl(hex: string): string {
  if (!HEX.test(hex)) return "";
  const values = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const lightness = (max + min) / 2;
  if (max === min) return `0 0% ${Math.round(lightness * 100)}%`;
  const delta = max - min;
  const saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  const [r, g, b] = values;
  let hue = max === r ? (g - b) / delta + (g < b ? 6 : 0) : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  hue /= 6;
  return `${Math.round(hue * 360)} ${Math.round(saturation * 100)}% ${Math.round(lightness * 100)}%`;
}

export function themeStyle(theme: PanelTheme, s: Pick<ThemeSettings, "primary" | "accent">): Record<string, string> {
  const primary = hexToHsl(s.primary);
  const accent = hexToHsl(s.accent);
  return {
    ...theme.vars,
    ...(primary ? { "--primary": primary, "--ring": primary } : {}),
    ...(accent ? { "--accent": accent } : {}),
    "--panel-display": theme.fonts.display,
    "--panel-body": theme.fonts.body,
    fontFamily: theme.fonts.body,
  };
}

/** Empty allow-list for a plan means every active theme is allowed. */
export function isThemeAllowed(planThemeIds: readonly string[], themeId: string): boolean {
  return planThemeIds.length === 0 || planThemeIds.includes(themeId);
}

export const PANEL_ROOT_DOMAIN = "russiansmmpanel.com";

const normalizeHost = (host: string) => host.toLowerCase().trim().replace(/:\d+$/, "");

/** Theme demo subdomain: "<theme-slug>.russiansmmpanel.com" shows that theme's demo panel. */
export function demoThemeFromHost(host: string): string | null {
  const match = /^([a-z0-9-]+)\.russiansmmpanel\.com$/.exec(normalizeHost(host));
  const slug = match?.[1];
  return slug && PANEL_THEMES.some((theme) => theme.slug === slug) ? slug : null;
}

/** Themes that have their own connected address. Every other theme stays on the main site. */
export const SUBDOMAIN_THEMES: readonly string[] = ["buzz-builder", "pulse-neon", "orbit-clean", "hype-brutal", "royal-gold", "reelz-sunset"];

export const themeHasSubdomain = (themeSlug: string) => SUBDOMAIN_THEMES.includes(themeSlug);

/**
 * Production selections open the theme's own address when it has one; themes
 * without one, and local or preview selections, stay on in-site routes.
 */
export function themeDestination(themeSlug: string, host: string, protocol = "https:"): string {
  if (!PANEL_THEMES.some((theme) => theme.slug === themeSlug)) return "/themes";
  const normalized = normalizeHost(host);
  const isPanelDomain = normalized === PANEL_ROOT_DOMAIN
    || normalized === `www.${PANEL_ROOT_DOMAIN}`
    || /^[a-z0-9-]+\.russiansmmpanel\.com$/.test(normalized);
  if (!isPanelDomain) return `/demo/${themeSlug}`;
  const safeProtocol = protocol === "http:" ? "http:" : "https:";
  if (themeHasSubdomain(themeSlug)) return `${safeProtocol}//${themeSlug}.${PANEL_ROOT_DOMAIN}/`;
  // A theme address always shows its own theme, so leave it for the main site first.
  return demoThemeFromHost(normalized) ? `${safeProtocol}//${PANEL_ROOT_DOMAIN}/demo/${themeSlug}` : `/demo/${themeSlug}`;
}

export const PANEL_THEME_CHANGE_EVENT = "russiansmm:panel-theme-change";
const PANEL_THEME_STORAGE_KEY = "russiansmm:selected-panel-theme";

/** Local previews remember the explicitly selected theme across real app routes. */
export function getStoredPanelTheme(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const slug = window.localStorage.getItem(PANEL_THEME_STORAGE_KEY);
    return slug && PANEL_THEMES.some((theme) => theme.slug === slug) ? slug : null;
  } catch {
    return null;
  }
}

export function selectStoredPanelTheme(themeSlug: string): void {
  if (typeof window === "undefined" || !PANEL_THEMES.some((theme) => theme.slug === themeSlug)) return;
  try {
    window.localStorage.setItem(PANEL_THEME_STORAGE_KEY, themeSlug);
  } catch {
    // The theme still applies to the current demo when storage is unavailable.
  }
  window.dispatchEvent(new Event(PANEL_THEME_CHANGE_EVENT));
}

export function clearStoredPanelTheme(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PANEL_THEME_STORAGE_KEY);
  } catch {
    // Clearing the in-memory selection below is sufficient when storage is blocked.
  }
  window.dispatchEvent(new Event(PANEL_THEME_CHANGE_EVENT));
}

const parseTriple = (value: string) => {
  const [color, alpha] = value.split("/").map((part) => part.trim());
  const [h, s, l] = (color ?? "").split(/\s+/).map((part) => parseFloat(part));
  return { h: h ?? 0, s: s ?? 0, l: l ?? 0, alpha: alpha === undefined ? 1 : parseFloat(alpha) };
};

/** Dark themes switch the real pages to their dark variants. */
export function isDarkPanelTheme(theme: PanelTheme): boolean {
  return parseTriple(theme.vars["--background"] ?? "0 0% 100%").l < 50;
}

/**
 * Every colour token the real RussianSMM pages read, derived from one theme.
 * Translucent values are flattened onto the background so `bg-card/50`-style
 * opacity utilities keep working on the real pages.
 */
export function panelRootVars(theme: PanelTheme): Record<string, string> {
  const background = parseTriple(theme.vars["--background"] ?? "0 0% 100%");
  const solid: Record<string, string> = {};
  for (const [name, value] of Object.entries(theme.vars)) {
    if (!value.includes("/")) {
      solid[name] = value;
      continue;
    }
    const { h, s, l, alpha } = parseTriple(value);
    const lightness = background.l + (l - background.l) * alpha;
    solid[name] = `${h} ${s}% ${lightness.toFixed(2)}%`;
  }
  const v = (name: string) => solid[name] ?? "";
  return {
    ...solid,
    "--popover": v("--card"),
    "--popover-foreground": v("--card-foreground"),
    "--sidebar-background": v("--card"),
    "--sidebar-foreground": v("--foreground"),
    "--sidebar-primary": v("--primary"),
    "--sidebar-primary-foreground": v("--primary-foreground"),
    "--sidebar-accent": v("--muted"),
    "--sidebar-accent-foreground": v("--foreground"),
    "--sidebar-border": v("--border"),
    "--sidebar-ring": v("--ring"),
    "--brand-ink": v("--foreground"),
    "--brand-red": v("--primary"),
    "--brand-snow": v("--background"),
    "--brand-fog": v("--muted"),
    "--purple": v("--accent"),
    "--pink": v("--accent"),
    "--cyan": v("--primary"),
    "--orange": v("--primary"),
    "--blue": v("--primary"),
    "--panel-display": theme.fonts.display,
    "--panel-body": theme.fonts.body,
  };
}

import { ArrowRight, ArrowUpRight, LayoutDashboard, Palette } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { PANEL_ROOT_DOMAIN, PANEL_THEMES, clearStoredPanelTheme, demoThemeFromHost, selectStoredPanelTheme, themeDestination, themeStyle } from "@/lib/panel-themes";

const DESCRIPTIONS: Record<string, string> = {
  "buzz-builder": "Editorial type, deep forest surfaces and an energetic sidebar dashboard.",
  "pulse-neon": "Neon cyan accents, glass cards and a futuristic centered composition.",
  "orbit-clean": "A polished blue SaaS landing page with a complete premium dashboard.",
  "hype-brutal": "Loud type, hard borders and unapologetic brutalist content blocks.",
  "royal-gold": "Elegant serif typography with a refined black-and-gold presentation.",
  "reelz-sunset": "Warm gradients, rounded cards and a mobile-first tab-bar dashboard.",
};

export default function ThemeGallery() {
  const navigate = useNavigate();

  const selectTheme = (slug: string) => {
    selectStoredPanelTheme(slug);
    const destination = themeDestination(slug, window.location.host, window.location.protocol);
    if (destination.startsWith("http")) window.location.assign(destination);
    else navigate(destination);
  };

  const openOriginalPanel = () => {
    clearStoredPanelTheme();
    if (demoThemeFromHost(window.location.host)) {
      window.location.assign(`${window.location.protocol}//${PANEL_ROOT_DOMAIN}/`);
    } else {
      navigate("/");
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-5 sm:px-8">
          <Link to="/themes" className="flex items-center gap-3 font-bold">
            <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground"><Palette className="size-5" /></span>
            <span>Panel Themes</span>
          </Link>
          <button type="button" onClick={openOriginalPanel} className="text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground">RussianSMM home</button>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-primary">
            <LayoutDashboard className="size-4" /> 6 complete UI directions
          </span>
          <h1 className="mt-6 text-4xl font-bold leading-tight sm:text-6xl">One panel. Six genuinely different looks.</h1>
          <p className="mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
            Choose a visual system below. Every theme has its own typography, layout, cards, navigation and dashboard—not just a dark or light color switch.
          </p>
          <p className="mt-3 text-sm text-muted-foreground">Live previews use sample UI data. Your existing RussianSMM panel remains separate and unchanged.</p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {PANEL_THEMES.map((theme) => (
            <article key={theme.slug} className="group overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-lg">
              <div data-theme={theme.slug} style={themeStyle(theme, { primary: "", accent: "" })} className="bg-background p-4 text-foreground">
                <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                  <div className="flex items-center gap-1.5 border-b bg-muted px-3 py-2">
                    <span className="size-2 rounded-full bg-primary" /><span className="size-2 rounded-full bg-accent" /><span className="size-2 rounded-full bg-muted-foreground" />
                    <span className="ml-2 truncate text-[10px] text-muted-foreground">{theme.slug}.{PANEL_ROOT_DOMAIN}</span>
                  </div>
                  <div className="p-4" style={{ background: theme.heroBg }}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-bold" style={{ fontFamily: theme.fonts.display }}>YourPanel</span>
                      <span className="rounded-[var(--radius)] bg-primary px-2.5 py-1 text-[9px] font-bold text-primary-foreground">GET STARTED</span>
                    </div>
                    <div className="mt-6 max-w-[85%] text-2xl font-bold leading-tight" style={{ fontFamily: theme.fonts.display }}>Grow every social account.</div>
                    <div className="mt-5 grid grid-cols-3 gap-2">
                      {[0, 1, 2].map((item) => <div key={item} className="h-14 rounded-[var(--radius)] border bg-card p-2"><div className="h-1.5 w-2/3 rounded-full bg-primary" /><div className="mt-2 h-1.5 w-full rounded-full bg-muted" /></div>)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold">{theme.label}</h2>
                    <p className="mt-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">{theme.nav} nav · {theme.hero} hero · {theme.dash} dashboard</p>
                  </div>
                  <div className="flex -space-x-1" data-theme={theme.slug} style={themeStyle(theme, { primary: "", accent: "" })}>
                    {["primary", "accent", "secondary"].map((color) => <span key={color} className="size-5 rounded-full border-2 border-card" style={{ background: `hsl(var(--${color}))` }} />)}
                  </div>
                </div>
                <p className="mt-4 min-h-12 text-sm leading-relaxed text-muted-foreground">{DESCRIPTIONS[theme.slug]}</p>
                <button type="button" aria-label={`Select ${theme.label} theme`} onClick={() => selectTheme(theme.slug)} className="mt-5 flex min-h-touch w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90">
                  Select Theme <ArrowUpRight className="size-4" />
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border bg-card p-6 sm:flex-row sm:items-center">
          <div><h2 className="text-lg font-bold">Want to compare another design?</h2><p className="mt-1 text-sm text-muted-foreground">Use the theme selector inside any live preview to switch instantly.</p></div>
          <button type="button" onClick={() => selectTheme("orbit-clean")} className="flex min-h-touch items-center gap-2 rounded-xl border px-5 py-3 text-sm font-bold transition-colors hover:bg-muted">Start with Orbit Clean <ArrowRight className="size-4" /></button>
        </div>
      </section>
    </main>
  );
}

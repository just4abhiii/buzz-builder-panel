import { useEffect } from "react";
import { BRAND_NAME } from "@/lib/brand";
import { LayoutDashboard, Monitor, Palette } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { PanelSite, type PanelPage } from "@/components/panel/PanelSite";
import {
  PANEL_THEMES,
  getPanelTheme,
  normalizeSettings,
  selectStoredPanelTheme,
  themeDestination,
} from "@/lib/panel-themes";

const demoSettings = normalizeSettings({ brandName: BRAND_NAME }, BRAND_NAME);

interface ThemeDemoProps { forcedTheme?: string }

export default function ThemeDemo({ forcedTheme }: ThemeDemoProps) {
  const params = useParams();
  const navigate = useNavigate();
  const slug = forcedTheme ?? params.theme ?? "";
  const theme = PANEL_THEMES.find((item) => item.slug === slug);

  useEffect(() => {
    if (theme) {
      selectStoredPanelTheme(theme.slug);
      document.title = `${theme.label} — RussianSMM Panel`;
    }
    return () => { document.title = "RussianSMMPanel — Social Media Growth Panel"; };
  }, [theme]);

  if (!theme) {
    return (
      <main className="grid min-h-screen place-items-center bg-background p-6 text-center text-foreground">
        <div><h1 className="text-3xl font-bold">Theme not found</h1><p className="mt-3 text-muted-foreground">Choose one of the available panel designs.</p><Link to="/themes" className="mt-6 inline-flex rounded-xl bg-primary px-5 py-3 font-bold text-primary-foreground">View all themes</Link></div>
      </main>
    );
  }

  const changeTheme = (nextTheme: string) => {
    selectStoredPanelTheme(nextTheme);
    const destination = themeDestination(nextTheme, window.location.host, window.location.protocol);
    if (destination.startsWith("http")) window.location.assign(destination);
    else navigate(destination);
  };

  const openPanelPage = (page: PanelPage) => {
    if (page === "login") navigate("/login");
    else if (page === "signup") navigate("/register");
    else if (page === "dashboard") navigate("/order");
    else navigate("/");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="sticky top-0 z-50 border-b bg-card/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-2 px-3 py-3 sm:gap-3 sm:px-5">
          <div className="flex items-center gap-2 font-bold"><span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground"><Palette className="size-4" /></span><span className="hidden sm:inline">{BRAND_NAME}</span></div>
          <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Real panel · Existing data</span>
          <div className="order-3 flex w-full gap-1 rounded-xl bg-muted p-1 sm:order-none sm:w-auto">
            <button type="button" onClick={() => navigate("/")} className="flex min-h-touch flex-1 items-center justify-center gap-2 rounded-lg bg-card px-3 py-2 text-xs font-bold text-foreground shadow-sm sm:flex-none"><Monitor className="size-4" />Home</button>
            <button type="button" onClick={() => navigate("/order")} className="flex min-h-touch flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-muted-foreground sm:flex-none"><LayoutDashboard className="size-4" />Real Dashboard</button>
          </div>
          <label className="ml-auto flex min-w-0 items-center gap-2 text-xs font-semibold">
            <span className="whitespace-nowrap">Select theme</span>
            <select aria-label="Choose panel theme" value={theme.slug} onChange={(event) => changeTheme(event.target.value)} className="min-h-touch max-w-40 rounded-xl border bg-card px-3 py-2 text-base text-foreground sm:text-sm">
              {PANEL_THEMES.map((item) => <option key={item.slug} value={item.slug}>{item.label}</option>)}
            </select>
          </label>
        </div>
      </div>
      <PanelSite themeSlug={getPanelTheme(theme.slug).slug} settings={demoSettings} page="home" onNavigate={openPanelPage} />
    </div>
  );
}

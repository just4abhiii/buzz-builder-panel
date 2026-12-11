import { useState, type CSSProperties, type ReactNode } from "react";
import { Instagram, Youtube, Facebook, Send, MessageCircle, Wallet, ShoppingCart, ListOrdered, LayoutGrid, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { OrbitHome } from "./OrbitHome";
import { BuzzBuilderHome } from "./BuzzBuilderHome";
import { PulseNeonHome } from "./PulseNeonHome";
import { HypeBrutalHome } from "./HypeBrutalHome";
import { MidnightSignalHome } from "./MidnightSignalHome";
import { ReelzSunsetHome } from "./ReelzSunsetHome";
import { InkMinimalHome } from "./InkMinimalHome";
import { GazettePressHome } from "./GazettePressHome";
import { CoralPopHome } from "./CoralPopHome";
import { VioletAuroraHome } from "./VioletAuroraHome";
import { EmberEclipseHome } from "./EmberEclipseHome";
import { OrbitDashboard } from "./OrbitDashboard";
import { getPanelTheme, themeStyle, type ThemeSettings } from "@/lib/panel-themes";

export type PanelPage = "home" | "login" | "signup" | "dashboard";

const PLATFORMS = [
  { id: "ig", label: "Instagram", icon: Instagram, services: [["Followers – Real", 0.9], ["Likes – Instant", 0.12], ["Reel Views", 0.03]] },
  { id: "yt", label: "YouTube", icon: Youtube, services: [["Views – HR", 1.4], ["Subscribers", 12], ["Likes", 0.8]] },
  { id: "fb", label: "Facebook", icon: Facebook, services: [["Page Likes", 2.1], ["Post Likes", 0.4], ["Video Views", 0.2]] },
  { id: "tg", label: "Telegram", icon: Send, services: [["Members", 1.1], ["Post Views", 0.05], ["Reactions", 0.3]] },
] as const;

const T = {
  en: { cta: "Get started", login: "Log in", signup: "Sign up", services: "Services", how: "How it works", per: "per 1K", steps: ["Sign up", "Add funds", "Place order", "Watch it grow"], users: "Happy users", orders: "Orders done", uptime: "Uptime", balance: "Balance", addFunds: "Add funds", newOrder: "New order", myOrders: "My orders", email: "Email", password: "Password", welcome: "Welcome back", create: "Create account", headline: "Grow every social account, fast", sub: "Cheapest followers, likes and views with instant start and refill." },
  hi: { cta: "Shuru karein", login: "Login", signup: "Sign up", services: "Services", how: "Kaise kaam karta hai", per: "har 1K", steps: ["Sign up karo", "Funds daalo", "Order do", "Growth dekho"], users: "Khush users", orders: "Orders poore", uptime: "Uptime", balance: "Balance", addFunds: "Funds daalo", newOrder: "Naya order", myOrders: "Mere orders", email: "Email", password: "Password", welcome: "Wapas swagat hai", create: "Account banao", headline: "Har social account ko tezi se badhao", sub: "Sabse sasta followers, likes aur views — instant start aur refill ke saath." },
};

interface Props { themeSlug: string; settings: ThemeSettings; page: PanelPage; onNavigate?: (p: PanelPage) => void; framed?: boolean; authSlot?: ReactNode; dashboardSlot?: ReactNode }

export function PanelSite({ themeSlug, settings, page: asked, onNavigate, framed, authSlot, dashboardSlot }: Props) {
  // Short login/signup screens are removed: sign in goes straight to the full dashboard.
  const page: PanelPage = asked === "login" || asked === "signup" ? "dashboard" : asked;
  const theme = getPanelTheme(themeSlug);
  const t = T[settings.language];
  const go = (p: PanelPage) => onNavigate?.(p);
  const display: CSSProperties = { fontFamily: "var(--panel-display)" };
  const brutal = theme.slug === "hype-brutal";
  const orbitHome = theme.slug === "orbit-clean" && page === "home";
  const orbitDash = theme.slug === "orbit-clean" && page === "dashboard";
  const buzzHome = theme.slug === "buzz-builder" && page === "home";
  const pulseHome = theme.slug === "pulse-neon" && page === "home";
  const hypeHome = theme.slug === "hype-brutal" && page === "home";
  const midnightHome = theme.slug === "midnight-signal" && page === "home";
  const inkHome = theme.slug === "ink-minimal" && page === "home";
  const gazetteHome = theme.slug === "gazette-press" && page === "home";
  const coralHome = theme.slug === "coral-pop" && page === "home";
  const reelzHome = theme.slug === "reelz-sunset" && page === "home";
  const violetHome = theme.slug === "violet-aurora" && page === "home";
  const emberHome = theme.slug === "ember-eclipse" && page === "home";

  return (
    <div data-theme={theme.slug} style={themeStyle(theme, settings)} className={cn("relative bg-background text-foreground", framed ? "min-h-[640px]" : "min-h-screen")}>
      <link rel="stylesheet" href={theme.fonts.href} />
      {page === "dashboard" && dashboardSlot ? dashboardSlot : <>
      {orbitHome && <OrbitHome s={settings} go={go} display={display} authSlot={authSlot} />}
      {buzzHome && <BuzzBuilderHome settings={settings} />}
      {pulseHome && <PulseNeonHome settings={settings} />}
      {hypeHome && <HypeBrutalHome settings={settings} />}
      {midnightHome && <MidnightSignalHome settings={settings} />}
      {inkHome && <InkMinimalHome settings={settings} />}
      {gazetteHome && <GazettePressHome settings={settings} />}
      {coralHome && <CoralPopHome settings={settings} />}
      {reelzHome && <ReelzSunsetHome settings={settings} />}
      {violetHome && <VioletAuroraHome settings={settings} />}
      {emberHome && <EmberEclipseHome settings={settings} />}
      {orbitDash && <OrbitDashboard s={settings} go={go} display={display} />}
      {!orbitHome && !orbitDash && !buzzHome && !pulseHome && !hypeHome && !reelzHome && !midnightHome && !inkHome && !gazetteHome && !coralHome && !violetHome && !emberHome && <Nav theme={theme.nav} brand={settings.brandName} logo={settings.logoUrl} t={t} go={go} display={display} />}
      {page === "home" && !orbitHome && !buzzHome && !pulseHome && !hypeHome && !reelzHome && !midnightHome && !inkHome && !gazetteHome && !coralHome && !violetHome && !emberHome && <Home theme={theme} s={settings} t={t} go={go} display={display} brutal={brutal} />}
      {page === "dashboard" && !orbitDash && <Dashboard theme={theme} t={t} display={display} />}
      </>}
      <Contact s={settings} framed={!!framed} />
    </div>
  );
}

type Tx = (typeof T)["en"];
type Th = ReturnType<typeof getPanelTheme>;

function Nav({ theme, brand, logo, t, go, display }: { theme: Th["nav"]; brand: string; logo: string; t: Tx; go: (p: PanelPage) => void; display: CSSProperties }) {
  const mark = (
    <button type="button" onClick={() => go("home")} className="flex items-center gap-2 text-lg font-bold" style={display}>
      {logo ? <img src={logo} alt="" className="size-8 rounded object-cover" /> : <span className="grid size-8 place-items-center rounded-[var(--radius)] bg-primary text-primary-foreground">{brand.slice(0, 1)}</span>}
      {brand}
    </button>
  );
  const actions = (
    <div className="flex gap-2">
      <Button size="sm" variant="ghost" onClick={() => go("login")}>{t.login}</Button>
      <Button size="sm" onClick={() => go("signup")}>{t.signup}</Button>
    </div>
  );
  if (theme === "center") return (
    <header className="border-b px-4 py-5 text-center"><div className="flex justify-center">{mark}</div><div className="mt-3 flex justify-center">{actions}</div></header>
  );
  return (
    <header className={cn("flex items-center justify-between px-4 py-3 sm:px-8",
      theme === "glass" && "sticky top-0 z-10 border-b bg-background/40 backdrop-blur-lg",
      theme === "chunky" && "border-b-[3px] bg-primary",
      theme === "bar" && "border-b")}>
      {mark}{actions}
    </header>
  );
}

function Home({ theme, s, t, go, display, brutal }: { theme: Th; s: ThemeSettings; t: Tx; go: (p: PanelPage) => void; display: CSSProperties; brutal: boolean }) {
  const [tab, setTab] = useState<string>("ig");
  const platform = PLATFORMS.find((p) => p.id === tab) ?? PLATFORMS[0];
  const sunset = theme.slug === "reelz-sunset";
  return (
    <main>
      <section className={cn("px-4 py-16 sm:px-8", theme.hero === "center" && "text-center", sunset && "text-primary-foreground")} style={{ background: theme.heroBg }}>
        <div className={cn("mx-auto max-w-5xl", theme.hero === "split" && "grid items-center gap-8 md:grid-cols-2")}>
          <div>
            <h1 className={cn("font-bold leading-tight", brutal ? "text-5xl uppercase sm:text-7xl" : "text-4xl sm:text-5xl")} style={display}>{s.headline || t.headline}</h1>
            <p className={cn("mt-4 max-w-xl text-lg", theme.hero === "center" && "mx-auto", !sunset && "text-muted-foreground")}>{s.subtext || t.sub}</p>
            <div className={cn("mt-6 flex gap-3", theme.hero === "center" && "justify-center")}>
              <Button size="lg" variant={sunset ? "secondary" : "default"} onClick={() => go("signup")}>{t.cta}</Button>
              <Button size="lg" variant="outline" className={sunset ? "bg-transparent" : ""} onClick={() => go("login")}>{t.login}</Button>
            </div>
          </div>
          {theme.hero === "split" && (
            <div className={cn(theme.card, "grid grid-cols-3 gap-3 p-5 text-center")}>
              {[["50K+", t.users], ["2M+", t.orders], ["99.9%", t.uptime]].map(([v, l]) => (
                <div key={l}><div className="text-2xl font-bold text-primary" style={display}>{v}</div><div className="text-xs text-muted-foreground">{l}</div></div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
        <h2 className="text-2xl font-bold" style={display}>{t.services}</h2>
        <div className={cn("mt-4 flex gap-2 overflow-x-auto pb-1", sunset && "gap-3")}>
          {PLATFORMS.map((p) => (
            <button key={p.id} type="button" onClick={() => setTab(p.id)}
              className={cn("flex shrink-0 items-center gap-2 border px-4 py-2 text-sm font-semibold",
                sunset ? "flex-col rounded-full p-1" : "rounded-[var(--radius)]",
                tab === p.id ? "bg-primary text-primary-foreground" : "bg-card")}>
              <span className={cn(sunset && "grid size-12 place-items-center rounded-full bg-gradient-to-br from-accent to-secondary text-primary-foreground")}><p.icon className="size-4" /></span>
              {!sunset && p.label}
            </button>
          ))}
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {platform.services.map(([name, price]) => (
            <div key={name} className={cn(theme.card, "p-5")}>
              <div className="text-sm text-muted-foreground">{platform.label}</div>
              <div className="mt-1 font-semibold">{name}</div>
              <div className="mt-3 text-2xl font-bold text-primary" style={display}>₹{price.toFixed(2)} <span className="text-xs font-normal text-muted-foreground">{t.per}</span></div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-8">
        <h2 className="text-2xl font-bold" style={display}>{t.how}</h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-4">
          {t.steps.map((st, i) => (
            <li key={st} className={cn(theme.card, "p-5")}>
              <span className="grid size-9 place-items-center rounded-full bg-accent font-bold text-accent-foreground">{i + 1}</span>
              <div className="mt-3 font-semibold">{st}</div>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}

function Dashboard({ theme, t, display }: { theme: Th; t: Tx; display: CSSProperties }) {
  const items = [
    { l: t.newOrder, i: ShoppingCart }, { l: t.myOrders, i: ListOrdered }, { l: t.addFunds, i: Wallet }, { l: t.services, i: LayoutGrid },
  ];
  const stats: [string, string][] = [[t.balance, "₹24.50"], [t.myOrders, "128"], ["Spent", "₹312"]];
  const statCards = (
    <div className={cn("grid gap-4", theme.dash === "blocks" ? "sm:grid-cols-3" : "sm:grid-cols-3")}>
      {stats.map(([l, v], i) => (
        <div key={l} className={cn(theme.card, "p-5", theme.dash === "blocks" && i === 0 && "bg-primary", theme.dash === "blocks" && i === 1 && "bg-secondary text-secondary-foreground")}>
          <div className="text-sm opacity-75">{l}</div>
          <div className="mt-1 text-3xl font-bold" style={display}>{v}</div>
        </div>
      ))}
    </div>
  );
  const table = (
    <div className={cn(theme.card, "mt-5 overflow-hidden")}>
      <table className="w-full text-sm">
        <thead className="bg-muted text-left"><tr><th className="p-3">ID</th><th className="p-3">Service</th><th className="p-3">Qty</th><th className="p-3">Status</th></tr></thead>
        <tbody>
          {[["#1042", "IG Followers", "1000", "Completed"], ["#1041", "YT Views", "5000", "In progress"], ["#1040", "TG Members", "500", "Pending"]].map((r) => (
            <tr key={r[0]} className="border-t">{r.map((c) => <td key={c} className="p-3">{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  const body = <div className="flex-1 p-4 sm:p-8">{statCards}{table}</div>;
  const link = (x: (typeof items)[number], extra = "") => (
    <span key={x.l} className={cn("flex items-center gap-2 rounded-[var(--radius)] px-3 py-2 text-sm hover:bg-muted", extra)}><x.i className="size-4" />{x.l}</span>
  );

  if (theme.dash === "sidebar") return (
    <div className="flex"><aside className="hidden w-56 shrink-0 border-r p-4 sm:block">{items.map((x) => link(x))}</aside>{body}</div>
  );
  if (theme.dash === "topnav") return (
    <div><nav className="flex gap-1 overflow-x-auto border-b px-4 sm:px-8">{items.map((x) => link(x))}</nav>{body}</div>
  );
  if (theme.dash === "tabbar") return (
    <div className="pb-20">
      {body}
      <div className="mx-4 rounded-3xl bg-gradient-to-br from-accent to-primary p-5 text-primary-foreground sm:mx-8">
        <div className="font-bold">UPI · {t.addFunds}</div>
        <div className="mt-3 flex gap-2">{["₹100", "₹500", "₹1000"].map((a) => <Button key={a} size="sm" variant="secondary">{a}</Button>)}</div>
      </div>
      <nav className="absolute inset-x-0 bottom-0 flex justify-around border-t bg-card py-2">
        {[...items.slice(0, 3), { l: "Me", i: User }].map((x) => <span key={x.l} className="flex flex-col items-center text-xs"><x.i className="size-5" />{x.l}</span>)}
      </nav>
    </div>
  );
  return (
    <div className="p-4 sm:p-8">
      <div className="mb-5 grid grid-cols-2 gap-4 sm:grid-cols-4">{items.map((x) => <div key={x.l} className={cn(theme.card, "p-4 font-bold")}><x.i className="mb-2 size-6" />{x.l}</div>)}</div>
      {statCards}{table}
    </div>
  );
}

function Contact({ s, framed }: { s: ThemeSettings; framed: boolean }): ReactNode {
  if (!s.whatsapp && !s.telegram) return null;
  return (
    <div className={cn(framed ? "absolute" : "fixed", "bottom-4 right-4 z-20 flex flex-col gap-2")}>
      {s.whatsapp && <a aria-label="WhatsApp" href={`https://wa.me/${s.whatsapp.replace("+", "")}`} target="_blank" rel="noreferrer" className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg"><MessageCircle className="size-5" /></a>}
      {s.telegram && <a aria-label="Telegram" href={`https://t.me/${s.telegram.replace("@", "")}`} target="_blank" rel="noreferrer" className="grid size-12 place-items-center rounded-full bg-accent text-accent-foreground shadow-lg"><Send className="size-5" /></a>}
    </div>
  );
}

export function PanelPageTabs({ page, onChange }: { page: PanelPage; onChange: (p: PanelPage) => void }) {
  return (
    <div className="flex gap-1 rounded-lg bg-secondary p-1 text-sm">
      {(["home", "dashboard"] as const).map((p) => (
        <button key={p} type="button" onClick={() => onChange(p)} className={cn("rounded-md px-3 py-1 capitalize", page === p && "bg-card shadow-sm")}>{p}</button>
      ))}
    </div>
  );
}

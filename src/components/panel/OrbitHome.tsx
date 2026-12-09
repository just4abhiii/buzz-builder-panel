import { useState, type CSSProperties, type ReactNode } from "react";
import { Instagram, Youtube, Facebook, Send, Music2, Star, User, Lock, LayoutDashboard, BadgeDollarSign, Activity, Headphones, Search, Settings2, ShoppingCart, Wallet, History, ListOrdered, Crown, Sparkles, UserPlus, ArrowRight, CircleArrowRight, ChevronLeft, ChevronRight, Play, Clock, Gauge, RefreshCw, ShieldCheck } from "lucide-react";
import type { ThemeSettings } from "@/lib/panel-themes";
import type { PanelPage } from "./PanelSite";

// Brand colours of each social network (data, not theme tokens).
const PLATFORMS = [
  { id: "ig", label: "Instagram", icon: Instagram, dot: "#E1306C", grad: "linear-gradient(110deg,#f09433,#dc2743 55%,#bc1888)", title: "Instagram SMM Panel", line: "Grow followers, likes & views instantly", body: "Give every post the early push it needs. Followers, likes, story views and Reels plays delivered at a natural pace that keeps your profile looking organic." },
  { id: "fb", label: "Facebook", icon: Facebook, dot: "#1877F2", grad: "linear-gradient(110deg,#1877f2,#0a4fb5)", title: "Facebook SMM Panel", line: "Page likes, post likes & video views", body: "Build trust on your page with likes, followers and video views that start within minutes of ordering." },
  { id: "yt", label: "YouTube", icon: Youtube, dot: "#FF0000", grad: "linear-gradient(110deg,#ff4b2b,#c4001d)", title: "YouTube SMM Panel", line: "Views, subscribers & watch hours", body: "Reach monetisation faster with high-retention views, subscribers and watch hours for every video." },
  { id: "tt", label: "TikTok", icon: Music2, dot: "#111111", grad: "linear-gradient(110deg,#25f4ee,#111 50%,#fe2c55)", title: "TikTok SMM Panel", line: "Views, likes & followers in minutes", body: "Push your videos towards the For You page with fast views, likes and followers." },
  { id: "tg", label: "Telegram", icon: Send, dot: "#229ED9", grad: "linear-gradient(110deg,#37aee2,#1e96c8)", title: "Telegram SMM Panel", line: "Members, post views & reactions", body: "Grow channels and groups with members, post views and reactions that arrive quickly." },
] as const;

const STEPS = [
  [UserPlus, "Register & log in", "Begin by creating your panel account and logging in."],
  [Wallet, "Add funds", "Top up your wallet using your preferred payment method."],
  [ShoppingCart, "Select services", "Pick the SMM services you need and place your order."],
  [Play, "Enjoy growth", "Sit back and watch your social media account grow."],
] as const;

const FEATURES = [
  [LayoutDashboard, "Friendly Dashboard", "The most user-friendly dashboard in the SMM world."],
  [BadgeDollarSign, "Great Pricing", "Currently one of the cheapest SMM panels in the market."],
  [Activity, "Monitor Progress", "Track the live status of all your orders in real time."],
  [Headphones, "24/7 Support", "A dedicated support team ready to handle your queries."],
] as const;

const MENU = [[ShoppingCart, "New order"], [ListOrdered, "Mass order"], [Wallet, "Add fund"], [History, "Order history"]] as const;
const SPECS = [[Clock, "Avg. time", "12 min"], [Gauge, "Speed", "50K/day"], [RefreshCw, "Refill", "Yes"], [ShieldCheck, "Quality", "Mixed"]] as const;
const BULLETS = ["15+ platforms – Instagram, YouTube, TikTok, Facebook, Telegram, X and more", "Prices starting at ₹0.01 per 1,000", "95%+ non-drop retention on supported services", "Delivery starts in seconds — not hours", "24/7 live support — real people, any time zone", "UPI, cards and crypto — pay the way you like", "Full reseller API to run your own business"];

const grad: CSSProperties = { backgroundImage: "linear-gradient(135deg, color-mix(in oklab, hsl(var(--primary)) 70%, white), hsl(var(--primary)))", boxShadow: "0 6px 18px color-mix(in oklab, hsl(var(--primary)) 30%, transparent)" };
const soft: CSSProperties = { boxShadow: "0 10px 40px -12px color-mix(in oklab, hsl(var(--primary)) 25%, transparent)" };

function GradBtn({ children, onClick, className = "" }: { children: ReactNode; onClick: () => void; className?: string }) {
  return <button type="button" onClick={onClick} style={grad} className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-110 ${className}`}>{children}</button>;
}
function Pill({ children }: { children: ReactNode }) {
  return <span className="inline-flex rounded-xl bg-primary/10 px-4 py-2 text-sm font-medium text-primary">{children}</span>;
}

interface Props { s: ThemeSettings; go: (p: PanelPage) => void; display: CSSProperties; authSlot?: ReactNode | undefined }

export function OrbitHome({ s, go, display, authSlot }: Props) {
  const [tab, setTab] = useState<string>("ig");
  const [authTab, setAuthTab] = useState<"in" | "up">("in");
  const p = PLATFORMS.find((x) => x.id === tab) ?? PLATFORMS[0];
  const navy: CSSProperties = { background: "radial-gradient(800px 300px at 80% 0%, color-mix(in oklab, hsl(var(--primary)) 35%, transparent), transparent 70%), hsl(var(--panel-navy))", color: "hsl(var(--panel-navy-foreground))" };
  const half = Math.ceil(s.brandName.length / 2);
  const word = s.logoUrl
    ? <span className="flex items-center gap-2"><img src={s.logoUrl} alt="" className="size-9 rounded-lg object-cover" />{s.brandName}</span>
    : <span><span className="text-primary">{s.brandName.slice(0, half)}</span>{s.brandName.slice(half)}</span>;

  return (
    <div style={{ backgroundImage: "radial-gradient(900px 420px at 8% -10%, color-mix(in oklab, hsl(var(--primary)) 16%, transparent), transparent 65%)" }}>
      <div className="sticky top-0 z-10 px-4 pt-6">
        <header className="mx-auto flex max-w-6xl items-center justify-between rounded-2xl bg-card/95 px-6 py-3 backdrop-blur" style={soft}>
          <button type="button" onClick={() => go("home")} className="text-xl font-bold" style={display}>{word}</button>
          <nav className="hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex"><span>SMM Panel</span><span>Services</span><span>Blogs</span><span>API</span></nav>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-xl border bg-muted px-3 py-2.5 text-xs font-bold sm:inline">{s.language === "hi" ? "HI" : "EN"} ▾</span>
            <button type="button" onClick={() => go("dashboard")} className="rounded-xl border border-primary px-5 py-2.5 text-sm font-semibold text-primary">Sign in</button>
            <GradBtn onClick={() => go("dashboard")} className="py-2.5">Register</GradBtn>
          </div>
        </header>
      </div>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-start gap-12 px-4 py-16 lg:grid-cols-[1.15fr_1fr]">
        <div className="pt-4">
          <span className="inline-flex items-center gap-2 rounded-2xl border bg-card/70 py-1.5 pl-1.5 pr-4 text-sm font-semibold text-primary">
            <span className="grid size-8 place-items-center rounded-xl text-primary-foreground" style={grad}><Sparkles className="size-4" /></span>Social Media Marketing Panel : {s.brandName}
          </span>
          <h1 className="mt-6 text-4xl font-semibold leading-[1.15] tracking-tight sm:text-5xl" style={display}>
            {s.headline || <>Cheapest SMM Panel<br />and <span className="text-primary">Reseller Panel</span></>}
          </h1>
          <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium">
            {["Cheapest Prices", "Instant Delivery", "Best Quality", "24/7 Support"].map((c) => <span key={c} className="inline-flex items-center gap-1.5"><span className="grid size-5 place-items-center rounded-full bg-primary/10 text-[10px] text-primary">✓</span>{c}</span>)}
          </div>
          <p className="mt-5 max-w-xl leading-relaxed text-muted-foreground">{s.subtext || <>Start working with <b className="text-foreground">{s.brandName}</b>, a panel that provides the best <b className="text-primary">SMM services</b> to generate awareness, drive traffic and increase sales. Every service starts at just ₹0.01 per 1,000 — no contracts, no minimums. Register free and place your first order in under two minutes.</>}</p>
          <div className="mt-7 flex max-w-xl items-center justify-between gap-3 rounded-2xl border bg-card p-3 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">{["A", "R", "S"].map((l, i) => <span key={l} className="grid size-9 place-items-center rounded-full border-2 border-card text-xs font-bold text-primary-foreground" style={{ background: `color-mix(in oklab, hsl(var(--primary)) ${100 - i * 25}%, hsl(var(--panel-navy)))` }}>{l}</span>)}</div>
              <Star className="size-6 fill-amber-400 text-amber-400" />
              <span className="text-sm"><b>4.9/5</b> rating over 500 reviews</span>
            </div>
            <GradBtn onClick={() => go("dashboard")} className="py-2.5">Sign up <CircleArrowRight className="size-4" /></GradBtn>
          </div>
          <div className="mt-8 grid max-w-xl grid-cols-3 gap-4">
            {[["1000+", "Active Orders"], ["150k+", "Happy Customers"], ["₹0.01/K", "Pricing starts from"]].map(([v, l]) => (
              <div key={l}><div className="text-3xl font-medium sm:text-4xl" style={display}>{v}</div><div className="mt-1 text-sm text-muted-foreground">{l}</div></div>
            ))}
          </div>
        </div>
        {authSlot ?? <div className="rounded-[28px] bg-primary/20 p-3.5">
          <div className="rounded-[22px] bg-card p-7" style={soft}>
            <div className="grid grid-cols-2 gap-1 rounded-2xl bg-muted p-1 text-sm font-medium">
              {([["in", User, "Sign in"], ["up", UserPlus, "Sign up"]] as const).map(([k, I, l]) => (
                <button key={k} type="button" onClick={() => setAuthTab(k)} style={authTab === k ? grad : undefined} className={`flex items-center justify-center gap-2 rounded-xl py-2.5 ${authTab === k ? "text-primary-foreground" : "text-muted-foreground"}`}><I className="size-4" />{l}</button>
              ))}
            </div>
            <div className="mt-6 grid size-16 place-items-center rounded-full border-[5px] border-primary"><Crown className="size-7 text-primary" /></div>
            <h2 className="mt-3 text-2xl font-medium" style={display}>{authTab === "in" ? "Login to your account" : "Create your account"}</h2>
            <div className="mt-5 space-y-4 text-sm">
              {([[User, "Username"], [Lock, "Password"]] as const).map(([I, l]) => (
                <label key={l} className="block font-medium text-muted-foreground">{l}
                  <div className="mt-1.5 flex items-center gap-2 rounded-xl border bg-muted/60 p-1.5"><span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary"><I className="size-4" /></span><input type={l === "Password" ? "password" : "text"} className="w-full bg-transparent text-foreground outline-none" /></div>
                </label>
              ))}
              <div className="flex items-center justify-between text-xs"><label className="flex items-center gap-2 text-muted-foreground"><input type="checkbox" className="size-4" />Remember me</label><button type="button" className="text-primary">Forgot password?</button></div>
              <GradBtn onClick={() => go("dashboard")} className="w-full py-3.5 text-base">{authTab === "in" ? "Sign in" : "Sign up"} <ArrowRight className="size-4" /></GradBtn>
              <p className="pt-2 text-center text-muted-foreground">{authTab === "in" ? "Don't have an account? " : "Already registered? "}<button type="button" className="font-semibold text-primary" onClick={() => setAuthTab(authTab === "in" ? "up" : "in")}>{authTab === "in" ? "Sign up" : "Sign in"}</button></p>
            </div>
          </div>
        </div>}
      </section>

      {/* About */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="grid items-center gap-10 rounded-[28px] border bg-card p-8 lg:grid-cols-[0.9fr_1.1fr] lg:p-12" style={soft}>
          <div className="relative overflow-hidden rounded-3xl p-6" style={{ backgroundImage: "linear-gradient(160deg, color-mix(in oklab, hsl(var(--primary)) 75%, white), hsl(var(--primary)))" }}>
            <span className="inline-flex rounded-lg bg-card px-3 py-1.5 text-sm font-semibold">{s.brandName}</span>
            <div className="mt-6 rotate-[-4deg] rounded-2xl bg-card p-4 shadow-2xl">
              <div className="flex gap-1.5">{["bg-destructive", "bg-amber-400", "bg-emerald-500"].map((c) => <span key={c} className={`size-2.5 rounded-full ${c}`} />)}</div>
              <div className="mt-3 space-y-1.5 text-sm">{MENU.map(([I, l], i) => <div key={l} style={i === 0 ? grad : undefined} className={`flex items-center gap-2 rounded-xl px-3 py-2 ${i === 0 ? "text-primary-foreground" : "text-muted-foreground"}`}><I className="size-4" />{l}</div>)}</div>
            </div>
            <span className="absolute right-6 top-16 grid size-11 place-items-center rounded-full bg-card shadow-lg"><Youtube className="size-5" style={{ color: "#FF0000" }} /></span>
            <span className="absolute bottom-8 right-10 grid size-11 place-items-center rounded-full bg-card shadow-lg"><Facebook className="size-5" style={{ color: "#1877F2" }} /></span>
          </div>
          <div>
            <Pill>About {s.brandName}</Pill>
            <h2 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl" style={display}>World's Most Trusted SMM Panel</h2>
            <p className="mt-5 text-xl text-primary">Boost Your Reach. Build Your Brand. Grow Your Business</p>
            <p className="mt-3 text-lg font-medium">Real growth for creators, businesses and agencies — starting at ₹0.01</p>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">Growing on social media is harder than it looks — but it doesn't have to be expensive. {s.brandName} serves customers across 120+ countries with services for every major platform. Every order starts in seconds and comes backed by 24/7 live support.</p>
            <div className="mt-7 flex items-center justify-between rounded-2xl border p-2">
              <GradBtn onClick={() => go("dashboard")}>Register Now <CircleArrowRight className="size-4" /></GradBtn>
              <div className="flex gap-2"><span className="grid size-11 place-items-center rounded-xl bg-muted text-muted-foreground"><ChevronLeft className="size-4" /></span><span className="grid size-11 place-items-center rounded-xl text-primary-foreground" style={grad}><ChevronRight className="size-4" /></span></div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <Pill>Our Process</Pill>
        <h2 className="mt-4 text-4xl font-semibold sm:text-5xl" style={display}>How it works</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([I, h, d], i) => (
            <div key={h} className="relative rounded-3xl border bg-card p-7" style={soft}>
              <span className="absolute right-6 top-5 text-5xl font-bold text-primary/10" style={display}>0{i + 1}</span>
              <span className="grid size-14 place-items-center rounded-2xl text-primary-foreground" style={grad}><I className="size-6" /></span>
              <h3 className="mt-5 text-lg font-semibold">{h}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Order form + checklist */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 lg:grid-cols-[0.75fr_1.25fr]">
        <div className="rounded-[36px] border-[10px] border-foreground bg-card p-4 text-xs shadow-2xl">
          <p className="flex items-center gap-2 font-bold"><span className="grid size-5 place-items-center rounded-full bg-primary text-[10px] text-primary-foreground">1</span><Search className="size-3.5 text-primary" />SEARCH OR PICK A SERVICE</p>
          <div className="mt-2 rounded-lg border bg-muted/50 px-3 py-2 text-muted-foreground">Search service</div>
          <div className="mt-2 flex items-center gap-2 rounded-lg border px-3 py-2"><Instagram className="size-3.5" style={{ color: "#E1306C" }} />Instagram Followers [Auto Refill]</div>
          <div className="mt-2 rounded-lg border px-3 py-2">146 - Instagram Followers [Refill 30 Days]</div>
          <p className="mt-4 flex items-center gap-2 font-bold"><span className="grid size-5 place-items-center rounded-full bg-primary text-[10px] text-primary-foreground">2</span><Settings2 className="size-3.5 text-primary" />CONFIGURE YOUR ORDER</p>
          <div className="mt-2 grid grid-cols-2 gap-2 rounded-xl bg-primary/5 p-2">{SPECS.map(([I, l, v]) => <div key={l} className="flex items-center gap-2 rounded-lg bg-card p-2"><I className="size-4 text-primary" /><div><div className="text-[9px] uppercase text-muted-foreground">{l}</div><b>{v}</b></div></div>)}</div>
          <div className="mt-2 rounded-lg border px-3 py-2 text-muted-foreground">Link</div>
          <div className="mt-2 rounded-lg border px-3 py-2 text-muted-foreground">Quantity</div>
          <div className="mt-3 rounded-lg py-2 text-center font-semibold text-primary-foreground" style={grad}>Submit order</div>
        </div>
        <div>
          <h2 className="text-4xl font-semibold leading-tight" style={display}>Choose {s.brandName}'s SMM Panel for Your Social Media Success</h2>
          <p className="mt-5 leading-relaxed text-muted-foreground">Standing out on social media today isn't just about posting content — it's about reaching the right people at the right time. Our panel helps businesses, creators and agencies grow faster with reliable, easy-to-manage services.</p>
          <p className="mt-6 font-medium">Here is what you get when you choose {s.brandName}:</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">{BULLETS.map((b) => <li key={b} className="flex gap-2"><span className="text-[10px] leading-5">▶</span>{b}</li>)}</ul>
          <GradBtn onClick={() => go("dashboard")} className="mt-8">Register Now <CircleArrowRight className="size-4" /></GradBtn>
        </div>
      </section>

      {/* Platform tabs */}
      <section className="mx-auto max-w-6xl border-t px-4 py-20 text-center">
        <h2 className="text-4xl font-semibold sm:text-5xl" style={display}>Why Choose {s.brandName} for SMM Services?</h2>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {PLATFORMS.map((x) => (
            <button key={x.id} type="button" onClick={() => setTab(x.id)} style={tab === x.id ? grad : undefined} className={`flex items-center gap-2 rounded-full border py-2 pl-2 pr-5 text-sm font-medium ${tab === x.id ? "border-transparent text-primary-foreground" : "bg-card"}`}>
              <span className="grid size-7 place-items-center rounded-full text-primary-foreground" style={{ background: tab === x.id ? "rgb(255 255 255 / .25)" : x.dot }}><x.icon className="size-3.5" /></span>{x.label}
            </button>
          ))}
        </div>
        <div className="mx-auto mt-10 flex max-w-3xl items-center gap-5 rounded-3xl p-7 text-left text-primary-foreground" style={{ background: p.grad, boxShadow: "0 20px 40px -15px rgb(0 0 0 / .35)" }}>
          <span className="grid size-[72px] place-items-center rounded-2xl" style={{ background: "rgb(255 255 255 / .2)" }}><p.icon className="size-9" /></span>
          <div><h3 className="text-xl font-bold">{p.title}</h3><p className="mt-1 text-sm opacity-90">{p.line}</p></div>
        </div>
        <h3 className="mt-8 text-2xl font-bold">{p.title}</h3>
        <p className="mx-auto mt-3 max-w-3xl leading-relaxed text-muted-foreground">{p.body}</p>
        <button type="button" onClick={() => go("dashboard")} className="mt-6 inline-flex items-center gap-2 font-semibold text-primary">Register now <span className="grid size-8 place-items-center rounded-full text-primary-foreground" style={grad}><ArrowRight className="size-4" /></span></button>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="flex flex-col items-center justify-between gap-4 rounded-3xl px-8 py-8 md:flex-row" style={navy}>
          <h2 className="text-2xl font-medium sm:text-3xl" style={display}>Start Rising on Social media Now !</h2>
          <GradBtn onClick={() => go("dashboard")}>Register Now <CircleArrowRight className="size-4" /></GradBtn>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 pb-24">
        <h2 className="text-center text-4xl font-semibold sm:text-5xl" style={display}>Why Choose {s.brandName}?</h2>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(([I, h, d], i) => (
            <div key={h} className={`rounded-3xl border bg-card p-7 ${i % 2 ? "lg:translate-y-6" : ""}`} style={soft}>
              <span className="grid size-16 place-items-center rounded-2xl bg-primary/10 text-primary"><I className="size-8" /></span>
              <h3 className="mt-6 text-xl font-medium">{h}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={navy}>
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-16 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <div className="text-2xl font-bold" style={display}>{word}</div>
            <p className="mt-6 max-w-xs text-sm leading-relaxed opacity-60">Reach out to our support team if you want to buy a new panel, or integrate an existing panel using our API.</p>
            <div className="mt-6 flex flex-wrap gap-2 text-xs font-bold">{["VISA", "Mastercard", "UPI", "Paytm", "Crypto"].map((x) => <span key={x} className="rounded-md px-2 py-1" style={{ background: "rgb(255 255 255 / .08)" }}>{x}</span>)}</div>
            <GradBtn onClick={() => go("dashboard")} className="mt-8">Start Rising on Social media</GradBtn>
          </div>
          {([["SMM Panel by Countries", ["India", "USA", "Kenya", "Nigeria", "UAE", "United Kingdom"].map((x) => `SMM Panel ${x}`)], ["Quick Links", ["Home", "Sign up", "Services", "API", "How it works", "Blogs"]], ["Services", ["YouTube", "Instagram", "Facebook", "TikTok", "LinkedIn", "Telegram"].map((x) => `${x} SMM Panel`)]] as const).map(([h, items]) => (
            <div key={h} className="rounded-2xl border p-6" style={{ borderColor: "rgb(255 255 255 / .1)", background: "rgb(255 255 255 / .03)" }}>
              <h4 className="border-b pb-4 text-lg font-medium" style={{ borderColor: "rgb(255 255 255 / .1)" }}>{h}</h4>
              <ul className="mt-4 space-y-3 text-sm opacity-70">{items.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </div>
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 border-t px-4 py-5 text-sm sm:flex-row" style={{ borderColor: "rgb(255 255 255 / .1)" }}>
          <span className="opacity-60">©Copyright {s.brandName}. All Rights Reserved</span>
          <span className="flex items-center gap-3 opacity-80">Follow us on {[Facebook, Instagram, Youtube, Send].map((I, i) => <span key={i} className="grid size-8 place-items-center rounded-full" style={{ background: "rgb(255 255 255 / .1)" }}><I className="size-4" /></span>)}</span>
        </div>
      </footer>
    </div>
  );
}

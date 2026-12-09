import { useState, type CSSProperties, type ReactNode } from "react";
import { Home, ShoppingBag, Layers, Wallet, History, Droplets, RefreshCw, UserCircle, Ticket, Network, GitBranch, Rss, ChevronRight, Menu, Sparkles, ArrowDown, Send, MessageCircle, Sun, IndianRupee, Bell, LogOut, ShoppingCart, BellRing, Search, ChevronDown, Info, Clock, Gauge, Ban, ShieldCheck, Star, Zap, Instagram, Youtube, Facebook, Check, ListChecks, CircleDot, Loader, Undo2, Copy } from "lucide-react";
import type { ThemeSettings } from "@/lib/panel-themes";
import type { PanelPage } from "./PanelSite";

type View = "new" | "funds" | "orders";
const grad: CSSProperties = { backgroundImage: "linear-gradient(135deg, color-mix(in oklab, hsl(var(--primary)) 70%, white), hsl(var(--primary)))", boxShadow: "0 6px 18px color-mix(in oklab, hsl(var(--primary)) 30%, transparent)" };
const bar: CSSProperties = { backgroundImage: "linear-gradient(100deg, color-mix(in oklab, hsl(var(--primary)) 60%, hsl(var(--panel-navy))), hsl(var(--primary)))" };
const glass: CSSProperties = { background: "rgb(255 255 255 / .14)", border: "1px solid rgb(255 255 255 / .22)" };

const SIDE: [string, [typeof Home, string, View | null][]][] = [
  ["Order", [[Home, "New order", "new"], [ShoppingBag, "Mass order", null], [Layers, "Services", null]]],
  ["Payment", [[Wallet, "Add Funds", "funds"]]],
  ["Order", [[History, "Order History", "orders"], [Droplets, "Drip Feed", null], [RefreshCw, "Subscriptions", null]]],
  ["Other", [[UserCircle, "Account", null], [Ticket, "Support", null], [Network, "Child panel", null], [GitBranch, "Api", null], [Rss, "Updates", null]]],
];
const UPDATES = ["Instagram Video/Reel Views [1M/Day] [Cheapest] (₹0.002)", "Facebook Video/Reel Views [0-30 Min] [30 Days Refill] (₹0.0369)", "Instagram Followers [200-500K/D] [Less Drop] [365 Days]", "Twitter Followers [R30] [Less Drop] [Instant] (₹5.85)", "YouTube Views [Non Drop] [Lifetime] (₹0.79)", "Telegram Post Views [1 Post] (₹0.002)"];
const SPECS = [[Clock, "Avg. time", "—", "#3b82f6"], [Gauge, "Speed", "500K / DAY", "#10b981"], [RefreshCw, "Refill", "Yes", "#8b5cf6"], [Ban, "Cancel", "YES", "#ef4444"], [ShieldCheck, "Drop", "May Drop", "#f59e0b"], [Star, "Quality", "MIXED", "#06b6d4"]] as const;
const ORDERS = [["145456404", "2026-12-09 16:57", "instagram.com/reel/DgEpx…", "₹0.0003", "128", "Instagram Reel Views [Cheapest]", "Processing"], ["145456098", "2026-12-09 16:40", "instagram.com/reel/Dhp0X…", "₹0.0003", "164", "Instagram Reel Views [Cheapest]", "Completed"], ["145455870", "2026-12-08 21:12", "youtube.com/watch?v=a8…", "₹0.79", "1000", "YouTube Views [Non Drop]", "Pending"], ["145455102", "2026-12-08 10:05", "t.me/mychannel/52", "₹0.002", "500", "Telegram Post Views", "Partial"]] as const;
const FUNDS = [["1153540", "2026-12-08 08:38"], ["1152904", "2026-12-06 00:10"], ["1152059", "2026-12-03 00:47"], ["1151155", "2026-11-30 11:41"]] as const;

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl border bg-card p-6 ${className}`} style={{ boxShadow: "0 10px 40px -18px color-mix(in oklab, hsl(var(--primary)) 30%, transparent)" }}>{children}</div>;
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return <div className="mt-5"><p className="mb-2 text-sm font-semibold">{label}</p>{children}</div>;
}
const box = "flex items-center gap-2 rounded-2xl border bg-muted/50 px-4 py-3.5 text-sm";

interface Props { s: ThemeSettings; go: (p: PanelPage) => void; display: CSSProperties }

export function OrbitDashboard({ s, go, display }: Props) {
  const [view, setView] = useState<View>("new");
  const [plat, setPlat] = useState("All");
  const [filter, setFilter] = useState("All");
  const title = view === "new" ? "New order" : view === "funds" ? "Add funds" : "Orders";
  const half = Math.ceil(s.brandName.length / 2);

  return (
    <div className="flex min-h-screen gap-5 p-4 text-sm">
      <aside className="hidden w-64 shrink-0 rounded-3xl bg-card p-5 lg:block" style={{ boxShadow: "0 10px 40px -18px color-mix(in oklab, hsl(var(--primary)) 25%, transparent)" }}>
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => go("home")} className="flex items-center gap-2 text-lg font-semibold" style={display}>
            {s.logoUrl ? <img src={s.logoUrl} alt="" className="size-11 rounded-xl object-cover" /> : <span className="grid size-11 place-items-center rounded-xl text-primary-foreground" style={grad}><Sparkles className="size-5" /></span>}
            <span><span className="text-primary">{s.brandName.slice(0, half)}</span>{s.brandName.slice(half)}</span>
          </button>
          <span className="grid size-10 place-items-center rounded-full text-primary-foreground" style={grad}><Menu className="size-5" /></span>
        </div>
        <div className="mt-6 flex items-center gap-3 rounded-2xl bg-primary/5 p-3 font-semibold"><span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary"><Sparkles className="size-4" /></span>Dashboard<ArrowDown className="ml-auto size-4" /></div>
        {SIDE.map(([sec, items], i) => (
          <div key={sec + i} className="mt-6">
            <p className="border-b pb-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">{sec}</p>
            <div className="mt-2 space-y-1">
              {items.map(([I, l, v]) => (
                <button key={l} type="button" onClick={() => v && setView(v)} className={`flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left ${v === view ? "bg-primary/10 font-semibold text-primary" : "text-muted-foreground hover:bg-muted"}`}>
                  <span className="grid size-8 place-items-center rounded-lg bg-primary/5"><I className="size-4" /></span>{l}<ChevronRight className="ml-auto size-4 opacity-50" />
                </button>
              ))}
            </div>
          </div>
        ))}
        <p className="mt-8 border-b pb-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">Contact us</p>
        <div className="mt-3 grid grid-cols-4 gap-2">{[Send, MessageCircle, Wallet, UserCircle].map((I, i) => <span key={i} className="grid h-12 place-items-center rounded-xl bg-primary/5 text-primary"><I className="size-4" /></span>)}</div>
      </aside>

      <main className="min-w-0 flex-1 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-3xl px-6 py-5 text-primary-foreground" style={bar}>
          <div><p className="font-semibold">Home &gt; <span className="text-base">{title}</span></p><p className="mt-0.5 font-medium opacity-90">Place your orders from here</p></div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-2xl px-4 py-2 font-medium leading-tight" style={glass}>Speed<br />Theme</span>
            {[Send, MessageCircle, Sun, IndianRupee, Bell].map((I, i) => <span key={i} className="relative grid size-12 place-items-center rounded-2xl" style={glass}><I className="size-5" />{i === 4 && <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-destructive text-[10px]">3</span>}</span>)}
            <span className="flex items-center gap-3 rounded-2xl px-4 py-3 text-base" style={glass}>₹0.87 <Wallet className="size-5" /></span>
            <button type="button" onClick={() => go("home")} className="flex items-center gap-3 rounded-2xl px-4 py-3 text-base" style={glass}>Logout <LogOut className="size-5" /></button>
          </div>
        </header>

        {view === "new" && <>
          <div className="grid rounded-2xl border bg-card sm:grid-cols-2">
            <div className="px-4 py-3"><p className="text-xs font-bold uppercase text-primary">Welcome</p><p className="font-semibold">you@example.com</p></div>
            <div className="border-t px-4 py-3 sm:border-l sm:border-t-0"><p className="text-[11px] font-bold uppercase text-muted-foreground">Total orders</p><p className="text-xl font-bold text-primary">145456428</p></div>
          </div>
          <div className="flex items-center justify-between"><h2 className="text-lg font-bold" style={display}>Our Social media Services</h2><span className="rounded-full bg-card px-4 py-1.5 font-semibold text-primary">Hide</span></div>
          <div className="grid gap-6 xl:grid-cols-2">
            <Card>
              <div className="grid grid-cols-3 gap-2 rounded-2xl border bg-muted/40 p-2">
                {([[ShoppingCart, "New Order"], [ShoppingBag, "Mass Order"], [BellRing, "Auto Subscription"]] as const).map(([I, l], i) => <span key={l} style={i === 0 ? grad : undefined} className={`flex items-center justify-center gap-2 rounded-xl py-3 font-medium ${i === 0 ? "text-primary-foreground" : "bg-card"}`}><I className="size-4" />{l}</span>)}
              </div>
              <div className="mt-5 flex gap-2 overflow-x-auto rounded-2xl border bg-muted/40 p-2">
                {([["All", Check, "hsl(var(--primary))"], ["Instagram", Instagram, "#E1306C"], ["YouTube", Youtube, "#FF0000"], ["Telegram", Send, "#229ED9"], ["Facebook", Facebook, "#1877F2"]] as const).map(([l, I, c]) => (
                  <button key={l} type="button" onClick={() => setPlat(l)} style={plat === l ? grad : undefined} className={`flex shrink-0 items-center gap-2 rounded-full py-2 pl-2 pr-4 font-medium ${plat === l ? "text-primary-foreground" : "bg-card"}`}>
                    <span className="grid size-7 place-items-center rounded-full text-primary-foreground" style={{ background: plat === l ? "rgb(255 255 255 / .25)" : c }}><I className="size-3.5" /></span>{l}
                  </button>
                ))}
              </div>
              <h3 className="mt-6 text-base font-bold">Enter your details</h3>
              <div className="mt-3 rounded-2xl border bg-muted/30 p-5">
                <p className="flex items-center gap-3 font-bold uppercase tracking-wide text-muted-foreground"><span className="grid size-6 place-items-center rounded-full bg-primary text-xs text-primary-foreground">1</span>Search or pick a service</p>
                <div className={`${box} mt-4 text-muted-foreground`}><Search className="size-4 text-foreground" />Search service...</div>
                <Field label="Category"><div className={box}>Featured Services<ChevronDown className="ml-auto size-4" /></div></Field>
                <Field label="Service"><div className={box}><span className="truncate">14218 - Instagram Video/Reel Views [100M] [Fast] - ₹0.0015 per 1000</span><ChevronDown className="ml-auto size-4 shrink-0" /></div></Field>
              </div>
              <div className="mt-5 rounded-2xl border bg-muted/30 p-5">
                <p className="flex items-center gap-3 font-bold uppercase tracking-wide text-muted-foreground"><span className="grid size-6 place-items-center rounded-full bg-primary text-xs text-primary-foreground">2</span>Configure your order</p>
                <Field label="Description">
                  <div className="grid grid-cols-2 gap-3 rounded-2xl bg-primary/5 p-4 sm:grid-cols-3">
                    {SPECS.map(([I, l, v, c]) => <div key={l} className="flex items-center gap-3 rounded-xl bg-card p-3"><span className="grid size-9 shrink-0 place-items-center rounded-full text-primary-foreground" style={{ background: c }}><I className="size-4" /></span><div><p className="text-[11px] uppercase text-muted-foreground">{l}</p><p className="font-bold">{v}</p></div></div>)}
                  </div>
                </Field>
                <div className="mt-4 rounded-2xl bg-primary/5 p-4 leading-relaxed"><p className="flex items-center gap-1.5 font-semibold text-primary"><Info className="size-4" />Read before you order :</p><p className="mt-2 font-semibold">Service ID: 14218</p><p className="mt-2">High Speed<br />500k Per Day Speed<br />No speed up — cancel takes up to 48 hours</p></div>
                <Field label="Link"><div className={`${box} h-14`} /></Field>
                <Field label="Quantity"><div className={`${box} h-14`} /></Field>
                <span className="mt-2 inline-block rounded-md border px-2 py-1 text-xs">Min: 100 - Max: 2147483647</span>
                <label className="mt-4 flex items-center gap-2 font-semibold"><input type="checkbox" />Drip-feed</label>
                <div className="mt-4 rounded-2xl border bg-card px-4 py-3">Charge: <b>₹0.0000</b></div>
                <button type="button" style={grad} className="mt-4 w-full rounded-2xl py-4 text-base font-bold text-primary-foreground">Submit</button>
              </div>
            </Card>
            <Card className="h-fit">
              <div className="flex items-center gap-4"><span className="grid size-16 place-items-center rounded-2xl text-primary-foreground" style={grad}><Zap className="size-7" /></span><div><p className="text-xs font-bold">{s.brandName} Daily Most Used Service</p><p className="font-medium text-muted-foreground">Service Updates</p></div></div>
              <div className="mt-6 space-y-3">{UPDATES.map((u) => <div key={u} className="rounded-3xl bg-primary/5 px-6 py-4 text-[15px] font-medium leading-snug">{u}</div>)}</div>
            </Card>
          </div>
        </>}

        {view === "funds" && (
          <div className="grid gap-6 xl:grid-cols-2">
            <Card>
              <h2 className="flex items-center gap-3 text-2xl" style={display}><span className="grid size-10 place-items-center rounded-xl text-primary-foreground" style={grad}><Wallet className="size-5" /></span>Add Funds</h2>
              <p className="mt-6 border-b pb-4 text-2xl">Deposit your funds</p>
              <Field label="Method"><div className={`${box} bg-card text-base`}>Paytm - PhonePe - GPay - BHIM [1% Bonus Above ₹50]<ChevronDown className="ml-auto size-4" /></div></Field>
              <Field label="Instruction">
                <div className="grid place-items-center rounded-2xl border bg-card p-8">
                  <div className="grid size-56 grid-cols-7 gap-1 rounded-lg bg-card p-2">{Array.from({ length: 49 }, (_, i) => <span key={i} className={((i * 7 + 3) % 5 < 3 || [0, 6, 42].includes(i)) ? "bg-foreground" : ""} />)}</div>
                  <p className="mt-3 text-muted-foreground">Scan & pay with any UPI app</p>
                </div>
              </Field>
              <Field label="Order ID"><div className={`${box} h-14 bg-card`} /></Field>
              <Field label="Amount"><div className={`${box} h-14 bg-card`} /></Field>
              <button type="button" style={grad} className="mt-6 w-full rounded-2xl py-4 text-base font-bold text-primary-foreground">Check</button>
            </Card>
            <Card className="h-fit">
              <h2 className="flex items-center gap-3 text-2xl" style={display}><span className="grid size-10 place-items-center rounded-xl text-primary-foreground" style={grad}><History className="size-5" /></span>Fund History</h2>
              <div className="mt-6 overflow-x-auto">
                <div className="grid min-w-[480px] grid-cols-[1fr_1.6fr_1.6fr_0.8fr] rounded-2xl border px-4 py-4 text-base font-medium"><span>ID</span><span>Date</span><span>Method</span><span>Amount</span></div>
                {FUNDS.map(([id, d], i) => <div key={id} className="mt-3 grid min-w-[480px] grid-cols-[1fr_1.6fr_1.6fr_0.8fr] rounded-2xl border px-4 py-4 text-base"><span>{id}</span><span>{d}</span><span className="truncate">Paytm - PhonePe</span><span>₹{[5, 10, 2, 25][i]}</span></div>)}
              </div>
            </Card>
          </div>
        )}

        {view === "orders" && <>
          <div className="relative overflow-hidden rounded-3xl bg-primary/10 p-8">
            <p className="text-lg font-medium text-primary">Hello you@example.com 👋</p>
            <h2 className="mt-2 text-2xl font-medium text-primary" style={display}>Your Past Order</h2>
            <p className="mt-3 max-w-xl text-base text-muted-foreground">Trusted by creators. Built for growth. Whether you're building your brand or boosting your clients, {s.brandName} makes social media growth effortless and affordable.</p>
            <div className="absolute -bottom-6 right-6 hidden w-64 rotate-[-6deg] rounded-2xl bg-card p-4 shadow-2xl md:block">{["New Order", "Mass order", "Add Fund", "Order History"].map((l, i) => <div key={l} style={i === 3 ? grad : undefined} className={`rounded-xl px-3 py-2 text-xs ${i === 3 ? "text-primary-foreground" : "text-muted-foreground"}`}>{l}</div>)}</div>
          </div>
          <h2 className="border-b pb-4 text-2xl font-semibold" style={display}>Order Status</h2>
          <div className="flex flex-wrap items-center gap-3">
            {([["All", ListChecks], ["Pending", Clock], ["Completed", Check], ["Partial", CircleDot], ["Processing", Loader], ["Refunded", Undo2]] as const).map(([l, I]) => (
              <button key={l} type="button" onClick={() => setFilter(l)} className={`flex items-center gap-2 rounded-full border px-5 py-2.5 text-base ${filter === l ? "border-primary bg-card font-semibold text-primary" : "bg-muted/50 text-muted-foreground"}`}><I className="size-4" />{l}</button>
            ))}
            <div className={`${box} w-64 justify-between text-muted-foreground`}>Search<Search className="size-4 text-foreground" /></div>
          </div>
          <Card className="overflow-x-auto p-4">
            <div className="grid min-w-[900px] grid-cols-[1.2fr_1fr_1.8fr_0.8fr_0.8fr_2fr_1fr] items-center rounded-2xl bg-card px-4 py-4 font-semibold"><span className="flex items-center gap-2"><input type="checkbox" />ID <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs text-primary-foreground" style={grad}><Copy className="size-3" />Copy</span></span><span>Date</span><span>Link</span><span>Charge</span><span>Quantity</span><span>Service</span><span>Status</span></div>
            {ORDERS.filter((o) => filter === "All" || o[6] === filter).map(([id, d, l, c, q, sv, st]) => (
              <div key={id} className="mt-3 grid min-w-[900px] grid-cols-[1.2fr_1fr_1.8fr_0.8fr_0.8fr_2fr_1fr] items-center rounded-2xl border bg-card px-4 py-5">
                <span className="flex items-center gap-2"><input type="checkbox" /><span className="rounded-full px-3 py-1.5 font-semibold" style={{ background: "hsl(var(--panel-navy))", color: "hsl(var(--panel-navy-foreground))" }}>{id}</span></span>
                <span>{d}</span><span className="truncate text-primary">https://{l}</span><span>{c}</span><span>{q}</span><span><b className="text-primary">s13636</b> - {sv}</span><span>{st}</span>
              </div>
            ))}
          </Card>
        </>}
      </main>
    </div>
  );
}

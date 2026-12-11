import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, BarChart3, ChevronDown, Code2, Facebook, Headphones, Instagram, Layers, Linkedin,
  ListOrdered, Menu, MessageSquare, Minus, Music2, PlayCircle, Plus, Send, Settings2, ShieldCheck, ShoppingCart, Timer, Twitter,
  UserPlus, Wallet, X, Youtube, type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useOrdersCount } from "@/hooks/useOrdersCount";
import { useWallet } from "@/hooks/useWallet";
import { useServices } from "@/hooks/useServices";
import { useSelectedCurrency } from "@/hooks/useProfile";
import type { ThemeSettings } from "@/lib/panel-themes";
import logoIcon from "@/assets/logo-icon.png";
import heroImage from "@/assets/ember-hero.webp.asset.json";
import benefitImage from "@/assets/ember-benefit.webp.asset.json";
import "./ember-eclipse.css";

const BRAND = "RussianSMMPanel";
const HOME = "/demo/ember-eclipse";

// Brand colours of the social networks themselves, used only for their own icons.
const PLATFORMS: { name: string; match: string[]; icon: LucideIcon; hue: string; text: string[] }[] = [
  { name: "Facebook", match: ["facebook"], icon: Facebook, hue: "214 89% 52%", text: ["Find the Facebook services for pages, posts and videos in one catalogue.", "Each listing shows the link it needs, its price and its quantity limits, so you can compare before you order."] },
  { name: "Instagram", match: ["instagram"], icon: Instagram, hue: "330 80% 52%", text: ["Browse the Instagram services for profiles, posts, Reels and stories.", "Use Natural Drip-Feed on supported services to spread a delivery over time. Only a public link is needed."] },
  { name: "YouTube", match: ["youtube"], icon: Youtube, hue: "0 100% 45%", text: ["Compare the YouTube services for videos, channels and engagement.", "Check the requirements of each service before you paste your video link, then follow the order from your history."] },
  { name: "Telegram", match: ["telegram"], icon: Send, hue: "200 85% 48%", text: ["See the Telegram services for channels, groups and posts.", "Quantities, rates and delivery notes come from the live catalogue, so what you read is what you order."] },
  { name: "TikTok", match: ["tiktok"], icon: Music2, hue: "0 0% 12%", text: ["Open the TikTok services for videos and profiles.", "Combine services in one visit and pay from a single wallet balance. Every order stays in your history."] },
];
const MORE: [string, LucideIcon, string][] = [["X (Twitter)", Twitter, "0 0% 8%"], ["LinkedIn", Linkedin, "201 100% 35%"], ["Discord", MessageSquare, "235 86% 65%"]];

const hue = (value: string) => ({ "--ee-brand": value }) as CSSProperties;

function Pill({ children }: { children: ReactNode }) {
  return <span className="ee-pill"><span><i aria-hidden="true" />{children}</span></span>;
}

function Title({ pill, children, text }: { pill: string; children: ReactNode; text?: string }) {
  return <div className="ee-title"><Pill>{pill}</Pill><h2>{children}</h2>{text && <p>{text}</p>}</div>;
}

function Tabs({ active, onPick }: { active: string; onPick: (name: string) => void }) {
  return (
    <div className="ee-tabs" role="tablist" aria-label="Platforms">
      {PLATFORMS.map(({ name, icon: Icon, hue: brand }) => (
        <button key={name} type="button" role="tab" aria-selected={name === active} className={name === active ? "ee-tab ee-tab-active" : "ee-tab"} onClick={() => onPick(name)}>
          <span style={hue(brand)}><Icon aria-hidden="true" /></span>{name}
        </button>
      ))}
    </div>
  );
}

export function EmberHeader() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);

  // Sits below the theme preview bar when one is shown above the page.
  useEffect(() => {
    const header = ref.current;
    const bar = header?.closest("[data-theme]")?.previousElementSibling as HTMLElement | null;
    if (!header || !bar) return;
    const apply = () => header.style.setProperty("--ee-top", `${bar.offsetHeight}px`);
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);

  const anchor = (id: string) => (pathname.startsWith("/demo/") ? `#${id}` : `${HOME}#${id}`);
  return (
    <header ref={ref} className="ee-header">
      <div className="ee-header-inner">
        <Link className="ee-brand" to={HOME}><img src={logoIcon} alt="" /><span>Russian<b>SMMPanel</b></span></Link>
        <button type="button" className="ee-menu-button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        <nav aria-label="Main navigation" className={open ? "ee-nav ee-nav-open" : "ee-nav"} onClick={() => setOpen(false)}>
          <div className="ee-drop">
            <Link to="/public-services">Services<ChevronDown aria-hidden="true" /></Link>
            <div>{PLATFORMS.map(({ name }) => <Link key={name} to="/public-services">{name} services</Link>)}</div>
          </div>
          <a href={anchor("ee-pricing")}>Pricing</a>
          <div className="ee-drop">
            <a href={anchor("ee-faq")}>Company<ChevronDown aria-hidden="true" /></a>
            <div><Link to="/terms">Terms of Service</Link><Link to="/privacy">Privacy Policy</Link><Link to="/refund">Refund Policy</Link><Link to="/api-docs">API Documentation</Link></div>
          </div>
          <a href={anchor("ee-about")}>About</a>
          <Link to="/contact">Contact</Link>
          <div className="ee-header-actions">
            <Link className="ee-btn" to={user ? "/order" : "/login"}>{user ? "Dashboard" : "Log In"}<ArrowUpRight aria-hidden="true" /></Link>
            <Link className="ee-btn ee-btn-outline" to={user ? "/wallet" : "/register"}>{user ? "Add Funds" : "Sign Up"}<ArrowUpRight aria-hidden="true" /></Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

function usePlatformServices() {
  const { data: services = [], isLoading } = useServices();
  const inPlatform = (item: (typeof PLATFORMS)[number]) =>
    services.filter((service) => item.match.some((word) => `${service.name} ${service.category}`.toLowerCase().includes(word)));
  return { services, isLoading, inPlatform };
}

function Packages() {
  const [chosen, setChosen] = useState<string | null>(null);
  const { isLoading, inPlatform } = usePlatformServices();
  const { formatCurrency } = useSelectedCurrency();
  // Until a platform is picked, open the first one that has services in the catalogue.
  const platform = PLATFORMS.find((item) => item.name === chosen) ?? PLATFORMS.find((item) => inPlatform(item).length > 0) ?? PLATFORMS[0];
  const Icon = platform.icon;
  const shown = inPlatform(platform).sort((a, b) => a.price - b.price).slice(0, 6);
  return (
    <section className="ee-band ee-band-tint">
      <div className="ee-wrap ee-section">
        <Title pill="Our Packages" text="Pick a platform to see the current catalogue prices. Every card reads its rate and limits from the live service list.">All Social Media Services.<br /><em>One Growth Partner.</em></Title>
        <Tabs active={platform.name} onPick={setChosen} />
        <div className="ee-packages" style={hue(platform.hue)}>
          {shown.map((service) => (
            <article key={service.id}>
              <header><span className="ee-package-icon"><Icon aria-hidden="true" /></span><Pill>{service.category}</Pill></header>
              <small>Starting From</small>
              <strong>{formatCurrency(service.price)}<i> / 1,000</i></strong>
              <h3>{service.name}</h3>
              <ul>
                <li><BadgeCheck aria-hidden="true" />Minimum {service.min_quantity.toLocaleString()}</li>
                <li><BadgeCheck aria-hidden="true" />Maximum {service.max_quantity.toLocaleString()}</li>
                <li><BadgeCheck aria-hidden="true" />No password required</li>
              </ul>
              <Link className="ee-btn" to="/order">Order {platform.name} Service<ArrowUpRight aria-hidden="true" /></Link>
            </article>
          ))}
          {shown.length === 0 && !isLoading && (
            <div className="ee-package-empty">
              <span className="ee-package-icon"><Icon aria-hidden="true" /></span>
              <h3>{platform.name} services</h3>
              <p>No {platform.name} service is listed in the catalogue right now. Open the full service list to see everything currently available.</p>
            </div>
          )}
        </div>
        <div className="ee-center"><Link className="ee-btn" to="/public-services">Explore All Services<ArrowUpRight aria-hidden="true" /></Link></div>
      </div>
    </section>
  );
}

function Showcase() {
  const [index, setIndex] = useState(0);
  const pair = [PLATFORMS[index], PLATFORMS[(index + 1) % PLATFORMS.length]];
  return (
    <section className="ee-band ee-band-tint">
      <div className="ee-wrap ee-section">
        <Title pill="Our Services" text="Services are organised by platform. Select a network, compare the options and review the price and limits before you place an order.">Compare Popular <em>SMM Panel Services</em> Before You Order</Title>
        <Tabs active={pair[0].name} onPick={(name) => setIndex(PLATFORMS.findIndex((item) => item.name === name))} />
        <div className="ee-showcase">
          {pair.map(({ name, icon: Icon, hue: brand, text }) => (
            <article key={name}>
              <h3>{name} SMM Panel</h3>
              {text.map((line) => <p key={line}>{line}</p>)}
              <div className="ee-showcase-art" style={hue(brand)}><img src={benefitImage.url} alt="" loading="lazy" /><span><Icon aria-hidden="true" /></span></div>
              <Link className="ee-btn" to="/public-services">Explore {name} Service<ArrowUpRight aria-hidden="true" /></Link>
            </article>
          ))}
        </div>
        <div className="ee-center"><Link className="ee-btn" to="/public-services">Explore All Services<ArrowUpRight aria-hidden="true" /></Link></div>
      </div>
    </section>
  );
}

function Pricing() {
  const { services, isLoading } = usePlatformServices();
  const { formatCurrency } = useSelectedCurrency();
  const rows = [...services].sort((a, b) => a.price - b.price).slice(0, 5);
  return (
    <section id="ee-pricing" className="ee-band">
      <div className="ee-wrap ee-section">
        <Title pill="Pricing Plan" text="Rates are shown per 1,000 units and come straight from the live catalogue. The exact charge is calculated before you submit an order.">SMM Panel <em>Pricing</em> at a Glance</Title>
        <div className="ee-table">
          <table>
            <thead><tr><th>Service</th><th>Category</th><th>Rate / 1,000</th><th>Quantity</th><th>Action</th></tr></thead>
            <tbody>
              {rows.map((service) => (
                <tr key={service.id}>
                  <td>{service.name}</td>
                  <td>{service.category}</td>
                  <td>{formatCurrency(service.price)}</td>
                  <td>{service.min_quantity.toLocaleString()} – {service.max_quantity.toLocaleString()}</td>
                  <td><Link className="ee-btn" to="/order">Order Now</Link></td>
                </tr>
              ))}
              {rows.length === 0 && !isLoading && <tr><td colSpan={5}>No service is listed in the catalogue right now.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

const AUDIENCE: [string, string, string][] = [
  ["Local and E-Commerce Businesses", "Shops, online stores and service businesses can manage their social media orders from one organised dashboard. Compare prices and limits before placing an order, review your order history and follow each campaign without contacting several providers.", "View Business Services"],
  ["Content Creators and Influencers", "Support a new video or post and follow the delivery from the same dashboard you ordered it in. Every service lists its own requirements, so you know which public link to paste before you start.", "View Creator Services"],
  ["Marketing Agencies and Resellers", "Handle several client accounts from one wallet, with a full order history to report from. Connect your own tools through the API to place orders and check their status.", "View Agency Services"],
  ["Startups and Growing Brands", "Plan campaign support around a launch and spread it out with Natural Drip-Feed where it is supported. The plan is shown before you confirm, and the charge is recorded in your history.", "View Startup Services"],
];

function Audience() {
  const [index, setIndex] = useState(0);
  const [title, text, action] = AUDIENCE[index];
  const move = (step: number) => setIndex((index + step + AUDIENCE.length) % AUDIENCE.length);
  return (
    <section className="ee-band ee-band-tint">
      <div className="ee-wrap ee-section">
        <Title pill="Who can Benefit" text="Different kinds of work need the same thing: a simple way to compare and manage social media services.">Who Can Benefit From Our <em>SMM Panel Services?</em></Title>
        <article className="ee-audience">
          <div className="ee-audience-art"><img src={benefitImage.url} alt="" loading="lazy" /></div>
          <div>
            <h3>{title}</h3>
            <p>{text}</p>
            <Link className="ee-btn" to="/public-services">{action}<ArrowUpRight aria-hidden="true" /></Link>
          </div>
        </article>
        <div className="ee-audience-nav">
          <button type="button" aria-label="Previous" onClick={() => move(-1)}><ArrowLeft aria-hidden="true" /></button>
          <button type="button" aria-label="Next" onClick={() => move(1)}><ArrowRight aria-hidden="true" /></button>
          <span aria-hidden="true"><i style={{ width: `${((index + 1) / AUDIENCE.length) * 100}%` }} /></span>
        </div>
        <div className="ee-center"><Link className="ee-btn" to="/public-services">Explore All Services<ArrowUpRight aria-hidden="true" /></Link></div>
      </div>
    </section>
  );
}

const FAQ: [string, [string, string][]][] = [
  ["Choosing an SMM Panel", [
    [`What is ${BRAND}?`, `${BRAND} is an online SMM panel where you can explore social media services, add funds, place orders and track their progress from one dashboard.`],
    ["What is an SMM panel?", "An SMM panel brings social media services, ordering, your wallet and your delivery history together in one account."],
    ["Which platforms are supported?", "Open the service list to see every platform and category that is active in the catalogue right now."],
    [`Is ${BRAND} suitable for beginners?`, "Yes. You choose a service, paste the public link it asks for, set a quantity and review the charge before you submit."],
  ]],
  ["Ordering and Delivery", [
    ["How quickly will my order start?", "Start times differ by service. The service details show what to expect, and your order history shows live status."],
    ["Is there a minimum order amount?", "Every service shows its own minimum and maximum quantity on its card and on the order form."],
    ["What is Natural Drip-Feed?", "It spreads a delivery across several runs instead of sending everything at once. You can set it up on supported services."],
    ["What happens if my order is not delivered?", "Open your order history to see the status and the actions available for that order, or contact support about it."],
  ]],
  ["Payments and Refill", [
    ["How do I add funds?", "Sign in and open Add Funds. The deposit options available to your account are shown there with their instructions."],
    ["Do followers or likes drop over time?", "It depends on the service. Each one lists its own quality, refill and delivery notes, so read them before ordering."],
    ["Where can I see what I was charged?", "Every deposit and every order charge is recorded in your transaction history."],
  ]],
  ["API and Resellers", [
    [`Can I use ${BRAND} as a reseller?`, "Yes. Open the API documentation for the supported order, status and balance requests."],
    ["Where do I find my API key?", "Sign in and open API Access in your panel. Keep the key private and use it only from your own tools."],
    ["Is it safe to use for my accounts?", "You only enter the public link or username a service asks for. We never ask for your social media password."],
  ]],
];

function Questions({ start }: { start: string }) {
  const [group, setGroup] = useState(0);
  const [open, setOpen] = useState(0);
  return (
    <section id="ee-faq" className="ee-band">
      <div className="ee-wrap ee-section">
        <Title pill="FAQ">Common Questions About<br /><em>{BRAND} and SMM Panel Services</em></Title>
        <div className="ee-faq">
          <div className="ee-faq-tabs" role="tablist" aria-label="Question topics">
            {FAQ.map(([name], i) => <button key={name} type="button" role="tab" aria-selected={i === group} className={i === group ? "ee-faq-tab-active" : ""} onClick={() => { setGroup(i); setOpen(0); }}>{name}</button>)}
          </div>
          {FAQ[group][1].map(([question, answer], i) => (
            <div key={question} className={i === open ? "ee-faq-item ee-faq-open" : "ee-faq-item"}>
              <button type="button" aria-expanded={i === open} onClick={() => setOpen(i === open ? -1 : i)}>{question}<span>{i === open ? <Minus aria-hidden="true" /> : <Plus aria-hidden="true" />}</span></button>
              {i === open && <p>{answer}</p>}
            </div>
          ))}
        </div>
        <div className="ee-center"><Link className="ee-btn" to={start}>Get Started Now<ArrowUpRight aria-hidden="true" /></Link></div>
      </div>
    </section>
  );
}

export function EmberFooter({ start }: { start: string }) {
  const columns: [string, [string, string][]][] = [
    ["Quick Links", [["Services", "/public-services"], ["Sign Up", "/register"], ["Sign In", "/login"], ["API Documentation", "/api-docs"], ["Choose a Theme", "/themes"]]],
    ["Your Panel", [["New Order", "/order"], ["Order History", "/orders"], ["Add Funds", "/wallet"], ["Drip Feed", "/quick-drip"], ["Support", "/support"], ["Account Settings", "/settings"]]],
    ["Company", [["Terms of Service", "/terms"], ["Privacy Policy", "/privacy"], ["Refund Policy", "/refund"], ["Contact Us", "/contact"]]],
  ];
  return (
    <footer className="ee-footer">
      <div className="ee-wrap">
        <div className="ee-footer-top">
          <h2>The Simple Way<br />to Order Social Growth</h2>
          <div><p>Clear prices, one wallet and a full order history.<br />Everything stays in one account.</p><Link className="ee-btn ee-btn-dark" to="/public-services">See All Services<ArrowUpRight aria-hidden="true" /></Link></div>
        </div>
        <div className="ee-footer-grid">
          <div>
            <p>{BRAND} brings social media services, orders, your wallet and support together in one account.</p>
            <small>Platforms</small>
            <div className="ee-footer-social">{[Twitter, Facebook, Linkedin, Youtube, Instagram].map((Icon, i) => <span key={i}><Icon aria-hidden="true" /></span>)}</div>
          </div>
          {columns.map(([title, links]) => (
            <nav key={title} aria-label={title}><h3>{title}</h3>{links.map(([label, to]) => <Link key={label} to={to}>{label}</Link>)}</nav>
          ))}
          <div>
            <h3>Contact Info</h3>
            <Link className="ee-footer-contact" to="/contact"><Send aria-hidden="true" />Contact page</Link>
            <Link className="ee-footer-contact" to="/support"><Headphones aria-hidden="true" />Support tickets</Link>
            <Link className="ee-footer-contact" to="/api-docs"><Code2 aria-hidden="true" />API access</Link>
            <Link className="ee-footer-contact ee-footer-strong" to={start}><UserPlus aria-hidden="true" />Open your account</Link>
          </div>
        </div>
        <div className="ee-copyright">{new Date().getFullYear()} {BRAND}. All Rights Reserved.</div>
      </div>
    </footer>
  );
}

export function EmberEclipseHome({ settings }: { settings: ThemeSettings }) {
  const { user } = useAuth();
  const { data: count = 0, isPlaceholderData: countPending } = useOrdersCount();
  const { data: wallet } = useWallet();
  const { data: services = [] } = useServices();
  const { formatCurrency } = useSelectedCurrency();
  const brand = settings.brandName || BRAND;
  const start = user ? "/order" : "/register";

  const stats: [LucideIcon, string, string, string][] = [
    [ShoppingCart, user ? (countPending ? "—" : count.toLocaleString()) : "Sign in", user ? "Your Orders" : "To See Your Orders", user ? "/orders" : "/login"],
    [Wallet, user ? (wallet ? formatCurrency(wallet.balance ?? 0) : "—") : "One Wallet", user ? "Your Balance" : "For Every Order", user ? "/wallet" : "/login"],
    [Settings2, services.length ? services.length.toLocaleString() : "Live", "Active Services", "/public-services"],
    [Code2, "API", "Reseller Access", "/api-docs"],
  ];
  const guides: [LucideIcon, string, string][] = [
    [UserPlus, `How to Create Your ${brand} Account`, "/register"],
    [Wallet, "How to Add Funds to Your Account", "/wallet"],
    [ListOrdered, "How to Place and Track an Order", "/order"],
  ];
  const steps: [LucideIcon, string, string][] = [
    [UserPlus, "Create a Free Account", "Register with your email or continue with Google and open your personal dashboard. You never need to provide a social media password."],
    [Layers, "Choose an SMM Service", "Open the service catalogue and compare platforms, prices, quantities and order requirements."],
    [Wallet, "Add Funds to Your Balance", "Open Add Funds, follow the deposit instructions shown for your account and add the amount you need."],
    [BarChart3, "Submit and Track Your Order", "Paste the correct public link, enter the quantity and submit the order. Follow its progress from your order history."],
  ];
  const reasons: [string, string][] = [
    ["Service Details Shown Before You Pay", "Every service shows its rate per 1,000, its quantity limits and its notes, and the exact charge is calculated before you place the order."],
    ["Natural Drip-Feed", "Spread a delivery over several runs on supported services, with the plan shown before you confirm."],
    ["One Wallet for Every Order", "Add funds once and use the same balance on every platform. Every charge is recorded in your history."],
    ["Order Tracking in One Dashboard", "Your order history updates as an order progresses and lists the actions available for it."],
    ["API and Reseller Tools", "Use the documented requests to place orders, check status and read your balance from your own tools."],
  ];
  const reseller: [string, string][] = [
    ["API Access for Developers", "Create your key in API Access and call the documented order, status and balance requests."],
    ["Reseller Ready", "Place orders for your clients from your own tools while the charges come from one balance."],
    ["Bulk Ordering for Agencies", "Organise many orders in one account and review them together in your order history."],
    ["Order Tracking at Volume", "Check pending, in-progress and completed orders by status whenever you need a report."],
  ];
  const checks = ["No social media password required", "Clear service information before ordering", "Dashboard-based order tracking", "Natural Drip-Feed on supported services"];
  const tiles = [...PLATFORMS.map(({ name, icon, hue: brandHue }) => [name, icon, brandHue] as [string, LucideIcon, string]), ...MORE];

  return (
    <main className="ee-home">
      <EmberHeader />

      <section className="ee-hero">
        <div className="ee-wrap ee-hero-grid">
          <div>
            <p className="ee-hero-trust">Orders, wallet and support in one account</p>
            <h1>Trusted SMM Panel for <em>Every Platform</em></h1>
            <p className="ee-hero-text">{brand} is a social media panel for businesses, creators, agencies and resellers. Order services for Facebook, Instagram, YouTube, TikTok and Telegram from one dashboard, with clear pricing and order tracking. No password is required.</p>
            <ul className="ee-hero-checks">{checks.map((item) => <li key={item}><BadgeCheck aria-hidden="true" />{item}</li>)}</ul>
            <div className="ee-actions">
              <Link className="ee-btn ee-btn-outline" to={user ? "/order" : "/login"}>{user ? "Open Dashboard" : "Sign In"}<ArrowUpRight aria-hidden="true" /></Link>
              <Link className="ee-btn" to={user ? "/wallet" : "/register"}>{user ? "Add Funds" : "Sign Up Free"}</Link>
            </div>
          </div>
          <div className="ee-hero-art">
            <img src={heroImage.url} alt={`${brand} social media panel`} />
            <span className="ee-hero-chip">SMM</span>
            <span className="ee-hero-chip">Panel</span>
            <div aria-hidden="true">{PLATFORMS.map(({ name, icon: Icon, hue: brandHue }) => <i key={name} style={hue(brandHue)}><Icon /></i>)}</div>
          </div>
        </div>
      </section>

      <section className="ee-wrap ee-stats">
        {stats.map(([Icon, value, label, to]) => <Link key={label} to={to}><span><Icon aria-hidden="true" /></span><strong>{value}</strong><small>{label}</small></Link>)}
      </section>

      <section className="ee-marquee" aria-label="Supported platforms">
        <div aria-hidden="true">{[...tiles, ...tiles, ...tiles].map(([name, Icon, brandHue], i) => <span key={`${name}${i}`} style={hue(brandHue)}><Icon /></span>)}</div>
      </section>

      <section className="ee-wrap ee-section ee-guides-section">
        <Title pill="Step by Step" text="Short guides to the real screens of your account. Open any of them to continue where the work happens.">Learn How to Use<br /><em>{brand} Step by Step</em></Title>
        <div className="ee-guides">
          {guides.map(([Icon, title, to]) => (
            <Link key={title} to={to}><Icon aria-hidden="true" /><i aria-hidden="true"><PlayCircle /></i><small><PlayCircle aria-hidden="true" />Open Guide</small><strong>{title}</strong></Link>
          ))}
        </div>
      </section>

      <Packages />

      <section className="ee-band">
        <div className="ee-wrap ee-section">
          <Title pill="How it works" text={`You do not need advanced technical knowledge to use the ${brand} dashboard.`}>How to Order <em>SMM Services in 4 Simple Steps</em></Title>
          <div className="ee-steps">{steps.map(([Icon, title, text], i) => <article key={title}><span><Icon aria-hidden="true" /></span><b aria-hidden="true">0{i + 1}</b><h3>{title}</h3><p>{text}</p></article>)}</div>
          <div className="ee-center"><Link className="ee-btn" to="/public-services">Explore All Services<ArrowUpRight aria-hidden="true" /></Link></div>
        </div>
      </section>

      <Showcase />

      <section className="ee-band ee-band-fade">
        <div className="ee-wrap ee-section ee-split">
          <div>
            <Pill>Why Choose Us</Pill>
            <h2>What Makes <em>{brand} Different</em> From Other SMM Panels</h2>
            <p>Most SMM panels list similar services. The real difference is how clearly a panel explains price, limits and delivery conditions before you pay.</p>
            <Link className="ee-btn" to={start}>Get Started Now<ArrowUpRight aria-hidden="true" /></Link>
          </div>
          <div className="ee-numbered">{reasons.map(([title, text], i) => <article key={title}><b>0{i + 1}</b><h3>{title}</h3><p>{text}</p></article>)}</div>
        </div>
      </section>

      <section id="ee-about" className="ee-band">
        <div className="ee-wrap ee-section ee-about">
          <div>
            <Pill>Who we Are</Pill>
            <h2>Who We Are and Why We Built {brand}</h2>
            <p>{brand} is an online SMM panel created to make ordering social media services clearer. It brings service categories, pricing, your wallet and your order history together, so you always know what you ordered and what it cost.</p>
            <Link className="ee-btn" to="/contact">Contact {brand}<ArrowUpRight aria-hidden="true" /></Link>
          </div>
          <div className="ee-about-art"><img src={heroImage.url} alt="" loading="lazy" /></div>
        </div>
      </section>

      <Pricing />
      <Audience />

      <section className="ee-band">
        <div className="ee-wrap ee-section">
          <Title pill="Funding" text="Add funds once and use the same balance for every platform and every order. Open Add Funds to see the deposit options available for your account.">One Wallet for <em>Every Order</em> You Place</Title>
          <div className="ee-pay">
            <div>{[["Your Balance", "/wallet"], ["Add Funds", "/wallet"], ["Transactions", "/wallet"]].map(([label, to]) => <Link key={label} to={to}><span><Wallet aria-hidden="true" /></span>{label}</Link>)}</div>
            <div className="ee-pay-core"><span><img src={logoIcon} alt="" /></span><ShieldCheck aria-hidden="true" /></div>
            <div>{[["New Order", "/order"], ["Order History", "/orders"], ["Drip Feed", "/quick-drip"]].map(([label, to]) => <Link key={label} to={to}><span><ListOrdered aria-hidden="true" /></span>{label}</Link>)}</div>
          </div>
          <p className="ee-note">Every deposit and every order charge is recorded in your transaction history, so your balance always matches what you have added and spent.</p>
        </div>
      </section>

      <section className="ee-band">
        <div className="ee-wrap ee-section ee-split ee-split-top">
          <div>
            <Pill>Who Uses {brand}</Pill>
            <h2>SMM Panel <em>API and Reseller Solutions</em> for Your Tools</h2>
            <p>Connect your own systems, manage larger order volumes and keep everything on one balance.</p>
            <Link className="ee-btn" to="/api-docs">Open API Docs<ArrowUpRight aria-hidden="true" /></Link>
          </div>
          <div className="ee-numbered ee-numbered-even">{reseller.map(([title, text], i) => <article key={title}><b>0{i + 1}</b><h3>{title}</h3><p>{text}</p></article>)}</div>
        </div>
      </section>

      <section className="ee-band">
        <div className="ee-wrap ee-section ee-section-flush">
          <Title pill="Customer Experiences" text="We only show feedback that really exists, and public reviews are not published here yet."><em>Your Experience</em> Matters to Us</Title>
          <div className="ee-review">
            <img src={benefitImage.url} alt="" loading="lazy" />
            <div>
              <Timer aria-hidden="true" />
              <p>Public customer reviews are not available here yet. If you have used the panel, tell us how your order went through your support conversation and we will read it.</p>
              <strong>Share Your Feedback</strong>
              <small>Sign in and open a support ticket</small>
              <Link className="ee-btn" to="/support">Open Support<ArrowUpRight aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
      </section>

      <Questions start={start} />

      <section className="ee-wrap ee-cta-section">
        <div className="ee-cta">
          <h2>Ready to Grow Your Social Media with {brand}?</h2>
          <p>Explore the services, add funds and place your first order from one account.</p>
          <div className="ee-actions">
            <Link className="ee-btn" to={start}>{user ? "Place New Order" : "Create Free Account"}<ArrowUpRight aria-hidden="true" /></Link>
            <Link className="ee-btn ee-btn-outline" to="/public-services">See All Services<ArrowUpRight aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      <EmberFooter start={start} />
    </main>
  );
}

/** Wraps the existing sign-in and sign-up pages; the forms and their logic are unchanged. */
export function EmberEclipseAuth({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const signUp = pathname === "/register";
  return (
    <div className="ee-home ee-auth">
      <div className="ee-auth-panel">
        <Link className="ee-brand" to={HOME}><img src={logoIcon} alt="" /><span>Russian<b>SMMPanel</b></span></Link>
        <p className="ee-auth-heading">{signUp ? "Create Your Account" : "Welcome Back!"}</p>
        <p className="ee-auth-sub">{signUp ? "Sign up to open your dashboard" : "Please log in to your account"}</p>
        <nav className="ee-auth-tabs" aria-label="Account access">
          <Link className={signUp ? "ee-auth-tab-active" : ""} to="/register"><UserPlus aria-hidden="true" />Sign Up</Link>
          <Link className={signUp ? "" : "ee-auth-tab-active"} to="/login"><ArrowRight aria-hidden="true" />Sign In</Link>
        </nav>
        <div className="ee-auth-form">{children}</div>
      </div>
      <aside className="ee-auth-art">
        <Link to={HOME}><ArrowLeft aria-hidden="true" />Back</Link>
        <img src={heroImage.url} alt="" />
        <div>
          <strong>One account for every order</strong>
          <p>Services, your wallet, your order history and support stay together behind a single sign-in.</p>
          <small><ShieldCheck aria-hidden="true" />Your social media password is never requested</small>
        </div>
      </aside>
    </div>
  );
}

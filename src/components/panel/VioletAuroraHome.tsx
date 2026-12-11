import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft, ArrowUpRight, BadgeCheck, BarChart3, ChevronDown, Cloud, Code2, Facebook, Headphones, Instagram, Layers, Linkedin,
  ListOrdered, Menu, MessageSquare, Music, Music2, PlayCircle, Send, Settings2, ShieldCheck, ShoppingCart, Sparkles, Timer, TrendingUp,
  Twitch, Twitter, UserPlus, Wallet, X, Youtube, type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useOrdersCount } from "@/hooks/useOrdersCount";
import { useWallet } from "@/hooks/useWallet";
import { useServices } from "@/hooks/useServices";
import { useSelectedCurrency } from "@/hooks/useProfile";
import type { ThemeSettings } from "@/lib/panel-themes";
import logoIcon from "@/assets/logo-icon.png";
import heroImage from "@/assets/violet-hero.webp.asset.json";
import welcomeImage from "@/assets/violet-welcome.webp.asset.json";
import "./violet-aurora.css";

const BRAND = "RussianSMMPanel";

// Brand colours of the social networks themselves, used only for their own icons.
const PLATFORMS: { name: string; match: string[]; icon: LucideIcon; hue: string }[] = [
  { name: "YouTube", match: ["youtube"], icon: Youtube, hue: "0 100% 45%" },
  { name: "Facebook", match: ["facebook"], icon: Facebook, hue: "214 89% 52%" },
  { name: "Instagram", match: ["instagram"], icon: Instagram, hue: "330 80% 52%" },
  { name: "TikTok", match: ["tiktok"], icon: Music2, hue: "0 0% 12%" },
  { name: "Telegram", match: ["telegram"], icon: Send, hue: "200 85% 48%" },
  { name: "X (Twitter)", match: ["twitter"], icon: Twitter, hue: "0 0% 8%" },
  { name: "LinkedIn", match: ["linkedin"], icon: Linkedin, hue: "201 100% 35%" },
  { name: "Discord", match: ["discord"], icon: MessageSquare, hue: "235 86% 65%" },
  { name: "Spotify", match: ["spotify"], icon: Music, hue: "141 73% 38%" },
  { name: "Twitch", match: ["twitch"], icon: Twitch, hue: "264 100% 60%" },
  { name: "SoundCloud", match: ["soundcloud"], icon: Cloud, hue: "20 100% 50%" },
  { name: "Website Traffic", match: ["traffic", "website"], icon: TrendingUp, hue: "25 100% 45%" },
];

const hue = (value: string) => ({ "--va-brand": value }) as CSSProperties;

function Pill({ children }: { children: ReactNode }) {
  return <span className="va-pill"><Sparkles aria-hidden="true" />{children}</span>;
}

function Title({ pill, children, text }: { pill: string; children: ReactNode; text?: string }) {
  return <div className="va-title"><Pill>{pill}</Pill><h2>{children}</h2>{text && <p>{text}</p>}</div>;
}

export function VioletHeader() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);

  // Sits below the theme preview bar when one is shown above the page.
  useEffect(() => {
    const header = ref.current;
    const bar = header?.closest("[data-theme]")?.previousElementSibling as HTMLElement | null;
    if (!header || !bar) return;
    const apply = () => header.style.setProperty("--va-top", `${bar.offsetHeight}px`);
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);

  const home = pathname.startsWith("/demo/");
  const anchor = (id: string) => (home ? `#${id}` : `/demo/violet-aurora#${id}`);
  return (
    <header ref={ref} className="va-header">
      <div className="va-wrap va-header-inner">
        <Link className="va-brand" to="/demo/violet-aurora"><img src={logoIcon} alt="" /><span>{BRAND}</span></Link>
        <button type="button" className="va-menu-button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        <nav aria-label="Main navigation" className={open ? "va-nav va-nav-open" : "va-nav"} onClick={() => setOpen(false)}>
          <Link className={home ? "va-nav-active" : ""} to="/demo/violet-aurora">Home</Link>
          <Link to="/public-services">Services</Link>
          <a href={anchor("va-about")}>About Us</a>
          <Link to="/contact">Contact Us</Link>
          <a href={anchor("va-faq")}>FAQ</a>
          <div className="va-header-actions">
            <Link className="va-btn va-btn-outline" to={user ? "/order" : "/login"}>{user ? "Dashboard" : "Sign In"}</Link>
            <Link className="va-btn" to={user ? "/wallet" : "/register"}>{user ? "Add Funds" : "Sign Up"}</Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

function Services() {
  const [chosen, setChosen] = useState<string | null>(null);
  const { data: services = [], isLoading } = useServices();
  const { formatCurrency } = useSelectedCurrency();
  const inPlatform = (item: (typeof PLATFORMS)[number]) =>
    services.filter((service) => item.match.some((word) => `${service.name} ${service.category}`.toLowerCase().includes(word)));
  // Until a platform is picked, open the first one that has services in the catalogue.
  const platform = PLATFORMS.find((item) => item.name === chosen) ?? PLATFORMS.find((item) => inPlatform(item).length > 0) ?? PLATFORMS[0];
  const active = platform.name;
  const setActive = setChosen;
  const Icon = platform.icon;
  const shown = inPlatform(platform)
    .sort((a, b) => a.price - b.price)
    .slice(0, 3);
  return (
    <section className="va-band va-band-warm">
      <div className="va-wrap va-section">
        <Title pill="Our Services" text="Pick your platform to see the current catalogue prices. Every card reads its rate and limits from the live service list.">Every Platform. Every Service. <em>One Simple Panel.</em></Title>
        <div className="va-tabs" role="tablist" aria-label="Platforms">
          {PLATFORMS.map(({ name, icon: TabIcon, hue: brand }) => (
            <button key={name} type="button" role="tab" aria-selected={name === active} className={name === active ? "va-tab va-tab-active" : "va-tab"} onClick={() => setActive(name)}>
              <span style={hue(brand)}><TabIcon aria-hidden="true" /></span>{name}
            </button>
          ))}
        </div>
        <div className="va-service-cards" style={hue(platform.hue)}>
          {shown.map((service) => (
            <article key={service.id}>
              <span className="va-service-icon"><Icon aria-hidden="true" /></span>
              <small>Starting From</small>
              <strong>{formatCurrency(service.price)}<i> / 1,000</i></strong>
              <h3>{service.name}</h3>
              <Link className="va-service-buy" to="/order">Order This Service</Link>
              <ul>
                <li><BadgeCheck aria-hidden="true" />Minimum {service.min_quantity.toLocaleString()} · Maximum {service.max_quantity.toLocaleString()}</li>
                <li><BadgeCheck aria-hidden="true" />{service.category}</li>
                <li><BadgeCheck aria-hidden="true" />Review the charge before you submit your order</li>
              </ul>
            </article>
          ))}
          {shown.length === 0 && !isLoading && (
            <div className="va-service-empty">
              <span className="va-service-icon"><Icon aria-hidden="true" /></span>
              <h3>{platform.name} services</h3>
              <p>No {platform.name} service is listed in the catalogue right now. Open the full service list to see everything currently available.</p>
            </div>
          )}
        </div>
        <div className="va-center"><Link className="va-btn" to="/public-services">View All Services<ArrowUpRight aria-hidden="true" /></Link></div>
      </div>
    </section>
  );
}

const SHOWCASE = [
  { name: "Facebook", icon: Facebook, hue: "214 89% 52%", text: ["Find page, post and video services for Facebook in one catalogue.", "Each service lists its own price, quantity limits and delivery notes, so you can compare before you order.", "Paste the public link the service asks for and follow the order from your history."] },
  { name: "Instagram", icon: Instagram, hue: "330 80% 52%", text: ["Browse the Instagram services for profiles, posts, Reels and stories.", "Use Natural Drip-Feed on supported services to spread a delivery over time.", "Only a public link or username is needed. Never share your password."] },
  { name: "YouTube", icon: Youtube, hue: "0 100% 45%", text: ["Compare the YouTube services for videos, channels and engagement.", "Check the requirements of each service before you paste your video link.", "Track the status of every order from the same dashboard."] },
  { name: "TikTok", icon: Music2, hue: "0 0% 12%", text: ["See the TikTok services for videos and profiles.", "Combine services in one visit and pay from a single wallet balance.", "Your order history keeps every link, quantity and charge together."] },
];

function Showcase() {
  const [index, setIndex] = useState(0);
  const item = SHOWCASE[index];
  const Icon = item.icon;
  return (
    <section className="va-band va-band-glow">
      <div className="va-wrap va-section">
        <Title pill="Platform Services" text="Whichever network you work on, the same account, wallet and order history follow you.">
          <em>The Right SMM Service</em> for Every Platform You Use
        </Title>
        <article className="va-showcase" style={hue(item.hue)}>
          <div className="va-showcase-art"><img src={welcomeImage.url} alt="" loading="lazy" /><span><Icon aria-hidden="true" /></span></div>
          <div className="va-showcase-copy">
            <h3>{item.name} SMM Panel</h3>
            {item.text.map((line) => <p key={line}>{line}</p>)}
            <Link className="va-btn" to="/public-services">Explore {item.name} Services<ArrowUpRight aria-hidden="true" /></Link>
          </div>
          <span className="va-showcase-mark" aria-hidden="true"><Icon /></span>
        </article>
        <div className="va-slider" role="tablist" aria-label="Platform">
          {SHOWCASE.map((entry, i) => (
            <button key={entry.name} type="button" role="tab" aria-selected={i === index} aria-label={entry.name} className={i === index ? "va-slider-active" : ""} onClick={() => setIndex(i)} />
          ))}
        </div>
      </div>
    </section>
  );
}

const QUESTIONS = [
  ["What is an SMM panel?", "An SMM panel brings social media services, ordering, your wallet and your delivery history together in one account."],
  ["How do I add funds?", "Sign in and open Add Funds. The deposit options available to your account are shown there with their instructions."],
  ["Do followers or likes drop over time?", "It depends on the service. Each one lists its own quality, refill and delivery notes, so read them before ordering."],
  ["What happens if my order is not delivered?", "Open your order history to see the status and the actions available for that order, or contact support about it."],
  ["Is there a minimum order amount?", "Every service shows its own minimum and maximum quantity on its card and on the order form."],
  [`Is it safe to use ${BRAND} for my accounts?`, "You only enter the public link or username a service asks for. We never ask for your social media password."],
  ["How quickly will my order start?", "Start times differ by service. The service details show what to expect, and your order history shows live status."],
  [`Can I use ${BRAND} as a reseller?`, "Yes. Open the API documentation for the supported order, status and balance requests."],
  ["Which platforms are supported?", "Open the service list to see every platform and category that is active in the catalogue right now."],
  ["What is Natural Drip-Feed?", "It spreads a delivery across several runs instead of sending everything at once. You can set it up on supported services."],
];

export function VioletFooter() {
  const columns: [string, [string, string][]][] = [
    ["Quick Links", [["Home", "/demo/violet-aurora"], ["Services", "/public-services"], ["Contact Us", "/contact"], ["Terms of Service", "/terms"], ["Privacy Policy", "/privacy"], ["Refund Policy", "/refund"]]],
    ["Your Panel", [["New Order", "/order"], ["Order History", "/orders"], ["Add Funds", "/wallet"], ["Drip Feed", "/quick-drip"], ["Support", "/support"], ["Account Settings", "/settings"]]],
    ["Resources", [["API Documentation", "/api-docs"], ["Service List", "/public-services"], ["Create Account", "/register"], ["Sign In", "/login"], ["Choose a Theme", "/themes"]]],
  ];
  return (
    <footer className="va-footer">
      <div className="va-wrap va-footer-grid">
        <div>
          <Link className="va-brand" to="/demo/violet-aurora"><img src={logoIcon} alt="" /><span>{BRAND}</span></Link>
          <p>{BRAND} brings social media services, orders, your wallet and support together in one account.</p>
          <div className="va-footer-social">{[Facebook, Instagram, Youtube, Twitter, Linkedin].map((Icon, i) => <span key={i}><Icon aria-hidden="true" /></span>)}</div>
        </div>
        {columns.map(([title, links]) => (
          <nav key={title} aria-label={title}><h3>{title}</h3>{links.map(([label, to]) => <Link key={label} to={to}>{label}</Link>)}</nav>
        ))}
        <div>
          <h3>Contact Info</h3>
          <Link className="va-footer-contact" to="/contact"><span><Send aria-hidden="true" /></span>Contact page</Link>
          <Link className="va-footer-contact" to="/support"><span><Headphones aria-hidden="true" /></span>Support tickets</Link>
          <Link className="va-footer-contact" to="/api-docs"><span><Code2 aria-hidden="true" /></span>API access</Link>
        </div>
      </div>
      <div className="va-wrap"><div className="va-copyright">© {new Date().getFullYear()} {BRAND}. All Rights Reserved.</div></div>
    </footer>
  );
}

export function VioletAuroraHome({ settings }: { settings: ThemeSettings }) {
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
  const guides: [string, string, string][] = [
    ["How to add funds", "Wallet & deposit guide", "/wallet"],
    ["Place your first order", "Service, link and quantity", "/order"],
    ["Track every delivery", "Order history & status", "/orders"],
    ["Natural Drip-Feed", "Spread a delivery over time", "/quick-drip"],
  ];
  const steps: [LucideIcon, string, string][] = [
    [UserPlus, "Create a Free Account", "Sign up with your email or continue with Google. Your account is ready as soon as you sign in."],
    [Wallet, "Add Funds", "Open Add Funds and follow the deposit instructions shown for your account. Your balance is used for every order."],
    [Settings2, "Choose a Service", "Browse the catalogue, select exactly what you need, enter your public link and set your quantity."],
    [BarChart3, "Watch Your Growth", "Follow every order from your dashboard. Status, quantity and charge stay together in your history."],
  ];
  const reasons: [LucideIcon, string, string][] = [
    [Wallet, "Clear Catalogue Prices", "Every service shows its rate per 1,000 and the exact charge is calculated before you place the order."],
    [ShieldCheck, "No Password Needed", "Orders use the public link or username a service asks for. Your social media password is never requested."],
    [Layers, "Natural Drip-Feed", "Spread a delivery over several runs on supported services, with the plan shown before you confirm."],
    [Timer, "Live Order Tracking", "Your order history updates as an order progresses and lists the actions available for it."],
    [Headphones, "Support Tickets", "Create a ticket about your order and keep every reply in the same conversation."],
    [Code2, "Reseller API", "Use the documented requests to place orders, check status and read your balance from your own tools."],
  ];
  const audience = [
    ["Small Business Owners", "Keep the pages for your shop or service moving with orders you can review, price and track yourself."],
    ["Content Creators", "Support a new video or post and follow the delivery from the same dashboard you ordered it in."],
    ["Digital Marketing Agencies", "Handle several client accounts from one wallet, with a full order history to report from."],
    ["E-commerce Shops", "Plan campaign support around a launch and spread it out with Natural Drip-Feed where it is supported."],
    ["Freelancers & Resellers", "Connect your own tools through the API and place orders for your clients from one balance."],
    ["Event Organisers", "Prepare an announcement in advance and check each order status as the date approaches."],
  ];
  const strip = PLATFORMS.slice(0, 5);

  return (
    <main className="va-home">
      <VioletHeader />

      <section className="va-hero">
        <div className="va-wrap va-hero-grid">
          <div>
            <div className="va-hero-badge"><span>{strip.map(({ name, icon: Icon }) => <i key={name}><Icon aria-hidden="true" /></i>)}</span><strong>All platforms</strong><small>one account</small></div>
            <p className="va-hero-trust">Orders, wallet and support in one place</p>
            <h1>Best SMM Panel</h1>
            <p className="va-hero-sub">Grow Faster with {brand}</p>
            <p className="va-hero-text">{brand} is a social media panel where you can order services for Facebook, Instagram, YouTube, TikTok and more. Whether you run a small business, manage a brand page or grow your own channel, you choose a service, review the price and follow the delivery from one dashboard.</p>
            <ul className="va-hero-checks">{["Natural Drip-Feed", "No Password Needed", "Live Order Tracking"].map((item) => <li key={item}><BadgeCheck aria-hidden="true" />{item}</li>)}</ul>
            <div className="va-actions">
              <Link className="va-btn" to={start}>{user ? "Place New Order" : "Get Started Free"}<ArrowUpRight aria-hidden="true" /></Link>
              <Link className="va-btn va-btn-outline" to="/public-services">See All Services<ArrowUpRight aria-hidden="true" /></Link>
            </div>
          </div>
          <div className="va-hero-art">
            <img src={heroImage.url} alt={`${brand} social media panel`} />
            <div className="va-hero-strip">{strip.map(({ name, icon: Icon, hue: brandHue }) => <span key={name} style={hue(brandHue)}><Icon aria-label={name} /></span>)}</div>
          </div>
        </div>
      </section>

      <section className="va-band va-band-grey">
        <div className="va-wrap va-stats">
          {stats.map(([Icon, value, label, to]) => <Link key={label} to={to}><span><Icon aria-hidden="true" /></span><strong>{value}</strong><small>{label}</small></Link>)}
        </div>
      </section>

      <section className="va-section va-partners">
        <div className="va-center"><Pill>Supported Platforms</Pill></div>
        <div className="va-marquee" aria-hidden="true">
          <div>{[...PLATFORMS, ...PLATFORMS].map(({ name, icon: Icon, hue: brandHue }, i) => <span key={i} style={hue(brandHue)}><Icon />{name}</span>)}</div>
        </div>
      </section>

      <section className="va-wrap va-section va-guides-section">
        <Title pill="Your Panel, Step by Step" text="Short guides to the real screens of your account. Open any of them to continue where the work happens.">See How {brand} <em>Works for You</em></Title>
        <div className="va-guides">
          {guides.map(([title, text, to]) => (
            <Link key={title} to={to}><PlayCircle aria-hidden="true" /><div><img src={logoIcon} alt="" /><span><strong>{title}<BadgeCheck aria-hidden="true" /></strong><small>{text}</small></span></div></Link>
          ))}
        </div>
      </section>

      <Services />

      <section className="va-band va-band-cream">
        <div className="va-wrap va-section">
          <Title pill="How it Works" text="No complicated setup and no technical knowledge needed. Follow these four simple steps.">Start Getting Results in <em>4 Easy Steps</em></Title>
          <div className="va-steps">{steps.map(([Icon, title, text]) => <article key={title}><span><Icon aria-hidden="true" /></span><h3>{title}</h3><p>{text}</p></article>)}</div>
        </div>
      </section>

      <section className="va-band va-band-warm">
        <div className="va-wrap va-section">
          <Title pill={`Why Choose ${brand}`} text="Everything you need to order, pay and follow up sits behind one sign-in. Prices, limits and delivery notes come from the live catalogue, so what you read is what you order.">What Makes {brand} Different from <em>Other SMM Panels</em></Title>
          <div className="va-reasons">{reasons.map(([Icon, title, text]) => <article key={title}><span><Icon aria-hidden="true" /></span><h3>{title}</h3><p>{text}</p></article>)}</div>
        </div>
      </section>

      <Showcase />

      <section className="va-band va-band-warm">
        <div className="va-wrap va-section">
          <Title pill="Easy Payments" text="Add funds once and use the same balance for every platform and every order.">One Wallet — <em>Every Order, Every Platform</em></Title>
          <div className="va-pay">
            <div className="va-pay-side">{[["Your Balance", "/wallet"], ["Add Funds", "/wallet"], ["Transaction History", "/wallet"]].map(([label, to]) => <Link key={label} to={to}><Wallet aria-hidden="true" />{label}</Link>)}</div>
            <div className="va-pay-core"><img src={logoIcon} alt="" /><ShieldCheck aria-hidden="true" /></div>
            <div className="va-pay-side">{[["New Order", "/order"], ["Order History", "/orders"], ["Drip Feed", "/quick-drip"]].map(([label, to]) => <Link key={label} to={to}><ListOrdered aria-hidden="true" />{label}</Link>)}</div>
          </div>
          <p className="va-pay-safe">Open Add Funds to see the deposit options available for your account.</p>
          <p className="va-pay-note">Every deposit and every order charge is recorded in your transaction history, so your balance always matches what you have added and spent.</p>
        </div>
      </section>

      <section className="va-band va-band-blush">
        <div className="va-wrap va-section">
          <Title pill="Who It Is For" text="From solo creators to established businesses, the same panel fits different kinds of work. Find yourself below.">{brand} Works for <em>Everyone</em></Title>
          <div className="va-audience">{audience.map(([title, text]) => <article key={title}><h3>{title}</h3><p>{text}</p></article>)}</div>
        </div>
      </section>

      <section className="va-band va-band-warm va-reviews">
        <div className="va-wrap va-section">
          <Title pill="Customer Reviews" text="We only show feedback that really exists, and public reviews are not published here yet.">Your Experience <em>Matters to Us</em></Title>
          <div className="va-review">
            <img src={welcomeImage.url} alt="" loading="lazy" />
            <div>
              <p>Public customer reviews are not available here yet. If you have used the panel, tell us how your order went through your support conversation and we will read it.</p>
              <strong>Share Your Feedback</strong>
              <small>Sign in and open a support ticket</small>
              <Link className="va-btn" to="/support">Open Support<ArrowUpRight aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
      </section>

      <section id="va-faq" className="va-band va-band-cream">
        <div className="va-wrap va-section">
          <Title pill="Frequently Asked Questions" text="New to SMM panels, or have a specific question about ordering? Find your answer below, or contact support at any time."><em>Got Questions About {brand}?</em> We Have Answers</Title>
          <div className="va-faq">
            {[QUESTIONS.slice(0, 5), QUESTIONS.slice(5)].map((group, i) => (
              <div key={i}>{group.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown aria-hidden="true" /></summary><p>{answer}</p></details>)}</div>
            ))}
          </div>
        </div>
      </section>

      <section id="va-about" className="va-band va-band-glow">
        <div className="va-wrap va-section va-about">
          <div>
            <Pill>About {brand}</Pill>
            <h2>We Built {brand} for <em>Simple, Clear Ordering</em></h2>
            <p>{brand} was built with one clear goal: to keep social media services, their prices and your orders easy to understand and easy to manage.</p>
            <p>You see the rate and the limits before you order, you pay from one wallet, and every order stays in your history with its status. If something needs attention, support is one ticket away.</p>
            <ul>
              <li><BadgeCheck aria-hidden="true" /><strong>Public links only</strong> — your social passwords are never requested</li>
              <li><BadgeCheck aria-hidden="true" /><strong>One wallet and one history</strong> — every charge is recorded</li>
              <li><BadgeCheck aria-hidden="true" /><strong>Support conversations</strong> — replies stay with your ticket</li>
            </ul>
            <Link className="va-btn" to="/contact">Contact Us<ArrowUpRight aria-hidden="true" /></Link>
          </div>
          <div className="va-about-art" aria-hidden="true">
            <span><img src={logoIcon} alt="" /></span>
            {PLATFORMS.slice(0, 8).map(({ name, icon: Icon, hue: brandHue }) => <i key={name} style={hue(brandHue)}><Icon /></i>)}
          </div>
        </div>
      </section>

      <section className="va-wrap va-cta-section">
        <div className="va-cta">
          <div>
            <h2>Ready to Grow Your Social Media <em>with {brand}?</em></h2>
            <p>Explore the services, add funds and place your first order from one account.<br />Getting started is free.</p>
            <div className="va-actions">
              <Link className="va-btn va-btn-outline" to="/public-services">See All Services</Link>
              <Link className="va-btn" to={start}>{user ? "Place New Order" : "Create Free Account"}</Link>
            </div>
          </div>
          <img src={heroImage.url} alt="" loading="lazy" />
        </div>
      </section>

      <VioletFooter />
    </main>
  );
}

/** Wraps the existing sign-in and sign-up pages; the forms and their logic are unchanged. */
export function VioletAuroraAuth({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const signUp = pathname === "/register";
  return (
    <div className="va-home va-auth">
      <div className="va-auth-panel">
        <Link className="va-brand" to="/demo/violet-aurora"><img src={logoIcon} alt="" /><span>{BRAND}</span></Link>
        <p className="va-auth-heading">{signUp ? <>Create an <em>Account</em></> : <>Sign In <em>Account</em></>}</p>
        <nav className="va-auth-tabs" aria-label="Account access">
          <Link className={signUp ? "" : "va-auth-tab-active"} to="/login">Sign In</Link>
          <Link className={signUp ? "va-auth-tab-active" : ""} to="/register">Sign Up</Link>
        </nav>
        <div className="va-auth-form">{children}</div>
      </div>
      <aside className="va-auth-art">
        <Link to="/demo/violet-aurora"><ArrowLeft aria-hidden="true" />Back</Link>
        <img src={welcomeImage.url} alt="" />
      </aside>
    </div>
  );
}

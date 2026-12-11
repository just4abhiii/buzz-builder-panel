import { Link } from "react-router-dom";
import { ArrowRight, Instagram, Youtube, Send, Music2, ShieldCheck, Wallet, Headphones, Code2, Globe2, ListOrdered, Rocket, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import Login from "@/pages/Login";
import logoIcon from "@/assets/logo-icon.png";
import type { ThemeSettings } from "@/lib/panel-themes";
import "./hype-brutal.css";

const services = [
  [Instagram, "Instagram Services", "Explore followers, likes, comments and reel views for your Instagram campaigns."],
  [Youtube, "YouTube Services", "Find views, subscribers and engagement services in the live catalogue."],
  [Send, "Telegram Services", "Browse available channel members, post views and reactions."],
  [Music2, "TikTok Services", "Discover views, likes and followers for your next TikTok campaign."],
] as const;
const benefits = [
  [Rocket, "Simple Ordering", "Review service details, enter your link and quantity, and place an order from your account."],
  [Layers, "Live Service Catalogue", "Compare current prices, quantity limits and descriptions before choosing a service."],
  [ShieldCheck, "Your Personal Wallet", "Keep your funds and transaction history together in your account."],
  [Code2, "API Integration", "Connect your existing ordering tools using your account's API Access page."],
  [Globe2, "Multiple Platforms", "Find services for Instagram, YouTube, Telegram and other social platforms."],
  [Headphones, "Account Support", "Create a ticket and follow the support team's replies from your panel."],
] as const;
const faqs = [
  ["What is an SMM panel?", "An SMM panel brings social media services, ordering and account management together. Browse Services to see the current catalogue."],
  ["How do I create an account?", "Choose Register and complete the existing RussianSMM registration form. Your account works across all panel themes."],
  ["How do I add funds?", "Sign in and open Add Funds for the available USDT BEP20 deposit instructions and transaction history."],
  ["How do I place an order?", "Open New Order, select a category and service, enter your link and quantity, then review the charge before submitting."],
  ["Can I track my orders?", "Yes. Order History shows your existing orders and their latest status."],
  ["Can I use the API?", "Open API Access to review the documentation and your account's integration options."],
  ["What should I check before ordering?", "Read the service description, quantity limits and link requirements. Delivery conditions depend on the selected service."],
  ["How can I contact support?", "Open Support in your account to create a ticket or read replies to an existing conversation."],
];

export function HypeBrutalHome({ settings }: { settings: ThemeSettings }) {
  const { user } = useAuth();
  return <main className="hype-home">
    <header className="hype-header"><div className="hype-wrap hype-header-inner">
      <Link className="hype-brand" to="/demo/hype-brutal"><img src={logoIcon} alt="" />{settings.brandName}</Link>
      <nav className="hype-nav" aria-label="Main navigation"><Link to="/demo/hype-brutal">Home</Link><Link to="/services">Services</Link><Link to="/api">API</Link><a href="#hype-how">How It Works</a><Link to="/terms">Terms</Link></nav>
      <div className="hype-actions"><Button asChild variant="outline"><Link to={user ? "/order" : "/login"}>{user ? "Dashboard" : "Login"}</Link></Button><Button asChild className="hype-primary"><Link to={user ? "/wallet" : "/register"}>{user ? "Add Funds" : "Register"}</Link></Button></div>
    </div></header>
    <section className="hype-wrap hype-hero"><div><span className="hype-eyebrow"><Rocket size={14} />Social media campaigns, connected</span><h1>{settings.brandName}<br /><span className="hype-gradient-text">SMM Panel</span> for Instagram, YouTube &amp; Telegram</h1><p>Find social media services for your next campaign. Compare the live catalogue, place orders and manage your balance from one account.</p><div className="hype-actions"><Button asChild size="lg" className="hype-primary"><Link to={user ? "/order" : "/register"}>Start Growing Now <ArrowRight className="ml-2 size-4" /></Link></Button><Button asChild size="lg" variant="outline"><Link to="/services">Explore Services</Link></Button></div></div>
    {user ? <div className="hype-account"><h2>Welcome Back 👋</h2><p>Your account, services and order history are ready.</p><div className="hype-actions"><Button asChild className="hype-primary"><Link to="/order">New Order</Link></Button><Button asChild variant="outline"><Link to="/orders">My Orders</Link></Button></div></div> : <div className="hype-login"><Login /></div>}</section>
    <section className="hype-wrap hype-grid hype-shortcuts" aria-label="Panel access">{[[Layers,"Services","Live catalogue","/services"],[ListOrdered,"Orders","Track your campaigns","/orders"],[Wallet,"Wallet","Funds & transactions","/wallet"],[Headphones,"Support","Your conversations","/support"]].map(([Icon,title,text,to])=>{const ItemIcon=Icon as typeof Layers;return <Link className="hype-item" to={String(to)} key={String(title)}><ItemIcon/><h3 className="hype-gradient-text">{String(title)}</h3><p>{String(text)}</p></Link>;})}</section>
    <section className="hype-wrap hype-section"><h2>Popular <span className="hype-gradient-text">SMM Services</span></h2><p>Discover social media services for creators, agencies and resellers. Current availability, prices and requirements are shown in the live catalogue.</p><div className="hype-grid">{services.map(([Icon,title,text])=><article className="hype-item" key={title}><Icon/><h3>{title}</h3><p>{text}</p><Link to="/services">Explore →</Link></article>)}</div></section>
    <section className="hype-wrap hype-section"><h2>Why Choose <span className="hype-gradient-text">{settings.brandName}</span></h2><div className="hype-grid hype-grid-three">{benefits.map(([Icon,title,text])=><article className="hype-item" key={title}><Icon/><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <section id="hype-how" className="hype-wrap hype-section"><h2>Get Started in <span className="hype-gradient-text">Four Steps</span></h2><div className="hype-grid">{[["Create Account","Register your RussianSMM account.","/register"],["Add Funds","Open your wallet for deposit instructions.","/wallet"],["Select Service","Review the catalogue and choose your service.","/services"],["Place Your Order","Submit your order and follow its progress.","/order"]].map(([title,text,to],i)=><article className="hype-item hype-step" key={title}><span className="hype-step-number">{i+1}</span><h3>{title}</h3><p>{text}</p><Link to={to}>Continue →</Link></article>)}</div></section>
    <section className="hype-wrap hype-section"><h2>Frequently Asked <span className="hype-gradient-text">Questions</span></h2><div className="hype-faq">{faqs.map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
    <section className="hype-wrap hype-section"><h2>About <span className="hype-gradient-text">{settings.brandName}</span></h2><p>{settings.brandName} brings social media services and campaign management together. Browse services, review their requirements, manage your wallet and keep track of your orders. Your existing account and history stay with you whichever theme you select.</p></section>
    <footer className="hype-footer"><div className="hype-wrap"><p>{settings.brandName} · All rights reserved.</p><nav className="hype-nav" aria-label="Legal navigation"><Link to="/terms">Terms</Link><Link to="/privacy">Privacy</Link><Link to="/refund">Refund Policy</Link><Link to="/support">Support</Link></nav></div></footer>
  </main>;
}

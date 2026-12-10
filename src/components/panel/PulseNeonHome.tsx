import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import Login from "@/pages/Login";
import logoIcon from "@/assets/logo-icon.png";
import hero from "@/assets/pulse-social-growth.png.asset.json";
import support from "@/assets/pulse-support.png.asset.json";
import team from "@/assets/pulse-team.png.asset.json";
import workspace from "@/assets/pulse-workspace.png.asset.json";
import satisfaction from "@/assets/pulse-satisfaction.png.asset.json";
import security from "@/assets/pulse-security.png.asset.json";
import megaphone from "@/assets/pulse-megaphone.png.asset.json";
import tiktok from "@/assets/pulse-tiktok.png.asset.json";
import twitter from "@/assets/pulse-twitter.png.asset.json";
import instagram from "@/assets/pulse-instagram.png.asset.json";
import platforms from "@/assets/pulse-platforms.png.asset.json";
import type { ThemeSettings } from "@/lib/panel-themes";
import "./pulse-neon.css";
const features = [
  [satisfaction, "Your orders, together", "Track your social media orders and their latest status from one account."],
  [security, "Secure & dependable", "Keep your account, wallet and order history together in your personal panel."],
  [support, "Customer support", "Create a support ticket and read the team's replies directly in your account."],
  [megaphone, "Social media services", "Browse available services, review their descriptions and choose what works for your campaign."],
] as const;
const faqs = [
  ["What is an SMM panel?", "An SMM panel brings social media services and order management together. Our Services page shows the live catalogue and current prices."],
  ["How do I place an order?", "Sign in, select a category and service, enter your link and quantity, then review the charge before submitting."],
  ["How do I add funds?", "Open Add Funds for the available USDT BEP20 deposit instructions and your transaction history."],
  ["Where can I track my orders?", "Order History shows your existing orders and their latest status."],
  ["Which platforms are supported?", "Browse Services for the currently available Instagram, TikTok, YouTube, Telegram and other platform services."],
  ["How do I contact support?", "Open Support in your account to create a ticket or read replies."],
  ["Can I automate my orders?", "Use the existing API Access and Drip Feed pages to review your account's available ordering options."],
  ["What should I check before ordering?", "Read the service description, quantity limits and link requirements before submitting your order."],
];
export function PulseNeonHome({ settings }: { settings: ThemeSettings }) {
  const { user } = useAuth();
  return <main className="pulse-home">
    <header className="pulse-header"><div className="pulse-header-inner"><Link to="/demo/pulse-neon" className="pulse-brand"><img src={logoIcon} alt="" />{settings.brandName}</Link><nav aria-label="Main navigation">{[["/login","Sign in"],["/services","Services"],["/api","API"],["/register","Sign up"],["/support","Contact"],["/terms","Terms"]].map(([to,label])=><Button asChild variant="ghost" key={to}><Link to={to}>{label}</Link></Button>)}</nav></div></header>
    <div className="pulse-lights" aria-hidden="true">{Array.from({length:32},(_,i)=><span key={i}/>)}</div>
    <section className="pulse-intro"><div className="pulse-intro-inner"><h1>{settings.brandName} — SMM Panel</h1><img className="pulse-portrait" src={hero.url} alt="Social media growth and engagement" /><h2>The Best Way To Grow Your Social Media</h2><p>Find services for your social media campaigns and manage every order from one account.</p><p className="mt-4">Explore the live catalogue, review service details and keep your orders, wallet and support together.</p>{user ? <Button asChild size="lg" className="mt-6"><Link to="/order">New Order</Link></Button> : <div className="pulse-login"><Login /></div>}</div></section>
    <section className="pulse-section"><h2>Social Media Services</h2><p>Explore the available services and choose the right fit for your next campaign.</p><Button asChild size="lg"><Link to="/services">Browse Services</Link></Button></section>
    <section className="pulse-section pulse-split"><img src={support.url} alt="Customer support" /><div><h2>Your social media, in one place</h2><p>Browse services for followers, likes, views and more. Every service includes its own price, description and quantity limits.</p><p>Use your existing RussianSMM account to place orders and follow their progress. Your balance and history stay with you.</p></div></section>
    <section className="pulse-section pulse-split reverse"><div><h2>Why {settings.brandName}?</h2><p>Manage campaigns from a single account, with direct access to your services, orders and wallet.</p><p>Support tickets keep your questions and replies in one place, so you can return to them whenever you need.</p></div><img src={team.url} alt="Team working together" /></section>
    <section className="pulse-section"><h2>Start Reaching Your Goals Today!</h2><Button asChild size="lg"><Link to={user ? "/order" : "/register"}>{user ? "Place an Order" : "Join Now!"}</Link></Button></section>
    <section className="pulse-section pulse-split"><img src={workspace.url} alt="Social media team workspace" /><div><h2>Why Should You Choose Our Services?</h2><p>Compare the live catalogue and read each service's requirements before ordering. Choose the platform, service and quantity that match your needs.</p><p>Order History, Add Funds, API Access and Support are all available through the same real panel.</p></div></section>
    <section className="pulse-section"><h2>How {settings.brandName} Works</h2><p>Create an account, add funds, choose a service and submit your order. Return to Order History to check its latest progress.</p><div className="pulse-grid">{features.map(([image,title,text])=><article className="pulse-item" key={title}><img src={image.url} alt="" loading="lazy"/><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <section className="pulse-section"><h2>Frequently Asked Questions</h2><div className="pulse-faq">{faqs.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
    <section className="pulse-section"><h2>Social Media Service Catalogue</h2><p>Check the live catalogue for current availability, prices and service requirements.</p><div className="pulse-grid">{[[tiktok,"TikTok"],[twitter,"Twitter / X"],[instagram,"Instagram"],[platforms,"More Platforms"]].map(([image,label])=>{const asset=image as typeof tiktok;return <article className="pulse-item" key={String(label)}><img src={asset.url} alt="" loading="lazy"/><h3>{String(label)}</h3><ul>{["Followers","Likes","Views","Comments"].map(name=><li key={name}><Link to="/services">Browse {name}</Link></li>)}</ul></article>;})}</div></section>
    <footer className="pulse-footer"><p>{settings.brandName} · All rights reserved.</p><div className="mt-3"><Link to="/terms">Terms</Link><Link to="/privacy">Privacy</Link><Link to="/support">Support</Link></div></footer>
  </main>;
}

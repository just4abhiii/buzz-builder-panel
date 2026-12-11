import { Link } from "react-router-dom";
import { ArrowRight, Instagram, Youtube, Send, Music2, Facebook, Twitter, ShieldCheck, Wallet, Headphones, Code2, ListOrdered, Layers, Clock, TrendingUp, Users, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import Login from "@/pages/Login";
import logoIcon from "@/assets/logo-icon.png";
import type { ThemeSettings } from "@/lib/panel-themes";
import "./reelz-sunset.css";

const platforms = [
  { icon: Send, name: "Telegram", text: "Browse channel members, post views and reactions." },
  { icon: Instagram, name: "Instagram", text: "Explore followers, likes, Reel views and engagement." },
  { icon: Music2, name: "TikTok", text: "Find views, followers, likes and video engagement." },
  { icon: Youtube, name: "YouTube", text: "Compare views, subscribers and channel services." },
  { icon: Facebook, name: "Facebook", text: "Discover page, video and engagement services." },
  { icon: Twitter, name: "X / Twitter", text: "Explore profile and post engagement services." },
  { icon: Music2, name: "Music & More", text: "Check the catalogue for available music platforms." },
  { icon: Layers, name: "All Services", text: "See every live category, price and quantity limit." },
];
const features = [
  [ShieldCheck, "Service requirements", "Review each service's link requirements and description before ordering."],
  [ListOrdered, "Order tracking", "Keep your order history and latest delivery status together."],
  [Wallet, "One account balance", "Manage funds and read transaction history in your wallet."],
  [Code2, "API access", "Connect your ordering tools using the existing API documentation."],
  [Headphones, "Personal support", "Create a ticket and return to your conversations at any time."],
  [TrendingUp, "Delivery options", "Compare direct orders and the available Drip Feed options."],
] as const;
const questions = [
  ["What is an SMM panel?", "An SMM panel combines social media services and order management. Each service has its own price, quantity limits and delivery details."],
  ["How do I create an account?", "Select Sign up and complete the RussianSMM registration form. Your existing account also works with this theme."],
  ["How do I place an order?", "Sign in, choose a category and service, enter the required link and quantity, then review the charge before submitting."],
  ["Where can I see current prices?", "Browse Services for the live catalogue. New Order also shows the selected service's price and the calculated charge."],
  ["How do I add funds?", "Open Add Funds in your account and follow the available deposit instructions. Your wallet also shows transaction history."],
  ["Can I track delivery?", "Open Order History to view your orders and their latest status. Delivery conditions depend on the selected service."],
  ["How do I contact support?", "Create a support ticket from your account and check the same conversation for replies."],
  ["Can I automate ordering?", "API Access provides the existing integration documentation. Drip Feed offers scheduled delivery options for supported services."],
];
export function ReelzSunsetHome({ settings }: { settings: ThemeSettings }) {
  const { user } = useAuth();
  return <main className="reelz-home">
    <header className="reelz-header reelz-wrap"><div className="reelz-header-inner"><Link className="reelz-brand" to="/demo/reelz-sunset"><img src={logoIcon} alt=""/>{settings.brandName}</Link><nav className="reelz-nav" aria-label="Main navigation"><Link to="/services">Services</Link><Link to="/api">API</Link><a href="#reelz-faq">FAQ</a><Link to="/terms">Terms</Link></nav><div className="reelz-actions"><Button asChild variant="outline"><Link to={user ? "/order" : "/login"}>{user ? "Dashboard" : "Sign in"}</Link></Button><Button asChild className="reelz-primary"><Link to={user ? "/wallet" : "/register"}>{user ? "Add funds" : "Sign up"}</Link></Button></div></div></header>
    <section className="reelz-wrap reelz-hero"><div><span className="reelz-eyebrow"><img src={logoIcon} alt=""/>{settings.brandName}</span><h1>{settings.brandName}<br/>Social Media Services</h1><p>Find followers, likes, views, subscribers and engagement services in one place. Every service has its own price, quantity limits and delivery details, so you can review the cost of your campaign before ordering.</p><div className="reelz-platform-tags">{["Telegram","Instagram","TikTok","YouTube","Facebook","X","Music","And More"].map(name=><span key={name}>{name}</span>)}</div><div className="reelz-actions"><Button asChild size="lg" className="reelz-primary"><Link to={user ? "/order" : "/register"}>{user ? "New Order" : "Create Account"}<ArrowRight className="ml-2 size-4"/></Link></Button><Button asChild size="lg" variant="outline"><Link to="/services">Browse All Services<Layers className="ml-2 size-4"/></Link></Button></div><div className="reelz-mini-grid">{[[ShieldCheck,"Review your links","Check the selected service's requirements."],[Clock,"Delivery details","Read start time and speed before ordering."],[TrendingUp,"Grow at your pace","Choose direct orders or Drip Feed."]].map(([Icon,title,text])=>{const MiniIcon=Icon as typeof Clock;return <div className="reelz-mini" key={String(title)}><MiniIcon/><div><strong>{String(title)}</strong><p>{String(text)}</p></div></div>;})}</div></div>
    {user ? <div className="reelz-account"><span className="reelz-eyebrow">YOUR PERSONAL PANEL</span><h2>Welcome back</h2><p>Manage every social order from your existing account. Your balance, services and history stay together.</p><div className="reelz-actions"><Button asChild><Link to="/order">New Order<ArrowRight className="ml-2 size-4"/></Link></Button><Button asChild variant="outline"><Link to="/orders">Order History</Link></Button></div></div> : <div className="reelz-login"><Login/></div>}</section>
    <section className="reelz-wrap reelz-quicklinks" aria-label="Panel shortcuts">{[[Layers,"Services","Live catalogue","/services"],[ListOrdered,"Orders","Your campaign history","/orders"],[Wallet,"One Balance","Funds & transactions","/wallet"],[Code2,"API Ready","Connect your tools","/api"]].map(([Icon,title,text,to])=>{const QuickIcon=Icon as typeof Layers;return <Link className="reelz-quicklink" to={String(to)} key={String(title)}><span className="reelz-icon"><QuickIcon size={20}/></span><span><strong>{String(title)}</strong><small>{String(text)}</small></span></Link>;})}</section>
    <section className="reelz-band"><div className="reelz-wrap reelz-section"><div className="reelz-section-title"><span>Every network, one account</span><h2>Social Media Service Directory</h2><p>Compare the live catalogue and choose the right service for your platform.</p></div><div className="reelz-grid">{platforms.map(({icon:Icon,name,text},index)=><article className="reelz-item" key={name}><Icon/><span className="reelz-number">{String(index+1).padStart(2,"0")}</span><h3>{name}</h3><p>{text}</p><Link to="/services">Browse services →</Link></article>)}</div></div></section>
    <section className="reelz-wrap reelz-section"><div className="reelz-section-title"><span>Built for multi-platform work</span><h2>Everything Together in Your Panel</h2><p>Keep service selection, funding, order history and support connected.</p></div><div className="reelz-grid reelz-grid-three">{features.map(([Icon,title,text])=><article className="reelz-item" key={title}><Icon/><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <section className="reelz-band"><div className="reelz-wrap reelz-section"><div className="reelz-section-title"><span>Made for every kind of user</span><h2>Your Campaigns, Your Way</h2></div><div className="reelz-grid">{[[Users,"Creators","Explore services for your next social media campaign."],[Store,"Businesses","Compare services that suit your business's public profiles."],[Layers,"Agencies","Keep client orders and their status organised in one account."],[Code2,"Resellers","Review API Access for integration and repeat ordering."]].map(([Icon,title,text])=>{const AudienceIcon=Icon as typeof Users;return <article className="reelz-item" key={String(title)}><AudienceIcon/><h3>{String(title)}</h3><p>{String(text)}</p></article>;})}</div></div></section>
    <section id="reelz-faq" className="reelz-wrap reelz-section"><div className="reelz-section-title"><span>Questions and answers</span><h2>Getting Started</h2></div><div className="reelz-faq">{questions.map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
    <section className="reelz-band"><div className="reelz-wrap reelz-cta"><h2>Ready for Your Next Campaign?</h2><p>Browse the catalogue and manage your orders from one account.</p><Button asChild size="lg"><Link to={user ? "/order" : "/register"}>{user ? "Place an Order" : "Create Account"}<ArrowRight className="ml-2 size-4"/></Link></Button></div></section>
    <footer className="reelz-footer"><div className="reelz-wrap"><p>{settings.brandName} · All rights reserved.</p><nav className="reelz-nav" aria-label="Legal navigation"><Link to="/terms">Terms</Link><Link to="/privacy">Privacy</Link><Link to="/refund">Refund Policy</Link><Link to="/support">Support</Link></nav></div></footer>
  </main>;
}

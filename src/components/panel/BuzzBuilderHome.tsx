import { Link } from "react-router-dom";
import { Crown, Wallet, Rocket, Headphones, LogIn, UserPlus, Package, Key, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import Login from "@/pages/Login";
import logoIcon from "@/assets/logo-icon.png";
import type { ThemeSettings } from "@/lib/panel-themes";
import "./buzz-builder.css";

const features = [
  { icon: Crown, title: "Services for every social platform", text: "Explore Instagram, YouTube, Facebook, TikTok and Telegram services from the live service catalogue." },
  { icon: Wallet, title: "One wallet, all your orders", text: "Add funds with USDT BEP20 and track your balance and transactions in your account." },
  { icon: Rocket, title: "Orders in one place", text: "Choose a service, enter your link and quantity, then follow its progress in Order History." },
  { icon: Headphones, title: "Stay connected with support", text: "Open a support ticket from your panel whenever you need help with an order or your account." },
];
const faqs = [
  ["What services can I order?", "The Services page lists the currently available services, their prices and quantity limits. Check each service description before ordering."],
  ["How do I add funds?", "Open Add Funds in your account to make a USDT BEP20 deposit and view your transaction history."],
  ["Where can I track my orders?", "Open Order History to view your orders and their latest status."],
  ["How can I contact support?", "Sign in and open Support to create a ticket or read replies to your existing tickets."],
];
export function BuzzBuilderHome({ settings }: { settings: ThemeSettings }) {
  return <main className="buzz-home">
    <div className="buzz-notice">Need help with your account? Contact us through your support tickets.</div>
    <section className="buzz-intro">
      <Link to="/demo/buzz-builder" className="buzz-brand"><img src={logoIcon} alt="" />{settings.brandName}</Link>
      <nav className="buzz-nav" aria-label="Main navigation">
        {[["/login", "Sign In", LogIn], ["/register", "Sign Up", UserPlus], ["/services", "Services", Package], ["/api", "API", Key], ["/terms", "Terms", ShieldCheck]].map(([href, label, Icon]) => {
          const NavIcon = Icon as typeof LogIn;
          return <Button key={String(href)} asChild variant="ghost"><Link to={String(href)}><NavIcon className="size-4 mr-2" />{String(label)}</Link></Button>;
        })}
      </nav>
      <h1>{settings.brandName}<br />Social Media Marketing Panel</h1>
      <p>Services for Instagram, YouTube, Facebook, Telegram, TikTok and more — manage your social media orders from one account.</p>
      <div className="buzz-login"><Login /></div>
    </section>
    <section className="buzz-section">
      <h2>Some advantages of using our SMM Panel.</h2>
      <p>Your services, orders, wallet and support — together in one place.</p>
      <div className="buzz-features">{features.map(({icon: Icon, title, text}) => <article className="buzz-feature" key={title}><span><Icon className="size-6" /></span><div><h3>{title}</h3><p>{text}</p></div></article>)}</div>
    </section>
    <section className="buzz-faq"><div className="buzz-section">
      <h2>Frequently Asked Questions</h2>
      <div className="buzz-features">{faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
    </div></section>
    <footer className="buzz-footer"><p>{settings.brandName} · All rights reserved.</p><div className="mt-4"><Link to="/terms">Terms</Link><Link to="/privacy">Privacy</Link><Link to="/support">Support</Link></div></footer>
  </main>;
}

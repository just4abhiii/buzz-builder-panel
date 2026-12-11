import { Link, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { ShieldCheck, Code2, Wallet } from "lucide-react";
import { ReferenceHeader, ReferenceFooter, type ReferenceThemeSlug } from "./ReferenceThemeSections";
import logoIcon from "@/assets/logo-icon.png";
import growthImage from "@/assets/gazette-social-growth.webp.asset.json";
import { VioletAuroraAuth } from "./VioletAuroraHome";
import { EmberEclipseAuth } from "./EmberEclipseHome";
import "./reference-three-themes.css";
export function ReferenceThemeAuth({theme,children}:{theme:string|null;children:ReactNode}) {
 const location = useLocation();
 if(theme==="violet-aurora")return <VioletAuroraAuth>{children}</VioletAuroraAuth>;
 if(theme==="ember-eclipse")return <EmberEclipseAuth>{children}</EmberEclipseAuth>;
 if(theme!=="ink-minimal"&&theme!=="gazette-press"&&theme!=="coral-pop")return <>{children}</>;
 const slug:ReferenceThemeSlug=theme;
 return <div className={`reference-home reference-auth ${theme==="ink-minimal"?"ink-home":theme==="gazette-press"?"gazette-home":"coral-home"}`}><ReferenceHeader slug={slug}/><div className="ref-auth-layout">{theme!=="coral-pop"&&<aside className="ref-auth-aside"><img src={theme==="gazette-press"?growthImage.url:logoIcon} alt="RussianSMMPanel"/><h2>{theme==="ink-minimal"?"Your Social Media Panel":"Scale Your Campaigns with RussianSMMPanel"}</h2><p>Your existing account connects services, orders, balance and support.</p><div><span><ShieldCheck/>Public links, no social passwords</span><span><Code2/>Connected API tools</span><span><Wallet/>One wallet for your campaigns</span></div></aside>}<div className="ref-auth-form"><nav className="ref-auth-tabs" aria-label="Account access"><Link className={location.pathname === "/login" ? "ref-auth-tab-active" : ""} to="/login">Sign in</Link><Link className={location.pathname === "/register" ? "ref-auth-tab-active" : ""} to="/register">Create Account</Link></nav>{children}</div></div><ReferenceFooter/></div>;
}

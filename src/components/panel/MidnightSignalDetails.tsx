import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Code2, Globe, Headphones, ListOrdered, Search, ShieldCheck, UserPlus, Wallet, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { useAuth } from "@/contexts/AuthContext";
import { useOrdersCount } from "@/hooks/useOrdersCount";
import { useWallet } from "@/hooks/useWallet";
import { useSelectedCurrency } from "@/hooks/useProfile";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function MidnightMenu({ name, icon: Icon, items }: { name: string; icon: typeof Globe; items: {label:string;to:string}[] }) {
 return <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" className="midnight-menu-trigger"><Icon size={15}/>{name}<span aria-hidden="true">⌄</span></Button></DropdownMenuTrigger><DropdownMenuContent className="midnight-menu" align="end">{items.map(({label,to})=><DropdownMenuItem asChild key={label}><a href={to}>{label}<ArrowRight size={13}/></a></DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>;
}
export function MidnightNumbers({ brand }: {brand:string}) {
 const { user } = useAuth();
 const { data:count=0 } = useOrdersCount();
 const { data:wallet } = useWallet();
 const { formatCurrency } = useSelectedCurrency();
 return <section className="midnight-wrap midnight-section"><div className="midnight-title"><h2>{brand} in Numbers</h2><p>Your own campaign activity, balance and account tools — all in one place.</p></div><div className="midnight-overview"><Link to="/orders" className="midnight-overview-main"><span>YOUR ORDER HISTORY <ListOrdered size={18}/></span><h3>{user ? count.toLocaleString() : "Your orders"}</h3><p>{user ? "Orders placed from your account. Open your history for delivery status." : "Sign in to see your own order count and delivery history."}</p><div className="midnight-tags"><span>Order status</span><span>Service details</span><span>API access</span></div><div className="midnight-growth-line" aria-hidden="true"/><span>Open Order History <ArrowRight size={16}/></span></Link><div className="midnight-grid midnight-grid-two"><Link to="/wallet" className="midnight-item midnight-dark-item"><Wallet/><small>ACCOUNT BALANCE</small><h3>{user ? formatCurrency(wallet?.balance ?? 0) : "One wallet"}</h3><p>Funds and transactions</p></Link><Link to="/services" className="midnight-item"><Globe/><small>SOCIAL PLATFORMS</small><h3>All together</h3><p>Browse your live catalogue</p></Link><Link to="/api" className="midnight-item"><Code2/><small>RESELLER ACCESS</small><h3>API tools</h3><p>Orders, status and balance</p></Link><Link to="/support" className="midnight-item"><Headphones/><small>PERSONAL SUPPORT</small><h3>Stay connected</h3><p>Your support conversations</p></Link></div></div></section>;
}
export function MidnightRegions() {
 return <section id="midnight-regions" className="midnight-wrap midnight-section midnight-split"><div><span className="midnight-label">Global platforms</span><h2>Your social campaigns,<br/>wherever you are</h2><p>Keep your platforms together in one account. Check each service's description for its supported audience and regional requirements.</p><Button asChild variant="outline"><Link to="/services">Explore available services<ArrowRight size={16}/></Link></Button></div><div className="midnight-regions">{["🇮🇳 India","🇬🇧 United Kingdom","🇺🇸 United States","🇦🇪 United Arab Emirates","🇵🇰 Pakistan","🇧🇩 Bangladesh","🇧🇷 Brazil","🇹🇷 Turkey","🇸🇦 Saudi Arabia","🇮🇩 Indonesia","🇩🇪 Germany","🇦🇺 Australia"].map(region=><span key={region}>{region}</span>)}</div></section>;
}
const comparisons=[['Service discovery','Live catalogue with prices and limits','Compare availability before ordering'],['Order progress','Your personal order history','Review status and service details'],['Wallet records','Balance and transaction history','Check your funding instructions'],['Service conditions','Requirements shown before ordering','Read the selected service description'],['Support','Account-based ticket conversations','Keep your order details ready'],['API access','Existing integration documentation','Check supported API requests']];
export function MidnightComparison({ brand }: {brand:string}) {
 const [position,setPosition]=useState([50]);
 return <section className="midnight-wrap midnight-section"><div className="midnight-title"><span className="midnight-label">Compare</span><h2>{brand} — Before & After Your Order</h2><p>The details that matter when choosing your next service.</p></div><div className="midnight-comparison"><div className="midnight-compare-head"><strong>Before you order</strong><strong>Your panel</strong></div><div className="midnight-compare-table">{comparisons.map(([name,panel,before])=><div key={name}><strong>{name}</strong><p className={position[0] < 50 ? 'midnight-compare-emphasis' : ''}>{before}</p><p className={position[0] >= 50 ? 'midnight-compare-emphasis' : ''}><Check size={16}/>{panel}</p></div>)}</div><div className="midnight-compare-slider"><span>Before ordering</span><Slider aria-label="Compare before ordering and panel tools" value={position} onValueChange={setPosition} min={0} max={100} step={1}/><span>Your panel</span></div></div></section>;
}
const guide=[{title:'Create your account',icon:UserPlus,to:'/register',detail:'Register with your email or use the available Google sign-in. Your existing account works here too.'},{title:'Add funds to your wallet',icon:Wallet,to:'/wallet',detail:'Open Add Funds and follow the deposit instructions available for your account.'},{title:'Place and track an order',icon:ListOrdered,to:'/order',detail:'Choose a category and service. Enter the required public link and quantity, review the charge and submit.'}];
export function MidnightGuide() {
 const [selected,setSelected]=useState(0);
 const step=guide[selected] ?? guide[0];
 const Icon=step.icon;
 return <section className="midnight-wrap midnight-section midnight-split"><div><span className="midnight-label">Getting started</span><h2>See how your panel works</h2><p>Follow the same steps from registration to your first social campaign.</p><div className="midnight-guide-steps">{guide.map((item,i)=><Button key={item.title} variant={selected===i?'secondary':'ghost'} onClick={()=>setSelected(i)}><span>0{i+1}</span><div><small>CHAPTER {i+1}</small><strong>{item.title}</strong></div><ArrowRight size={16}/></Button>)}</div></div><div className="midnight-guide-screen"><div><Youtube size={20}/><strong>YOUR PANEL GUIDE</strong></div><Icon className="midnight-guide-icon"/><h3>{step.title}</h3><p>{step.detail}</p><Button asChild><Link to={step.to}>Continue<ArrowRight size={16}/></Link></Button><small>Register · Add funds · Order</small></div></section>;
}
export function MidnightFaq({questions}:{questions:string[][]}) {
 const [search,setSearch]=useState('');
 const filtered=questions.map(([question,answer],i)=>({question,answer,i})).filter(({question,answer})=>`${question} ${answer}`.toLowerCase().includes(search.toLowerCase()));
 return <section id="midnight-faq" className="midnight-wrap midnight-section midnight-faq-layout"><div><span className="midnight-label">FAQ</span><h2>Frequently Asked Questions</h2><p>Everything you need to know before placing an order.</p><div className="midnight-faq-search"><Search size={18}/><Input aria-label="Search frequently asked questions" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search your question..."/></div><div className="midnight-faq-help"><Headphones/><h3>Still have a question?</h3><p>Send your order details to our support team through your account.</p><Button asChild><Link to="/support">Contact support<ArrowRight size={16}/></Link></Button></div></div><div className="midnight-faq">{filtered.map(({question,answer,i})=><details key={question}><summary><span>{String(i+1).padStart(2,'0')}</span>{question}</summary><p>{answer}</p></details>)}{filtered.length===0&&<p>No questions found. Try another search or contact support.</p>}</div></section>;
}
export function MidnightFeedback() {
 return <section className="midnight-wrap midnight-section"><div className="midnight-title"><span className="midnight-label">Your experience</span><h2>Every Campaign Has a Story</h2><p>Your feedback belongs in the conversation.</p></div><div className="midnight-feedback"><ShieldCheck size={32}/><h3>Tell us about your experience</h3><p>No public customer reviews are available here yet. For an existing order, share your feedback with support from your account.</p><Button asChild variant="outline"><Link to="/support">Share your feedback<ArrowRight size={16}/></Link></Button></div></section>;
}

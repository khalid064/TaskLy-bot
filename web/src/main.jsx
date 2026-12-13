import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight, Bell, CheckCircle2, ChevronRight, CircleHelp,
  ClipboardList, Coins, Gift, Home, LayoutDashboard, ShieldCheck, Wallet
} from "lucide-react";
import "./style.css";

const tabs = [
  { id: "home", label: "Home", icon: Home },
  { id: "tasks", label: "Tasks", icon: ClipboardList },
  { id: "wallet", label: "Wallet", icon: Wallet },
  { id: "profile", label: "Profile", icon: LayoutDashboard }
];

function App() {
  const [active, setActive] = useState("home");
  const [user, setUser] = useState({ first_name: "TaskLy User" });

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;
    tg.ready();
    tg.expand();
    tg.setHeaderColor?.("#0b1220");
    tg.setBackgroundColor?.("#0b1220");
    if (tg.initDataUnsafe?.user) setUser(tg.initDataUnsafe.user);
  }, []);

  const name = user.first_name || "TaskLy User";
  const pageTitle = tabs.find((tab) => tab.id === active)?.label || "Home";

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">T</div>
          <div><strong>TaskLy</strong><span>Earn by doing</span></div>
        </div>
        <button className="icon-btn" aria-label="Notifications"><Bell size={19} /></button>
      </header>

      {active === "home" && <>
        <section className="welcome">
          <p className="eyebrow">YOUR TASK HUB</p>
          <h1>Welcome back, {name} <span>✦</span></h1>
          <p>Small tasks. Clear rewards. One simple place.</p>
        </section>
        <section className="balance-card">
          <div className="balance-top"><span>Available balance</span><span className="balance-icon"><Wallet size={18}/></span></div>
          <div className="amount">৳0.00</div>
          <div className="balance-foot"><span><span className="dot"/> Demo preview</span><span>Updated just now</span></div>
        </section>
        <div className="section-heading"><div><p className="eyebrow">GET STARTED</p><h2>Explore TaskLy</h2></div><span className="muted">4 sections</span></div>
        <div className="quick-grid">
          <button className="quick-card" onClick={() => setActive("tasks")}><span className="quick-icon blue"><ClipboardList/></span><b>Find tasks</b><small>Browse available work</small><ChevronRight/></button>
          <button className="quick-card" onClick={() => setActive("wallet")}><span className="quick-icon green"><Coins/></span><b>My wallet</b><small>Track your rewards</small><ChevronRight/></button>
          <button className="quick-card" onClick={() => setActive("profile")}><span className="quick-icon purple"><Gift/></span><b>Referrals</b><small>Invite friends fairly</small><ChevronRight/></button>
          <button className="quick-card" onClick={() => setActive("profile")}><span className="quick-icon amber"><CircleHelp/></span><b>Help center</b><small>Rules and support</small><ChevronRight/></button>
        </div>
        <section className="notice"><ShieldCheck size={20}/><div><b>Clear and fair rewards</b><p>Task rules and reward conditions will be shown before you start.</p></div></section>
      </>}

      {active === "tasks" && <Page title="Available tasks" eyebrow="DISCOVER" subtitle="Tasks will appear here after they are published." icon={<ClipboardList/>} />}
      {active === "wallet" && <Page title="Your wallet" eyebrow="REWARDS" subtitle="Your approved and pending rewards will be shown here." icon={<Wallet/>} />}
      {active === "profile" && <Page title="Your profile" eyebrow="ACCOUNT" subtitle="Your Telegram account and referral details will appear here." icon={<LayoutDashboard/>} />}

      <nav className="bottom-nav">
        {tabs.map(({ id, label, icon: Icon }) => <button key={id} className={active === id ? "nav-item active" : "nav-item"} onClick={() => setActive(id)}><Icon size={19}/><span>{label}</span></button>)}
      </nav>
      <footer>TaskLy <span>•</span> Preview version <ArrowUpRight size={12}/></footer>
    </main>
  );
}

function Page({ title, eyebrow, subtitle, icon }) {
  return <section className="empty-page"><div className="empty-icon">{icon}</div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{subtitle}</p><div className="coming-pill"><span/> Coming soon</div></section>;
}

createRoot(document.getElementById("root")).render(<App />);
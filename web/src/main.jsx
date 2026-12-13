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
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg) {
      setError("TaskLy Mini App Telegram-এর ভেতর থেকে খুলুন।");
      setLoading(false);
      return;
    }

    tg.ready();
    tg.expand();
    tg.setHeaderColor?.("#0b1220");
    tg.setBackgroundColor?.("#0b1220");

    if (!tg.initData) {
      setError("Telegram session পাওয়া যায়নি। Bot-এর Menu থেকে আবার খুলুন।");
      setLoading(false);
      return;
    }

    fetch("/api/me", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ initData: tg.initData })
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Account data load করা যায়নি।");
        setAccount(data);
      })
      .catch((err) => setError(err.message || "একটি সমস্যা হয়েছে। আবার চেষ্টা করুন।"))
      .finally(() => setLoading(false));
  }, []);

  const name = account?.profile?.first_name || "TaskLy User";
  const walletData = account?.wallet || {};
  const tasks = account?.tasks || [];
  const pageTitle = tabs.find((tab) => tab.id === active)?.label || "Home";
  const money = (value) => `৳${Number(value || 0).toFixed(2)}`;

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">T</div>
          <div><strong>TaskLy</strong><span>Earn by doing</span></div>
        </div>
        <button className="icon-btn" aria-label="Notifications"><Bell size={19} /></button>
      </header>

      {loading && <section className="empty-page"><div className="empty-icon"><Coins/></div><p className="eyebrow">TASKLY ACCOUNT</p><h1>Loading your account</h1><p>নিরাপদে আপনার তথ্য যাচাই করা হচ্ছে…</p><div className="coming-pill"><span/> Please wait</div></section>}

      {!loading && error && <section className="empty-page"><div className="empty-icon"><ShieldCheck/></div><p className="eyebrow">SECURE CONNECTION</p><h1>একটু সমস্যা হয়েছে</h1><p>{error}</p><button className="retry-btn" onClick={() => window.location.reload()}>Try again</button></section>}

      {!loading && !error && account && <>
        {active === "home" && <>
          <section className="welcome">
            <p className="eyebrow">YOUR TASK HUB</p>
            <h1>Welcome back, {name} <span>✦</span></h1>
            <p>Small tasks. Clear rewards. One simple place.</p>
          </section>
          <section className="balance-card">
            <div className="balance-top"><span>Available balance</span><span className="balance-icon"><Wallet size={18}/></span></div>
            <div className="amount">{money(walletData.available_balance)}</div>
            <div className="balance-foot"><span><span className="dot"/> Live account</span><span>Synced with TaskLy</span></div>
          </section>
          <div className="section-heading"><div><p className="eyebrow">GET STARTED</p><h2>Explore TaskLy</h2></div><span className="muted">{tasks.length} active tasks</span></div>
          <div className="quick-grid">
            <button className="quick-card" onClick={() => setActive("tasks")}><span className="quick-icon blue"><ClipboardList/></span><b>Find tasks</b><small>Browse available work</small><ChevronRight/></button>
            <button className="quick-card" onClick={() => setActive("wallet")}><span className="quick-icon green"><Coins/></span><b>My wallet</b><small>Track your rewards</small><ChevronRight/></button>
            <button className="quick-card" onClick={() => setActive("profile")}><span className="quick-icon purple"><Gift/></span><b>My profile</b><small>Account information</small><ChevronRight/></button>
            <button className="quick-card" onClick={() => setActive("profile")}><span className="quick-icon amber"><CircleHelp/></span><b>Help center</b><small>Rules and support</small><ChevronRight/></button>
          </div>
          <section className="notice"><ShieldCheck size={20}/><div><b>Clear and fair rewards</b><p>Task rules and reward conditions will be shown before you start.</p></div></section>
        </>}

        {active === "tasks" && <section className="content-page"><p className="eyebrow">DISCOVER</p><h1>Available tasks</h1><p className="page-subtitle">Choose a task and read its conditions carefully.</p>{tasks.length ? tasks.map((task) => <article className="task-card" key={task.id}><div><b>{task.title}</b><p>{task.description || "No description provided."}</p></div><strong>{money(task.reward)}</strong></article>) : <div className="empty-note"><ClipboardList/><b>এখনো কোনো কাজ নেই</b><span>নতুন কাজ প্রকাশ হলে এখানে দেখা যাবে।</span></div>}</section>}

        {active === "wallet" && <section className="content-page"><p className="eyebrow">REWARDS</p><h1>Your wallet</h1><div className="wallet-stat"><span>Available balance</span><b>{money(walletData.available_balance)}</b></div><div className="stat-grid"><div><span>Pending</span><b>{money(walletData.pending_balance)}</b></div><div><span>Total earned</span><b>{money(walletData.total_earned)}</b></div><div><span>Total withdrawn</span><b>{money(walletData.total_withdrawn)}</b></div></div><p className="wallet-note">Withdrawal request এখনো চালু হয়নি। চালুর আগে নিয়ম ও শর্ত জানানো হবে।</p></section>}

        {active === "profile" && <section className="content-page"><p className="eyebrow">ACCOUNT</p><h1>Your profile</h1><div className="profile-card"><div className="profile-avatar">{name.slice(0,1).toUpperCase()}</div><div><b>{name}</b><span>@{account.profile.username || "telegram_user"}</span></div><CheckCircle2/></div><div className="profile-row"><span>Telegram ID</span><b>{account.profile.telegram_id}</b></div><div className="profile-row"><span>Account status</span><b className="active-status">Active</b></div><div className="notice"><ShieldCheck size={20}/><div><b>Account protected</b><p>Your Telegram session was verified securely.</p></div></div></section>}
      </>}

      <nav className="bottom-nav">
        {tabs.map(({ id, label, icon: Icon }) => <button key={id} className={active === id ? "nav-item active" : "nav-item"} onClick={() => setActive(id)}><Icon size={19}/><span>{label}</span></button>)}
      </nav>
      <footer>TaskLy <span>•</span> Secure Mini App <ArrowUpRight size={12}/></footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);

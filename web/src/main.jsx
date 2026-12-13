import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight, Bell, CheckCircle2, ChevronRight, CircleHelp,
  ClipboardList, Coins, Gift, Home, LayoutDashboard, ShieldCheck, Wallet
} from "lucide-react";
import "./style.css";

const tabs = [
  { id: "home", label: "হোম", icon: Home },
  { id: "tasks", label: "কাজ", icon: ClipboardList },
  { id: "wallet", label: "ওয়ালেট", icon: Wallet },
  { id: "profile", label: "প্রোফাইল", icon: LayoutDashboard }
];

function App() {
  const [active, setActive] = useState("home");
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg) {
      setError("TaskLy Mini App Telegram অ্যাপের ভেতর থেকে খুলুন।");
      setLoading(false);
      return;
    }

    tg.ready();
    tg.expand();
    tg.setHeaderColor?.("#0b1220");
    tg.setBackgroundColor?.("#0b1220");

    if (!tg.initData) {
      setError("Telegram সেশন পাওয়া যায়নি। বটের Menu থেকে আবার খুলুন।");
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
        if (!response.ok) throw new Error(data.error || "অ্যাকাউন্টের তথ্য লোড করা যায়নি।");
        setAccount(data);
      })
      .catch((err) => setError(err.message || "একটি সমস্যা হয়েছে। আবার চেষ্টা করুন।"))
      .finally(() => setLoading(false));
  }, []);

  const name = account?.profile?.first_name || "TaskLy ব্যবহারকারী";
  const walletData = account?.wallet || {};
  const tasks = account?.tasks || [];
  const money = (value) => `৳${Number(value || 0).toFixed(2)}`;

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">T</div>
          <div><strong>TaskLy</strong><span>কাজ করুন, পুরস্কার পান</span></div>
        </div>
        <button className="icon-btn" aria-label="বিজ্ঞপ্তি"><Bell size={19} /></button>
      </header>

      {loading && <section className="empty-page"><div className="empty-icon"><Coins/></div><p className="eyebrow">TASKLY অ্যাকাউন্ট</p><h1>অ্যাকাউন্ট লোড হচ্ছে</h1><p>নিরাপদে আপনার তথ্য যাচাই করা হচ্ছে…</p><div className="coming-pill"><span/> অনুগ্রহ করে অপেক্ষা করুন</div></section>}

      {!loading && error && <section className="empty-page"><div className="empty-icon"><ShieldCheck/></div><p className="eyebrow">নিরাপদ সংযোগ</p><h1>একটি সমস্যা হয়েছে</h1><p>{error}</p><button className="retry-btn" onClick={() => window.location.reload()}>আবার চেষ্টা করুন</button></section>}

      {!loading && !error && account && <>
        {active === "home" && <>
          <section className="welcome">
            <p className="eyebrow">আপনার কাজের জায়গা</p>
            <h1>স্বাগতম, {name} <span>✦</span></h1>
            <p>সহজ কাজ করুন, নিয়ম মেনে পুরস্কার অর্জন করুন।</p>
          </section>
          <section className="balance-card">
            <div className="balance-top"><span>ব্যবহারযোগ্য ব্যালেন্স</span><span className="balance-icon"><Wallet size={18}/></span></div>
            <div className="amount">{money(walletData.available_balance)}</div>
            <div className="balance-foot"><span><span className="dot"/> অ্যাকাউন্ট সচল</span><span>TaskLy-এর সঙ্গে সিঙ্ক করা</span></div>
          </section>
          <div className="section-heading"><div><p className="eyebrow">শুরু করুন</p><h2>TaskLy ঘুরে দেখুন</h2></div><span className="muted">{tasks.length}টি সক্রিয় কাজ</span></div>
          <div className="quick-grid">
            <button className="quick-card" onClick={() => setActive("tasks")}><span className="quick-icon blue"><ClipboardList/></span><b>কাজ খুঁজুন</b><small>উপলভ্য কাজ দেখুন</small><ChevronRight/></button>
            <button className="quick-card" onClick={() => setActive("wallet")}><span className="quick-icon green"><Coins/></span><b>আমার ওয়ালেট</b><small>আপনার পুরস্কার দেখুন</small><ChevronRight/></button>
            <button className="quick-card" onClick={() => setActive("profile")}><span className="quick-icon purple"><Gift/></span><b>আমার প্রোফাইল</b><small>অ্যাকাউন্টের তথ্য</small><ChevronRight/></button>
            <button className="quick-card" onClick={() => setActive("profile")}><span className="quick-icon amber"><CircleHelp/></span><b>সহায়তা কেন্দ্র</b><small>নিয়ম ও সহায়তা</small><ChevronRight/></button>
          </div>
          <section className="notice"><ShieldCheck size={20}/><div><b>স্বচ্ছ ও ন্যায্য পুরস্কার</b><p>কাজ শুরু করার আগে কাজের নিয়ম ও পুরস্কারের শর্ত দেখানো হবে।</p></div></section>
        </>}

        {active === "tasks" && <section className="content-page"><p className="eyebrow">কাজের তালিকা</p><h1>উপলভ্য কাজ</h1><p className="page-subtitle">একটি কাজ বেছে নিন এবং শর্তগুলো ভালোভাবে পড়ে নিন।</p>{tasks.length ? tasks.map((task) => <article className="task-card" key={task.id}><div><b>{task.title}</b><p>{task.description || "কাজের বিস্তারিত দেওয়া হয়নি।"}</p></div><strong>{money(task.reward)}</strong></article>) : <div className="empty-note"><ClipboardList/><b>এখনো কোনো কাজ নেই</b><span>নতুন কাজ প্রকাশ হলে এখানে দেখা যাবে।</span></div>}</section>}

        {active === "wallet" && <section className="content-page"><p className="eyebrow">পুরস্কার</p><h1>আপনার ওয়ালেট</h1><div className="wallet-stat"><span>ব্যবহারযোগ্য ব্যালেন্স</span><b>{money(walletData.available_balance)}</b></div><div className="stat-grid"><div><span>অপেক্ষমাণ</span><b>{money(walletData.pending_balance)}</b></div><div><span>মোট আয়</span><b>{money(walletData.total_earned)}</b></div><div><span>মোট উত্তোলন</span><b>{money(walletData.total_withdrawn)}</b></div></div><p className="wallet-note">টাকা উত্তোলনের সুবিধা এখনো চালু হয়নি। চালুর আগে নিয়ম ও শর্ত জানানো হবে।</p></section>}

        {active === "profile" && <section className="content-page"><p className="eyebrow">অ্যাকাউন্ট</p><h1>আপনার প্রোফাইল</h1><div className="profile-card"><div className="profile-avatar">{name.slice(0,1).toUpperCase()}</div><div><b>{name}</b><span>@{account.profile.username || "telegram_user"}</span></div><CheckCircle2/></div><div className="profile-row"><span>টেলিগ্রাম আইডি</span><b>{account.profile.telegram_id}</b></div><div className="profile-row"><span>অ্যাকাউন্টের অবস্থা</span><b className="active-status">সক্রিয়</b></div><div className="notice"><ShieldCheck size={20}/><div><b>অ্যাকাউন্ট সুরক্ষিত</b><p>আপনার Telegram সেশন নিরাপদভাবে যাচাই করা হয়েছে।</p></div></div></section>}
      </>}

      <nav className="bottom-nav">
        {tabs.map(({ id, label, icon: Icon }) => <button key={id} className={active === id ? "nav-item active" : "nav-item"} onClick={() => setActive(id)}><Icon size={19}/><span>{label}</span></button>)}
      </nav>
      <footer>TaskLy <span>•</span> নিরাপদ মিনি অ্যাপ <ArrowUpRight size={12}/></footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);

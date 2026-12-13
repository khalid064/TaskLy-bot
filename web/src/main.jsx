import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight, Bell, CheckCircle2, ChevronRight, CircleHelp,
  ClipboardList, Coins, Gift, Home, LayoutDashboard, ShieldCheck, Wallet,
  Plus, Pencil, Trash2, X, Save, RefreshCw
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
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState("");
  const [adminMessage, setAdminMessage] = useState("");
  const [adminTasks, setAdminTasks] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [taskForm, setTaskForm] = useState({ title: "", description: "", reward: "0", status: "active" });

  const telegramInitData = () => window.Telegram?.WebApp?.initData || "";

  const loadAccount = async () => {
    const tg = window.Telegram?.WebApp;
    if (!tg) throw new Error("TaskLy Mini App Telegram অ্যাপের ভেতর থেকে খুলুন।");
    tg.ready();
    tg.expand();
    tg.setHeaderColor?.("#0b1220");
    tg.setBackgroundColor?.("#0b1220");
    if (!tg.initData) throw new Error("Telegram সেশন পাওয়া যায়নি। বটের Menu থেকে আবার খুলুন।");
    const response = await fetch("/api/me", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ initData: tg.initData })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "অ্যাকাউন্টের তথ্য লোড করা যায়নি।");
    setAccount(data);
  };

  useEffect(() => {
    loadAccount().catch((err) => setError(err.message || "একটি সমস্যা হয়েছে।"))
      .finally(() => setLoading(false));
  }, []);

  const money = (value) => `৳${Number(value || 0).toFixed(2)}`;
  const name = account?.profile?.first_name || "TaskLy ব্যবহারকারী";
  const walletData = account?.wallet || {};
  const tasks = account?.tasks || [];

  const adminRequest = async (payload) => {
    const response = await fetch("/api/admin/tasks", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, initData: telegramInitData() })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "অনুরোধটি সম্পন্ন করা যায়নি।");
    return data;
  };

  const openAdmin = async () => {
    setAdminOpen(true); setAdminError(""); setAdminMessage(""); setAdminLoading(true);
    try {
      const data = await adminRequest({ action: "list" });
      setAdminTasks(data.tasks || []);
    } catch (err) { setAdminError(err.message); }
    finally { setAdminLoading(false); }
  };

  const saveTask = async (event) => {
    event.preventDefault(); setAdminError(""); setAdminMessage(""); setAdminLoading(true);
    try {
      const data = await adminRequest({
        action: editingId ? "update" : "create",
        id: editingId, title: taskForm.title.trim(),
        description: taskForm.description.trim(),
        reward: Number(taskForm.reward), status: taskForm.status
      });
      setAdminMessage(editingId ? "কাজের তথ্য আপডেট হয়েছে।" : "নতুন কাজ তৈরি হয়েছে।");
      setTaskForm({ title: "", description: "", reward: "0", status: "active" });
      setEditingId(null); setAdminTasks(data.tasks || []);
      await loadAccount();
    } catch (err) { setAdminError(err.message); }
    finally { setAdminLoading(false); }
  };

  const editTask = (task) => {
    setEditingId(task.id);
    setTaskForm({ title: task.title || "", description: task.description || "", reward: String(task.reward ?? 0), status: task.status || "active" });
    setAdminMessage(""); setAdminError("");
    window.scrollTo?.({ top: 0, behavior: "smooth" });
  };

  const deleteTask = async (task) => {
    if (!window.confirm(`“${task.title}” কাজটি মুছে ফেলবেন?`)) return;
    setAdminLoading(true); setAdminError(""); setAdminMessage("");
    try {
      const data = await adminRequest({ action: "delete", id: task.id });
      setAdminTasks(data.tasks || []);
      setAdminMessage("কাজটি মুছে ফেলা হয়েছে।");
      await loadAccount();
    } catch (err) { setAdminError(err.message); }
    finally { setAdminLoading(false); }
  };

  const resetTaskForm = () => {
    setEditingId(null);
    setTaskForm({ title: "", description: "", reward: "0", status: "active" });
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand"><div className="brand-mark">T</div><div><strong>TaskLy</strong><span>কাজ করুন, পুরস্কার পান</span></div></div>
        <button className="icon-btn" aria-label="বিজ্ঞপ্তি"><Bell size={19} /></button>
      </header>

      {loading && <section className="empty-page"><div className="empty-icon"><Coins/></div><p className="eyebrow">TASKLY অ্যাকাউন্ট</p><h1>অ্যাকাউন্ট লোড হচ্ছে</h1><p>নিরাপদে আপনার তথ্য যাচাই করা হচ্ছে…</p><div className="coming-pill"><span/> অনুগ্রহ করে অপেক্ষা করুন</div></section>}
      {!loading && error && <section className="empty-page"><div className="empty-icon"><ShieldCheck/></div><p className="eyebrow">নিরাপদ সংযোগ</p><h1>একটি সমস্যা হয়েছে</h1><p>{error}</p><button className="retry-btn" onClick={() => window.location.reload()}>আবার চেষ্টা করুন</button></section>}

      {!loading && !error && account && <>
        {active === "home" && <>
          <section className="welcome"><p className="eyebrow">আপনার কাজের জায়গা</p><h1>স্বাগতম, {name} <span>✦</span></h1><p>সহজ কাজ করুন, নিয়ম মেনে পুরস্কার অর্জন করুন।</p></section>
          <section className="balance-card"><div className="balance-top"><span>ব্যবহারযোগ্য ব্যালেন্স</span><span className="balance-icon"><Wallet size={18}/></span></div><div className="amount">{money(walletData.available_balance)}</div><div className="balance-foot"><span><span className="dot"/> অ্যাকাউন্ট সচল</span><span>TaskLy-এর সঙ্গে সিঙ্ক করা</span></div></section>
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

        {active === "profile" && <section className="content-page"><p className="eyebrow">অ্যাকাউন্ট</p><h1>আপনার প্রোফাইল</h1><div className="profile-card"><div className="profile-avatar">{name.slice(0,1).toUpperCase()}</div><div><b>{name}</b><span>@{account.profile.username || "telegram_user"}</span></div><CheckCircle2/></div><div className="profile-row"><span>টেলিগ্রাম আইডি</span><b>{account.profile.telegram_id}</b></div><div className="profile-row"><span>অ্যাকাউন্টের অবস্থা</span><b className="active-status">সক্রিয়</b></div><div className="notice"><ShieldCheck size={20}/><div><b>অ্যাকাউন্ট সুরক্ষিত</b><p>আপনার Telegram সেশন নিরাপদভাবে যাচাই করা হয়েছে।</p></div></div>{account.isAdmin && <button className="admin-open-btn" onClick={openAdmin}><LayoutDashboard size={18}/> অ্যাডমিন প্যানেল <ChevronRight size={17}/></button>}</section>}

        {adminOpen && account.isAdmin && <section className="content-page admin-page">
          <div className="admin-title-row"><div><p className="eyebrow">নিয়ন্ত্রণ কেন্দ্র</p><h1>অ্যাডমিন প্যানেল</h1></div><button className="icon-btn" onClick={() => setAdminOpen(false)} aria-label="বন্ধ করুন"><X size={18}/></button></div>
          <p className="page-subtitle">এখান থেকে কাজ তৈরি, সম্পাদনা ও নিষ্ক্রিয়/মুছে ফেলতে পারবেন।</p>
          <form className="admin-form" onSubmit={saveTask}>
            <h2>{editingId ? "কাজ সম্পাদনা" : "নতুন কাজ তৈরি"}</h2>
            <label>কাজের শিরোনাম<input required maxLength="90" value={taskForm.title} onChange={e => setTaskForm({...taskForm,title:e.target.value})} placeholder="যেমন: একটি নির্দিষ্ট পেজ পর্যালোচনা"/></label>
            <label>কাজের বিস্তারিত ও শর্ত<textarea required maxLength="1200" rows="4" value={taskForm.description} onChange={e => setTaskForm({...taskForm,description:e.target.value})} placeholder="কী করতে হবে, কীভাবে জমা দিতে হবে এবং যাচাইয়ের শর্ত লিখুন"/></label>
            <div className="admin-form-grid">
              <label>পুরস্কার (৳)<input required type="number" min="0" max="10000" step="0.01" value={taskForm.reward} onChange={e => setTaskForm({...taskForm,reward:e.target.value})}/></label>
              <label>অবস্থা<select value={taskForm.status} onChange={e => setTaskForm({...taskForm,status:e.target.value})}><option value="active">সক্রিয়</option><option value="paused">স্থগিত</option></select></label>
            </div>
            <div className="admin-actions"><button className="admin-submit" disabled={adminLoading} type="submit"><Save size={16}/>{editingId ? "আপডেট করুন" : "কাজ তৈরি করুন"}</button>{editingId && <button type="button" className="admin-cancel" onClick={resetTaskForm}>বাতিল</button>}</div>
          </form>
          {adminError && <p className="admin-alert error">{adminError}</p>}{adminMessage && <p className="admin-alert success">{adminMessage}</p>}
          <div className="admin-list-heading"><h2>সব কাজ ({adminTasks.length})</h2><button className="refresh-btn" onClick={openAdmin}><RefreshCw size={14}/> রিফ্রেশ</button></div>
          {adminLoading && <p className="admin-hint">তথ্য লোড হচ্ছে…</p>}
          {adminTasks.map(task => <article className="admin-task-card" key={task.id}><div className="admin-task-info"><b>{task.title}</b><p>{task.description}</p><span className={task.status === "active" ? "task-status live" : "task-status"}>{task.status === "active" ? "সক্রিয়" : "স্থগিত"} · {money(task.reward)}</span></div><div className="admin-task-actions"><button onClick={() => editTask(task)} aria-label="সম্পাদনা"><Pencil size={16}/></button><button onClick={() => deleteTask(task)} aria-label="মুছুন"><Trash2 size={16}/></button></div></article>)}
          <p className="admin-hint">স্বচ্ছ কাজ প্রকাশ করুন। কাজের জন্য ব্যবহারকারীর কাছ থেকে কোনো অগ্রিম ফি বা বাধ্যতামূলক রেফারেল চাইবেন না।</p>
        </section>}
      </>}

      <nav className="bottom-nav">{tabs.map(({ id, label, icon: Icon }) => <button key={id} className={active === id ? "nav-item active" : "nav-item"} onClick={() => setActive(id)}><Icon size={19}/><span>{label}</span></button>)}</nav>
      <footer>TaskLy <span>•</span> নিরাপদ মিনি অ্যাপ <ArrowUpRight size={12}/></footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);

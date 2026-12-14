import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight, Bell, CheckCircle2, ChevronRight, ClipboardList, Coins,
  Gift, Home, LayoutDashboard, ShieldCheck, Wallet, Users, Trophy,
  Calculator, Send, Disc3, PlayCircle, Globe, Ticket, CalendarCheck,
  Plus, Pencil, Trash2, X, Save, RefreshCw, LockKeyhole, ExternalLink
} from "lucide-react";
import "./style.css";

const channels = [
  { name: "TaskLy Payment Proof", url: "https://t.me/TaskLy_Payment_Proof", handle: "@TaskLy_Payment_Proof" },
  { name: "TaskLy Official Channel", url: "https://t.me/TaskLy_Official_Channel", handle: "@TaskLy_Official_Channel" },
  { name: "Caption Lover", url: "https://t.me/caption_lover_07", handle: "@caption_lover_07" }
];

const categories = [
  { id: "math", title: "ম্যাথ কুইজ", desc: "প্রশ্ন সমাধান করে পয়েন্ট", icon: Calculator, tag: "HOT", tone: "mint" },
  { id: "telegram", title: "টেলিগ্রাম", desc: "বৈধ চ্যানেল ও কমিউনিটি কাজ", icon: Send, tone: "sky" },
  { id: "spin", title: "লাকি স্পিন", desc: "রিওয়ার্ড গেম", icon: Disc3, tag: "NEW", tone: "peach" },
  { id: "video", title: "ভিডিও", desc: "অনুমোদিত ভিডিও অফার", icon: PlayCircle, tone: "lavender" },
  { id: "web", title: "ওয়েব সার্ফ", desc: "ওয়েবসাইট ভিজিটের কাজ", icon: Globe, tone: "sky" },
  { id: "scratch", title: "স্ক্র্যাচ", desc: "স্ক্র্যাচ কার্ড রিওয়ার্ড", icon: Ticket, tone: "peach" },
  { id: "invite", title: "ইনভাইট", desc: "বন্ধুদের আমন্ত্রণ", icon: Users, tone: "mint" },
  { id: "leaderboard", title: "লিডারবোর্ড", desc: "শীর্ষ ব্যবহারকারীদের তালিকা", icon: Trophy, tone: "lavender" }
];

const tabs = [
  { id: "tasks", label: "কাজ", icon: ClipboardList },
  { id: "refer", label: "রেফার", icon: Users },
  { id: "home", label: "হোম", icon: Home, center: true },
  { id: "wallet", label: "ওয়ালেট", icon: Wallet },
  { id: "profile", label: "প্রোফাইল", icon: LayoutDashboard }
];

function createMathQuestions() {
  const operations = ["+", "−", "×"].sort(() => Math.random() - 0.5);
  return Array.from({ length: 5 }, (_, index) => {
    const op = operations[index % operations.length];
    let a, b, result;
    if (op === "+") {
      a = Math.floor(Math.random() * 40) + 10;
      b = Math.floor(Math.random() * 40) + 10;
      result = a + b;
    } else if (op === "−") {
      a = Math.floor(Math.random() * 40) + 30;
      b = Math.floor(Math.random() * Math.min(a - 1, 35)) + 1;
      result = a - b;
    } else {
      a = Math.floor(Math.random() * 8) + 2;
      b = Math.floor(Math.random() * 8) + 2;
      result = a * b;
    }
    const choices = new Set([result]);
    while (choices.size < 4) {
      const offset = Math.floor(Math.random() * Math.max(8, Math.min(20, result + 1))) + 1;
      choices.add(Math.max(0, result + (Math.random() < 0.5 ? -offset : offset)));
    }
    return {
      q: `${a} ${op} ${b} = ?`,
      answer: String(result),
      options: [...choices].map(String).sort(() => Math.random() - 0.5)
    };
  });
}

function App() {
  const [active, setActive] = useState("home");
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [channelStatus, setChannelStatus] = useState(null);
  const [checkingChannels, setCheckingChannels] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState("");
  const [adminMessage, setAdminMessage] = useState("");
  const [adminTasks, setAdminTasks] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [taskForm, setTaskForm] = useState({ title: "", description: "", reward: "0", status: "active" });
  const [mathIndex, setMathIndex] = useState(0);
  const [mathDone, setMathDone] = useState(0);
  const [mathFeedback, setMathFeedback] = useState(null);
  const [mathCorrect, setMathCorrect] = useState(0);
  const [spinCount, setSpinCount] = useState(3);
  const [spinRotation, setSpinRotation] = useState(0);
  const [spinResult, setSpinResult] = useState("");
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinHistory, setSpinHistory] = useState([]);
  const [spinNotice, setSpinNotice] = useState("");
  const [scratchCount, setScratchCount] = useState(3);
  const [scratchResult, setScratchResult] = useState(null);
  const [scratchHistory, setScratchHistory] = useState([]);
  const scratchCanvasRef = useRef(null);
  const [withdrawStep, setWithdrawStep] = useState("wallet");
  const [withdrawMethod, setWithdrawMethod] = useState("নগদ");
  const [withdrawNumber, setWithdrawNumber] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("55");
  const [redeemAmount, setRedeemAmount] = useState("");
  const [redeemLoading, setRedeemLoading] = useState(false);
  const [redeemMessage, setRedeemMessage] = useState("");
  const [mathQuestions, setMathQuestions] = useState(createMathQuestions);
  const spinRewards = ["৳0.20", "৳0.10", "৳0.50", "৳0.70", "৳1.00", "৳1.30", "৳2.00"];
  const [selectedMathAnswer, setSelectedMathAnswer] = useState("");

  useEffect(() => {
    if (!mathFeedback) return;
    const timer = window.setTimeout(() => {
      setMathDone(value => value + 1);
      setMathIndex(value => value + 1);
      setMathFeedback(null);
      setSelectedMathAnswer("");
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [mathFeedback]);

  useEffect(() => {
    if (active !== "scratch" || scratchResult) return;
    const canvas = scratchCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * ratio));
    canvas.height = Math.max(1, Math.round(rect.height * ratio));
    const ctx = canvas.getContext("2d");
    ctx.scale(ratio, ratio);
    const gradient = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    gradient.addColorStop(0, "#e0e7e2");
    gradient.addColorStop(.5, "#c5d1ca");
    gradient.addColorStop(1, "#dce5df");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.strokeStyle = "#ffffff55";
    ctx.lineWidth = 3;
    for (let x = -rect.height; x < rect.width + rect.height; x += 18) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + rect.height, rect.height); ctx.stroke();
    }
    ctx.fillStyle = "#587066";
    ctx.textAlign = "center";
    ctx.font = "900 19px sans-serif";
    ctx.fillText("SCRATCH & WIN", rect.width / 2, rect.height / 2 - 4);
    ctx.font = "14px sans-serif";
    ctx.fillText("আঙুল দিয়ে ঘষুন", rect.width / 2, rect.height / 2 + 24);
  }, [active, scratchResult]);

  const revealScratch = () => {
    if (scratchResult || scratchCount <= 0) return;
    const amount = (Math.floor(Math.random() * 20) + 1) / 10;
    const reward = `৳${amount.toFixed(2)}`;
    setScratchResult(reward);
    setScratchHistory(items => [reward, ...items].slice(0, 3));
    setScratchCount(value => Math.max(0, value - 1));
  };

  const scratchPointerDown = event => {
    const canvas = scratchCanvasRef.current;
    if (!canvas || scratchResult) return;
    canvas.setPointerCapture?.(event.pointerId);
    scratchPointerMove(event);
  };

  const scratchPointerMove = event => {
    const canvas = scratchCanvasRef.current;
    if (!canvas || scratchResult || (event.buttons !== 1 && event.pointerType !== "touch" && event.pointerType !== "pen")) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(event.clientX - rect.left, event.clientY - rect.top, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (Math.random() < 0.12) {
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0, sampled = 0;
      const stride = Math.max(4, Math.floor(Math.min(canvas.width, canvas.height) / 55)) * 4;
      for (let i = 3; i < pixels.length; i += stride) {
        sampled++;
        if (pixels[i] < 32) cleared++;
      }
      if (sampled && cleared / sampled > 0.42) revealScratch();
    }
  };

  const telegramInitData = () => window.Telegram?.WebApp?.initData || "";

  const loadAccount = async () => {
    const tg = window.Telegram?.WebApp;
    if (!tg) throw new Error("TaskLy Mini App Telegram অ্যাপের ভেতর থেকে খুলুন।");
    tg.ready();
    tg.expand();
    tg.setHeaderColor?.("#f4fbf5");
    tg.setBackgroundColor?.("#f4fbf5");
    if (!tg.initData) throw new Error("Telegram সেশন পাওয়া যায়নি। বটের Menu থেকে আবার খুলুন।");
    const response = await fetch("/api/me", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ initData: tg.initData })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "অ্যাকাউন্টের তথ্য লোড করা যায়নি।");
    setAccount(data);
    setChannelStatus(data.channelMembership || null);
    return data;
  };

  useEffect(() => {
    loadAccount().catch((err) => setError(err.message || "একটি সমস্যা হয়েছে।"))
      .finally(() => setLoading(false));
  }, []);

  const money = (value) => `৳${Number(value || 0).toFixed(2)}`;
  const name = account?.profile?.first_name || "TaskLy ব্যবহারকারী";
  const walletData = account?.wallet || {};
  const tasks = account?.tasks || [];
  const joinedAll = channelStatus?.allJoined === true;

  const verifyChannels = async () => {
    setCheckingChannels(true); setError("");
    try { await loadAccount(); }
    catch (err) { setError(err.message || "যাচাই করা যায়নি।"); }
    finally { setCheckingChannels(false); }
  };

  const submitPointRedemption = async () => {
    setRedeemMessage("");
    const amount = Number(redeemAmount);
    const available = Number(walletData.available_balance || 0);
    if (!Number.isFinite(amount) || amount <= 0 || amount > available) {
      setRedeemMessage("সঠিক পয়েন্টের পরিমাণ দিন। আপনার Main Wallet-এর বেশি রিডিম করা যাবে না।");
      return;
    }
    setRedeemLoading(true);
    try {
      const response = await fetch("/api/redeem", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ initData: telegramInitData(), amount })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "রিকোয়েস্ট জমা হয়নি।");
      setRedeemAmount("");
      setRedeemMessage("আপনার পয়েন্ট রিডিম রিকোয়েস্ট জমা হয়েছে।");
      await loadAccount();
    } catch (err) {
      setRedeemMessage(err.message || "রিকোয়েস্ট জমা হয়নি।");
    } finally {
      setRedeemLoading(false);
    }
  };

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
    try { const data = await adminRequest({ action: "list" }); setAdminTasks(data.tasks || []); }
    catch (err) { setAdminError(err.message); }
    finally { setAdminLoading(false); }
  };

  const saveTask = async (event) => {
    event.preventDefault(); setAdminError(""); setAdminMessage(""); setAdminLoading(true);
    try {
      const data = await adminRequest({
        action: editingId ? "update" : "create", id: editingId,
        title: taskForm.title.trim(), description: taskForm.description.trim(),
        reward: Number(taskForm.reward), status: taskForm.status
      });
      setAdminMessage(editingId ? "কাজের তথ্য আপডেট হয়েছে।" : "নতুন কাজ তৈরি হয়েছে।");
      setTaskForm({ title: "", description: "", reward: "0", status: "active" });
      setEditingId(null); setAdminTasks(data.tasks || []); await loadAccount();
    } catch (err) { setAdminError(err.message); }
    finally { setAdminLoading(false); }
  };

  const editTask = (task) => {
    setEditingId(task.id);
    setTaskForm({ title: task.title || "", description: task.description || "", reward: String(task.reward ?? 0), status: task.status || "active" });
    setAdminMessage(""); setAdminError(""); window.scrollTo?.({ top: 0, behavior: "smooth" });
  };

  const deleteTask = async (task) => {
    if (!window.confirm(`“${task.title}” কাজটি মুছে ফেলবেন?`)) return;
    setAdminLoading(true); setAdminError(""); setAdminMessage("");
    try {
      const data = await adminRequest({ action: "delete", id: task.id });
      setAdminTasks(data.tasks || []); setAdminMessage("কাজটি মুছে ফেলা হয়েছে।"); await loadAccount();
    } catch (err) { setAdminError(err.message); }
    finally { setAdminLoading(false); }
  };

  const resetTaskForm = () => { setEditingId(null); setTaskForm({ title: "", description: "", reward: "0", status: "active" }); };

  if (loading) return <main className="app-shell"><div className="loading-screen"><div className="brand-mark">T</div><b>TaskLy</b><span>আপনার অ্যাকাউন্ট লোড হচ্ছে…</span></div></main>;
  if (error && !account) return <main className="app-shell"><section className="empty-page"><div className="empty-icon"><ShieldCheck/></div><h1>একটি সমস্যা হয়েছে</h1><p>{error}</p><button className="primary-btn" onClick={() => window.location.reload()}>আবার চেষ্টা করুন</button></section></main>;

  if (!joinedAll) return (
    <main className="app-shell gate-shell">
      <header className="topbar"><div className="brand"><div className="brand-mark">T</div><div><strong>TaskLy</strong><span>কাজ করুন, পুরস্কার পান</span></div></div></header>
      <section className="join-hero"><div className="join-symbol"><LockKeyhole size={28}/></div><span className="eyebrow">একবারের প্রয়োজনীয় ধাপ</span><h1>TaskLy-তে স্বাগতম!</h1><p>অ্যাপ ব্যবহার শুরু করতে নিচের তিনটি চ্যানেলে যোগ দিন। যোগ দেওয়ার পর সদস্যপদ যাচাই করুন।</p></section>
      <section className="join-list">{channels.map((channel, index) => {
        const joined = channelStatus?.channels?.[index]?.joined === true;
        return <article className="join-channel" key={channel.handle}><div className="channel-number">{index + 1}</div><div className="channel-info"><b>{channel.name}</b><span>{channel.handle}</span><small>{joined ? "সদস্যপদ যাচাই হয়েছে" : "চ্যানেলে যোগ দিন"}</small></div>{joined ? <CheckCircle2 className="joined-check"/> : <a href={channel.url} target="_blank" rel="noreferrer" className="join-link">Join <ExternalLink size={13}/></a>}</article>;
      })}</section>
      {channelStatus?.verificationError && <p className="gate-warning">{channelStatus.verificationError}</p>}
      {error && <p className="gate-warning">{error}</p>}
      <button className="primary-btn verify-btn" onClick={verifyChannels} disabled={checkingChannels}>{checkingChannels ? "যাচাই হচ্ছে…" : "✓ সদস্যপদ যাচাই করুন"}</button>
      <p className="gate-foot">তিনটি চ্যানেলে যোগ দেওয়ার পর যাচাই করুন। কোনো সমস্যা হলে Telegram থেকে Mini App আবার খুলুন।</p>
    </main>
  );

  return (
    <main className="app-shell">
      <header className="topbar"><div className="brand"><div className="brand-mark">T</div><div><strong>TaskLy</strong><span>কাজ করুন, পুরস্কার পান</span></div></div><button className="icon-btn" aria-label="বিজ্ঞপ্তি"><Bell size={19}/></button></header>

      {active === "home" && <>
        <section className="welcome"><p className="eyebrow">আপনার আয়ের জায়গা</p><h1>স্বাগতম, {name} <span>✦</span></h1><p>সহজ ও বৈধ কাজ সম্পন্ন করে পুরস্কার অর্জন করুন।</p></section>
        <section className="balance-card"><div className="balance-top"><span>আপনার ব্যালেন্স</span><span className="balance-icon"><Wallet size={18}/></span></div><div className="amount">{money(walletData.available_balance)}</div><div className="balance-foot"><span><span className="dot"/> অ্যাকাউন্ট সচল</span><span>লাইভ ব্যালেন্স</span></div></section>
        <div className="section-heading"><div><p className="eyebrow">আয়ের উপায়</p><h2>আপনার পছন্দের কাজ বেছে নিন</h2></div></div>
        <div className="category-grid">{categories.map(({id,title,icon:Icon,tone}) => <button className="category-card" key={id} onClick={() => setActive(id === "invite" ? "refer" : id)}><span className={`category-icon ${tone}`}><Icon size={22}/></span><span className="category-title">{title}</span></button>)}</div>
        <section className="daily-card"><div className="daily-heading"><div><p className="eyebrow">প্রতিদিনের উপহার</p><h2>৭ দিনের ডেইলি রিওয়ার্ড</h2></div><CalendarCheck size={23}/></div><p className="daily-note">প্রতিদিনের চেক-ইন বোনাসের সুবিধা শিগগিরই চালু হবে।</p><div className="daily-days">{["দিন ১","দিন ২","দিন ৩","দিন ৪","দিন ৫","দিন ৬","দিন ৭"].map((day,i)=><div className="daily-day" key={day}><span>{i + 1}</span><small>{day}</small></div>)}</div></section>
        <section className="notice"><ShieldCheck size={19}/><div><b>স্বচ্ছ ও নিরাপদ পুরস্কার</b><p>প্রতিটি কাজের নিয়ম ও যাচাইয়ের শর্ত আগে দেখুন।</p></div></section>
      </>}

      {active === "math" && <section className="content-page earning-page">
        <button className="back-link" onClick={() => setActive("home")}>← ফিরে যান</button>
        <div className="earning-profile"><div className="profile-avatar">{name.slice(0,1).toUpperCase()}</div><div><b>{name}</b><span>আপনার ব্যালেন্স</span></div><strong>{money(walletData.available_balance)}</strong></div>
        <div className="earning-title"><span className="eyebrow">প্রতিদিন ৫টি সহজ প্রশ্ন</span><h1>🧠 ম্যাথ কুইজ চ্যালেঞ্জ</h1><p>প্রতিটি প্রশ্নে চারটি অপশন থেকে সঠিক উত্তর বেছে নিন।</p></div>
        <div className="quiz-stats"><div><small>প্রতি সঠিক উত্তর</small><b>৳0.20</b></div><div><small>আজকের সম্পন্ন</small><b>{mathDone} / ৫</b></div></div>
        <div className="quiz-progress"><span style={{width:`${mathDone/5*100}%`}}/></div>
        {mathDone < 5 ? <><div className="question-card"><span>প্রশ্ন #{mathIndex + 1} / ৫</span><strong>{mathQuestions[mathIndex].q}</strong></div>
          {!mathFeedback ? <div className="answer-grid">{mathQuestions[mathIndex].options.map(option=><button key={option} onClick={()=>{const correct=option===mathQuestions[mathIndex].answer;setSelectedMathAnswer(option);setMathFeedback({correct,answer:mathQuestions[mathIndex].answer});if(correct)setMathCorrect(v=>v+1);}}>{option}</button>)}</div>
          : <div className={`quiz-feedback-panel ${mathFeedback.correct?"correct":"incorrect"} ${mathFeedback.correct?"quiz-success-pop":"quiz-error-shake"}`}><div className="quiz-feedback-icon">{mathFeedback.correct?"✓":"✕"}</div><b>{mathFeedback.correct?"সঠিক উত্তর!":"ভুল উত্তর!"}</b><span>{mathFeedback.correct?"এই ডেমো কুইজে ৳০.২০ যোগ্যতার স্কোর হিসেবে গণনা হয়েছে।":`সঠিক উত্তর: ${mathFeedback.answer}`}</span><small>পরের প্রশ্ন আসছে…</small></div>}
        </> : <div className="feature-placeholder quiz-complete"><CheckCircle2 size={34}/><b>আজকের ৫টি প্রশ্ন সম্পন্ন!</b><p>সঠিক উত্তর: {mathCorrect} / ৫ · Demo Score: {money(mathCorrect*0.2)}</p><span>এটি শুধু প্রদর্শনী স্কোর; বাস্তব Wallet-এ টাকা যোগ বা উত্তোলন হয় না।</span><button className="primary-btn" onClick={()=>{setMathQuestions(createMathQuestions());setMathIndex(0);setMathDone(0);setMathCorrect(0);setMathFeedback(null);setSelectedMathAnswer("");}}>নতুন কুইজ খেলুন</button></div>}
        <p className="prototype-note">প্রশ্নগুলো প্রতিবার এলোমেলোভাবে তৈরি হয়। দেখানো ৳ স্কোরটি Demo-only; এটি উত্তোলনযোগ্য নয় এবং Wallet Credit নয়।</p>
      </section>}

      {active === "spin" && <section className="content-page earning-page spin-page">
        <button className="back-link" onClick={() => setActive("home")}>← ফিরে যান</button>
        <div className="earning-title centered"><span className="eyebrow">প্রতিদিন ৩টি Free Spin</span><h1>🎡 লাকি স্পিন হুইল</h1><p>চাকা ঘুরিয়ে আপনার দৈনিক ফ্রি রিওয়ার্ড দেখুন।</p></div>
        <div className="spin-count"><span>আজকের বাকি স্পিন</span><b>{spinCount} / ৩</b></div>
        <div className="wheel-wrap"><div className="wheel-pointer">▼</div><div className="spin-wheel" style={{transform:`rotate(${spinRotation}deg)`}}><div className="wheel-labels">{spinRewards.map((reward,i)=><span key={reward} style={{left:`${50+34*Math.sin((i+.5)*2*Math.PI/7)}%`,top:`${50-34*Math.cos((i+.5)*2*Math.PI/7)}%`}}>{reward}</span>)}</div><div className="wheel-center">৳</div></div></div>
        <div className="prize-pills">{spinRewards.map(reward=><span key={reward}>{reward}</span>)}</div>
        <button className="spin-button" disabled={spinCount===0||isSpinning} onClick={()=>{const index=Math.floor(Math.random()*spinRewards.length);const sectorCenter=(index+.5)*360/spinRewards.length;const current=((spinRotation%360)+360)%360;const correction=(360-sectorCenter-current+360)%360;setSpinResult("");setSpinNotice("");setIsSpinning(true);setSpinRotation(v=>v+360*5+correction);window.setTimeout(()=>{setSpinResult(spinRewards[index]);setSpinHistory(v=>[spinRewards[index],...v].slice(0,3));setSpinCount(v=>Math.max(0,v-1));setIsSpinning(false);},4600);}}>{isSpinning?"চাকা ঘুরছে…":spinCount===0?"আজকের ৩টি Spin শেষ":"চাকা ঘোরান ও জিতুন"}</button>
        {spinResult&&<div className="spin-result"><span>🎉 অভিনন্দন! আপনার Reward</span><b>{spinResult}</b><small>এটি ডেমো ফলাফল; প্রকৃত Wallet Credit এখনো চালু হয়নি।</small></div>}
        {spinHistory.length>0&&<div className="spin-history"><b>আজকের স্পিনের ফলাফল</b><div>{spinHistory.map((reward,i)=><span key={i}>#{spinHistory.length-i} · {reward}</span>)}</div></div>}
        <p className="prototype-note">প্রতিটি স্পিনে দেখানো ৭টি পুরস্কারের একটি দৈবভাবে নির্বাচন করা হয়। এটি ডেমো; দৈনিক সীমা ও Wallet Credit সার্ভার-সাইডে যুক্ত হয়নি।</p>
      </section>}

      {active === "telegram" && <section className="content-page earning-page">
        <button className="back-link" onClick={() => setActive("home")}>← ফিরে যান</button>
        <div className="earning-title"><span className="eyebrow">বৈধ ও স্বচ্ছ কাজ</span><h1>📢 টেলিগ্রাম চ্যানেল ও কমিউনিটি কাজ</h1><p>নিয়ম পড়ে কাজ সম্পন্ন করুন এবং প্রমাণ জমা দিন।</p></div>
        <div className="telegram-reward-card"><span>প্রতি Approved Task</span><b>৳0.50</b><small>Admin যাচাইয়ের পর Reward প্রযোজ্য</small></div>
        <div className="feature-placeholder"><Send size={30}/><b>Telegram Task System</b><p>Task list, proof submission এবং Admin approval workflow পরবর্তী ধাপে যুক্ত হবে।</p></div>
        <p className="prototype-note">এখানে ভুয়া Reaction/Like-এর কাজ থাকবে না।</p>
      </section>}

      {active === "video" && <section className="content-page earning-page video-page">
        <button className="back-link" onClick={() => setActive("home")}>← ফিরে যান</button>
        <div className="earning-title"><span className="eyebrow">ভিডিও দেখে Reward</span><h1>📺 Watch Ads & Earn</h1><p>অনুমোদিত Rewarded Video সম্পূর্ণ দেখলে Reward পাওয়া যাবে।</p></div>
        <div className="video-reward-summary"><div><span>প্রতি বিজ্ঞাপনে</span><b>৳০.২৫</b></div><div><span>দৈনিক সর্বোচ্চ</span><b>৳১.২৫</b></div><div><span>দৈনিক বিজ্ঞাপন</span><b>৫টি</b></div></div>
        <div className="video-progress-head"><b>আজকের বিজ্ঞাপন</b><span>০ / ৫ সম্পন্ন</span></div>
        <div className="video-progress"><span/></div>
        <div className="video-ad-list">{[1,2,3,4,5].map((number)=><article className="video-ad-card" key={number}><div className="video-ad-icon"><PlayCircle size={21}/></div><div className="video-ad-info"><b>Rewarded Video #{number}</b><span>সম্পূর্ণ ভিডিও দেখলে ৳০.২৫</span></div><button disabled>শিগগিরই</button></article>)}</div>
        <div className="video-integration-note"><ShieldCheck size={19}/><div><b>নিরাপদ বিজ্ঞাপন ব্যবস্থা</b><p>অনুমোদিত Rewarded Ad Network সংযুক্ত হলে ভিডিও চালু হবে। বিজ্ঞাপন সম্পূর্ণ দেখার server-side confirmation পাওয়ার পরই Wallet-এ Reward যোগ হবে।</p></div></div>
      </section>}

      {active === "scratch" && <section className="content-page earning-page scratch-page">
        <button className="back-link" onClick={() => setActive("home")}>← ফিরে যান</button>
        <div className="earning-title centered"><span className="eyebrow">প্রতিদিন ৩টি Free Scratch</span><h1>🎫 স্ক্র্যাচ কার্ড</h1><p>কার্ডটি স্ক্র্যাচ করে ৳০.১০ থেকে ৳২.০০-এর মধ্যে একটি দৈবচয়ন করা ডেমো রিওয়ার্ড দেখুন।</p></div>
        <div className="scratch-counter"><div><span>আজকের বাকি কার্ড</span><b>{scratchCount} / ৩</b></div><small>প্রতিদিন সর্বোচ্চ ৩টি</small></div>
        <div className={`scratch-ticket ${scratchResult ? "revealed" : ""}`}>
          <div className="scratch-ticket-inner">
            <span className="scratch-ticket-kicker">TASKLY BONUS</span>
            {scratchResult ? <><strong>{scratchResult}</strong><b>অভিনন্দন!</b><small>আপনার ডেমো রিওয়ার্ড</small></> : <><div className="scratch-coin">৳</div><strong>স্ক্র্যাচ করুন</strong><small>ভিতরের রিওয়ার্ড দেখতে নিচের বাটনে চাপ দিন</small></>}
          </div>
          {!scratchResult && <canvas ref={scratchCanvasRef} className="scratch-foil-canvas" aria-label="স্ক্র্যাচ কার্ড; আঙুল বা মাউস দিয়ে ঘষুন" onPointerDown={scratchPointerDown} onPointerMove={scratchPointerMove} onPointerUp={scratchPointerMove} />}
        </div>
        <button className="scratch-button" disabled={scratchCount===0} onClick={() => scratchResult ? setScratchResult(null) : revealScratch()}>{scratchCount===0 ? "আজকের ৩টি কার্ড শেষ" : scratchResult ? "পরের কার্ড স্ক্র্যাচ করুন" : "কার্ড প্রকাশ করুন"}</button>
        {scratchResult && <div className="scratch-result"><span>🎉 আপনার পাওয়া ডেমো রিওয়ার্ড</span><b>{scratchResult}</b><small>এই Preview-তে Wallet-এ প্রকৃত টাকা যোগ হয় না।</small></div>}
        {scratchHistory.length>0 && <div className="spin-history"><b>আজকের স্ক্র্যাচ ইতিহাস</b><div>{scratchHistory.map((reward,i)=><span key={i}>কার্ড {scratchHistory.length-i} · {reward}</span>)}</div></div>}
        <div className="video-integration-note"><ShieldCheck size={19}/><div><b>স্বচ্ছ রিওয়ার্ড নিয়ম</b><p>কোনো টাকা জমা বা ফি ছাড়াই ফ্রি ডেমো কার্ড। বাস্তব Reward চালুর আগে পুরস্কারের সম্ভাবনা, দৈনিক সীমা ও অর্থের উৎস স্পষ্টভাবে জানানো হবে।</p></div></div>
      </section>}

      {active === "web" && <section className="content-page earning-page">
        <button className="back-link" onClick={() => setActive("home")}>← ফিরে যান</button>
        <div className="earning-title"><span className="eyebrow">ওয়েবসাইট ভিজিটের কাজ</span><h1>🌐 ওয়েব সার্ফ</h1><p>শুধু অনুমোদিত ও নিরাপদ ওয়েবসাইটের কাজ এখানে দেখানো হবে।</p></div>
        <div className="feature-placeholder"><Globe size={30}/><b>ওয়েব সার্ফ এখনো চালু হয়নি</b><p>যাচাইকৃত ওয়েবসাইট, কাজের সময়সীমা ও Reward-এর নিয়ম যুক্ত হলে এখানে কাজ দেখা যাবে। আপাতত কোনো লিংকে ক্লিক বা Reward দাবি করার প্রয়োজন নেই।</p></div>
      </section>}

      {active === "leaderboard" && <section className="content-page earning-page">
        <button className="back-link" onClick={() => setActive("home")}>← ফিরে যান</button>
        <div className="earning-title"><span className="eyebrow">কমিউনিটি র‍্যাঙ্কিং</span><h1>🏆 লিডারবোর্ড</h1><p>যাচাইকৃত Reward data ছাড়া কোনো র‍্যাঙ্কিং দেখানো হবে না।</p></div>
        <div className="feature-placeholder"><Trophy size={30}/><b>লিডারবোর্ড প্রস্তুত হচ্ছে</b><p>নির্ভরযোগ্য Wallet ledger ও যাচাইকৃত earning যুক্ত হলে সবার সঠিক র‍্যাঙ্কিং এখানে দেখা যাবে।</p></div>
      </section>}

      {active === "tasks" && <section className="content-page"><p className="eyebrow">কাজের তালিকা</p><h1>উপলভ্য কাজ</h1><p className="page-subtitle">কাজের নিয়ম পড়ে তারপর অংশ নিন।</p>{tasks.length ? tasks.map(task => <article className="task-card" key={task.id}><div><b>{task.title}</b><p>{task.description || "কাজের বিস্তারিত দেওয়া হয়নি।"}</p></div><strong>{money(task.reward)}</strong></article>) : <div className="empty-note"><ClipboardList/><b>এখনো কোনো কাজ নেই</b><span>নতুন কাজ প্রকাশ হলে এখানে দেখা যাবে।</span></div>}</section>}

      {active === "refer" && <section className="content-page"><p className="eyebrow">বন্ধুদের সঙ্গে শেয়ার করুন</p><h1>ইনভাইট ও রেফার</h1><div className="feature-placeholder"><Users size={30}/><b>রেফারেল সুবিধা</b><p>রেফারেল লিংক ও যাচাইকৃত রিওয়ার্ড সিস্টেম শিগগিরই যুক্ত হবে।</p></div></section>}

      {active === "wallet" && <section className="content-page withdraw-page">
        <div className="wallet-page-heading"><div><p className="eyebrow">আপনার হিসাব</p><h1>ওয়ালেট</h1><span>ব্যালেন্স ও লেনদেনের সারাংশ</span></div><span className="wallet-live-dot"><i/> Wallet</span></div>
        <div className="withdraw-balance-card wallet-main-card">
          <div className="withdraw-balance-top"><span>মেইন ব্যালেন্স</span><span className="wallet-card-icon"><Wallet size={18}/></span></div>
          <strong>{money(walletData.available_balance)}</strong>
          <div className="balance-card-foot"><span><ShieldCheck size={14}/> TaskLy Wallet</span><span>সর্বশেষ তথ্য</span></div>
        </div>
        <div className="wallet-stat-grid">
          <div className="wallet-stat-card"><span>মোট অর্জিত</span><b>{money(walletData.total_earned)}</b><small><Coins size={13}/> সর্বমোট পয়েন্ট</small></div>
          <div className="wallet-stat-card"><span>পেন্ডিং</span><b>{money(walletData.pending_balance)}</b><small><CalendarCheck size={13}/> যাচাইাধীন</small></div>
        </div>
        <div className="wallet-section-title"><div><h2>পেমেন্ট মেথড</h2><p>আপনার পছন্দের পদ্ধতি নির্বাচন করুন</p></div></div>
        <div className="payment-methods wallet-payment-methods">
          <button type="button" className={withdrawMethod==="বিকাশ"?"selected":""} onClick={()=>setWithdrawMethod("বিকাশ")}>
            <span className="brand-logo bkash-logo"><b>b</b></span><span className="wallet-method-copy"><b>বিকাশ</b><small>মোবাইল ফাইন্যান্সিয়াল সার্ভিস</small></span>{withdrawMethod==="বিকাশ"&&<CheckCircle2 size={19}/>}
          </button>
          <button type="button" className={withdrawMethod==="নগদ"?"selected":""} onClick={()=>setWithdrawMethod("নগদ")}>
            <span className="brand-logo nagad-logo"><b>ন</b></span><span className="wallet-method-copy"><b>নগদ</b><small>মোবাইল ফাইন্যান্সিয়াল সার্ভিস</small></span>{withdrawMethod==="নগদ"&&<CheckCircle2 size={19}/>}
          </button>
        </div>
        <div className="wallet-selected-method"><CheckCircle2 size={16}/><span>{withdrawMethod} নির্বাচিত</span></div>
        <div className="wallet-redeem-card">
          <div className="wallet-section-title"><div><h2>পয়েন্ট রিডিম রিকোয়েস্ট</h2><p>Main Wallet থেকে পয়েন্ট কেটে Pending-এ যাবে</p></div></div>
          <label className="wallet-redeem-label">রিডিম করার পয়েন্ট
            <input type="number" min="0.01" step="0.01" max={Number(walletData.available_balance || 0)} placeholder="পয়েন্টের পরিমাণ লিখুন" value={redeemAmount} onChange={e=>setRedeemAmount(e.target.value)}/>
          </label>
          <div className="wallet-redeem-summary"><span>বর্তমান ব্যালেন্স</span><b>{money(walletData.available_balance)}</b></div>
          <button type="button" className="wallet-redeem-button" disabled={redeemLoading || !redeemAmount} onClick={submitPointRedemption}>{redeemLoading?"রিকোয়েস্ট পাঠানো হচ্ছে...":"পয়েন্ট রিডিম রিকোয়েস্ট পাঠান"} <ArrowUpRight size={17}/></button>
          {redeemMessage && <p className="wallet-redeem-message" role="status">{redeemMessage}</p>}
        </div>
        <div className="wallet-activity">
          <div className="wallet-section-title"><div><h2>সাম্প্রতিক হিসাব</h2><p>আপনার ব্যালেন্সের সারাংশ</p></div></div>
          {(account?.redemptions || []).length ? <div className="wallet-redemption-list">
            {(account.redemptions || []).map(item=><div className="wallet-redemption-row" key={item.id}>
              <span className="wallet-redemption-icon"><ArrowUpRight size={16}/></span>
              <span className="wallet-redemption-copy"><b>পয়েন্ট রিডিম রিকোয়েস্ট</b><small>{new Date(item.created_at).toLocaleString("bn-BD")}</small></span>
              <span className="wallet-redemption-value"><b>−{money(item.amount)}</b><small className={item.status==="approved"?"approved":item.status==="rejected"?"rejected":"pending"}>{item.status==="approved"?"অনুমোদিত":item.status==="rejected"?"বাতিল":"অপেক্ষমাণ"}</small></span>
            </div>)}
          </div> : <div className="wallet-empty-activity"><span><ClipboardList size={22}/></span><b>এখনো কোনো রিডিম রিকোয়েস্ট নেই</b><small>আপনার রিকোয়েস্ট এখানে দেখা যাবে।</small></div>}
        </div>
        <div className="wallet-info-note"><ShieldCheck size={18}/><div><b>Wallet তথ্য</b><p>এখানে প্রদর্শিত ব্যালেন্স ও হিসাব অ্যাপের বর্তমান সংরক্ষিত তথ্য থেকে দেখানো হচ্ছে। পেমেন্ট ও ক্যাশআউট সুবিধা এখনো সক্রিয় নয়।</p></div></div>
      </section>}

      {active === "profile" && <section className="content-page"><p className="eyebrow">অ্যাকাউন্ট</p><h1>আপনার প্রোফাইল</h1><div className="profile-card"><div className="profile-avatar">{name.slice(0,1).toUpperCase()}</div><div><b>{name}</b><span>@{account.profile.username || "telegram_user"}</span></div><CheckCircle2/></div><div className="profile-row"><span>টেলিগ্রাম আইডি</span><b>{account.profile.telegram_id}</b></div><div className="profile-row"><span>চ্যানেল সদস্যপদ</span><b className="active-status">৩টি যাচাইকৃত</b></div><div className="notice"><ShieldCheck size={19}/><div><b>অ্যাকাউন্ট সুরক্ষিত</b><p>আপনার Telegram সেশন যাচাই করা হয়েছে।</p></div></div>{account.isAdmin && <button className="admin-open-btn" onClick={openAdmin}><LayoutDashboard size={18}/> অ্যাডমিন প্যানেল <ChevronRight size={17}/></button>}</section>}

      {adminOpen && account.isAdmin && active === "profile" && <section className="content-page admin-page"><div className="admin-title-row"><div><p className="eyebrow">নিয়ন্ত্রণ কেন্দ্র</p><h1>অ্যাডমিন প্যানেল</h1></div><button className="icon-btn" onClick={() => setAdminOpen(false)} aria-label="বন্ধ করুন"><X size={18}/></button></div><p className="page-subtitle">কাজ তৈরি, সম্পাদনা ও পরিচালনা করুন।</p><form className="admin-form" onSubmit={saveTask}><h2>{editingId ? "কাজ সম্পাদনা" : "নতুন কাজ তৈরি"}</h2><label>কাজের শিরোনাম<input required maxLength="90" value={taskForm.title} onChange={e => setTaskForm({...taskForm,title:e.target.value})} placeholder="কাজের শিরোনাম"/></label><label>কাজের বিস্তারিত<textarea required maxLength="1200" rows="4" value={taskForm.description} onChange={e => setTaskForm({...taskForm,description:e.target.value})} placeholder="কাজের নিয়ম ও যাচাইয়ের শর্ত"/></label><div className="admin-form-grid"><label>পুরস্কার (৳)<input required type="number" min="0" max="10000" step="0.01" value={taskForm.reward} onChange={e => setTaskForm({...taskForm,reward:e.target.value})}/></label><label>অবস্থা<select value={taskForm.status} onChange={e => setTaskForm({...taskForm,status:e.target.value})}><option value="active">সক্রিয়</option><option value="paused">স্থগিত</option></select></label></div><div className="admin-actions"><button className="admin-submit" disabled={adminLoading} type="submit"><Save size={16}/>{editingId ? "আপডেট করুন" : "কাজ তৈরি করুন"}</button>{editingId && <button type="button" className="admin-cancel" onClick={resetTaskForm}>বাতিল</button>}</div></form>{adminError && <p className="admin-alert error">{adminError}</p>}{adminMessage && <p className="admin-alert success">{adminMessage}</p>}<div className="admin-list-heading"><h2>সব কাজ ({adminTasks.length})</h2><button className="refresh-btn" onClick={openAdmin}><RefreshCw size={14}/> রিফ্রেশ</button></div>{adminLoading && <p className="admin-hint">তথ্য লোড হচ্ছে…</p>}{adminTasks.map(task => <article className="admin-task-card" key={task.id}><div className="admin-task-info"><b>{task.title}</b><p>{task.description}</p><span className={task.status === "active" ? "task-status live" : "task-status"}>{task.status === "active" ? "সক্রিয়" : "স্থগিত"} · {money(task.reward)}</span></div><div className="admin-task-actions"><button onClick={() => editTask(task)} aria-label="সম্পাদনা"><Pencil size={16}/></button><button onClick={() => deleteTask(task)} aria-label="মুছুন"><Trash2 size={16}/></button></div></article>)}</section>}

      <nav className="bottom-nav">{tabs.map(({id,label,icon:Icon,center})=><button key={id} className={`nav-item ${active===id?"active":""} ${center?"nav-center":""}`} onClick={()=>setActive(id)}><Icon size={center?22:18}/><span>{label}</span></button>)}</nav>
      <footer>TaskLy <span>•</span> নিরাপদ মিনি অ্যাপ <ArrowUpRight size={12}/></footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);

"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Activity, AudioLines, Bot, ChevronDown, CircleHelp, Code2, Command, Cpu, FileText, Globe2, Menu, MessageSquarePlus, Mic, Paperclip, PanelLeftClose, Plus, Send, Settings2, ShieldCheck, Sparkles, SquarePen, Trash2, UserRound, X, Zap } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Message = { role: "user" | "assistant"; content: string };
type Thread = { id: string; title: string; messages: Message[]; updatedAt: number };
const starter: Thread = { id: "welcome", title: "گفتگوی جدید", updatedAt: Date.now(), messages: [{ role: "assistant", content: "سلام! من جارویس هستم. ✨\\n\\nچطور می‌تونم امروز کمکت کنم؟ می‌تونی از تنظیمات، مدل هوش مصنوعی و API اختصاصی خودت رو متصل کنی." }] };

export default function Home() {
  const [threads, setThreads] = useState<Thread[]>([starter]);
  const [activeId, setActiveId] = useState("welcome");
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [apiBase, setApiBase] = useState("https://api.openai.com/v1");
  const [apiModel, setApiModel] = useState("gpt-4o-mini");
  const [apiKey, setApiKey] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("You are JARVIS, a helpful, precise and friendly AI assistant. Reply in the user's language.");
  const [showKey, setShowKey] = useState(false);
  const [status, setStatus] = useState("آماده به کار");
  const bottomRef = useRef<HTMLDivElement>(null);
  const active = threads.find(t => t.id === activeId) ?? threads[0];
  const count = useMemo(() => threads.reduce((n,t) => n + t.messages.length, 0), [threads]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [active.messages, busy]);
  function updateActive(messages: Message[]) {
    setThreads(prev => prev.map(t => t.id === activeId ? { ...t, messages, updatedAt: Date.now(), title: t.messages.length <= 1 && messages.length > 1 ? messages.find(m=>m.role==="user")?.content.slice(0,28) || "گفتگوی جدید" : t.title } : t));
  }
  function newChat() {
    const t = { id: crypto.randomUUID(), title: "گفتگوی جدید", messages: [{ role: "assistant" as const, content: "گفتگوی تازه شروع شد. چه کاری برات انجام بدم؟" }], updatedAt: Date.now() };
    setThreads(p => [t, ...p]); setActiveId(t.id); setInput("");
  }
  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    const next = [...active.messages, { role: "user" as const, content: text }];
    updateActive(next); setInput(""); setBusy(true); setStatus("در حال فکر کردن");
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next, baseUrl: apiBase, model: apiModel, apiKey, systemPrompt }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "ارتباط با سرویس ناموفق بود.");
      updateActive([...next, { role: "assistant", content: data.content }]);
      setStatus("آماده به کار");
    } catch (e) {
      const message = e instanceof Error ? e.message : "خطای ناشناخته";
      updateActive([...next, { role: "assistant", content: `**خطا در اتصال**\\n\\n${message}\\n\\nآدرس API، مدل و کلید دسترسی را در تنظیمات بررسی کن.` }]);
      setStatus("نیازمند بررسی اتصال");
    } finally { setBusy(false); }
  }
  function deleteThread(id: string) {
    const remaining = threads.filter(t => t.id !== id);
    if (!remaining.length) { setThreads([starter]); setActiveId("welcome"); }
    else { setThreads(remaining); if (id === activeId) setActiveId(remaining[0].id); }
  }
  return <main className="shell">
    <aside className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
      <div className="brand"><div className="brand-mark"><Bot size={23}/></div><div><b>JARVIS</b><small>PERSONAL AI</small></div><button className="icon-btn side-collapse" onClick={()=>setSidebarOpen(false)} aria-label="بستن نوار"><PanelLeftClose size={17}/></button></div>
      <button className="new-chat" onClick={newChat}><Plus size={17}/> گفتگوی جدید <span>⌘ K</span></button>
      <div className="side-label">فضای کاری</div>
      <div className="nav-item active"><MessageSquarePlus size={17}/> گفتگوها <span>{threads.length}</span></div>
      <div className="nav-item"><FileText size={17}/> فایل‌ها <span className="soon">به‌زودی</span></div>
      <div className="nav-item"><Code2 size={17}/> دستیار کدنویسی</div>
      <div className="side-label history-label">تاریخچه</div>
      <div className="history">{threads.map(t=><div key={t.id} className={`thread ${t.id===activeId?"selected":""}`}><button onClick={()=>setActiveId(t.id)}>{t.title}</button><button className="thread-delete" onClick={()=>deleteThread(t.id)} aria-label="حذف گفتگو"><Trash2 size={13}/></button></div>)}</div>
      <div className="sidebar-bottom"><div className="plan"><div className="plan-icon"><Zap size={17}/></div><div><b>فضای هوشمند تو</b><small>{count} پیام در این نشست</small></div></div><button className="nav-item settings-link" onClick={()=>setSettingsOpen(true)}><Settings2 size={17}/> تنظیمات و اتصال API</button><div className="profile"><div className="avatar"><UserRound size={17}/></div><div><b>کاربر جارویس</b><small>نسخه شخصی</small></div><CircleHelp size={17} className="muted"/></div></div>
    </aside>
    <section className="main">
      <header className="topbar"><div className="top-left"><button className="icon-btn mobile-menu" onClick={()=>setSidebarOpen(!sidebarOpen)}><Menu size={19}/></button><div className="crumb">فضای کاری <span>/</span> <b>{active.title}</b></div></div><div className="top-actions"><div className="status"><i/> {status}</div><button className="model-pill" onClick={()=>setSettingsOpen(true)}><span className="model-dot"/>{apiModel}<ChevronDown size={14}/></button><button className="icon-btn" onClick={()=>setSettingsOpen(true)} aria-label="تنظیمات"><Settings2 size={18}/></button></div></header>
      <div className="chat-scroll"><div className="chat-wrap">
        {active.messages.length <= 1 ? <div className="welcome"><div className="orb"><div className="orb-core"><Bot size={38}/></div><span className="orbit o1"/><span className="orbit o2"/></div><div className="eyebrow"><Sparkles size={14}/> دستیار هوشمند شخصی تو</div><h1>سلام، آماده‌ام<br/><em>چه کاری انجام بدیم؟</em></h1><p>من جارویس هستم؛ برای ایده‌پردازی، تحلیل، برنامه‌نویسی و حل مسئله کنارتم.</p><div className="suggestions"><button onClick={()=>setInput("برای من یک برنامه یادگیری هوش مصنوعی طراحی کن.")}><Sparkles size={16}/><span><b>برنامه‌ریزی هوشمند</b><small>یک مسیر یادگیری طراحی کن</small></span></button><button onClick={()=>setInput("این کد را بررسی و بهینه کن: ")}><Code2 size={16}/><span><b>کمک برنامه‌نویسی</b><small>کد را بررسی و بهینه کن</small></span></button><button onClick={()=>setInput("مفهوم شبکه‌های عصبی را ساده توضیح بده.")}><Cpu size={16}/><span><b>یادگیری و تحقیق</b><small>موضوعی را عمیق یاد بگیر</small></span></button><button onClick={()=>setInput("یک ایمیل حرفه‌ای برای درخواست همکاری بنویس.")}><Globe2 size={16}/><span><b>تولید محتوا</b><small>متن حرفه‌ای آماده کن</small></span></button></div></div> :
          <div className="messages">{active.messages.map((m,i)=><div key={i} className={`message-row ${m.role}`}><div className={`message-avatar ${m.role}`}>{m.role==="assistant"?<Bot size={17}/>:<UserRound size={17}/>}</div><div className="message-body"><div className="message-name">{m.role==="assistant"?"JARVIS":"شما"}</div><div className="markdown"><ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown></div></div></div>)}{busy&&<div className="message-row assistant"><div className="message-avatar assistant"><Bot size={17}/></div><div className="message-body"><div className="message-name">JARVIS</div><div className="typing"><i/><i/><i/> در حال آماده‌سازی پاسخ</div></div></div>}</div>}
        <div ref={bottomRef}/>
      </div></div>
      <div className="composer-area"><div className="composer"><textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}} placeholder="از جارویس هر چیزی بپرس..." rows={1}/><div className="composer-tools"><div className="tool-left"><button className="tool-btn" title="افزودن فایل (به‌زودی)" disabled><Paperclip size={17}/></button><button className="tool-btn" title="ورودی صوتی (به‌زودی)" disabled><Mic size={17}/></button><span className="hint">Enter برای ارسال · Shift + Enter خط جدید</span></div><button className="send-btn" onClick={send} disabled={!input.trim()||busy}><Send size={17}/></button></div></div><div className="disclaimer"><ShieldCheck size={12}/> پاسخ‌های هوش مصنوعی ممکن است نیازمند بررسی باشند.</div></div>
    </section>
    {settingsOpen&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setSettingsOpen(false);}}><div className="settings-modal"><div className="modal-head"><div><div className="eyebrow"><Settings2 size={13}/> پیکربندی دستیار</div><h2>تنظیمات جارویس</h2></div><button className="icon-btn" onClick={()=>setSettingsOpen(false)}><X size={19}/></button></div><div className="modal-section"><label>آدرس پایه API <small>Base URL</small></label><input dir="ltr" value={apiBase} onChange={e=>setApiBase(e.target.value)} placeholder="https://api.openai.com/v1"/><p>برای سرویس‌های سازگار با قالب OpenAI، آدرس پایه را وارد کن.</p></div><div className="modal-section"><label>شناسه مدل <small>Model ID</small></label><input dir="ltr" value={apiModel} onChange={e=>setApiModel(e.target.value)} placeholder="gpt-4o-mini"/></div><div className="modal-section"><label>کلید API <small>Secret key</small></label><div className="secret-field"><input dir="ltr" type={showKey?"text":"password"} value={apiKey} onChange={e=>setApiKey(e.target.value)} placeholder="کلید API خودت را وارد کن"/><button onClick={()=>setShowKey(!showKey)}>{showKey?"مخفی":"نمایش"}</button></div><p className="security-note"><ShieldCheck size={14}/> کلید فقط برای درخواست جاری به سرور ارسال می‌شود و در دیتابیس ذخیره نمی‌شود. پس از رفرش صفحه باید دوباره وارد شود.</p></div><div className="modal-section"><label>دستورالعمل شخصیت جارویس <small>System prompt</small></label><textarea className="prompt-input" value={systemPrompt} onChange={e=>setSystemPrompt(e.target.value)} rows={4}/></div><div className="modal-footer"><span>اتصال از طریق API استاندارد Chat Completions</span><button className="primary-btn" onClick={()=>setSettingsOpen(false)}>ذخیره تنظیمات</button></div></div></div>}
    <div className="ambient ambient-a"/><div className="ambient ambient-b"/>
  </main>;
}
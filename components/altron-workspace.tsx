"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Sphere, Line, Html } from "@react-three/drei";
import { Activity, Atom, AudioLines, Bot, ChevronDown, Command, FlaskConical, Headphones, Mic, MicOff, PanelLeftClose, Plus, Radio, Search, Send, Settings2, ShieldCheck, Sparkles, Volume2, Waves, Zap } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };
type Mode = "overview" | "laboratory" | "research";

function Molecule({ scale = 1 }: { scale?: number }) {
  const bonds = [[0, 1], [0, 2]] as const;
  const atoms = [
    { p: [0, 0, 0] as [number, number, number], color: "#f4f7fb", r: 0.48, label: "Oxygen" },
    { p: [-0.85, 0.55, 0] as [number, number, number], color: "#ff6b76", r: 0.29, label: "Hydrogen" },
    { p: [0.85, 0.55, 0] as [number, number, number], color: "#ff6b76", r: 0.29, label: "Hydrogen" }
  ];
  return <group scale={scale} rotation={[0.15, 0.2, 0]}>
    {bonds.map(([a, b], i) => <Line key={i} points={[atoms[a].p, atoms[b].p]} color="#8bddeb" lineWidth={5} />);
    {atoms.map((atom, i) => <group key={i} position={atom.p}>
      <Sphere args={[atom.r, 48, 48]}><meshStandardMaterial color={atom.color} roughness={0.22} metalness={0.18} /></Sphere>
      <mesh scale={atom.r * 1.35}><sphereGeometry args={[1, 32, 32]} /><meshBasicMaterial color={atom.color} transparent opacity={0.09} /></mesh>
    </group>)}
  </group>;
}

function Scene({ object }: { object: string }) {
  return <Canvas camera={{ position: [0, 0.3, 4.3], fov: 42 }}>
    <ambientLight intensity={1.4} />
    <directionalLight position={[3, 4, 5]} intensity={2.4} />
    <pointLight position={[-3, -2, 2]} color="#42c8dc" intensity={2} />
    <Molecule scale={object === "water" ? 1 : 1.25} />
    <OrbitControls enablePan={false} minDistance={2.5} maxDistance={8} />
    <gridHelper args={[12, 24, "#193344", "#10202b"]} position={[0, -1.35, 0]} />
  </Canvas>;
}

const initial: Message[] = [{ role: "assistant", content: "Good morning. ALTRON CORE is online. Your workspace is ready. What are we working on?" }];

export default function AltronWorkspace() {
  const [messages, setMessages] = useState<Message[]>(initial);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<Mode>("overview");
  const [object, setObject] = useState("water");
  const [listening, setListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [sidebar, setSidebar] = useState(true);
  const [clock, setClock] = useState("--:--");
  const [status, setStatus] = useState("ALL SYSTEMS NOMINAL");
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const update = () => setClock(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" }).format(new Date()));
    update(); const timer = window.setInterval(update, 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [messages, busy]);

  const speak = useCallback((text: string) => {
    if (!voiceEnabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.02; utterance.pitch = 0.94;
    window.speechSynthesis.speak(utterance);
  }, [voiceEnabled]);

  const runLocalCommand = useCallback((text: string): string | null => {
    const q = text.toLowerCase();
    if (q.includes("laboratory") || q.includes("лаборатор")) { setMode("laboratory"); return "Laboratory workspace opened. The interactive 3D scene is ready."; }
    if (q.includes("research") || q.includes("исследован")) { setMode("research"); return "Research workspace selected. Tell me the topic you want to investigate."; }
    if (q.includes("water") || q.includes("h2o") || q.includes("воду") || q.includes("молекул")) { setObject("water"); setMode("laboratory"); return "Displaying a three-dimensional water molecule. Drag to rotate and use the scroll wheel to zoom."; }
    if (q.includes("overview") || q.includes("главн")) { setMode("overview"); return "Returning to command overview."; }
    return null;
  }, []);

  const send = useCallback(async (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || busy) return;
    setInput(""); setMessages(prev => [...prev, { role: "user", content: text }]);
    const local = runLocalCommand(text);
    if (local) { setMessages(prev => [...prev, { role: "assistant", content: local }]); speak(local); return; }
    setBusy(true); setStatus("CORE PROCESSING");
    try {
      const history = messages.slice(-10).map(m => ({ role: m.role, content: m.content }));
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text, history }) });
      const data = await response.json();
      const reply = data.reply || data.error || "No response received.";
      setMessages(prev => [...prev, { role: "assistant", content: reply }]); speak(reply);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "I couldn't reach ALTRON CORE. Check the server connection and try again." }]);
    } finally { setBusy(false); setStatus("ALL SYSTEMS NOMINAL"); }
  }, [input, busy, messages, runLocalCommand, speak]);

  const startVoice = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) { setMessages(prev => [...prev, { role: "assistant", content: "Speech recognition is not available in this browser. Try Chrome or use text input." }]); return; }
    if (listening) { recognitionRef.current?.stop(); setListening(false); return; }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US"; recognition.interimResults = false; recognition.maxAlternatives = 1;
    recognition.onresult = (event: any) => { const transcript = event.results[0][0].transcript; setInput(transcript); setListening(false); void send(transcript); };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition; recognition.start(); setListening(true);
  }, [listening, send]);

  const greeting = useMemo(() => new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(new Date()), []);

  return <main className="shell">
    {sidebar && <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Atom size={21}/></div><div><b>ALTRON</b><small>PERSONAL AI SYSTEM</small></div><button className="icon-btn close-side" onClick={() => setSidebar(false)}><PanelLeftClose size={17}/></button></div>
      <div className="side-label">WORKSPACE</div>
      <button className={mode === "overview" ? "nav-item active" : "nav-item"} onClick={() => setMode("overview")}><Command size={17}/> Command Center <span className="nav-dot"/></button>
      <button className={mode === "laboratory" ? "nav-item active" : "nav-item"} onClick={() => setMode("laboratory")}><FlaskConical size={17}/> 3D Laboratory</button>
      <button className={mode === "research" ? "nav-item active" : "nav-item"} onClick={() => setMode("research")}><Search size={17}/> Research Desk</button>
      <div className="side-label modules-label">INTELLIGENCE MODULES</div>
      {["CORE / Reasoning", "VOICE / Interface", "CONTROL / Integrations", "STUDIO / 3D Engine", "MEMORY / Context"].map((item, i) => <div className="module-row" key={item}><span className={i === 0 ? "module-led on" : "module-led"}/><span>{item}</span><span className="module-state">{i === 0 ? "LIVE" : "READY"}</span></div>)}
      <div className="sidebar-bottom"><div className="profile"><div className="avatar">A</div><div><b>Operator</b><small>Local session</small></div><Settings2 size={16}/></div><div className="secure"><ShieldCheck size={14}/> Permission-aware workspace</div></div>
    </aside>}
    <section className="main-area">
      <header className="topbar">
        <div className="top-left">{!sidebar && <button className="icon-btn" onClick={() => setSidebar(true)}><PanelLeftClose size={17}/></button>}<span className="breadcrumb">ALTRON <span>/</span> {mode.toUpperCase()}</span></div>
        <div className="top-right"><span className="system-status"><i/> {status}</span><span className="clock">{clock}</span><button className="icon-btn"><Settings2 size={17}/></button></div>
      </header>
      <div className="content">
        <section className="welcome-row"><div><div className="eyebrow"><span/> INTELLIGENCE SYSTEM ONLINE</div><h1>{mode === "laboratory" ? "Virtual Laboratory" : mode === "research" ? "Research Desk" : "Good to see you, Operator."}</h1><p>{greeting} <span>—</span> Your systems are connected and ready.</p></div><div className="core-orb"><div className="orb-ring ring-a"/><div className="orb-ring ring-b"/><div className="orb-core"><Atom size={28}/></div></div></section>
        <section className="metrics">
          <div className="metric"><span>CORE STATUS</span><b><i/> Operational</b><small>Response engine ready</small></div>
          <div className="metric"><span>ACTIVE MODULES</span><b>05 <em>/ 07</em></b><small>2 modules planned</small></div>
          <div className="metric"><span>3D ENVIRONMENT</span><b>Standby</b><small>WebGL workspace available</small></div>
          <div className="metric"><span>LOCAL TIME</span><b>{clock}</b><small>Operator session</small></div>
        </section>
        <div className="workspace-grid">
          <section className="panel lab-panel">
            <div className="panel-head"><div><div className="panel-kicker"><Atom size={14}/> SPATIAL STUDIO</div><h2>{mode === "research" ? "Research visualization" : "3D Workspace"}</h2></div><div className="panel-actions"><span className="live-pill"><i/> LIVE SCENE</span><button className="icon-btn"><Plus size={16}/></button></div></div>
            <div className="scene-wrap"><div className="scene-grid"/><div className="scene-label"><span>MOLECULAR MODEL</span><b>H₂O <small>· WATER</small></b></div><Scene object={object}/><div className="scene-hint">DRAG TO ROTATE <span>·</span> SCROLL TO ZOOM</div><div className="axis-label">3D / REALTIME</div></div>
            <div className="object-bar"><div><span className="object-icon"><Atom size={16}/></span><div><b>Water molecule</b><small>2 Hydrogen · 1 Oxygen</small></div></div><button onClick={() => setObject("water")}>RESET VIEW <span>↗</span></button></div>
          </section>
          <section className="panel assistant-panel">
            <div className="panel-head"><div><div className="panel-kicker"><Sparkles size={14}/> ALTRON CORE</div><h2>Intelligence interface</h2></div><span className="core-live"><i/> READY</span></div>
            <div className="chat-log" ref={scrollRef}>{messages.map((m, i) => <div className={m.role === "user" ? "message user-message" : "message"} key={i}><div className="message-avatar">{m.role === "user" ? "OP" : <Atom size={15}/>}</div><div className="message-body"><span>{m.role === "user" ? "OPERATOR" : "ALTRON"}</span><p>{m.content}</p></div></div>)}{busy && <div className="typing"><span/><span/><span/> ALTRON is thinking</div>}</div>
            <div className="voice-strip"><div className="voice-wave"><AudioLines size={16}/><span>VOICE INTERFACE</span></div><button className={voiceEnabled ? "voice-toggle on" : "voice-toggle"} onClick={() => setVoiceEnabled(!voiceEnabled)}><Volume2 size={14}/>{voiceEnabled ? "VOICE ON" : "VOICE OFF"}</button></div>
            <form className="composer" onSubmit={e => { e.preventDefault(); void send(); }}><input value={input} onChange={e => setInput(e.target.value)} placeholder="Ask ALTRON anything..." /><button type="button" className={listening ? "mic-btn listening" : "mic-btn"} onClick={startVoice}>{listening ? <MicOff size={17}/> : <Mic size={17}/>}</button><button type="submit" className="send-btn" disabled={!input.trim() || busy}><Send size={16}/></button></form>
            <div className="suggestions"><button onClick={() => void send("Open the virtual laboratory")}>Open laboratory</button><button onClick={() => void send("Show me a water molecule")}>Show H₂O</button><button onClick={() => void send("Explain the molecular structure of water")}>Explain structure</button></div>
          </section>
        </div>
        <section className="quick-grid"><button onClick={() => setMode("laboratory")}><div className="quick-icon cyan"><FlaskConical size={19}/></div><div><b>Virtual Laboratory</b><small>Explore scientific 3D objects</small></div><span>↗</span></button><button onClick={() => setMode("research")}><div className="quick-icon violet"><Search size={19}/></div><div><b>Research Assistant</b><small>Investigate ideas and knowledge</small></div><span>↗</span></button><button onClick={() => setMessages(initial)}><div className="quick-icon amber"><Waves size={19}/></div><div><b>New session</b><small>Start a fresh conversation</small></div><span>↗</span></button></section>
        <footer><span>ALTRON OS <b>v0.1.0</b></span><span><i/> SECURE SESSION · LOCAL PROTOTYPE</span><span>BUILT FOR THE NEXT INTERFACE</span></footer>
      </div>
    </section>
  </main>;
}

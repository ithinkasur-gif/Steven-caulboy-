import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

const C = {
  bg: "#09090e", surface: "#111118", panel: "#15151e", border: "#1e1e2e",
  accent: "#7c5cfc", accent2: "#fc5c8a", accent3: "#3de8b0",
  text: "#e4e4f0", muted: "#5a5a78", gold: "#f0c040",
};

const styles = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body, #root { width: 100%; height: 100%; overflow: hidden; }
  ::-webkit-scrollbar { width: 3px; height: 3px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: #2a2a40; border-radius: 4px; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes slideUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
  .clip-drag { cursor: grab; user-select: none; }
  .clip-drag:active { cursor: grabbing; }
  input[type=range] { accent-color: #7c5cfc; cursor: pointer; }
  .side-btn-hover:hover { background: rgba(124,92,252,0.1) !important; color: #e4e4f0 !important; }
  .media-thumb:hover .add-overlay { opacity: 1 !important; }
  .track-clip:hover { outline: 2px solid #7c5cfc; }
  .effect-card:hover { border-color: #7c5cfc !important; color: #e4e4f0 !important; }
  .ai-card:hover { border-color: #7c5cfc !important; background: rgba(124,92,252,0.06) !important; }
  .btn-hover:hover { opacity: 0.85; transform: translateY(-1px); }
  .ghost-hover:hover { border-color: #7c5cfc !important; color: #e4e4f0 !important; }
  .tab-hover:hover { color: #e4e4f0 !important; }
  select, option { background: #15151e; color: #e4e4f0; }
`;

const circleBtn = {
  width: 28, height: 28, borderRadius: "50%",
  border: `1px solid #1e1e2e`, background: "transparent",
  color: "#5a5a78", cursor: "pointer", fontSize: 15,
  display: "flex", alignItems: "center", justifyContent: "center",
};
const smallToolBtn = {
  width: 22, height: 22, borderRadius: 6,
  border: `1px solid #1e1e2e`, background: "transparent",
  color: "#5a5a78", cursor: "pointer", fontSize: 12,
  display: "flex", alignItems: "center", justifyContent: "center",
};

const SIDE_ITEMS = [
  { id: "media", icon: "🎬", label: "Media" },
  { id: "ai", icon: "🤖", label: "AI" },
  { id: "text", icon: "✏️", label: "Text" },
  { id: "effects", icon: "✨", label: "Effects" },
  { id: "trans", icon: "🔀", label: "Transitions" },
  { id: "audio", icon: "🎵", label: "Audio" },
  { id: "stickers", icon: "🌟", label: "Stickers" },
];

const AI_TOOLS = [
  { id: "caption", icon: "💬", name: "Auto Caption", desc: "Generate captions from speech automatically", badge: "NEW", badgeColor: "#fc5c8a" },
  { id: "bgremove", icon: "🪄", name: "BG Remover", desc: "Remove or replace video backgrounds" },
  { id: "reframe", icon: "📱", name: "Auto Reframe", desc: "Smart crop for TikTok, Reels, YouTube", badge: "BETA", badgeColor: "#3de8b0" },
  { id: "script", icon: "📝", name: "Script Writer", desc: "AI writes your video script from a prompt" },
  { id: "voice", icon: "🎤", name: "AI Voice", desc: "Text-to-speech or voice cloning", badge: "NEW", badgeColor: "#fc5c8a" },
  { id: "smartcut", icon: "✂️", name: "Smart Cut", desc: "Auto-remove silences and filler words" },
  { id: "color", icon: "🎨", name: "AI Color Grade", desc: "Match cinematic looks from a reference" },
  { id: "denoise", icon: "🔇", name: "Audio Denoiser", desc: "Remove background noise, enhance speech", badge: "BETA", badgeColor: "#3de8b0" },
  { id: "broll", icon: "🎞", name: "B-Roll Generator", desc: "Auto-suggest and insert relevant footage" },
  { id: "thumb", icon: "🖼", name: "AI Thumbnail", desc: "Generate click-worthy thumbnails" },
];

const EFFECTS = [
  "Glitch","Cinema","VHS","Bloom","Film Grain","Shake","Ken Burns","Blur","Neon","3D Flip","Mirror","Vignette"
].map((name, i) => ({
  id: name.toLowerCase().replace(/\s+/g, ""),
  icon: ["⚡","🎬","📼","💫","🎞","📳","📍","🌫","💜","🔄","↔️","⭕"][i],
  name,
}));

const TRANSITIONS = [
  "Fade","Wipe","Slide","Zoom In","Dissolve","Flash","Spin","Glitch","Circle"
].map((name, i) => ({
  id: `${name.toLowerCase().replace(/\s+/g, "")}_${i}`,
  icon: ["🌅","➡️","📲","🔭","💧","⚡","🌀","📺","⭕"][i],
  name,
}));

const TEXT_STYLES = [
  { id: "bold", label: "Bold Title", style: { fontSize: 22, fontWeight: 800, color: "#fff" } },
  { id: "neon", label: "Neon Glow", style: { fontSize: 20, fontWeight: 700, color: "#7c5cfc", textShadow: "0 0 20px #7c5cfc" } },
  { id: "minimal", label: "MINIMAL", style: { fontSize: 14, fontWeight: 300, letterSpacing: 5, color: "#999", textTransform: "uppercase" } },
  { id: "gradient", label: "Gradient", style: { fontSize: 20, fontWeight: 800, background: "linear-gradient(90deg,#7c5cfc,#fc5c8a)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" } },
  { id: "outline", label: "Outline", style: { fontSize: 22, fontWeight: 800, color: "transparent", WebkitTextStroke: "2px #fff" } },
  { id: "retro", label: "RETRO", style: { fontFamily: "monospace", fontSize: 16, fontWeight: 600, color: "#f0c040", letterSpacing: 2, textShadow: "3px 3px 0 #804000" } },
  { id: "sub", label: "Subtitle Style", style: { fontSize: 15, color: "#fff", background: "rgba(0,0,0,.75)", borderRadius: 4, padding: "4px 10px" } },
];

const AUDIO_TRACKS = [
  { id: "lofi", icon: "🎸", name: "Lo-fi Beat", desc: "Relaxed study vibes · 2:34" },
  { id: "epic", icon: "🎻", name: "Epic Cinematic", desc: "Hollywood orchestral · 1:45" },
  { id: "house", icon: "🎧", name: "Deep House", desc: "Electronic groove · 3:12" },
  { id: "acoustic", icon: "🎵", name: "Acoustic Pop", desc: "Clean guitar vibes · 2:10" },
  { id: "hiphop", icon: "🎤", name: "Hip-Hop Beat", desc: "Trap influenced · 1:58" },
];

const STICKERS = ["🔥","⭐","💯","👑","🚀","💥","🎯","🌊","✨","❤️","🏆","⚡"];

const SAMPLE_MEDIA = [
  { id: 1, emoji: "🎬", bg: "linear-gradient(135deg,#1a1040,#2d1870)", name: "Sample Clip 1", type: "video" },
  { id: 2, emoji: "🌊", bg: "linear-gradient(135deg,#102030,#1a4060)", name: "Ocean Scene", type: "video" },
  { id: 3, emoji: "🌆", bg: "linear-gradient(135deg,#301020,#601840)", name: "City Timelapse", type: "video" },
  { id: 4, emoji: "🌿", bg: "linear-gradient(135deg,#102010,#184030)", name: "Nature B-Roll", type: "video" },
  { id: 5, emoji: "🎵", bg: "linear-gradient(135deg,#0a2020,#0a3a3a)", name: "Music Track", type: "audio" },
  { id: 6, emoji: "🎨", bg: "linear-gradient(135deg,#201030,#401860)", name: "BG Loop", type: "video" },
];

const INIT_CLIPS = {
  video: [
    { id: "v1", label: "📹 Intro Clip", left: 0, width: 35, textColor: "#fff" },
    { id: "v2", label: "📹 Main Scene", left: 36, width: 28, textColor: "#fff" },
    { id: "v3", label: "📹 Outro", left: 65, width: 25, textColor: "#fff" },
  ].map(x => ({ ...x, color: "linear-gradient(135deg,rgba(124,92,252,.75),rgba(85,51,204,.75))" })),
  captions: [
    { id: "c1", label: "Hello World", left: 2, width: 20 },
    { id: "c2", label: "Main Message", left: 40, width: 22 },
  ].map(x => ({ ...x, color: "linear-gradient(135deg,rgba(252,92,138,.45),rgba(180,40,90,.45))", textColor: "#fc5c8a" })),
  effects: [{ id: "e1", label: "🎨 Cinematic LUT", left: 0, width: 60, color: "linear-gradient(135deg,rgba(240,192,64,.35),rgba(180,130,20,.35))", textColor: "#f0c040" }],
  music: [{ id: "m1", label: "🎵 Background Music", left: 0, width: 90, color: "linear-gradient(135deg,rgba(61,232,176,.35),rgba(30,160,120,.35))", textColor: "#3de8b0" }],
};

function Toast({ msg }) {
  if (!msg) return null;
  return (
    <div style={{
      position: "fixed", bottom: 72, left: "50%", transform: "translateX(-50%)",
      background: C.panel, border: `1px solid ${C.accent}`, borderRadius: 10,
      padding: "9px 20px", color: C.text, fontSize: 13, zIndex: 9999,
      animation: "slideUp .25s ease", whiteSpace: "nowrap", pointerEvents: "none",
    }}>{msg}</div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button type="button" aria-label="Toggle" onClick={() => onChange(!checked)} style={{
      width: 36, height: 20, border: 0, borderRadius: 20, position: "relative",
      cursor: "pointer", background: checked ? C.accent : C.border, transition: "background .3s",
    }}>
      <span style={{
        position: "absolute", top: 3, left: checked ? 19 : 3,
        width: 14, height: 14, borderRadius: "50%", background: "#fff", transition: "left .3s",
      }} />
    </button>
  );
}

function AIOverlay({ task, progress }) {
  if (!task) return null;
  return (
    <div style={{
      position: "absolute", inset: 0, background: "rgba(9,9,14,.9)",
      backdropFilter: "blur(8px)", zIndex: 20, display: "flex",
      flexDirection: "column", alignItems: "center", justifyContent: "center",
      gap: 14, borderRadius: 10,
    }}>
      <div style={{
        width: 56, height: 56, borderRadius: "50%",
        border: "3px solid rgba(124,92,252,.2)",
        borderTopColor: C.accent, borderRightColor: C.accent2,
        animation: "spin 1s linear infinite",
      }} />
      <div style={{ fontSize: 15, fontWeight: 800, color: C.accent }}>{task}</div>
      <div style={{ fontSize: 12, color: C.muted }}>
        {progress < 40 ? "Analyzing content…" : progress < 70 ? "Applying AI model…" : "Finalizing…"}
      </div>
      <div style={{ width: 200, height: 4, background: C.border, borderRadius: 4, overflow: "hidden" }}>
        <div style={{
          height: "100%", width: `${progress}%`,
          background: `linear-gradient(90deg,${C.accent},${C.accent2})`,
          borderRadius: 4, transition: "width .3s",
        }} />
      </div>
    </div>
  );
}

function PanelTitle({ children }) {
  return (
    <div style={{ padding: "12px 14px 8px", borderBottom: `1px solid ${C.border}`, fontWeight: 800, fontSize: 13 }}>
      {children}
    </div>
  );
}

function Section({ label, children }) {
  return (
    <div>
      <div style={{ fontSize: 10, color: C.muted, fontWeight: 800, letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 }}>{label}</div>
      {children}
    </div>
  );
}

function Divider() {
  return <div style={{ height: 1, background: C.border }} />;
}

function ListPanel({ title, items, onClick }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <PanelTitle>{title}</PanelTitle>
      <div style={{ overflowY: "auto", padding: "8px 12px", display: "flex", flexDirection: "column", gap: 6 }}>
        {items.map(t => (
          <button key={t.id} type="button" className="ai-card" onClick={() => onClick(t)} style={{
            textAlign: "left", background: C.surface, border: `1px solid ${C.border}`,
            borderRadius: 10, padding: "10px 12px", cursor: "pointer", transition: ".2s", color: C.text,
          }}>
            <div style={{ fontWeight: 800, fontSize: 12, marginBottom: 3 }}>
              {t.icon} {t.name}
              {t.badge && (
                <span style={{
                  fontSize: 9, fontWeight: 800, padding: "1px 5px", borderRadius: 4, marginLeft: 6,
                  background: t.badgeColor, color: t.badgeColor === C.accent3 ? "#000" : "#fff",
                }}>{t.badge}</span>
              )}
            </div>
            <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.4 }}>{t.desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ClipForgeAI() {
  const [sidePanel, setSidePanel] = useState("media");
  const [rightTab, setRightTab] = useState("props");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const totalTime = 30;
  const [toast, setToast] = useState("");
  const [aiTask, setAiTask] = useState(null);
  const [aiProgress, setAiProgress] = useState(0);
  const [activeEffect, setActiveEffect] = useState("cinema");
  const [activeTrans, setActiveTrans] = useState(null);
  const [aspectIdx, setAspectIdx] = useState(0);
  const [tracks, setTracks] = useState(INIT_CLIPS);
  const [selectedClip, setSelectedClip] = useState(null);
  const [mediaLib, setMediaLib] = useState(SAMPLE_MEDIA);
  const [aiPrompt, setAiPrompt] = useState("");
  const [props, setProps] = useState({
    opacity: 100, scale: 100, rotate: 0,
    brightness: 0, contrast: 0, saturation: 0, temp: 0,
    speed: 1, loop: false, mute: false, flip: false,
  });
  const fileRef = useRef(null);
  const playRef = useRef(null);
  const toastRef = useRef(null);
  const aspects = ["16:9 · 1080p", "9:16 · 1080p", "1:1 · 1080p", "4:5 · 1080p"];

  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastRef.current) clearTimeout(toastRef.current);
    toastRef.current = window.setTimeout(() => setToast(""), 2600);
  }, []);

  const runAI = useCallback((taskName) => {
    setAiTask(taskName);
    setAiProgress(0);
    let p = 0;
    const iv = window.setInterval(() => {
      p += Math.random() * 18 + 5;
      if (p >= 100) {
        p = 100;
        window.clearInterval(iv);
        window.setTimeout(() => { setAiTask(null); showToast(`✅ ${taskName} complete!`); }, 400);
      }
      setAiProgress(p);
    }, 280);
  }, [showToast]);

  useEffect(() => {
    if (!isPlaying) { if (playRef.current) clearInterval(playRef.current); return; }
    playRef.current = window.setInterval(() => {
      setCurrentTime(t => {
        if (t >= totalTime) { setIsPlaying(false); return 0; }
        return Math.round((t + 0.1) * 10) / 10;
      });
    }, 100);
    return () => { if (playRef.current) clearInterval(playRef.current); };
  }, [isPlaying]);

  useEffect(() => {
    const handler = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (["input","textarea","select"].includes(tag)) return;
      if (e.code === "Space") { e.preventDefault(); setIsPlaying(p => !p); }
      if (e.code === "ArrowLeft") setCurrentTime(t => Math.max(0, t - 5));
      if (e.code === "ArrowRight") setCurrentTime(t => Math.min(totalTime, t + 5));
      if (e.key === "Delete") showToast("🗑 Deleted selected clip");
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [showToast]);

  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const progress = currentTime / totalTime;

  const addClip = (name, type = "video") => {
    const isAudio = type === "audio";
    const isCaption = type === "caption" || type === "text";
    const trackKey = isAudio ? "music" : isCaption ? "captions" : "video";
    const newClip = {
      id: `${type}_${Date.now()}`,
      label: `${isAudio ? "🎵" : isCaption ? "✏️" : "📹"} ${name}`,
      left: Math.floor(Math.random() * 50),
      width: 15 + Math.floor(Math.random() * 20),
      color: isAudio
        ? "linear-gradient(135deg,rgba(61,232,176,.35),rgba(30,160,120,.35))"
        : isCaption
        ? "linear-gradient(135deg,rgba(252,92,138,.45),rgba(180,40,90,.45))"
        : "linear-gradient(135deg,rgba(124,92,252,.75),rgba(85,51,204,.75))",
      textColor: isAudio ? C.accent3 : isCaption ? C.accent2 : "#fff",
    };
    setTracks(prev => ({ ...prev, [trackKey]: [...(prev[trackKey] || []), newClip] }));
    showToast(`✅ Added: ${name}`);
  };

  const addTrack = () => {
    const key = `extra_${Date.now()}`;
    setTracks(prev => ({
      ...prev,
      [key]: [{ id: `${key}_clip`, label: "📹 New Clip", left: 10, width: 40, color: "linear-gradient(135deg,rgba(124,92,252,.75),rgba(85,51,204,.75))", textColor: "#fff" }],
    }));
    showToast("Track added");
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const newMedia = files.map((f, i) => ({
      id: Date.now() + i,
      emoji: f.type.startsWith("video") ? "🎬" : f.type.startsWith("audio") ? "🎵" : "🖼",
      bg: "linear-gradient(135deg,#1a0a30,#300a50)",
      name: f.name.slice(0, 18),
      type: f.type.startsWith("audio") ? "audio" : "video",
    }));
    setMediaLib(prev => [...prev, ...newMedia]);
    e.target.value = "";
    showToast(`✅ ${files.length} file(s) added`);
  };

  const PropSlider = ({ label, val, min, max, onChange }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
      <span style={{ fontSize: 11, color: C.muted, width: 70, flexShrink: 0 }}>{label}</span>
      <input type="range" min={min} max={max} value={val} onChange={e => onChange(Number(e.target.value))} style={{ flex: 1 }} />
      <span style={{ fontSize: 10, color: C.muted, width: 34, textAlign: "right", fontFamily: "monospace" }}>{val}</span>
    </div>
  );

  const EffectsGrid = ({ items, activeId, onSelect }) => (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, padding: "8px 12px", overflowY: "auto" }}>
      {items.map(e => (
        <button key={e.id} type="button" className="effect-card" onClick={() => onSelect(e.id)} style={{
          aspectRatio: "1", borderRadius: 8,
          border: `1px solid ${activeId === e.id ? C.accent : C.border}`,
          background: activeId === e.id ? "rgba(124,92,252,.12)" : C.surface,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          cursor: "pointer", gap: 4, fontSize: 10, color: activeId === e.id ? C.accent : C.muted, transition: ".2s",
        }}>
          <span style={{ fontSize: 22 }}>{e.icon}</span>{e.name}
        </button>
      ))}
    </div>
  );

  const PanelMedia = () => (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <PanelTitle>📁 Media Library</PanelTitle>
      <button type="button" onClick={() => fileRef.current?.click()} style={{
        margin: "10px 12px", border: `2px dashed ${C.border}`, borderRadius: 10,
        padding: "16px 10px", textAlign: "center", cursor: "pointer", color: C.muted, fontSize: 12, background: "transparent",
      }} className="ghost-hover">
        <div style={{ fontSize: 28, marginBottom: 6 }}>⬆️</div>
        <div>Drop files or click to upload</div>
        <div style={{ fontSize: 10, marginTop: 3 }}>MP4, MOV, MP3, JPG, PNG</div>
      </button>
      <input ref={fileRef} type="file" accept="video/*,audio/*,image/*" multiple style={{ display: "none" }} onChange={handleFileUpload} />
      <input placeholder="🔍 Search media…" style={{
        margin: "0 12px 8px", padding: "7px 10px", borderRadius: 8,
        background: C.surface, border: `1px solid ${C.border}`, color: C.text, fontSize: 12, outline: "none",
      }} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, padding: "0 12px 12px", overflowY: "auto" }}>
        {mediaLib.map(m => (
          <button key={m.id} type="button" onClick={() => addClip(m.name, m.type)} style={{
            aspectRatio: "16/9", borderRadius: 8, background: m.bg,
            border: `1px solid ${C.border}`, position: "relative", overflow: "hidden", cursor: "pointer",
          }} className="media-thumb">
            <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>{m.emoji}</div>
            <div style={{ position: "absolute", bottom: 4, left: 4, right: 4, fontSize: 10, color: "rgba(255,255,255,.7)", background: "rgba(0,0,0,.6)", borderRadius: 4, padding: "2px 4px" }}>{m.name}</div>
            <div className="add-overlay" style={{ position: "absolute", top: 4, right: 4, width: 20, height: 20, borderRadius: "50%", background: C.accent, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, opacity: 0, transition: ".2s" }}>+</div>
          </button>
        ))}
      </div>
    </div>
  );

  const PanelText = () => (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <PanelTitle>✏️ Text & Titles</PanelTitle>
      <div style={{ overflowY: "auto", padding: "10px 12px", display: "flex", flexDirection: "column", gap: 8 }}>
        {TEXT_STYLES.map(s => (
          <button key={s.id} type="button" onClick={() => addClip(s.label, "caption")} style={{
            background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10,
            padding: "14px", cursor: "pointer", textAlign: "center", height: 58,
            display: "flex", alignItems: "center", justifyContent: "center", transition: ".2s", ...s.style,
          }} className="ghost-hover">{s.label}</button>
        ))}
      </div>
    </div>
  );

  const PanelStickers = () => (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <PanelTitle>🌟 Stickers</PanelTitle>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 6, padding: 12 }}>
        {STICKERS.map(s => (
          <button key={s} type="button" onClick={() => showToast(`Added ${s} to canvas`)} style={{
            aspectRatio: "1", borderRadius: 8, background: C.surface, border: `1px solid ${C.border}`,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, cursor: "pointer",
          }} className="effect-card">{s}</button>
        ))}
      </div>
    </div>
  );

  const panelContent = {
    media: <PanelMedia />,
    ai: <ListPanel title="🤖 AI Tools" items={AI_TOOLS} onClick={(t) => runAI(t.name)} />,
    text: <PanelText />,
    effects: (
      <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
        <PanelTitle>✨ Effects</PanelTitle>
        <EffectsGrid items={EFFECTS} activeId={activeEffect} onSelect={(id) => { setActiveEffect(id); showToast(`Applied: ${EFFECTS.find(e => e.id === id)?.name}`); }} />
      </div>
    ),
    trans: (
      <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
        <PanelTitle>🔀 Transitions</PanelTitle>
        <EffectsGrid items={TRANSITIONS} activeId={activeTrans} onSelect={(id) => { setActiveTrans(id); showToast(`Transition: ${TRANSITIONS.find(t => t.id === id)?.name}`); }} />
      </div>
    ),
    audio: <ListPanel title="🎵 Audio Library" items={AUDIO_TRACKS} onClick={(t) => addClip(t.name, "audio")} />,
    stickers: <PanelStickers />,
  };

  const RightProps = () => (
    <div style={{ padding: 12, overflowY: "auto", display: "flex", flexDirection: "column", gap: 14 }}>
      <Section label="Transform">
        <PropSlider label="Opacity" val={props.opacity} min={0} max={100} onChange={v => setProps(p => ({ ...p, opacity: v }))} />
        <PropSlider label="Scale" val={props.scale} min={10} max={200} onChange={v => setProps(p => ({ ...p, scale: v }))} />
        <PropSlider label="Rotate" val={props.rotate} min={-180} max={180} onChange={v => setProps(p => ({ ...p, rotate: v }))} />
      </Section>
      <Divider />
      <Section label="Color & Tone">
        <PropSlider label="Brightness" val={props.brightness} min={-100} max={100} onChange={v => setProps(p => ({ ...p, brightness: v }))} />
        <PropSlider label="Contrast" val={props.contrast} min={-100} max={100} onChange={v => setProps(p => ({ ...p, contrast: v }))} />
        <PropSlider label="Saturation" val={props.saturation} min={-100} max={100} onChange={v => setProps(p => ({ ...p, saturation: v }))} />
        <PropSlider label="Temperature" val={props.temp} min={-100} max={100} onChange={v => setProps(p => ({ ...p, temp: v }))} />
      </Section>
      <Divider />
      <Section label="Speed">
        <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
          {[0.25, 0.5, 1, 1.5, 2].map(s => (
            <button key={s} type="button" onClick={() => { setProps(p => ({ ...p, speed: s })); showToast(`Speed: ${s}×`); }} style={{
              padding: "4px 10px", borderRadius: 6,
              border: `1px solid ${props.speed === s ? C.accent : C.border}`,
              background: props.speed === s ? "rgba(124,92,252,.15)" : "transparent",
              color: props.speed === s ? C.accent : C.muted, cursor: "pointer", fontSize: 12, fontFamily: "monospace",
            }}>{s}×</button>
          ))}
        </div>
      </Section>
      <Divider />
      {[["loop","Loop Video"], ["mute","Mute Track"], ["flip","Flip Horizontal"]].map(([key, label]) => (
        <div key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 12, color: C.text }}>{label}</span>
          <Toggle checked={props[key]} onChange={v => setProps(p => ({ ...p, [key]: v }))} />
        </div>
      ))}
    </div>
  );

  const RightAI = () => (
    <div style={{ padding: 12, overflowY: "auto", display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg,${C.accent},${C.accent2},${C.accent3})` }} />
        <div style={{ fontSize: 12, fontWeight: 800, color: C.accent, marginBottom: 8 }}>✨ AI Describe & Create</div>
        <textarea value={aiPrompt} onChange={e => setAiPrompt(e.target.value)} placeholder="Describe the video…" style={{
          width: "100%", background: "transparent", border: "none", color: C.text,
          fontSize: 12, resize: "none", outline: "none", minHeight: 64, lineHeight: 1.5,
        }} />
        <button type="button" onClick={() => !aiPrompt.trim() ? showToast("⚠️ Enter a prompt first") : runAI("AI Video Generator")} style={{
          width: "100%", marginTop: 8, padding: "9px 0", borderRadius: 8, border: "none",
          cursor: "pointer", background: `linear-gradient(135deg,${C.accent},${C.accent2})`, color: "#fff", fontWeight: 800, fontSize: 13,
        }} className="btn-hover">⚡ Generate with AI</button>
      </div>
      <div style={{ fontSize: 10, color: C.muted, textTransform: "uppercase", letterSpacing: 1 }}>Quick Prompts</div>
      {["YouTube Shorts hook with captions","Cinematic real estate tour","TikTok viral text overlay style","Corporate business promo"].map(p => (
        <button key={p} type="button" onClick={() => setAiPrompt(p)} style={{
          width: "100%", textAlign: "left", padding: "8px 10px", borderRadius: 8,
          border: `1px solid ${C.border}`, background: "transparent", color: C.muted, fontSize: 12, cursor: "pointer",
        }} className="ghost-hover">💡 {p}</button>
      ))}
    </div>
  );

  const RightExport = () => (
    <div style={{ padding: 12, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
      {[
        ["Format", ["MP4 (H.264)","MOV (ProRes)","WebM","GIF","MP3 Audio Only"]],
        ["Resolution", ["1920×1080 (1080p)","3840×2160 (4K)","1280×720 (720p)","1080×1920 (9:16)","1080×1080 (1:1)"]],
        ["Frame Rate", ["30 fps","60 fps","24 fps (Cinematic)","25 fps"]],
      ].map(([label, opts]) => (
        <div key={label}>
          <div style={{ fontSize: 10, color: C.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 5 }}>{label}</div>
          <select style={{ width: "100%", padding: "7px 8px", borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 12, outline: "none" }}>
            {opts.map(o => <option key={o}>{o}</option>)}
          </select>
        </div>
      ))}
      <Divider />
      <button type="button" onClick={() => runAI("Exporting 1080p MP4")} style={{
        width: "100%", padding: 10, borderRadius: 8, border: "none", cursor: "pointer",
        background: `linear-gradient(135deg,${C.accent},#5533cc)`, color: "#fff", fontWeight: 800, fontSize: 13,
      }} className="btn-hover">⬆ Export Video</button>
      <button type="button" onClick={() => showToast("🔗 Share link copied!")} style={{
        width: "100%", padding: 10, borderRadius: 8, border: `1px solid ${C.border}`,
        background: "transparent", color: C.muted, fontSize: 13, cursor: "pointer",
      }} className="ghost-hover">🔗 Copy Share Link</button>
    </div>
  );

  const trackDefs = useMemo(() => [
    { label: "🎬 Video 1", key: "video" },
    { label: "✏️ Captions", key: "captions" },
    { label: "✨ Effects", key: "effects" },
    { label: "🎵 Music", key: "music" },
    ...Object.keys(tracks).filter(k => !["video","captions","effects","music"].includes(k)).map(k => ({ label: "🎬 Track", key: k })),
  ], [tracks]);

  const TrackRow = ({ label, clips }) => (
    <div style={{ display: "flex", alignItems: "center", height: 28 }}>
      <div style={{ width: 90, flexShrink: 0, fontSize: 11, color: C.muted, textAlign: "right", paddingRight: 8, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{label}</div>
      <div style={{ flex: 1, height: 24, background: "rgba(255,255,255,.03)", borderRadius: 4, position: "relative", minWidth: 500 }}>
        {clips.map(clip => (
          <button key={clip.id} type="button" className="clip-drag track-clip" onClick={() => setSelectedClip(clip.id)} style={{
            position: "absolute", height: "100%", borderRadius: 4,
            left: `${clip.left}%`, width: `${clip.width}%`,
            background: clip.color, color: clip.textColor,
            display: "flex", alignItems: "center", padding: "0 6px",
            fontSize: 10, fontWeight: 700, overflow: "hidden", whiteSpace: "nowrap",
            outline: selectedClip === clip.id ? `2px solid ${C.accent}` : "none", border: 0,
          }}>{clip.label}</button>
        ))}
      </div>
    </div>
  );

  return (
    <div style={{ width: "100vw", height: "100vh", display: "flex", flexDirection: "column", background: C.bg, color: C.text, fontFamily: "Arial, sans-serif", fontSize: 14, overflow: "hidden" }}>
      <style>{styles}</style>

      {/* TOP BAR */}
      <div style={{ height: 50, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", background: C.surface, borderBottom: `1px solid ${C.border}`, flexShrink: 0, zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ fontSize: 19, fontWeight: 900, background: `linear-gradient(120deg,${C.accent},${C.accent2})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            ClipForge <span style={{ fontWeight: 400, opacity: .7 }}>AI</span>
          </div>
          <div style={{ display: "flex", gap: 2 }}>
            {["Edit","Captions","AI Create","Templates"].map((t, i) => (
              <button key={t} type="button" onClick={() => { if (t === "Captions") runAI("Auto Caption"); else if (t === "AI Create") setSidePanel("ai"); else showToast(t); }} style={{
                padding: "4px 11px", borderRadius: 6, cursor: "pointer", fontSize: 12,
                background: i === 0 ? C.accent : "transparent", color: i === 0 ? "#fff" : C.muted, border: 0,
              }} className="tab-hover">{t}</button>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {["↩","↪"].map(icon => (
            <button key={icon} type="button" onClick={() => showToast(icon === "↩" ? "Undo" : "Redo")} style={{ width: 30, height: 30, borderRadius: 7, border: `1px solid ${C.border}`, background: "transparent", color: C.muted, cursor: "pointer", fontSize: 14 }} className="ghost-hover">{icon}</button>
          ))}
          <button type="button" onClick={() => showToast("✅ Project saved!")} style={{ padding: "5px 12px", borderRadius: 8, border: `1px solid ${C.border}`, background: "transparent", color: C.muted, cursor: "pointer", fontSize: 12 }} className="ghost-hover">💾 Save</button>
          <button type="button" onClick={() => runAI("Exporting 1080p MP4")} style={{ padding: "5px 14px", borderRadius: 8, border: "none", background: `linear-gradient(135deg,${C.accent2},#cc3366)`, color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 700 }} className="btn-hover">⬆ Export</button>
        </div>
      </div>

      {/* BODY */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

        {/* LEFT SIDEBAR */}
        <aside style={{ width: 68, background: C.surface, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", alignItems: "center", padding: "10px 0", gap: 2, flexShrink: 0 }}>
          {SIDE_ITEMS.map(item => (
            <button key={item.id} type="button" className="side-btn-hover" onClick={() => setSidePanel(item.id)} style={{
              width: 54, height: 54, borderRadius: 12, display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center", cursor: "pointer", gap: 3, fontSize: 9,
              color: sidePanel === item.id ? C.accent : C.muted,
              background: sidePanel === item.id ? "rgba(124,92,252,.12)" : "transparent",
              border: `1px solid ${sidePanel === item.id ? "rgba(124,92,252,.3)" : "transparent"}`,
            }}>
              <span style={{ fontSize: 20 }}>{item.icon}</span>{item.label}
            </button>
          ))}
          <button type="button" onClick={() => showToast("Settings")} className="side-btn-hover" style={{ marginTop: "auto", width: 54, height: 54, borderRadius: 12, border: 0, background: "transparent", cursor: "pointer", fontSize: 20, color: C.muted }}>⚙️</button>
        </aside>

        {/* TOOL PANEL */}
        <section style={{ width: 270, background: C.panel, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", overflow: "hidden", flexShrink: 0 }}>
          {panelContent[sidePanel]}
        </section>

        {/* MAIN: PREVIEW + TIMELINE */}
        <main style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>

          {/* PREVIEW */}
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: "radial-gradient(ellipse at 50% 60%, #0d0d1c 0%, #09090e 70%)", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px)", backgroundSize: "40px 40px", pointerEvents: "none" }} />
            <div style={{ position: "relative", background: "#000", borderRadius: 10, boxShadow: `0 0 0 1px ${C.border}, 0 30px 80px rgba(0,0,0,.8)`, width: 600, maxWidth: "88%", aspectRatio: "16/9", overflow: "hidden" }}>
              <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#000" }}>
                <div style={{ textAlign: "center", color: C.muted, pointerEvents: "none" }}>
                  <div style={{ fontSize: 52, opacity: .25, marginBottom: 10 }}>🎬</div>
                  <div style={{ fontSize: 15, color: C.text, marginBottom: 4, fontWeight: 800 }}>Drop media or upload to start</div>
                  <div style={{ fontSize: 12 }}>Your preview will appear here</div>
                </div>
              </div>
              <div style={{ position: "absolute", top: 8, left: 8, background: "rgba(0,0,0,.7)", border: `1px solid ${C.border}`, borderRadius: 6, padding: "3px 8px", fontSize: 11, color: C.muted }}>{aspects[aspectIdx]}</div>
              <AIOverlay task={aiTask} progress={aiProgress} />
            </div>

            {/* PLAYBACK CONTROLS */}
            <div style={{ position: "absolute", bottom: 14, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 8, background: "rgba(9,9,14,.88)", backdropFilter: "blur(10px)", border: `1px solid ${C.border}`, borderRadius: 40, padding: "5px 16px" }}>
              <button type="button" onClick={() => setCurrentTime(t => Math.max(0, t - 5))} style={circleBtn}>⏮</button>
              <button type="button" onClick={() => setIsPlaying(p => !p)} style={{ ...circleBtn, width: 38, height: 38, background: C.accent, color: "#fff", border: 0 }}>
                {isPlaying ? "⏸" : "▶"}
              </button>
              <button type="button" onClick={() => setCurrentTime(t => Math.min(totalTime, t + 5))} style={circleBtn}>⏭</button>
              <button type="button" aria-label="Seek" style={{ width: 140, height: 3, background: C.border, borderRadius: 4, cursor: "pointer", position: "relative", border: 0, padding: 0 }}
                onClick={e => { const r = e.currentTarget.getBoundingClientRect(); setCurrentTime(((e.clientX - r.left) / r.width) * totalTime); }}>
                <span style={{ display: "block", height: "100%", width: `${progress * 100}%`, background: `linear-gradient(90deg,${C.accent},${C.accent2})`, borderRadius: 4 }} />
                <span style={{ position: "absolute", top: "50%", left: `${progress * 100}%`, transform: "translate(-50%,-50%)", width: 10, height: 10, borderRadius: "50%", background: "#fff", boxShadow: `0 0 0 2px ${C.accent}` }} />
              </button>
              <span style={{ fontSize: 11, color: C.muted, fontFamily: "monospace", minWidth: 80, textAlign: "center" }}>{fmt(currentTime)} / {fmt(totalTime)}</span>
              <span style={{ fontSize: 12, color: C.muted }}>🔊</span>
              <input type="range" min={0} max={100} defaultValue={80} style={{ width: 55 }} onChange={e => showToast(`Vol: ${e.target.value}%`)} />
              <button type="button" onClick={() => { const next = (aspectIdx + 1) % aspects.length; setAspectIdx(next); showToast(aspects[next]); }} style={{ ...circleBtn, borderRadius: 6 }}>⊡</button>
            </div>
          </div>

          {/* TIMELINE */}
          <div style={{ height: 150, background: C.surface, borderTop: `1px solid ${C.border}`, display: "flex", flexDirection: "column", flexShrink: 0 }}>
            <div style={{ height: 32, display: "flex", alignItems: "center", padding: "0 12px", gap: 6, borderBottom: `1px solid ${C.border}`, flexShrink: 0 }}>
              <span style={{ fontSize: 10, color: C.muted, fontWeight: 800, textTransform: "uppercase", letterSpacing: .8 }}>Timeline</span>
              <button type="button" onClick={addTrack} style={smallToolBtn}>+</button>
              <button type="button" onClick={() => showToast("✂️ Clip split at playhead")} style={smallToolBtn}>✂</button>
              <button type="button" onClick={() => { setSelectedClip(null); showToast("🗑 Deleted selected clip"); }} style={smallToolBtn}>🗑</button>
              <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 10, color: C.muted }}>Zoom</span>
                <input type="range" min={50} max={300} defaultValue={100} style={{ width: 70 }} onChange={e => showToast(`Zoom: ${e.target.value}%`)} />
              </div>
            </div>
            <div style={{ flex: 1, overflowX: "auto", overflowY: "hidden", padding: "5px 6px", position: "relative" }}>
              {/* Playhead */}
              <div style={{ position: "absolute", top: 0, bottom: 0, left: `${90 + progress * 500}px`, width: 2, background: C.accent2, zIndex: 10, pointerEvents: "none" }}>
                <div style={{ position: "absolute", top: -2, left: "50%", transform: "translateX(-50%)", color: C.accent2, fontSize: 12 }}>▾</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: "100%", width: "max-content" }}>
                {trackDefs.map(t => tracks[t.key] ? <TrackRow key={t.key} label={t.label} clips={tracks[t.key]} /> : null)}
              </div>
            </div>
          </div>
        </main>

        {/* RIGHT PANEL */}
        <aside style={{ width: 252, background: C.panel, borderLeft: `1px solid ${C.border}`, display: "flex", flexDirection: "column", overflow: "hidden", flexShrink: 0 }}>
          <div style={{ display: "flex", borderBottom: `1px solid ${C.border}`, flexShrink: 0 }}>
            {[["props","Properties"],["ai-gen","AI Generate"],["export","Export"]].map(([id, label]) => (
              <button key={id} type="button" onClick={() => setRightTab(id)} style={{
                flex: 1, padding: "9px 0", textAlign: "center", fontSize: 10, fontWeight: 800,
                color: rightTab === id ? C.accent : C.muted, cursor: "pointer", border: 0,
                borderBottom: `2px solid ${rightTab === id ? C.accent : "transparent"}`,
                background: "transparent", textTransform: "uppercase", letterSpacing: .6,
              }} className="tab-hover">{label}</button>
            ))}
          </div>
          <div style={{ flex: 1, overflow: "hidden" }}>
            {rightTab === "props" && <RightProps />}
            {rightTab === "ai-gen" && <RightAI />}
            {rightTab === "export" && <RightExport />}
          </div>
        </aside>

      </div>
      <Toast msg={toast} />
    </div>
  );
}

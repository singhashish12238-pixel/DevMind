import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, FolderOpen, GitBranch, Bot,
  BarChart3, Settings, Circle, User, Bell,
  Shield, Cpu, Palette, ChevronRight, Check,
  Moon, Globe, Key, Trash2, Download,
} from "lucide-react";
import DevMindLogo from "../components/devmindlogo";

const C = {
  bg: "#09090B",
  card: "#18181B",
  border: "#27272A",
  primary: "#3B82F6",
  success: "#22C55E",
  warning: "#F59E0B",
  danger: "#EF4444",
  text: "#FAFAFA",
  muted: "#A1A1AA",
  purple: "#8B5CF6",
};

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", route: "/dashboard" },
  { icon: FolderOpen,      label: "Repository", route: "/summary" },
  { icon: GitBranch,       label: "Graph",      route: "/graph" },
  { icon: Bot,             label: "AI Chat",    route: "/chat" },
  { icon: BarChart3,       label: "Metrics",    route: "/metrics" },
  { icon: Settings,        label: "Settings",   route: "/settings" },
];

const sections = [
  { id: "profile",       icon: User,    label: "Profile" },
  { id: "notifications", icon: Bell,    label: "Notifications" },
  { id: "security",      icon: Shield,  label: "Security & API" },
  { id: "analysis",      icon: Cpu,     label: "Analysis" },
  { id: "appearance",    icon: Palette, label: "Appearance" },
];

// ── Reusable toggle ────────────────────────────────────────────
function Toggle({ value, onChange }) {
  return (
    <div onClick={() => onChange(!value)} style={{
      width: 38, height: 22, borderRadius: 11,
      background: value ? C.primary : C.border,
      cursor: "pointer", position: "relative",
      transition: "background 0.2s", flexShrink: 0,
    }}>
      <div style={{
        position: "absolute", top: 3,
        left: value ? 19 : 3,
        width: 16, height: 16, borderRadius: "50%",
        background: "#fff",
        transition: "left 0.2s",
        boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
      }} />
    </div>
  );
}

// ── Setting row ────────────────────────────────────────────────
function SettingRow({ label, desc, children }) {
  return (
    <div style={{
      display: "flex", alignItems: "center",
      justifyContent: "space-between",
      padding: "14px 0",
      borderBottom: `1px solid ${C.border}`,
    }}>
      <div>
        <div style={{ fontSize: 13, fontWeight: 500, color: C.text }}>{label}</div>
        {desc && <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{desc}</div>}
      </div>
      <div style={{ marginLeft: 16, flexShrink: 0 }}>{children}</div>
    </div>
  );
}

// ── Section card ───────────────────────────────────────────────
function SectionCard({ title, children }) {
  return (
    <div style={{
      background: C.card, border: `1px solid ${C.border}`,
      borderRadius: 12, padding: "4px 20px 0",
      marginBottom: 20,
    }}>
      <div style={{
        fontSize: 11, fontWeight: 600, color: C.muted,
        letterSpacing: "0.07em", textTransform: "uppercase",
        padding: "16px 0 4px",
      }}>{title}</div>
      {children}
    </div>
  );
}

function Sidebar({ navigate }) {
  const { pathname } = useLocation();
  return (
    <aside style={{
      width: 220, minWidth: 220,
      background: C.card,
      borderRight: `1px solid ${C.border}`,
      display: "flex", flexDirection: "column",
      zIndex: 10,
    }}>
      <div onClick={() => navigate("/")} style={{
        padding: "20px 20px 16px",
        borderBottom: `1px solid ${C.border}`,
        display: "flex", alignItems: "center", gap: 10,
        cursor: "pointer",
      }}>
        <DevMindLogo size={30} />
        <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: "-0.02em" }}>DevMind</span>
      </div>
      <nav style={{ flex: 1, padding: "12px 10px" }}>
        {navItems.map(({ icon: Icon, label, route }) => {
          const isActive = route === pathname;
          return (
            <button key={label}
              onClick={() => { if (route) navigate(route); }}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                width: "100%", padding: "9px 12px", borderRadius: 8,
                background: isActive ? C.primary + "18" : "transparent",
                border: "none",
                color: isActive ? C.primary : C.muted,
                fontWeight: isActive ? 600 : 400,
                fontSize: 13, cursor: "pointer",
                textAlign: "left", marginBottom: 2,
                transition: "all 0.15s",
              }}>
              <Icon size={16} />{label}
            </button>
          );
        })}
      </nav>
      <div style={{
        margin: "0 10px 16px", padding: "10px 12px",
        borderRadius: 8, border: `1px solid ${C.border}`, background: C.bg,
      }}>
        <div style={{ fontSize: 10, color: C.muted, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>Active Repo</div>
        <div style={{ fontSize: 12, fontWeight: 600, color: C.text, fontFamily: "monospace" }}>flask-shop</div>
        <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 4 }}>
          <Circle size={6} fill={C.success} color={C.success} />
          <span style={{ fontSize: 11, color: C.success }}>Analyzed</span>
        </div>
      </div>
    </aside>
  );
}

export default function SettingsPage() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("profile");
  const [saved, setSaved] = useState(false);

  // Profile
  const [name, setName] = useState("Ashish");
  const [email, setEmail] = useState("ashish@devmind.ai");

  // Notifications
  const [notifAnalysis, setNotifAnalysis]   = useState(true);
  const [notifRisk, setNotifRisk]           = useState(true);
  const [notifUpdates, setNotifUpdates]     = useState(false);

  // Security
  const [apiKey] = useState("dm_sk_••••••••••••••••••••3f9a");
  const [twoFA, setTwoFA]                   = useState(false);

  // Analysis
  const [autoScan, setAutoScan]             = useState(true);
  const [deepAnalysis, setDeepAnalysis]     = useState(false);
  const [language, setLanguage]             = useState("Python");

  // Appearance
  const [theme, setTheme]                   = useState("dark");
  const [compactMode, setCompactMode]       = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{
      display: "flex", height: "100vh", width: "100%",
      background: C.bg, color: C.text,
      fontFamily: "'Inter', system-ui, sans-serif",
      overflow: "hidden",
    }}>
      <Sidebar navigate={navigate} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* Header */}
        <header style={{
          height: 56, borderBottom: `1px solid ${C.border}`,
          display: "flex", alignItems: "center",
          padding: "0 24px", gap: 12,
          background: C.card, flexShrink: 0,
        }}>
          <Settings size={15} color={C.primary} />
          <span style={{ fontSize: 14, fontWeight: 600 }}>Settings</span>
          <div style={{ flex: 1 }} />
          <button onClick={handleSave} style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "7px 16px", borderRadius: 8, border: "none",
            background: saved
              ? C.success
              : `linear-gradient(135deg, ${C.primary}, ${C.purple})`,
            color: "#fff", fontSize: 12, fontWeight: 600,
            cursor: "pointer", transition: "background 0.2s",
          }}>
            {saved ? <><Check size={13} /> Saved</> : "Save changes"}
          </button>
        </header>

        {/* Body */}
        <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

          {/* Left section nav */}
          <div style={{
            width: 200, minWidth: 200,
            borderRight: `1px solid ${C.border}`,
            padding: "16px 10px",
            display: "flex", flexDirection: "column", gap: 2,
          }}>
            {sections.map(({ id, icon: Icon, label }) => {
              const isActive = activeSection === id;
              return (
                <button key={id} onClick={() => setActiveSection(id)} style={{
                  display: "flex", alignItems: "center", gap: 9,
                  padding: "9px 12px", borderRadius: 8, border: "none",
                  background: isActive ? C.primary + "18" : "transparent",
                  color: isActive ? C.primary : C.muted,
                  fontSize: 13, fontWeight: isActive ? 600 : 400,
                  cursor: "pointer", textAlign: "left",
                  transition: "all 0.15s",
                }}>
                  <Icon size={15} />{label}
                  {isActive && <ChevronRight size={12} style={{ marginLeft: "auto" }} />}
                </button>
              );
            })}
          </div>

          {/* Right settings content */}
          <div style={{ flex: 1, overflowY: "auto", padding: "24px 32px", maxWidth: 640 }}>

            {/* ── Profile ── */}
            {activeSection === "profile" && (
              <>
                <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Profile</h2>
                <SectionCard title="Personal Info">
                  <SettingRow label="Display name" desc="Shown across the DevMind interface">
                    <input value={name} onChange={e => setName(e.target.value)} style={{
                      background: C.bg, border: `1px solid ${C.border}`,
                      borderRadius: 7, padding: "6px 10px",
                      color: C.text, fontSize: 12, width: 180, outline: "none",
                    }}
                      onFocus={e => e.target.style.borderColor = C.primary}
                      onBlur={e => e.target.style.borderColor = C.border}
                    />
                  </SettingRow>
                  <SettingRow label="Email" desc="Used for notifications and login">
                    <input value={email} onChange={e => setEmail(e.target.value)} style={{
                      background: C.bg, border: `1px solid ${C.border}`,
                      borderRadius: 7, padding: "6px 10px",
                      color: C.text, fontSize: 12, width: 220, outline: "none",
                    }}
                      onFocus={e => e.target.style.borderColor = C.primary}
                      onBlur={e => e.target.style.borderColor = C.border}
                    />
                  </SettingRow>
                  <SettingRow label="Default language" desc="Primary language for analysis">
                    <select value={language} onChange={e => setLanguage(e.target.value)} style={{
                      background: C.bg, border: `1px solid ${C.border}`,
                      borderRadius: 7, padding: "6px 10px",
                      color: C.text, fontSize: 12, outline: "none", cursor: "pointer",
                    }}>
                      {["Python", "JavaScript", "TypeScript", "Java", "Go", "C++"].map(l => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </select>
                  </SettingRow>
                </SectionCard>

                <SectionCard title="Danger Zone">
                  <SettingRow label="Delete all repositories" desc="Permanently remove all parsed repos and data">
                    <button style={{
                      display: "flex", alignItems: "center", gap: 5,
                      padding: "6px 12px", borderRadius: 7,
                      background: C.danger + "15", border: `1px solid ${C.danger}40`,
                      color: C.danger, fontSize: 12, fontWeight: 600, cursor: "pointer",
                    }}>
                      <Trash2 size={12} /> Delete all
                    </button>
                  </SettingRow>
                </SectionCard>
              </>
            )}

            {/* ── Notifications ── */}
            {activeSection === "notifications" && (
              <>
                <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Notifications</h2>
                <SectionCard title="Alerts">
                  <SettingRow label="Analysis complete" desc="Notify when a repository finishes parsing">
                    <Toggle value={notifAnalysis} onChange={setNotifAnalysis} />
                  </SettingRow>
                  <SettingRow label="New risk detected" desc="Alert when a critical issue is found">
                    <Toggle value={notifRisk} onChange={setNotifRisk} />
                  </SettingRow>
                  <SettingRow label="Product updates" desc="DevMind feature announcements">
                    <Toggle value={notifUpdates} onChange={setNotifUpdates} />
                  </SettingRow>
                </SectionCard>
              </>
            )}

            {/* ── Security ── */}
            {activeSection === "security" && (
              <>
                <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Security & API</h2>
                <SectionCard title="API Key">
                  <SettingRow label="Your API key" desc="Use this to access the DevMind API">
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <code style={{
                        fontSize: 11, color: C.muted,
                        background: C.bg, borderRadius: 6,
                        padding: "4px 10px", fontFamily: "monospace",
                        border: `1px solid ${C.border}`,
                      }}>{apiKey}</code>
                      <button style={{
                        padding: "4px 10px", borderRadius: 6,
                        background: C.primary + "15", border: `1px solid ${C.primary}30`,
                        color: C.primary, fontSize: 11, cursor: "pointer",
                      }}>Copy</button>
                    </div>
                  </SettingRow>
                  <SettingRow label="Regenerate key" desc="Invalidates your current API key">
                    <button style={{
                      padding: "6px 12px", borderRadius: 7,
                      background: C.warning + "15", border: `1px solid ${C.warning}40`,
                      color: C.warning, fontSize: 12, fontWeight: 600, cursor: "pointer",
                    }}>Regenerate</button>
                  </SettingRow>
                </SectionCard>
                <SectionCard title="Authentication">
                  <SettingRow label="Two-factor authentication" desc="Add an extra layer of security">
                    <Toggle value={twoFA} onChange={setTwoFA} />
                  </SettingRow>
                  <SettingRow label="Export data" desc="Download all your DevMind data as JSON">
                    <button style={{
                      display: "flex", alignItems: "center", gap: 5,
                      padding: "6px 12px", borderRadius: 7,
                      background: C.primary + "15", border: `1px solid ${C.primary}30`,
                      color: C.primary, fontSize: 12, fontWeight: 600, cursor: "pointer",
                    }}>
                      <Download size={12} /> Export
                    </button>
                  </SettingRow>
                </SectionCard>
              </>
            )}

            {/* ── Analysis ── */}
            {activeSection === "analysis" && (
              <>
                <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Analysis</h2>
                <SectionCard title="Scan Behaviour">
                  <SettingRow label="Auto-scan on upload" desc="Start analysis immediately after repo upload">
                    <Toggle value={autoScan} onChange={setAutoScan} />
                  </SettingRow>
                  <SettingRow label="Deep analysis mode" desc="Slower but detects more complex patterns">
                    <Toggle value={deepAnalysis} onChange={setDeepAnalysis} />
                  </SettingRow>
                  <SettingRow label="Max file size" desc="Skip files larger than this threshold">
                    <select defaultValue="500" style={{
                      background: C.bg, border: `1px solid ${C.border}`,
                      borderRadius: 7, padding: "6px 10px",
                      color: C.text, fontSize: 12, outline: "none", cursor: "pointer",
                    }}>
                      {["100 KB", "500 KB", "1 MB", "5 MB"].map(s => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </SettingRow>
                </SectionCard>
                <SectionCard title="Supported Languages">
                  <div style={{ padding: "14px 0", display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {["Python", "JavaScript", "TypeScript", "Java", "Go", "C++", "Rust", "Ruby"].map(l => (
                      <span key={l} style={{
                        fontSize: 12, color: C.primary,
                        background: C.primary + "12",
                        border: `1px solid ${C.primary}25`,
                        borderRadius: 6, padding: "4px 10px",
                      }}>{l}</span>
                    ))}
                  </div>
                </SectionCard>
              </>
            )}

            {/* ── Appearance ── */}
            {activeSection === "appearance" && (
              <>
                <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Appearance</h2>
                <SectionCard title="Theme">
                  <div style={{ padding: "16px 0", display: "flex", gap: 12 }}>
                    {["dark", "light", "system"].map(t => (
                      <button key={t} onClick={() => setTheme(t)} style={{
                        flex: 1, padding: "16px 0", borderRadius: 10,
                        border: `1.5px solid ${theme === t ? C.primary : C.border}`,
                        background: theme === t ? C.primary + "12" : C.bg,
                        color: theme === t ? C.primary : C.muted,
                        fontSize: 12, fontWeight: theme === t ? 600 : 400,
                        cursor: "pointer", transition: "all 0.15s",
                        display: "flex", flexDirection: "column",
                        alignItems: "center", gap: 8,
                      }}>
                        {t === "dark" && <Moon size={18} />}
                        {t === "light" && <Globe size={18} />}
                        {t === "system" && <Cpu size={18} />}
                        <span style={{ textTransform: "capitalize" }}>{t}</span>
                      </button>
                    ))}
                  </div>
                </SectionCard>
                <SectionCard title="Layout">
                  <SettingRow label="Compact mode" desc="Reduce spacing for denser information display">
                    <Toggle value={compactMode} onChange={setCompactMode} />
                  </SettingRow>
                </SectionCard>
              </>
            )}
          </div>
        </div>
      </div>

      <style>{`
        * { box-sizing: border-box; margin: 0; }
        input, select { font-family: inherit; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #09090B; }
        ::-webkit-scrollbar-thumb { background: #27272A; border-radius: 3px; }
      `}</style>
    </div>
  );
}
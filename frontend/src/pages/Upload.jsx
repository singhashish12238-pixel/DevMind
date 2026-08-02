import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Github, FolderArchive, ArrowRight, ArrowLeft,
  CheckCircle2, Zap, GitBranch, Bot, AlertTriangle,
  FileCode2, Loader2, Link2, X,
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

const langs = ["Python", "JavaScript", "TypeScript", "Java", "C++", "Go"];

const steps = [
  { icon: FileCode2,  label: "Parsing files",        desc: "Extracting AST from every source file" },
  { icon: GitBranch,  label: "Building graph",        desc: "Mapping imports and call relationships" },
  { icon: AlertTriangle, label: "Running analysis",   desc: "Detecting risks and code smells" },
  { icon: Bot,        label: "Generating summary",    desc: "AI summarising architecture and intent" },
];

function NavBar() {
  const navigate = useNavigate();
  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 100,
      display: "flex", alignItems: "center",
      padding: "0 40px", height: 56,
      background: C.bg + "cc",
      backdropFilter: "blur(16px)",
      borderBottom: `1px solid ${C.border}`,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
        <DevMindLogo size={48} style={{ width: 68, height: 60 }} />
        <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: "-0.02em" }}>
          DevMind
        </span>
      </div>

      <div style={{ flex: 1 }} />

      <button
        onClick={() => navigate("/")}
        style={{
          display: "flex", alignItems: "center", gap: 6,
          background: "none", border: `1px solid ${C.border}`,
          borderRadius: 7, padding: "6px 14px",
          color: C.muted, fontSize: 12, fontWeight: 500,
          cursor: "pointer", transition: "all 0.15s",
        }}
        onMouseEnter={e => { e.currentTarget.style.color = C.text; e.currentTarget.style.borderColor = C.muted; }}
        onMouseLeave={e => { e.currentTarget.style.color = C.muted; e.currentTarget.style.borderColor = C.border; }}
      >
        <ArrowLeft size={12} /> Back to Home
      </button>
    </nav>
  );
}

// Progress overlay shown while analysing
function AnalysingOverlay({ activeStep }) {
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 200,
      background: C.bg + "f0",
      backdropFilter: "blur(12px)",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      gap: 40,
    }}>
      {/* Spinner ring */}
      <div style={{ position: "relative", width: 80, height: 80 }}>
        <svg width={80} height={80} style={{ position: "absolute", inset: 0, animation: "spin 1.4s linear infinite" }}>
          <circle cx={40} cy={40} r={34} fill="none"
            stroke={`url(#spinGrad)`} strokeWidth={3}
            strokeDasharray="60 150" strokeLinecap="round" />
          <defs>
            <linearGradient id="spinGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={C.primary} />
              <stop offset="100%" stopColor={C.purple} />
            </linearGradient>
          </defs>
        </svg>
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <DevMindLogo size={32} />
        </div>
      </div>

      {/* Step list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14, minWidth: 340 }}>
        {steps.map(({ icon: Icon, label, desc }, i) => {
          const done = i < activeStep;
          const active = i === activeStep;
          return (
            <div key={label} style={{
              display: "flex", alignItems: "center", gap: 14,
              padding: "12px 16px",
              borderRadius: 10,
              background: active ? C.card : "transparent",
              border: `1px solid ${active ? C.primary + "40" : "transparent"}`,
              transition: "all 0.3s",
              opacity: i > activeStep ? 0.35 : 1,
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center",
                background: done ? C.success + "18" : active ? C.primary + "18" : C.border + "40",
                border: `1px solid ${done ? C.success + "40" : active ? C.primary + "40" : C.border}`,
              }}>
                {done
                  ? <CheckCircle2 size={15} color={C.success} />
                  : active
                    ? <Loader2 size={15} color={C.primary} style={{ animation: "spin 1s linear infinite" }} />
                    : <Icon size={15} color={C.muted} />
                }
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: done ? C.success : active ? C.text : C.muted }}>
                  {label}
                </div>
                <div style={{ fontSize: 11, color: C.muted, marginTop: 1 }}>{desc}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Progress bar */}
      <div style={{ width: 340, height: 2, background: C.border, borderRadius: 2, overflow: "hidden" }}>
        <div style={{
          height: "100%",
          width: `${Math.round(((activeStep + 1) / steps.length) * 100)}%`,
          background: `linear-gradient(90deg, ${C.primary}, ${C.purple})`,
          borderRadius: 2, transition: "width 0.6s cubic-bezier(0.23,1,0.32,1)",
        }} />
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────
export default function Upload() {
  const navigate = useNavigate();
  const [tab, setTab]           = useState("github");
  const [githubUrl, setGithubUrl] = useState("");
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState(null);
  const [analysing, setAnalysing] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const fileRef = useRef();

  const canAnalyse = tab === "github" ? githubUrl.trim().length > 0 : !!fileName;

  const handleAnalyse = () => {
    if (!canAnalyse || analysing) return;
    setAnalysing(true);
    setActiveStep(0);

    // Walk through each step with delays
    steps.forEach((_, i) => {
      setTimeout(() => setActiveStep(i), i * 900);
    });

    // Navigate after all steps complete
    setTimeout(() => {
      setAnalysing(false);
      navigate("/dashboard");
    }, steps.length * 900 + 600);
  };

  const clearFile = (e) => {
    e.stopPropagation();
    setFileName(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: C.bg,
      color: C.text,
      fontFamily: "'Inter', system-ui, sans-serif",
      overflowX: "hidden",
      position: "relative",
    }}>

      {/* Background glows — identical to Home */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: `radial-gradient(circle at top right, ${C.purple}14, transparent 45%)`,
      }} />
      <div style={{
        position: "fixed", top: -200, left: "50%", transform: "translateX(-50%)",
        width: 700, height: 400,
        background: `radial-gradient(ellipse, ${C.primary}18 0%, transparent 70%)`,
        pointerEvents: "none", zIndex: 0,
      }} />
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        boxShadow: "inset 0 0 160px rgba(0,0,0,0.55)",
      }} />

      <NavBar />

      {/* Analysing overlay */}
      {analysing && <AnalysingOverlay activeStep={activeStep} />}

      {/* ── Page body ── */}
      <main style={{
        position: "relative", zIndex: 1,
        maxWidth: 720, margin: "0 auto",
        padding: "64px 40px 80px",
      }}>

        {/* Eyebrow */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          fontSize: 11, color: C.primary,
          background: C.primary + "10",
          border: `1px solid ${C.primary}25`,
          borderRadius: 20, padding: "4px 12px",
          marginBottom: 20, fontWeight: 600, letterSpacing: "0.06em",
        }}>
          <Zap size={11} fill={C.primary} color={C.primary} />
          NEW ANALYSIS
        </div>

        <h1 style={{
          fontSize: 36, fontWeight: 800,
          lineHeight: 1.1, letterSpacing: "-0.03em",
          margin: "0 0 10px",
        }}>
          Upload your repository
        </h1>
        <p style={{ fontSize: 14, color: C.muted, lineHeight: 1.7, margin: "0 0 40px", maxWidth: 460 }}>
          DevMind will parse every file, map dependencies, detect risks,
          and generate an AI-powered overview — before answering a single question.
        </p>

        {/* ── Upload card ── */}
        <div style={{
          background: C.card,
          border: `1px solid ${C.border}`,
          borderRadius: 18, padding: "28px 26px",
          boxShadow: "0 10px 40px rgba(0,0,0,.30)",
          marginBottom: 32,
        }}>

          {/* Tab switcher */}
          <div style={{ display: "flex", gap: 6, marginBottom: 22 }}>
            {[
              { id: "github", icon: Github,        label: "GitHub Repository" },
              { id: "zip",    icon: FolderArchive,  label: "ZIP Upload" },
            ].map(({ id, icon: Icon, label }) => (
              <button key={id} onClick={() => setTab(id)} style={{
                flex: 1,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                padding: "9px 0",
                borderRadius: 8,
                border: `1px solid ${tab === id ? C.primary : C.border}`,
                background: tab === id ? C.primary + "12" : "transparent",
                color: tab === id ? C.primary : C.muted,
                fontSize: 13, fontWeight: tab === id ? 600 : 400,
                cursor: "pointer", transition: "all 0.15s",
              }}>
                <Icon size={13} />
                {label}
              </button>
            ))}
          </div>

          {/* GitHub tab */}
          {tab === "github" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <label style={{ fontSize: 12, color: C.muted, fontWeight: 500 }}>
                Repository URL
              </label>
              <div style={{ position: "relative" }}>
                <Link2 size={14} color={C.muted} style={{
                  position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)",
                }} />
                <input
                  value={githubUrl}
                  onChange={e => setGithubUrl(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleAnalyse()}
                  placeholder="https://github.com/user/repository"
                  style={{
                    width: "100%", padding: "11px 14px 11px 38px",
                    background: C.bg, border: `1px solid ${C.border}`,
                    borderRadius: 8, color: C.text, fontSize: 13,
                    outline: "none", boxSizing: "border-box",
                    fontFamily: "monospace", transition: "border-color 0.15s",
                  }}
                  onFocus={e => e.target.style.borderColor = C.primary + "80"}
                  onBlur={e => e.target.style.borderColor = C.border}
                />
                {githubUrl && (
                  <button onClick={() => setGithubUrl("")} style={{
                    position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)",
                    background: "none", border: "none", cursor: "pointer", padding: 2,
                    color: C.muted, display: "flex",
                  }}>
                    <X size={13} />
                  </button>
                )}
              </div>

              {/* Example repos */}
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span style={{ fontSize: 11, color: C.muted }}>Try:</span>
                {[
                  "pallets/flask",
                  "tiangolo/fastapi",
                  "django/django",
                ].map(repo => (
                  <button key={repo} onClick={() => setGithubUrl(`https://github.com/${repo}`)} style={{
                    fontSize: 11, color: C.primary,
                    background: C.primary + "10",
                    border: `1px solid ${C.primary}25`,
                    borderRadius: 5, padding: "2px 8px",
                    cursor: "pointer", fontFamily: "monospace",
                    transition: "background 0.15s",
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = C.primary + "20"}
                    onMouseLeave={e => e.currentTarget.style.background = C.primary + "10"}
                  >
                    {repo}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* ZIP tab */
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <label style={{ fontSize: 12, color: C.muted, fontWeight: 500 }}>
                ZIP Archive
              </label>

              <div
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={e => {
                  e.preventDefault(); setDragging(false);
                  const f = e.dataTransfer.files[0];
                  if (f?.name.endsWith(".zip")) setFileName(f.name);
                }}
                onClick={() => !fileName && fileRef.current?.click()}
                style={{
                  border: `1.5px dashed ${dragging ? C.primary : fileName ? C.success + "60" : C.border}`,
                  borderRadius: 10, padding: "32px 20px",
                  textAlign: "center",
                  cursor: fileName ? "default" : "pointer",
                  background: dragging
                    ? C.primary + "06"
                    : fileName ? C.success + "06" : "transparent",
                  transition: "all 0.2s",
                }}
              >
                {fileName ? (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                    <CheckCircle2 size={28} color={C.success} />
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 13, color: C.text, fontFamily: "monospace" }}>{fileName}</span>
                      <button onClick={clearFile} style={{
                        background: C.border, border: "none", borderRadius: 4,
                        width: 18, height: 18, cursor: "pointer",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: C.muted,
                      }}>
                        <X size={11} />
                      </button>
                    </div>
                    <span style={{ fontSize: 11, color: C.muted }}>Ready to analyse</span>
                  </div>
                ) : (
                  <>
                    <FolderArchive size={28} color={dragging ? C.primary : C.muted} style={{ marginBottom: 10 }} />
                    <div style={{ fontSize: 13, color: C.muted, marginBottom: 4 }}>
                      Drop <strong style={{ color: C.text }}>.zip</strong> here or{" "}
                      <span style={{ color: C.primary, textDecoration: "underline", cursor: "pointer" }}>browse</span>
                    </div>
                    <div style={{ fontSize: 11, color: C.muted + "80" }}>Max 500 MB</div>
                  </>
                )}
                <input ref={fileRef} type="file" accept=".zip" style={{ display: "none" }}
                  onChange={e => { const f = e.target.files[0]; if (f) setFileName(f.name); }} />
              </div>
            </div>
          )}

          {/* Divider */}
          <div style={{ height: 1, background: C.border, margin: "22px 0" }} />

          {/* Analyse button */}
          <button
            onClick={handleAnalyse}
            disabled={!canAnalyse || analysing}
            style={{
              width: "100%",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              padding: "12px", borderRadius: 9, border: "none",
              background: canAnalyse && !analysing
                ? `linear-gradient(135deg, ${C.primary}, #6366F1)`
                : C.border,
              color: canAnalyse && !analysing ? "#fff" : C.muted,
              fontSize: 14, fontWeight: 600,
              cursor: canAnalyse && !analysing ? "pointer" : "not-allowed",
              transition: "all 0.2s",
              boxShadow: canAnalyse && !analysing
                ? `0 0 24px ${C.primary}30` : "none",
            }}
            onMouseEnter={e => {
              if (canAnalyse && !analysing)
                e.currentTarget.style.boxShadow = `0 0 36px ${C.primary}50`;
            }}
            onMouseLeave={e => {
              if (canAnalyse && !analysing)
                e.currentTarget.style.boxShadow = `0 0 24px ${C.primary}30`;
            }}
          >
            {analysing
              ? <><Loader2 size={15} style={{ animation: "spin 1s linear infinite" }} /> Analysing…</>
              : <>Analyse Repository <ArrowRight size={15} /></>
            }
          </button>
        </div>

        {/* ── What happens next ── */}
        <div style={{
          background: C.card, border: `1px solid ${C.border}`,
          borderRadius: 14, padding: "20px 22px",
          marginBottom: 24,
        }}>
          <div style={{
            fontSize: 11, color: C.muted, fontWeight: 600,
            letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 16,
          }}>
            What happens after you submit
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {steps.map(({ icon: Icon, label, desc }, i) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{
                  width: 30, height: 30, borderRadius: 7, flexShrink: 0,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: C.bg, border: `1px solid ${C.border}`,
                }}>
                  <Icon size={14} color={C.primary} />
                </div>
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: 13, color: C.text, fontWeight: 500 }}>{label}</span>
                  <span style={{ fontSize: 11, color: C.muted, marginLeft: 8 }}>{desc}</span>
                </div>
                <span style={{
                  fontSize: 10, fontWeight: 700, color: C.primary,
                  background: C.primary + "18", border: `1px solid ${C.primary}28`,
                  borderRadius: 4, padding: "1px 6px",
                }}>0{i + 1}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Supported languages */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 11, color: C.muted }}>Supports</span>
          {langs.map(l => (
            <span key={l} style={{
              fontSize: 11, color: C.muted,
              background: C.card, border: `1px solid ${C.border}`,
              borderRadius: 5, padding: "2px 8px",
            }}>{l}</span>
          ))}
        </div>
      </main>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        * { box-sizing: border-box; margin: 0; }
        input::placeholder { color: #52525B; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #09090B; }
        ::-webkit-scrollbar-thumb { background: #27272A; border-radius: 3px; }
      `}</style>
    </div>
  );
}
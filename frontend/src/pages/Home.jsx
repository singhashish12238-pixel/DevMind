import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Github, Upload, FolderArchive, ArrowRight,
  GitBranch, Zap, Bot, AlertTriangle, CheckCircle2,
  FileCode2, Circle, ChevronRight,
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

const chips = [
  { icon: FileCode2, label: "Repository Parsing", color: C.primary },
  { icon: GitBranch, label: "Dependency Mapping", color: C.purple },
  { icon: Bot, label: "AI Explanation", color: C.success },
  { icon: AlertTriangle, label: "Risk Detection", color: C.warning },
];

const langs = ["Python", "JavaScript", "TypeScript", "Java", "C++", "Go"];

const riskRows = [
  { sev: "danger", label: "Hardcoded SECRET_KEY", file: "config.py:12" },
  { sev: "warning", label: "Missing rate limiting", file: "routes/auth.py:34" },
  { sev: "warning", label: "Circular import", file: "models/user.py:5" },
];

const depNodes = [
  { id: "app", x: 200, y: 30, label: "app.py" },
  { id: "auth", x: 70, y: 110, label: "auth.py" },
  { id: "products", x: 200, y: 110, label: "products.py" },
  { id: "orders", x: 330, y: 110, label: "orders.py" },
  { id: "user", x: 70, y: 190, label: "user.py" },
  { id: "product", x: 200, y: 190, label: "product.py" },
  { id: "config", x: 380, y: 30, label: "config.py" },
];
const depEdges = [
  ["app", "auth"], ["app", "products"], ["app", "orders"],
  ["auth", "user"], ["products", "product"], ["app", "config"],
];
const nodeMap = Object.fromEntries(depNodes.map(n => [n.id, n]));

function SevDot({ sev }) {
  const col = sev === "danger" ? C.danger : C.warning;
  return <div style={{ width: 7, height: 7, borderRadius: "50%", background: col, flexShrink: 0 }} />;
}

// ── Dashboard preview (right panel) ──────────────────────────
function DashboardPreview() {
  return (
    <div style={{
      width: "100%",
      userSelect: "none",
      transform: "perspective(900px) rotateY(-7deg) rotateX(3deg) scale(0.97)",
      transformOrigin: "left center",
      filter: [
        "drop-shadow(0 48px 64px rgba(0,0,0,0.85))",
        "drop-shadow(0 8px 20px rgba(0,0,0,0.5))",
        "drop-shadow(0 0 70px rgba(99,102,241,0.13))",
      ].join(" "),
      transition: "transform 0.5s cubic-bezier(0.23,1,0.32,1), filter 0.5s ease",
    }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = "perspective(900px) rotateY(-1deg) rotateX(0.5deg) scale(1)";
        e.currentTarget.style.filter = [
          "drop-shadow(0 56px 80px rgba(0,0,0,0.7))",
          "drop-shadow(0 12px 32px rgba(0,0,0,0.4))",
          "drop-shadow(0 0 90px rgba(99,102,241,0.2))",
        ].join(" ");
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = "perspective(900px) rotateY(-7deg) rotateX(3deg) scale(0.97)";
        e.currentTarget.style.filter = [
          "drop-shadow(0 48px 64px rgba(0,0,0,0.85))",
          "drop-shadow(0 8px 20px rgba(0,0,0,0.5))",
          "drop-shadow(0 0 70px rgba(99,102,241,0.13))",
        ].join(" ");
      }}
    >
      <div style={{
        background: C.card,
        border: `1px solid ${C.border}`,
        borderRadius: 18,
        overflow: "hidden",
        boxShadow: "0 10px 30px rgba(0,0,0,.25)",
      }}>
        {/* Clean header bar — no fake window chrome */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "11px 16px", borderBottom: `1px solid ${C.border}`,
          background: "#111113",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <DevMindLogo size={36} />
            <span style={{ fontSize: 12, fontWeight: 600, color: C.text }}>Repository Overview</span>
            <span style={{
              fontSize: 10, color: C.muted,
              background: C.border, borderRadius: 4,
              padding: "1px 7px", fontFamily: "monospace",
            }}>flask-ecommerce-backend</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <Circle size={6} fill={C.success} color={C.success} />
            <span style={{ fontSize: 10, color: C.success, fontWeight: 600 }}>Analysed</span>
          </div>
        </div>

        <div style={{ padding: "18px" }}>
          {/* Stat row — descriptive labels */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 14 }}>
            {[
              { label: "Source Files", sub: "indexed", value: "245", color: C.primary },
              { label: "Functions", sub: "extracted", value: "489", color: C.purple },
              { label: "Repo Health", sub: "score", value: "91%", color: C.success },
              { label: "Risk Issues", sub: "2 critical", value: "7", color: C.danger },
            ].map(({ label, sub, value, color }) => (
              <div key={label} style={{
                background: C.bg, border: `1px solid ${C.border}`,
                borderRadius: 8, padding: "9px 10px 8px",
              }}>
                <div style={{ fontSize: 18, fontWeight: 700, color, lineHeight: 1 }}>{value}</div>
                <div style={{ fontSize: 10, color: C.text, marginTop: 4, fontWeight: 500 }}>{label}</div>
                <div style={{ fontSize: 9, color: C.muted }}>{sub}</div>
              </div>
            ))}
          </div>

          {/* Two col: graph + summary */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
            {/* Mini dep graph */}
            <div style={{
              background: C.bg, border: `1px solid ${C.border}`,
              borderRadius: 8, padding: "10px 8px",
            }}>
              <div style={{ fontSize: 10, color: C.muted, marginBottom: 8, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>
                Dependency Graph
              </div>
              <svg width="100%" viewBox="0 0 460 230" style={{ display: "block" }}>
                <defs>
                  <marker id="arr2" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
                    <path d="M0,0 L5,2.5 L0,5 Z" fill={C.border} />
                  </marker>
                </defs>
                {depEdges.map(([a, b], i) => {
                  const na = nodeMap[a], nb = nodeMap[b];
                  return (
                    <line key={i}
                      x1={na.x} y1={na.y + 12} x2={nb.x} y2={nb.y - 12}
                      stroke={C.border} strokeWidth={1.2} markerEnd="url(#arr2)"
                    />
                  );
                })}
                {depNodes.map(n => (
                  <g key={n.id}>
                    <rect x={n.x - 38} y={n.y - 12} width={76} height={24} rx={5}
                      fill={C.card}
                      stroke={n.id === "app" ? C.primary : C.border}
                      strokeWidth={n.id === "app" ? 1.5 : 1}
                    />
                    <text x={n.x} y={n.y + 5} textAnchor="middle"
                      fill={n.id === "app" ? C.primary : C.muted}
                      fontSize={9} fontFamily="monospace"
                    >{n.label}</text>
                  </g>
                ))}
              </svg>
            </div>

            {/* AI Summary */}
            <div style={{
              background: C.bg, border: `1px solid ${C.border}`,
              borderRadius: 8, padding: "10px 12px",
            }}>
              <div style={{ fontSize: 10, color: C.muted, marginBottom: 8, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>
                AI Summary
              </div>
              <p style={{ fontSize: 11, color: C.muted, lineHeight: 1.65, margin: "0 0 10px" }}>
                Flask e-commerce backend with{" "}
                <span style={{ color: C.text }}>JWT auth</span>, PostgreSQL via SQLAlchemy, and RESTful API for products, orders, and users.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                {["Flask", "JWT", "PostgreSQL", "SQLAlchemy"].map(t => (
                  <span key={t} style={{
                    fontSize: 9, color: C.primary, background: C.primary + "14",
                    borderRadius: 4, padding: "2px 6px", fontWeight: 600,
                  }}>
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Risk issues */}
          <div style={{
            background: C.bg, border: `1px solid ${C.border}`,
            borderRadius: 8, padding: "10px 12px",
          }}>
            <div style={{ fontSize: 10, color: C.muted, marginBottom: 8, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>
              Risk Issues · Detected automatically
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {riskRows.map((r, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "6px 8px", borderRadius: 6,
                  background: C.card, border: `1px solid ${C.border}`,
                }}>
                  <SevDot sev={r.sev} />
                  <span style={{ fontSize: 11, color: C.text, flex: 1 }}>{r.label}</span>
                  <span style={{ fontSize: 10, color: C.muted, fontFamily: "monospace" }}>{r.file}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────
export default function Home() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("github");
  const [githubUrl, setGithubUrl] = useState("");
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const canAnalyse = tab === "github" ? githubUrl.trim().length > 0 : !!fileName;

  const handleAnalyse = () => {
    if (!canAnalyse || loading) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      navigate("/dashboard");
    }, 1800);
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

      {/* Subtle radial gradient background */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: `radial-gradient(circle at top right, ${C.purple}14, transparent 45%)`,
      }} />

      {/* Radial glow — top center */}
      <div style={{
        position: "fixed", top: -200, left: "50%", transform: "translateX(-50%)",
        width: 700, height: 400,
        background: `radial-gradient(ellipse, ${C.primary}18 0%, transparent 70%)`,
        pointerEvents: "none", zIndex: 0,
      }} />

      {/* Soft vignette on edges */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        boxShadow: "inset 0 0 160px rgba(0,0,0,0.55)",
      }} />

      {/* ── Navbar ── */}
      <nav style={{
        position: "sticky", top: 0, zIndex: 100,
        display: "flex", alignItems: "center",
        padding: "0 40px", height: 56,
        background: C.bg + "cc",
        backdropFilter: "blur(16px)",
        borderBottom: `1px solid ${C.border}`,
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
         <DevMindLogo size={48} style={{ width: 68, height: 60 }} />
          <span
            style={{
              fontWeight: 700,
              fontSize: 15,
              letterSpacing: "-0.02em",
            }}
          >
            DevMind
          </span>
        </div>

        <div style={{ flex: 1 }} />

        {/* Nav links */}
        <div style={{ display: "flex", alignItems: "center", gap: 4, marginRight: 20 }}>
          {["Features", "Docs", "GitHub"].map(l => (
            <button key={l} style={{
              background: "none", border: "none", cursor: "pointer",
              color: C.muted, fontSize: 13, padding: "6px 12px",
              borderRadius: 6, transition: "color 0.15s",
            }}
              onMouseEnter={e => e.currentTarget.style.color = C.text}
              onMouseLeave={e => e.currentTarget.style.color = C.muted}
            >{l}</button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button style={{
            display: "flex", alignItems: "center", gap: 5,
            padding: "6px 14px", borderRadius: 7, border: "none",
            background: C.primary, color: "#fff",
            fontSize: 12, fontWeight: 600, cursor: "pointer",
          }}
            onClick={() => navigate("/dashboard")}
          >
            Dashboard <ArrowRight size={12} />
          </button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section style={{
        position: "relative", zIndex: 1,
        maxWidth: 1160, margin: "0 auto",
        padding: "72px 40px 64px",
        display: "grid",
        gridTemplateColumns: "1fr 1.1fr",
        gap: 64,
        alignItems: "center",
      }}>
        {/* Left */}
        <div>
          {/* Eyebrow */}
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            fontSize: 11, color: C.primary,
            background: C.primary + "10",
            border: `1px solid ${C.primary}25`,
            borderRadius: 20, padding: "4px 12px",
            marginBottom: 22, fontWeight: 600, letterSpacing: "0.06em",
          }}>
            <Zap size={11} fill={C.primary} color={C.primary} />
            AI-POWERED REPOSITORY INTELLIGENCE
          </div>

          {/* Headline */}
          <h1 style={{
            fontSize: 48, fontWeight: 800,
            lineHeight: 1.08, letterSpacing: "-0.035em",
            margin: "0 0 20px",
          }}>
            Your codebase,
            <br />
            <span style={{
              background: `linear-gradient(90deg, ${C.primary} 0%, ${C.purple} 100%)`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}>finally explained.</span>
          </h1>

          {/* Sub */}
          <p style={{
            fontSize: 15, color: C.muted, lineHeight: 1.7,
            margin: "0 0 28px", maxWidth: 380,
          }}>
            DevMind parses your entire repo,<br />
            maps every dependency, flags every risk —<br />
            before the AI answers a single question.
          </p>

          {/* Feature chips */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 32 }}>
            {chips.map(({ icon: Icon, label, color }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 9 }}>
                <div style={{
                  width: 20, height: 20, borderRadius: 5,
                  background: color + "18",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <Icon size={11} color={color} />
                </div>
                <span style={{ fontSize: 13, color: C.text, fontWeight: 500 }}>{label}</span>
              </div>
            ))}
          </div>

          {/* Upload card */}
          <div style={{
            background: C.card,
            border: `1px solid ${C.border}`,
            borderRadius: 18, padding: "24px 22px",
            boxShadow: "0 10px 30px rgba(0,0,0,.25)",
          }}>
            {/* Segmented tabs */}
            <div style={{
              display: "flex", gap: 6, marginBottom: 14,
            }}>
              {[
                { id: "github", icon: Github, label: "GitHub Repository" },
                { id: "zip", icon: FolderArchive, label: "ZIP Upload" },
              ].map(({ id, icon: Icon, label }) => (
                <button key={id} onClick={() => setTab(id)} style={{
                  flex: 1,
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                  padding: "8px 0",
                  borderRadius: 7,
                  border: `1px solid ${tab === id ? C.primary : C.border}`,
                  background: tab === id ? C.primary + "12" : "transparent",
                  color: tab === id ? C.primary : C.muted,
                  fontSize: 12, fontWeight: tab === id ? 600 : 400,
                  cursor: "pointer", transition: "all 0.15s",
                }}>
                  <Icon size={13} />
                  {label}
                </button>
              ))}
            </div>

            {/* Input */}
            {tab === "github" ? (
              <div style={{ display: "flex", gap: 8 }}>
                <div style={{ flex: 1, position: "relative" }}>
                  <Github size={13} color={C.muted} style={{
                    position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)",
                  }} />
                  <input
                    value={githubUrl}
                    onChange={e => setGithubUrl(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleAnalyse()}
                    placeholder="https://github.com/user/repository"
                    style={{
                      width: "100%", padding: "9px 12px 9px 32px",
                      background: C.bg, border: `1px solid ${C.border}`,
                      borderRadius: 7, color: C.text, fontSize: 12,
                      outline: "none", boxSizing: "border-box", fontFamily: "monospace",
                    }}
                  />
                </div>
                <button onClick={handleAnalyse} disabled={!canAnalyse || loading} style={{
                  display: "flex", alignItems: "center", gap: 6,
                  padding: "9px 16px", borderRadius: 7, border: "none",
                  background: canAnalyse && !loading
                    ? `linear-gradient(135deg, ${C.primary}, #6366F1)`
                    : C.border,
                  color: canAnalyse && !loading ? "#fff" : C.muted,
                  fontSize: 13, fontWeight: 600, cursor: canAnalyse && !loading ? "pointer" : "not-allowed",
                  transition: "all 0.2s", whiteSpace: "nowrap",
                }}>
                  {loading ? "Analysing…" : <>Analyse <ArrowRight size={13} /></>}
                </button>
              </div>
            ) : (
              <div>
                <div
                  onDragOver={e => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={e => {
                    e.preventDefault(); setDragging(false);
                    const f = e.dataTransfer.files[0];
                    if (f?.name.endsWith(".zip")) setFileName(f.name);
                  }}
                  onClick={() => fileRef.current?.click()}
                  style={{
                    border: `1.5px dashed ${dragging ? C.primary : C.border}`,
                    borderRadius: 8, padding: "20px",
                    textAlign: "center", cursor: "pointer",
                    background: dragging ? C.primary + "06" : "transparent",
                    marginBottom: 10, transition: "all 0.2s",
                  }}
                >
                  <FolderArchive size={20} color={dragging ? C.primary : C.muted} style={{ marginBottom: 6 }} />
                  <div style={{ fontSize: 12, color: fileName ? C.success : C.muted }}>
                    {fileName
                      ? <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
                        <CheckCircle2 size={13} /> {fileName}
                      </span>
                      : <>Drop <strong style={{ color: C.text }}>.zip</strong> here or click to browse</>
                    }
                  </div>
                  <input ref={fileRef} type="file" accept=".zip" style={{ display: "none" }}
                    onChange={e => { const f = e.target.files[0]; if (f) setFileName(f.name); }} />
                </div>
                <button onClick={handleAnalyse} disabled={!canAnalyse || loading} style={{
                  width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                  padding: "9px", borderRadius: 7, border: "none",
                  background: canAnalyse && !loading
                    ? `linear-gradient(135deg, ${C.primary}, #6366F1)` : C.border,
                  color: canAnalyse && !loading ? "#fff" : C.muted,
                  fontSize: 13, fontWeight: 600, cursor: canAnalyse && !loading ? "pointer" : "not-allowed",
                }}>
                  {loading ? "Analysing…" : <>Analyse Repository <ArrowRight size={13} /></>}
                </button>
              </div>
            )}

            {/* Loading bar */}
            {loading && (
              <div style={{ marginTop: 12, height: 2, background: C.border, borderRadius: 2, overflow: "hidden" }}>
                <div style={{
                  height: "100%", width: "40%",
                  background: `linear-gradient(90deg, ${C.primary}, ${C.purple})`,
                  borderRadius: 2,
                  animation: "slide 1.4s ease-in-out infinite",
                }} />
              </div>
            )}
          </div>

          {/* Language chips */}
          <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 11, color: C.muted }}>Supports</span>
            {langs.map(l => (
              <span key={l} style={{
                fontSize: 11, color: C.muted,
                background: C.card, border: `1px solid ${C.border}`,
                borderRadius: 5, padding: "2px 8px",
              }}>{l}</span>
            ))}
          </div>
        </div>

        {/* Right — dashboard preview */}
        <DashboardPreview />
      </section>

      {/* ── How it works ── */}
      <section style={{
        position: "relative", zIndex: 1,
        borderTop: `1px solid ${C.border}`,
        padding: "48px 40px",
      }}>
        <div style={{ maxWidth: 1160, margin: "0 auto" }}>
          <div style={{
            textAlign: "center", marginBottom: 36,
          }}>
            <p style={{ fontSize: 11, color: C.muted, letterSpacing: "0.08em", fontWeight: 600, marginBottom: 8 }}>
              HOW IT WORKS
            </p>
            <h2 style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em", margin: 0 }}>
              Intelligence before inference
            </h2>
          </div>

          <div style={{
            display: "flex", alignItems: "flex-start",
            justifyContent: "center", gap: 0,
          }}>
            {[
              { icon: Upload, step: "01", title: "Upload", desc: "GitHub URL or ZIP archive" },
              { icon: Zap, step: "02", title: "Parse", desc: "AST extraction across all files" },
              { icon: GitBranch, step: "03", title: "Map", desc: "Dependency graph construction" },
              { icon: Bot, step: "04", title: "Ask anything", desc: "AI answers with full context" },
            ].map(({ icon: Icon, step, title, desc }, i, arr) => (
              <div key={step} style={{ display: "flex", alignItems: "flex-start" }}>
                <div style={{ textAlign: "center", width: 200 }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 14,
                    background: C.card, border: `1px solid ${C.border}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 12px", position: "relative",
                    boxShadow: "0 10px 30px rgba(0,0,0,.25)",
                  }}>
                    <Icon size={20} color={C.primary} />
                    <span style={{
                      position: "absolute", top: -8, right: -8,
                      fontSize: 10, fontWeight: 700, color: C.primary,
                      background: C.primary + "18", border: `1px solid ${C.primary}28`,
                      borderRadius: 4, padding: "1px 5px",
                    }}>{step}</span>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: C.text, marginBottom: 4 }}>{title}</div>
                  <div style={{ fontSize: 12, color: C.muted }}>{desc}</div>
                </div>
                {i < arr.length - 1 && (
                  <div style={{ marginTop: 24, padding: "0 4px" }}>
                    <ChevronRight size={16} color={C.border} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{
        position: "relative", zIndex: 1,
        borderTop: `1px solid ${C.border}`,
        padding: "18px 40px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <DevMindLogo size={18} />
        </div>
        <span style={{ fontSize: 12, color: C.muted }}>
          Built with React + Vite
        </span>
      </footer>

      <style>{`
        @keyframes slide {
          0%   { transform: translateX(-100%); }
          50%  { transform: translateX(200%);  }
          100% { transform: translateX(200%);  }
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
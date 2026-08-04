import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  FolderOpen,
  GitBranch,
  Bot,
  BarChart3,
  Settings,
  Search,
  Bell,
  User,
  ChevronDown,
  FileCode2,
  Layers,
  Zap,
  Heart,
  AlertTriangle,
  Circle,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import DevMindLogo from "../components/devmindlogo";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

// ── Colour tokens ──────────────────────────────────────────────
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
};

// ── Mock data ──────────────────────────────────────────────────
const langData = [
  { name: "Python", value: 68, color: "#3B82F6" },
  { name: "SQL", value: 14, color: "#8B5CF6" },
  { name: "YAML", value: 10, color: "#F59E0B" },
  { name: "Markdown", value: 8, color: "#22C55E" },
];

const riskIssues = [
  { id: 1, severity: "danger", label: "Hardcoded SECRET_KEY", file: "config.py", line: 12 },
  { id: 2, severity: "warning", label: "Missing rate limiting", file: "routes/auth.py", line: 34 },
  { id: 3, severity: "warning", label: "Circular import detected", file: "models/user.py", line: 5 },
  { id: 4, severity: "danger", label: "SQL injection risk", file: "db/queries.py", line: 89 },
  { id: 5, severity: "muted", label: "Dead code block", file: "utils/helpers.py", line: 201 },
];

const fileTree = [
  { name: "app.py", type: "file", depth: 0 },
  { name: "config.py", type: "file", depth: 0 },
  { name: "models/", type: "folder", depth: 0, open: true },
  { name: "user.py", type: "file", depth: 1 },
  { name: "product.py", type: "file", depth: 1 },
  { name: "order.py", type: "file", depth: 1 },
  { name: "routes/", type: "folder", depth: 0, open: true },
  { name: "auth.py", type: "file", depth: 1 },
  { name: "products.py", type: "file", depth: 1 },
  { name: "utils/", type: "folder", depth: 0, open: false },
];

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", route: "/dashboard" },
  { icon: FolderOpen,      label: "Repository", route: "/summary" },
  { icon: GitBranch,       label: "Graph",       route: "/graph" },
  { icon: Bot,             label: "AI Chat",     route: "/chat" },
  { icon: BarChart3,       label: "Metrics",    route: "/metrics" },
  { icon: Settings,        label: "Settings",   route: "/settings" },
];

const statCards = [
  { icon: FileCode2, label: "Files", value: "245", color: C.primary, sub: "+12 vs last scan" },
  { icon: Layers, label: "Classes", value: "32", color: "#8B5CF6", sub: "8 modules" },
  { icon: Zap, label: "Functions", value: "489", color: C.warning, sub: "avg 15 per file" },
  { icon: Heart, label: "Health", value: "91%", color: C.success, sub: "Good condition" },
  { icon: AlertTriangle, label: "Issues", value: "7", color: C.danger, sub: "2 critical" },
];

// ── Sub-components ─────────────────────────────────────────────

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div
      style={{
        background: C.card,
        border: `1px solid ${C.border}`,
        borderRadius: 12,
        padding: "18px 20px",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        flex: 1,
        minWidth: 0,
        transition: "border-color 0.2s",
        cursor: "default",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = color)}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = C.border)}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 12, color: C.muted, fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase" }}>
          {label}
        </span>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: color + "18",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon size={15} color={color} />
        </div>
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color: C.text, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 11, color: C.muted }}>{sub}</div>
    </div>
  );
}

function SectionHeader({ title, action, onAction }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
      <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{title}</span>
      {action && (
        <button onClick={onAction} style={{ fontSize: 11, color: C.primary, background: "none", border: "none", cursor: "pointer" }}>
          {action}
        </button>
      )}
    </div>
  );
}

function SeverityBadge({ severity }) {
  const map = {
    danger: { color: C.danger, label: "Critical", bg: "#EF444418" },
    warning: { color: C.warning, label: "Warning", bg: "#F59E0B18" },
    muted: { color: C.muted, label: "Info", bg: "#A1A1AA18" },
  };
  const s = map[severity];
  return (
    <span
      style={{
        fontSize: 10,
        fontWeight: 600,
        color: s.color,
        background: s.bg,
        borderRadius: 4,
        padding: "2px 7px",
        letterSpacing: "0.04em",
        textTransform: "uppercase",
      }}
    >
      {s.label}
    </span>
  );
}

// Mini dependency graph (SVG, no ReactFlow needed for preview)
function MiniDepGraph() {
  const nodes = [
    { id: "app", x: 200, y: 40, label: "app.py" },
    { id: "auth", x: 80, y: 130, label: "auth.py" },
    { id: "products", x: 200, y: 130, label: "products.py" },
    { id: "orders", x: 320, y: 130, label: "orders.py" },
    { id: "user", x: 50, y: 220, label: "user.py" },
    { id: "product", x: 180, y: 220, label: "product.py" },
    { id: "order", x: 320, y: 220, label: "order.py" },
    { id: "config", x: 430, y: 40, label: "config.py" },
  ];
  const edges = [
    ["app", "auth"], ["app", "products"], ["app", "orders"],
    ["auth", "user"], ["products", "product"], ["orders", "order"],
    ["app", "config"], ["orders", "config"],
  ];
  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));

  return (
    <svg width="100%" viewBox="0 0 520 270" style={{ display: "block" }}>
      <defs>
        <marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill={C.muted} fillOpacity={0.5} />
        </marker>
      </defs>
      {edges.map(([a, b], i) => {
        const na = nodeMap[a], nb = nodeMap[b];
        return (
          <line
            key={i}
            x1={na.x} y1={na.y + 14}
            x2={nb.x} y2={nb.y - 14}
            stroke={C.border}
            strokeWidth={1.5}
            markerEnd="url(#arrow)"
          />
        );
      })}
      {nodes.map((n) => (
        <g key={n.id}>
          <rect
            x={n.x - 42} y={n.y - 14}
            width={84} height={28}
            rx={6}
            fill={C.card}
            stroke={n.id === "app" ? C.primary : C.border}
            strokeWidth={n.id === "app" ? 1.5 : 1}
          />
          <text
            x={n.x} y={n.y + 5}
            textAnchor="middle"
            fill={n.id === "app" ? C.primary : C.text}
            fontSize={10}
            fontFamily="monospace"
          >
            {n.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

// ── Main component ─────────────────────────────────────────────
export default function Dashboard() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [repoOpen, setRepoOpen] = useState(false);

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        width: "100%",
        background: C.bg,
        color: C.text,
        fontFamily: "'Inter', 'SF Pro Display', system-ui, sans-serif",
        overflow: "hidden",
      }}
    >
      {/* ── Sidebar ── */}
      <aside
        style={{
          width: 220,
          minWidth: 220,
          background: C.card,
          borderRight: `1px solid ${C.border}`,
          display: "flex",
          flexDirection: "column",
          padding: "0",
          zIndex: 10,
        }}
      >
        {/* Logo */}
        <div
          onClick={() => navigate("/")}
          style={{
            padding: "20px 20px 16px",
            borderBottom: `1px solid ${C.border}`,
            display: "flex",
            alignItems: "center",
            gap: 10,
            cursor: "pointer",
          }}
        >
          <DevMindLogo size={30} />
          <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: "-0.02em" }}>DevMind</span>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px 10px" }}>
          {navItems.map(({ icon: Icon, label, route }) => {
            const isActive = route === pathname;
            return (
              <button
                key={label}
                onClick={() => { if (route) navigate(route); }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  width: "100%",
                  padding: "9px 12px",
                  borderRadius: 8,
                  background: isActive ? C.primary + "18" : "transparent",
                  border: "none",
                  color: isActive ? C.primary : C.muted,
                  fontWeight: isActive ? 600 : 400,
                  fontSize: 13,
                  cursor: "pointer",
                  textAlign: "left",
                  marginBottom: 2,
                  transition: "all 0.15s",
                }}
              >
                <Icon size={16} />
                {label}
              </button>
            );
          })}
        </nav>

        {/* Repo pill */}
        <div
          style={{
            margin: "0 10px 16px",
            padding: "10px 12px",
            borderRadius: 8,
            border: `1px solid ${C.border}`,
            background: C.bg,
          }}
        >
          <div style={{ fontSize: 10, color: C.muted, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Active Repo
          </div>
          <div style={{ fontSize: 12, fontWeight: 600, color: C.text, fontFamily: "monospace" }}>
            flask-shop
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 4 }}>
            <Circle size={6} fill={C.success} color={C.success} />
            <span style={{ fontSize: 11, color: C.success }}>Analyzed</span>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* Top nav */}
        <header
          style={{
            height: 56,
            borderBottom: `1px solid ${C.border}`,
            display: "flex",
            alignItems: "center",
            padding: "0 24px",
            gap: 16,
            background: C.card,
            flexShrink: 0,
          }}
        >
          {/* Repo selector */}
          <button
            onClick={() => navigate("/upload")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 12px",
              borderRadius: 8,
              border: `1px solid ${C.border}`,
              background: C.bg,
              color: C.text,
              fontSize: 13,
              fontWeight: 500,
              cursor: "pointer",
              fontFamily: "monospace",
            }}
          >
            <GitBranch size={14} color={C.primary} />
            flask-ecommerce-backend
            <ChevronDown size={13} color={C.muted} />
          </button>

          {/* Search */}
          <div style={{ flex: 1, maxWidth: 340, position: "relative" }}>
            <Search
              size={14}
              color={C.muted}
              style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }}
            />
            <input
              placeholder="Search files, functions, classes…"
              style={{
                width: "100%",
                padding: "7px 12px 7px 32px",
                background: C.bg,
                border: `1px solid ${C.border}`,
                borderRadius: 8,
                color: C.text,
                fontSize: 12,
                outline: "none",
                boxSizing: "border-box",
              }}
            />
          </div>

          <div style={{ flex: 1 }} />

          {/* Icons */}
          <button style={iconBtn}>
            <Bell size={16} color={C.muted} />
            <span
              style={{
                position: "absolute",
                top: 4,
                right: 4,
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: C.danger,
              }}
            />
          </button>
          <button style={{ ...iconBtn, background: `linear-gradient(135deg, ${C.primary}, #8B5CF6)` }}>
            <User size={15} color="#fff" />
          </button>
        </header>

        {/* ── Content ── */}
        <main
          style={{
            flex: 1,
            overflow: "auto",
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          {/* Page title */}
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0, letterSpacing: "-0.02em" }}>
              Repository Overview
            </h1>
            <p style={{ fontSize: 12, color: C.muted, margin: "4px 0 0" }}>
              Last analyzed · 2 minutes ago
            </p>
          </div>

          {/* Stat cards */}
          <div style={{ display: "flex", gap: 14 }}>
            {statCards.map((s) => (
              <StatCard key={s.label} {...s} />
            ))}
          </div>

          {/* Row 2: Donut + AI Summary */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

            {/* Language Distribution */}
            <div style={card}>
              <SectionHeader title="Language Distribution" />
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={langData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {langData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 12 }}
                    formatter={(v) => [`${v}%`, ""]}
                  />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    formatter={(v) => <span style={{ color: C.muted, fontSize: 12 }}>{v}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* AI Summary */}
            <div style={card}>
              <SectionHeader title="AI Summary" action="Ask AI →" onAction={() => navigate("/chat")} />
              <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.7, margin: "0 0 14px" }}>
                A <span style={{ color: C.text }}>Flask-based e-commerce backend</span> with JWT
                authentication, PostgreSQL via SQLAlchemy, and a RESTful API serving product,
                order, and user management. Moderate coupling between routes and models.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {["Python 3.11", "Flask", "JWT", "PostgreSQL", "SQLAlchemy", "REST API"].map((t) => (
                  <span key={t} style={tag}>{t}</span>
                ))}
              </div>
              <div
                style={{
                  marginTop: 16,
                  padding: "10px 14px",
                  borderRadius: 8,
                  background: C.primary + "10",
                  border: `1px solid ${C.primary}28`,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <TrendingUp size={14} color={C.primary} />
                <span style={{ fontSize: 12, color: C.primary }}>
                  Architecture score: <strong>B+</strong> · Refactoring recommended in 3 modules
                </span>
              </div>
            </div>
          </div>

          {/* Row 3: Dependency Graph (full width) */}
          <div style={card}>
            <SectionHeader title="Dependency Graph" action="Open full view →" onAction={() => navigate("/graph")} />
            <div
              style={{
                borderRadius: 8,
                border: `1px solid ${C.border}`,
                overflow: "hidden",
                background: C.bg,
              }}
            >
              <MiniDepGraph />
            </div>
          </div>

          {/* Row 4: File Explorer + Risk Issues */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

            {/* File Explorer */}
            <div style={card}>
              <SectionHeader title="File Explorer" action="Browse all →" />
              <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {fileTree.map((f, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "6px 8px",
                      paddingLeft: 8 + f.depth * 18,
                      borderRadius: 6,
                      cursor: "pointer",
                      fontSize: 12,
                      color: f.type === "folder" ? C.text : C.muted,
                      fontFamily: "monospace",
                      transition: "background 0.1s",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = C.border + "60")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    {f.type === "folder" ? (
                      <ChevronRight size={11} color={C.muted} style={{ transform: f.open ? "rotate(90deg)" : "none" }} />
                    ) : (
                      <FileCode2 size={11} color={C.primary + "80"} />
                    )}
                    {f.name}
                  </div>
                ))}
              </div>
            </div>

            {/* Risk Issues */}
            <div style={card}>
              <SectionHeader title="Risk Issues" action="View all →" />
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {riskIssues.map((issue) => (
                  <div
                    key={issue.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "9px 12px",
                      borderRadius: 8,
                      background: C.bg,
                      border: `1px solid ${C.border}`,
                      gap: 10,
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, color: C.text, fontWeight: 500, marginBottom: 2 }}>
                        {issue.label}
                      </div>
                      <div style={{ fontSize: 11, color: C.muted, fontFamily: "monospace" }}>
                        {issue.file}:{issue.line}
                      </div>
                    </div>
                    <SeverityBadge severity={issue.severity} />
                  </div>
                ))}
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}

// ── Shared style objects ───────────────────────────────────────
const card = {
  background: "#18181B",
  border: "1px solid #27272A",
  borderRadius: 12,
  padding: "18px 20px",
};

const tag = {
  fontSize: 11,
  color: "#3B82F6",
  background: "#3B82F618",
  borderRadius: 5,
  padding: "3px 8px",
  fontWeight: 500,
};

const iconBtn = {
  width: 34,
  height: 34,
  borderRadius: 8,
  border: "1px solid #27272A",
  background: "#09090B",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
  position: "relative",
};
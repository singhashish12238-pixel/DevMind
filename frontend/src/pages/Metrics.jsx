import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, FolderOpen, GitBranch, Bot,
  BarChart3, Settings, Circle, Bell, User,
  Heart, Zap, Shield, TrendingUp, TrendingDown,
  AlertTriangle, CheckCircle, Clock, Cpu, Activity,
} from "lucide-react";
import DevMindLogo from "../components/devmindlogo";
import {
  LineChart, Line, AreaChart, Area,
  BarChart, Bar, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie, Legend,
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
  purple: "#8B5CF6",
  text: "#FAFAFA",
  muted: "#A1A1AA",
};

// ── Nav ────────────────────────────────────────────────────────
const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", route: "/dashboard" },
  { icon: FolderOpen,      label: "Repository", route: "/summary" },
  { icon: GitBranch,       label: "Graph",      route: "/graph" },
  { icon: Bot,             label: "AI Chat",    route: "/chat" },
  { icon: BarChart3,       label: "Metrics",    route: "/metrics" },
  { icon: Settings,        label: "Settings",   route: "/settings" },
];

// ── Mock data ──────────────────────────────────────────────────
const healthHistory = [
  { day: "Mon", score: 84 }, { day: "Tue", score: 87 },
  { day: "Wed", score: 83 }, { day: "Thu", score: 90 },
  { day: "Fri", score: 88 }, { day: "Sat", score: 91 },
  { day: "Sun", score: 93 },
];

const complexityData = [
  { file: "auth.py",     complexity: 18 },
  { file: "queries.py",  complexity: 31 },
  { file: "routes.py",   complexity: 14 },
  { file: "models.py",   complexity: 22 },
  { file: "helpers.py",  complexity: 9  },
  { file: "config.py",   complexity: 6  },
];

const issuesTrend = [
  { week: "W1", critical: 5, warning: 12, info: 20 },
  { week: "W2", critical: 4, warning: 10, info: 18 },
  { week: "W3", critical: 6, warning: 13, info: 15 },
  { week: "W4", critical: 2, warning: 8,  info: 14 },
  { week: "W5", critical: 2, warning: 7,  info: 11 },
];

const radarData = [
  { metric: "Maintainability", value: 82 },
  { metric: "Reliability",     value: 74 },
  { metric: "Security",        value: 68 },
  { metric: "Performance",     value: 90 },
  { metric: "Testability",     value: 61 },
  { metric: "Readability",     value: 85 },
];

const runtimeData = [
  { time: "00:00", cpu: 12, mem: 38 }, { time: "04:00", cpu: 8,  mem: 40 },
  { time: "08:00", cpu: 45, mem: 55 }, { time: "12:00", cpu: 72, mem: 68 },
  { time: "16:00", cpu: 60, mem: 62 }, { time: "20:00", cpu: 33, mem: 50 },
  { time: "Now",   cpu: 28, mem: 47 },
];

const coveragePie = [
  { name: "Covered",   value: 74, color: C.success },
  { name: "Uncovered", value: 26, color: C.border   },
];

const duplicationPie = [
  { name: "Unique",     value: 88, color: C.primary },
  { name: "Duplicated", value: 12, color: C.warning  },
];

// ── Shared styles ──────────────────────────────────────────────
const card = {
  background: C.card,
  border: `1px solid ${C.border}`,
  borderRadius: 16,
  padding: "20px 22px",
  boxShadow: "0 10px 30px rgba(0,0,0,.25)",
};

const iconBtn = {
  width: 34, height: 34, borderRadius: 8,
  border: `1px solid ${C.border}`,
  background: C.bg,
  display: "flex", alignItems: "center", justifyContent: "center",
  cursor: "pointer", position: "relative",
};

const tooltipStyle = {
  contentStyle: {
    background: C.card, border: `1px solid ${C.border}`,
    borderRadius: 8, fontSize: 12, color: C.text,
  },
  labelStyle: { color: C.muted },
};

// ── Sub-components ─────────────────────────────────────────────
function SectionHeader({ title, sub }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{title}</div>
      {sub && <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, sub, color, trend }) {
  const up = trend >= 0;
  return (
    <div
      style={{ ...card, display: "flex", flexDirection: "column", gap: 10 }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = color)}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = C.border)}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: C.muted, textTransform: "uppercase", letterSpacing: "0.06em" }}>
          {label}
        </span>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: color + "18",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Icon size={15} color={color} />
        </div>
      </div>
      <div style={{ fontSize: 30, fontWeight: 700, color: C.text, lineHeight: 1 }}>{value}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
        {up ? <TrendingUp size={11} color={C.success} /> : <TrendingDown size={11} color={C.danger} />}
        <span style={{ fontSize: 11, color: up ? C.success : C.danger, fontWeight: 500 }}>
          {up ? "+" : ""}{trend}%
        </span>
        <span style={{ fontSize: 11, color: C.muted }}>{sub}</span>
      </div>
    </div>
  );
}

function MiniDonut({ data, label, value, color }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <div style={{ position: "relative", width: 110, height: 110 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={34} outerRadius={50}
              dataKey="value" paddingAngle={2} startAngle={90} endAngle={-270}>
              {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          flexDirection: "column",
        }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: C.text }}>{value}</span>
        </div>
      </div>
      <span style={{ fontSize: 12, color: C.muted, fontWeight: 500 }}>{label}</span>
    </div>
  );
}

function ScoreBar({ label, value, color }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
        <span style={{ fontSize: 12, color: C.muted }}>{label}</span>
        <span style={{ fontSize: 12, fontWeight: 600, color: C.text }}>{value}%</span>
      </div>
      <div style={{ height: 6, borderRadius: 99, background: C.border, overflow: "hidden" }}>
        <div style={{
          height: "100%", borderRadius: 99,
          width: `${value}%`,
          background: `linear-gradient(90deg, ${color}, ${color}bb)`,
          transition: "width 0.6s ease",
        }} />
      </div>
    </div>
  );
}

// ── Sidebar ────────────────────────────────────────────────────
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
        <div style={{ fontSize: 10, color: C.muted, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>
          Active Repo
        </div>
        <div style={{ fontSize: 12, fontWeight: 600, color: C.text, fontFamily: "monospace" }}>flask-shop</div>
        <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 4 }}>
          <Circle size={6} fill={C.success} color={C.success} />
          <span style={{ fontSize: 11, color: C.success }}>Analyzed</span>
        </div>
      </div>
    </aside>
  );
}

// ── Main ───────────────────────────────────────────────────────
export default function MetricsPage() {
  const navigate = useNavigate();
  const [range, setRange] = useState("7d");

  return (
    <div style={{
      display: "flex", height: "100vh", width: "100%",
      background: C.bg, color: C.text,
      fontFamily: "'Inter', 'SF Pro Display', system-ui, sans-serif",
      overflow: "hidden",
    }}>
      {/* Radial glow */}
      <div style={{
        position: "fixed", top: -200, left: "50%", transform: "translateX(-50%)",
        width: 700, height: 400,
        background: `radial-gradient(ellipse, ${C.primary}12 0%, transparent 70%)`,
        pointerEvents: "none", zIndex: 0,
      }} />

      <Sidebar navigate={navigate} />

      {/* Main content */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", position: "relative", zIndex: 1 }}>

        {/* Header */}
        <header style={{
          height: 56, borderBottom: `1px solid ${C.border}`,
          display: "flex", alignItems: "center",
          padding: "0 24px", gap: 16,
          background: C.card, flexShrink: 0,
        }}>
          <div>
            <span style={{ fontSize: 14, fontWeight: 600, color: C.text }}>Metrics</span>
            <span style={{ fontSize: 12, color: C.muted, marginLeft: 10 }}>flask-ecommerce-backend</span>
          </div>

          <div style={{ flex: 1 }} />

          {/* Range selector */}
          <div style={{ display: "flex", gap: 4, background: C.bg, borderRadius: 8, padding: 3, border: `1px solid ${C.border}` }}>
            {["24h", "7d", "30d"].map(r => (
              <button key={r} onClick={() => setRange(r)} style={{
                padding: "4px 12px", borderRadius: 6,
                background: range === r ? C.card : "transparent",
                border: range === r ? `1px solid ${C.border}` : "1px solid transparent",
                color: range === r ? C.text : C.muted,
                fontSize: 11, fontWeight: range === r ? 600 : 400,
                cursor: "pointer", transition: "all 0.15s",
              }}>{r}</button>
            ))}
          </div>

          <button style={iconBtn}>
            <Bell size={16} color={C.muted} />
            <span style={{
              position: "absolute", top: 4, right: 4,
              width: 7, height: 7, borderRadius: "50%", background: C.danger,
            }} />
          </button>
          <button style={{ ...iconBtn, background: `linear-gradient(135deg, ${C.primary}, #8B5CF6)` }}>
            <User size={15} color="#fff" />
          </button>
        </header>

        {/* Scrollable content */}
        <main style={{ flex: 1, overflow: "auto", padding: "24px", display: "flex", flexDirection: "column", gap: 20 }}>

          {/* Page title */}
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0, letterSpacing: "-0.02em" }}>Code Metrics</h1>
            <p style={{ fontSize: 12, color: C.muted, margin: "4px 0 0" }}>
              Last analyzed · 2 minutes ago &nbsp;·&nbsp; {range} overview
            </p>
          </div>

          {/* KPI row */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 14 }}>
            <KpiCard icon={Heart}         label="Health Score"   value="91%"  color={C.success} trend={3.2}  sub="vs last week" />
            <KpiCard icon={Shield}        label="Security"       value="B+"   color={C.primary} trend={1.5}  sub="vs last scan" />
            <KpiCard icon={Activity}      label="Complexity Avg" value="16.4" color={C.warning} trend={-2.1} sub="cyclomatic" />
            <KpiCard icon={CheckCircle}   label="Test Coverage"  value="74%"  color={C.purple}  trend={4.8}  sub="vs last week" />
            <KpiCard icon={Clock}         label="Tech Debt"      value="3.2h" color={C.danger}  trend={-8.3} sub="vs last week" />
          </div>

          {/* Row 2: Health trend + Radar */}
          <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16 }}>

            {/* Health trend */}
            <div style={card}>
              <SectionHeader title="Health Score Trend" sub="7-day rolling score" />
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={healthHistory}>
                  <defs>
                    <linearGradient id="healthGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={C.success} stopOpacity={0.25} />
                      <stop offset="95%" stopColor={C.success} stopOpacity={0}    />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={C.border} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[75, 100]} tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip {...tooltipStyle} formatter={(v) => [`${v}%`, "Health"]} />
                  <Area type="monotone" dataKey="score" stroke={C.success} strokeWidth={2}
                    fill="url(#healthGrad)" dot={{ fill: C.success, r: 3 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Radar */}
            <div style={card}>
              <SectionHeader title="Quality Dimensions" sub="0 – 100 scale" />
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke={C.border} />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: C.muted, fontSize: 10 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar dataKey="value" stroke={C.primary} fill={C.primary} fillOpacity={0.18} strokeWidth={1.5} />
                  <Tooltip {...tooltipStyle} formatter={(v) => [`${v}`, "Score"]} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Row 3: Complexity bars + Issues trend */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 16 }}>

            {/* Complexity per file */}
            <div style={card}>
              <SectionHeader title="Cyclomatic Complexity" sub="Per file — threshold: 20" />
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={complexityData} layout="vertical" barSize={10}>
                  <CartesianGrid stroke={C.border} strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="file" tick={{ fill: C.muted, fontSize: 11, fontFamily: "monospace" }}
                    axisLine={false} tickLine={false} width={90} />
                  <Tooltip {...tooltipStyle} formatter={(v) => [v, "Complexity"]} />
                  <Bar dataKey="complexity" radius={[0, 4, 4, 0]}>
                    {complexityData.map((entry, i) => (
                      <Cell key={i} fill={entry.complexity > 20 ? C.danger : entry.complexity > 14 ? C.warning : C.primary} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Issues trend */}
            <div style={card}>
              <SectionHeader title="Issues Over Time" sub="By severity, last 5 weeks" />
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={issuesTrend}>
                  <CartesianGrid stroke={C.border} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="week" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip {...tooltipStyle} />
                  <Legend iconType="circle" iconSize={7}
                    formatter={(v) => <span style={{ color: C.muted, fontSize: 11 }}>{v}</span>} />
                  <Line type="monotone" dataKey="critical" stroke={C.danger}  strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="warning"  stroke={C.warning} strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="info"     stroke={C.muted}   strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Row 4: Runtime CPU/Mem + Coverage + Duplication + Quality bars */}
          <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16 }}>

            {/* Runtime */}
            <div style={card}>
              <SectionHeader title="Runtime Usage" sub="CPU & memory — today" />
              <ResponsiveContainer width="100%" height={190}>
                <AreaChart data={runtimeData}>
                  <defs>
                    <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={C.primary} stopOpacity={0.2} />
                      <stop offset="95%" stopColor={C.primary} stopOpacity={0}   />
                    </linearGradient>
                    <linearGradient id="memGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={C.purple} stopOpacity={0.2} />
                      <stop offset="95%" stopColor={C.purple} stopOpacity={0}   />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={C.border} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="time" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
                  <Tooltip {...tooltipStyle} formatter={(v) => [`${v}%`]} />
                  <Legend iconType="circle" iconSize={7}
                    formatter={(v) => <span style={{ color: C.muted, fontSize: 11, textTransform: "uppercase" }}>{v}</span>} />
                  <Area type="monotone" dataKey="cpu" stroke={C.primary} fill="url(#cpuGrad)" strokeWidth={2} />
                  <Area type="monotone" dataKey="mem" stroke={C.purple}  fill="url(#memGrad)"  strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Coverage + Duplication donuts + quality bars */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

              {/* Donuts */}
              <div style={{ ...card, display: "flex", justifyContent: "space-around", alignItems: "center" }}>
                <MiniDonut data={coveragePie}    label="Test Coverage"  value="74%" color={C.success} />
                <div style={{ width: 1, height: 60, background: C.border }} />
                <MiniDonut data={duplicationPie} label="Code Unique"    value="88%" color={C.primary} />
              </div>

              {/* Quality score bars */}
              <div style={card}>
                <SectionHeader title="Quality Breakdown" />
                <ScoreBar label="Maintainability" value={82} color={C.success} />
                <ScoreBar label="Security"        value={68} color={C.danger}  />
                <ScoreBar label="Testability"     value={61} color={C.warning} />
                <ScoreBar label="Readability"     value={85} color={C.primary} />
              </div>
            </div>
          </div>

          {/* Bottom spacer */}
          <div style={{ height: 8 }} />
        </main>
      </div>

      <style>{`
        * { box-sizing: border-box; margin: 0; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #09090B; }
        ::-webkit-scrollbar-thumb { background: #27272A; border-radius: 3px; }
      `}</style>
    </div>
  );
}
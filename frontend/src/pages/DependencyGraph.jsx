import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  GitBranch, LayoutDashboard, FolderOpen, Bot,
  BarChart3, Settings, ZoomIn, ZoomOut, Maximize2,
  AlertTriangle, Circle, FileCode2, X, ChevronRight,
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

// ── Mock dependency data (flask-ecommerce-backend) ─────────────
const nodes = [
  { id: "app",      label: "app.py",           group: "root",    x: 360, y: 160, risk: null },
  { id: "config",   label: "config.py",         group: "config",  x: 580, y: 80,  risk: "danger" },
  { id: "auth",     label: "routes/auth.py",    group: "routes",  x: 160, y: 80,  risk: "warning" },
  { id: "products", label: "routes/products.py",group: "routes",  x: 360, y: 60,  risk: null },
  { id: "orders",   label: "routes/orders.py",  group: "routes",  x: 580, y: 200, risk: null },
  { id: "user",     label: "models/user.py",    group: "models",  x: 100, y: 240, risk: "warning" },
  { id: "product",  label: "models/product.py", group: "models",  x: 280, y: 300, risk: null },
  { id: "order",    label: "models/order.py",   group: "models",  x: 480, y: 320, risk: null },
  { id: "db",       label: "db/queries.py",     group: "db",      x: 660, y: 300, risk: "danger" },
  { id: "helpers",  label: "utils/helpers.py",  group: "utils",   x: 180, y: 360, risk: "muted" },
  { id: "jwt",      label: "utils/jwt.py",      group: "utils",   x: 60,  y: 360, risk: null },
];

const edges = [
  { from: "app",      to: "auth" },
  { from: "app",      to: "products" },
  { from: "app",      to: "orders" },
  { from: "app",      to: "config" },
  { from: "auth",     to: "user" },
  { from: "auth",     to: "jwt" },
  { from: "products", to: "product" },
  { from: "orders",   to: "order" },
  { from: "orders",   to: "db" },
  { from: "user",     to: "helpers" },
  { from: "product",  to: "db" },
  { from: "config",   to: "db" },
];

const groupColors = {
  root:   C.primary,
  config: C.danger,
  routes: C.purple,
  models: C.success,
  db:     C.warning,
  utils:  C.muted,
};

const riskMeta = {
  danger:  { color: C.danger,  label: "Critical" },
  warning: { color: C.warning, label: "Warning" },
  muted:   { color: C.muted,   label: "Info" },
};

const nodeMap = Object.fromEntries(nodes.map(n => [n.id, n]));

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", route: "/dashboard" },
  { icon: FolderOpen,      label: "Repository", route: null },
  { icon: GitBranch,       label: "Graph",       route: "/graph" },
  { icon: Bot,             label: "AI Chat",     route: "/chat" },
  { icon: BarChart3,       label: "Metrics",    route: "/metrics" },
  { icon: Settings,        label: "Settings",   route: "/settings" },
];

// ── Sidebar ────────────────────────────────────────────────────
function Sidebar({ navigate }) {
  return (
    <aside style={{
      width: 220, minWidth: 220,
      background: C.card,
      borderRight: `1px solid ${C.border}`,
      display: "flex", flexDirection: "column",
      zIndex: 10,
    }}>
      <div
        onClick={() => navigate("/")}
        style={{
          padding: "20px 20px 16px",
          borderBottom: `1px solid ${C.border}`,
          display: "flex", alignItems: "center", gap: 10,
          cursor: "pointer",
        }}
      >
        <DevMindLogo size={30} />
        <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: "-0.02em" }}>DevMind</span>
      </div>

      <nav style={{ flex: 1, padding: "12px 10px" }}>
        {navItems.map(({ icon: Icon, label, route }) => {
          const { pathname } = useLocation(); const isActive = route === pathname;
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
              }}
            >
              <Icon size={16} />{label}
            </button>
          );
        })}
      </nav>

      {/* Repo pill */}
      <div style={{
        margin: "0 10px 16px", padding: "10px 12px",
        borderRadius: 8, border: `1px solid ${C.border}`,
        background: C.bg,
      }}>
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
  );
}

// ── Node detail panel ─────────────────────────────────────────
function DetailPanel({ node, onClose }) {
  if (!node) return null;

  const incoming = edges.filter(e => e.to === node.id).map(e => nodeMap[e.from]);
  const outgoing = edges.filter(e => e.from === node.id).map(e => nodeMap[e.to]);
  const color = groupColors[node.group];

  return (
    <div style={{
      width: 260, minWidth: 260,
      background: C.card,
      borderLeft: `1px solid ${C.border}`,
      display: "flex", flexDirection: "column",
      overflow: "hidden",
    }}>
      {/* Header */}
      <div style={{
        padding: "14px 16px",
        borderBottom: `1px solid ${C.border}`,
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{
            width: 8, height: 8, borderRadius: "50%",
            background: color, flexShrink: 0,
          }} />
          <span style={{ fontSize: 12, fontWeight: 600, color: C.text, fontFamily: "monospace" }}>
            {node.label}
          </span>
        </div>
        <button onClick={onClose} style={{
          background: "none", border: "none", cursor: "pointer",
          color: C.muted, display: "flex", padding: 2,
        }}>
          <X size={14} />
        </button>
      </div>

      <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 16, overflowY: "auto" }}>
        {/* Group badge */}
        <div style={{ display: "flex", gap: 8 }}>
          <span style={{
            fontSize: 11, fontWeight: 600,
            color, background: color + "18",
            borderRadius: 5, padding: "2px 8px",
            textTransform: "capitalize",
          }}>
            {node.group}
          </span>
          {node.risk && (
            <span style={{
              fontSize: 11, fontWeight: 600,
              color: riskMeta[node.risk].color,
              background: riskMeta[node.risk].color + "18",
              borderRadius: 5, padding: "2px 8px",
            }}>
              {riskMeta[node.risk].label}
            </span>
          )}
        </div>

        {/* Risk detail */}
        {node.risk && (
          <div style={{
            padding: "10px 12px", borderRadius: 8,
            background: riskMeta[node.risk].color + "10",
            border: `1px solid ${riskMeta[node.risk].color}30`,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
              <AlertTriangle size={12} color={riskMeta[node.risk].color} />
              <span style={{ fontSize: 11, fontWeight: 600, color: riskMeta[node.risk].color }}>
                Risk Detected
              </span>
            </div>
            <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.5 }}>
              {node.id === "config"  && "Hardcoded SECRET_KEY on line 12."}
              {node.id === "auth"    && "Missing rate limiting on auth routes (line 34)."}
              {node.id === "user"    && "Circular import with models/order.py (line 5)."}
              {node.id === "db"      && "SQL injection risk in raw query (line 89)."}
              {node.id === "helpers" && "Dead code block detected (line 201)."}
            </div>
          </div>
        )}

        {/* Connections */}
        {incoming.length > 0 && (
          <div>
            <div style={{ fontSize: 10, color: C.muted, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}>
              Imported by
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {incoming.map(n => (
                <div key={n.id} style={{
                  display: "flex", alignItems: "center", gap: 6,
                  padding: "5px 8px", borderRadius: 6,
                  background: C.bg, border: `1px solid ${C.border}`,
                }}>
                  <ChevronRight size={10} color={C.muted} />
                  <span style={{ fontSize: 11, color: C.muted, fontFamily: "monospace" }}>{n.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {outgoing.length > 0 && (
          <div>
            <div style={{ fontSize: 10, color: C.muted, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}>
              Imports
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {outgoing.map(n => (
                <div key={n.id} style={{
                  display: "flex", alignItems: "center", gap: 6,
                  padding: "5px 8px", borderRadius: 6,
                  background: C.bg, border: `1px solid ${C.border}`,
                }}>
                  <ChevronRight size={10} color={C.primary} />
                  <span style={{ fontSize: 11, color: C.muted, fontFamily: "monospace" }}>{n.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {[
            { label: "Imports", value: outgoing.length },
            { label: "Imported by", value: incoming.length },
          ].map(({ label, value }) => (
            <div key={label} style={{
              padding: "10px 12px", borderRadius: 8,
              background: C.bg, border: `1px solid ${C.border}`,
              textAlign: "center",
            }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: C.text }}>{value}</div>
              <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Main graph canvas ─────────────────────────────────────────
function GraphCanvas({ selectedId, onSelect }) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 40, y: 40 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState(null);
  const svgRef = useRef();

  const W = 760, H = 500;

  const handleZoomIn  = () => setZoom(z => Math.min(z + 0.15, 2.5));
  const handleZoomOut = () => setZoom(z => Math.max(z - 0.15, 0.4));
  const handleReset   = () => { setZoom(1); setPan({ x: 40, y: 40 }); };

  const onMouseDown = useCallback((e) => {
    if (e.target.closest(".graph-node")) return;
    setDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  }, [pan]);

  const onMouseMove = useCallback((e) => {
    if (!dragging) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  }, [dragging, dragStart]);

  const onMouseUp = useCallback(() => setDragging(false), []);

  const onWheel = useCallback((e) => {
    e.preventDefault();
    setZoom(z => Math.min(Math.max(z - e.deltaY * 0.001, 0.4), 2.5));
  }, []);

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [onWheel]);

  return (
    <div style={{ flex: 1, position: "relative", overflow: "hidden", background: C.bg }}>
      {/* Zoom controls */}
      <div style={{
        position: "absolute", top: 16, right: 16, zIndex: 10,
        display: "flex", flexDirection: "column", gap: 4,
      }}>
        {[
          { icon: ZoomIn,    action: handleZoomIn,  title: "Zoom in" },
          { icon: ZoomOut,   action: handleZoomOut, title: "Zoom out" },
          { icon: Maximize2, action: handleReset,   title: "Reset" },
        ].map(({ icon: Icon, action, title }) => (
          <button key={title} onClick={action} title={title} style={{
            width: 32, height: 32, borderRadius: 7,
            background: C.card, border: `1px solid ${C.border}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", color: C.muted,
            transition: "border-color 0.15s",
          }}
            onMouseEnter={e => e.currentTarget.style.borderColor = C.primary}
            onMouseLeave={e => e.currentTarget.style.borderColor = C.border}
          >
            <Icon size={14} />
          </button>
        ))}
      </div>

      {/* Zoom label */}
      <div style={{
        position: "absolute", bottom: 16, right: 16, zIndex: 10,
        fontSize: 11, color: C.muted,
        background: C.card, border: `1px solid ${C.border}`,
        borderRadius: 6, padding: "3px 8px",
      }}>
        {Math.round(zoom * 100)}%
      </div>

      {/* Legend */}
      <div style={{
        position: "absolute", bottom: 16, left: 16, zIndex: 10,
        background: C.card, border: `1px solid ${C.border}`,
        borderRadius: 8, padding: "10px 14px",
        display: "flex", flexDirection: "column", gap: 6,
      }}>
        <div style={{ fontSize: 10, color: C.muted, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 2 }}>
          Groups
        </div>
        {Object.entries(groupColors).map(([group, color]) => (
          <div key={group} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />
            <span style={{ fontSize: 11, color: C.muted, textTransform: "capitalize" }}>{group}</span>
          </div>
        ))}
      </div>

      {/* SVG Canvas */}
      <svg
        ref={svgRef}
        width="100%" height="100%"
        style={{ cursor: dragging ? "grabbing" : "grab", display: "block" }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
      >
        <defs>
          <marker id="arrowhead" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill={C.border} />
          </marker>
          <marker id="arrowhead-active" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill={C.primary} />
          </marker>
          {/* Grid pattern */}
          <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke={C.border} strokeWidth="0.4" opacity="0.5" />
          </pattern>
        </defs>

        {/* Grid bg */}
        <rect width="100%" height="100%" fill="url(#grid)" />

        <g transform={`translate(${pan.x},${pan.y}) scale(${zoom})`}>
          {/* Edges */}
          {edges.map((e, i) => {
            const a = nodeMap[e.from], b = nodeMap[e.to];
            const isActive = selectedId && (e.from === selectedId || e.to === selectedId);
            const dx = b.x - a.x, dy = b.y - a.y;
            const len = Math.sqrt(dx * dx + dy * dy);
            const nx = dx / len, ny = dy / len;
            const nodeR = 42;
            const x1 = a.x + nx * nodeR, y1 = a.y + ny * nodeR;
            const x2 = b.x - nx * (nodeR + 6), y2 = b.y - ny * (nodeR + 6);
            return (
              <line key={i}
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke={isActive ? C.primary : C.border}
                strokeWidth={isActive ? 1.8 : 1.2}
                strokeOpacity={isActive ? 1 : 0.6}
                markerEnd={isActive ? "url(#arrowhead-active)" : "url(#arrowhead)"}
                style={{ transition: "stroke 0.2s, stroke-width 0.2s" }}
              />
            );
          })}

          {/* Nodes */}
          {nodes.map(n => {
            const color = groupColors[n.group];
            const isSelected = selectedId === n.id;
            const isConnected = selectedId && edges.some(
              e => (e.from === selectedId && e.to === n.id) ||
                   (e.to === selectedId && e.from === n.id)
            );
            const dimmed = selectedId && !isSelected && !isConnected;

            return (
              <g key={n.id} className="graph-node"
                onClick={() => onSelect(isSelected ? null : n.id)}
                style={{ cursor: "pointer" }}
                opacity={dimmed ? 0.25 : 1}
              >
                {/* Glow ring when selected */}
                {isSelected && (
                  <circle cx={n.x} cy={n.y} r={44}
                    fill="none" stroke={color} strokeWidth={2} opacity={0.35}
                  />
                )}
                {/* Node body */}
                <rect
                  x={n.x - 42} y={n.y - 18}
                  width={84} height={36} rx={8}
                  fill={isSelected ? color + "22" : C.card}
                  stroke={isSelected ? color : isConnected ? color + "80" : C.border}
                  strokeWidth={isSelected ? 2 : 1.2}
                  style={{ transition: "all 0.2s" }}
                />
                {/* File icon */}
                <foreignObject x={n.x - 38} y={n.y - 10} width={16} height={16}>
                  <FileCode2 size={11} color={color} />
                </foreignObject>
                {/* Label */}
                <text
                  x={n.x - 20} y={n.y + 5}
                  fill={isSelected ? color : C.text}
                  fontSize={9.5} fontFamily="monospace"
                  style={{ transition: "fill 0.2s", pointerEvents: "none" }}
                >
                  {n.label.length > 14 ? n.label.slice(0, 13) + "…" : n.label}
                </text>
                {/* Risk dot */}
                {n.risk && (
                  <circle
                    cx={n.x + 38} cy={n.y - 14} r={4}
                    fill={riskMeta[n.risk].color}
                    stroke={C.card} strokeWidth={1.5}
                  />
                )}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────
export default function DependencyGraph() {
  const navigate = useNavigate();
  
  const [selectedId, setSelectedId] = useState(null);

  const selectedNode = selectedId ? nodeMap[selectedId] : null;

  return (
    <div style={{
      display: "flex", height: "100vh", width: "100%",
      background: C.bg, color: C.text,
      fontFamily: "'Inter', system-ui, sans-serif",
      overflow: "hidden",
    }}>
      <Sidebar navigate={navigate} />

      {/* Main area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* Header */}
        <header style={{
          height: 56, borderBottom: `1px solid ${C.border}`,
          display: "flex", alignItems: "center",
          padding: "0 24px", gap: 16,
          background: C.card, flexShrink: 0,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <GitBranch size={15} color={C.primary} />
            <span style={{ fontSize: 14, fontWeight: 600 }}>Dependency Graph</span>
            <span style={{
              fontSize: 10, color: C.muted,
              background: C.border, borderRadius: 4,
              padding: "1px 7px", fontFamily: "monospace",
            }}>flask-ecommerce-backend</span>
          </div>

          <div style={{ flex: 1 }} />

          {/* Stats row */}
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {[
              { label: "Files", value: nodes.length, color: C.primary },
              { label: "Edges", value: edges.length, color: C.purple },
              { label: "Issues", value: nodes.filter(n => n.risk === "danger").length, color: C.danger },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ textAlign: "center" }}>
                <div style={{ fontSize: 15, fontWeight: 700, color, lineHeight: 1 }}>{value}</div>
                <div style={{ fontSize: 10, color: C.muted }}>{label}</div>
              </div>
            ))}
          </div>
        </header>

        {/* Canvas + detail panel */}
        <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
          <GraphCanvas selectedId={selectedId} onSelect={setSelectedId} />
          {selectedNode && (
            <DetailPanel node={selectedNode} onClose={() => setSelectedId(null)} />
          )}
        </div>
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
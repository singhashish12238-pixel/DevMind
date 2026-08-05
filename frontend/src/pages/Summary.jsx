import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, FolderOpen, GitBranch, Bot,
  BarChart3, Settings, Circle, FileCode2,
  ChevronRight, ChevronDown, AlertTriangle,
  Sparkles, Package, Zap, GitMerge, Hash,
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
  { icon: GitBranch,       label: "Graph",       route: "/graph" },
  { icon: Bot,             label: "AI Chat",     route: "/chat" },
  { icon: BarChart3,       label: "Metrics",    route: "/metrics" },
  { icon: Settings,        label: "Settings",   route: "/settings" },
];

const fileTree = [
  { id: "app",      name: "app.py",       type: "file",   depth: 0, parent: null },
  { id: "config",   name: "config.py",    type: "file",   depth: 0, parent: null },
  { id: "models",   name: "models/",      type: "folder", depth: 0, parent: null },
  { id: "user",     name: "user.py",      type: "file",   depth: 1, parent: "models" },
  { id: "product",  name: "product.py",   type: "file",   depth: 1, parent: "models" },
  { id: "order",    name: "order.py",     type: "file",   depth: 1, parent: "models" },
  { id: "routes",   name: "routes/",      type: "folder", depth: 0, parent: null },
  { id: "auth",     name: "auth.py",      type: "file",   depth: 1, parent: "routes" },
  { id: "products", name: "products.py",  type: "file",   depth: 1, parent: "routes" },
  { id: "orders",   name: "orders.py",    type: "file",   depth: 1, parent: "routes" },
  { id: "db",       name: "db/",          type: "folder", depth: 0, parent: null },
  { id: "queries",  name: "queries.py",   type: "file",   depth: 1, parent: "db" },
  { id: "utils",    name: "utils/",       type: "folder", depth: 0, parent: null },
  { id: "jwt",      name: "jwt.py",       type: "file",   depth: 1, parent: "utils" },
  { id: "helpers",  name: "helpers.py",   type: "file",   depth: 1, parent: "utils" },
];

const fileSummaries = {
  app: {
    path: "app.py", language: "Python", lines: 84, risk: null,
    purpose: "Application factory — creates and configures the Flask app instance, registers all route blueprints, initialises SQLAlchemy and JWT extensions.",
    functions: [
      { name: "create_app()", desc: "Factory function. Instantiates Flask, loads config, registers blueprints, returns app." },
      { name: "register_extensions(app)", desc: "Binds db, jwt, and migrate to the app instance." },
    ],
    imports: ["flask", "config", "routes.auth", "routes.products", "routes.orders"],
    classes: [],
    tags: ["Entry point", "Factory pattern", "Blueprint registration"],
  },
  config: {
    path: "config.py", language: "Python", lines: 18, risk: "danger",
    riskNote: "SECRET_KEY is hardcoded on line 12. Move to environment variable before deployment.",
    purpose: "Holds the Config class with application-level settings: secret key, database URI, JWT expiry, and debug flag.",
    functions: [],
    imports: ["os"],
    classes: [{ name: "Config", desc: "Base config class. Attributes: SECRET_KEY, SQLALCHEMY_DATABASE_URI, JWT_EXPIRY, DEBUG." }],
    tags: ["Configuration", "⚠️ Hardcoded secret"],
  },
  user: {
    path: "models/user.py", language: "Python", lines: 52, risk: "warning",
    riskNote: "Circular import with models/order.py on line 5. Can cause ImportError at runtime.",
    purpose: "SQLAlchemy ORM model for the User entity. Handles password hashing and defines the relationship to orders.",
    functions: [
      { name: "set_password(password)", desc: "Hashes and stores the password using bcrypt." },
      { name: "check_password(password)", desc: "Verifies a plaintext password against the stored hash." },
    ],
    imports: ["db", "bcrypt", "models.order"],
    classes: [{ name: "User", desc: "ORM model. Columns: id, email, password_hash, created_at. Relationship: orders (one-to-many)." }],
    tags: ["ORM Model", "Auth", "⚠️ Circular import"],
  },
  product: {
    path: "models/product.py", language: "Python", lines: 38, risk: null,
    purpose: "SQLAlchemy ORM model for the Product entity. Represents store inventory items.",
    functions: [],
    imports: ["db"],
    classes: [{ name: "Product", desc: "ORM model. Columns: id, name, description, price, stock, created_at." }],
    tags: ["ORM Model", "Inventory"],
  },
  order: {
    path: "models/order.py", language: "Python", lines: 44, risk: null,
    purpose: "SQLAlchemy ORM model for the Order entity. Records purchase transactions and links users to products.",
    functions: [],
    imports: ["db", "models.user"],
    classes: [{ name: "Order", desc: "ORM model. Columns: id, user_id, total, status, created_at. Relationship: user (many-to-one)." }],
    tags: ["ORM Model", "Transactions"],
  },
  auth: {
    path: "routes/auth.py", language: "Python", lines: 76, risk: "warning",
    riskNote: "No rate limiting on POST /auth/login (line 34). Vulnerable to brute-force attacks.",
    purpose: "Blueprint handling authentication routes: user registration, login, and token refresh.",
    functions: [
      { name: "register()", desc: "POST /auth/register — validates input, creates User, returns 201." },
      { name: "login()", desc: "POST /auth/login — verifies credentials, issues JWT access token." },
      { name: "refresh()", desc: "POST /auth/refresh — issues a new access token from a valid refresh token." },
    ],
    imports: ["flask", "models.user", "utils.jwt"],
    classes: [],
    tags: ["Blueprint", "Auth routes", "⚠️ No rate limiting"],
  },
  products: {
    path: "routes/products.py", language: "Python", lines: 58, risk: null,
    purpose: "Blueprint exposing CRUD endpoints for product management. Requires JWT authentication on write operations.",
    functions: [
      { name: "get_products()", desc: "GET /products — returns paginated product list." },
      { name: "get_product(id)", desc: "GET /products/<id> — returns single product or 404." },
      { name: "create_product()", desc: "POST /products — creates product, requires admin JWT." },
    ],
    imports: ["flask", "models.product", "utils.jwt"],
    classes: [],
    tags: ["Blueprint", "CRUD", "JWT protected"],
  },
  orders: {
    path: "routes/orders.py", language: "Python", lines: 64, risk: null,
    purpose: "Blueprint for order lifecycle management: creation, status updates, and retrieval.",
    functions: [
      { name: "create_order()", desc: "POST /orders — validates cart, creates Order record, persists via db/queries.py." },
      { name: "get_orders()", desc: "GET /orders — returns all orders for the authenticated user." },
      { name: "update_status(id)", desc: "PATCH /orders/<id> — updates order status (admin only)." },
    ],
    imports: ["flask", "models.order", "db.queries", "config"],
    classes: [],
    tags: ["Blueprint", "Orders", "JWT protected"],
  },
  queries: {
    path: "db/queries.py", language: "Python", lines: 112, risk: "danger",
    riskNote: "SQL injection risk on line 89 — query built via string formatting instead of parameterised inputs.",
    purpose: "Raw SQL helper functions for complex queries that bypass the ORM, used by orders and products routes.",
    functions: [
      { name: "insert_order_items(order_id, items)", desc: "Bulk-inserts order line items. ⚠️ Uses string formatting on line 89." },
      { name: "get_order_summary(user_id)", desc: "Returns aggregated order stats for a user." },
      { name: "search_products(query)", desc: "Full-text product search using ILIKE." },
    ],
    imports: ["db", "sqlalchemy"],
    classes: [],
    tags: ["Raw SQL", "⚠️ SQL injection risk", "Performance"],
  },
  jwt: {
    path: "utils/jwt.py", language: "Python", lines: 46, risk: null,
    purpose: "JWT utility module. Generates and validates access tokens, provides the @jwt_required decorator.",
    functions: [
      { name: "generate_token(user_id)", desc: "Creates a signed HS256 JWT with expiry from config." },
      { name: "verify_token(token)", desc: "Decodes and validates a JWT, raises on expiry or invalid signature." },
      { name: "jwt_required(fn)", desc: "Decorator that protects routes by validating the Authorization header." },
    ],
    imports: ["jwt", "config", "functools"],
    classes: [],
    tags: ["Auth utility", "Decorator", "Token management"],
  },
  helpers: {
    path: "utils/helpers.py", language: "Python", lines: 210, risk: "muted",
    riskNote: "Dead code block detected on line 201. Safe to remove.",
    purpose: "General-purpose utility functions shared across routes and models.",
    functions: [
      { name: "paginate(query, page, per_page)", desc: "Wraps a SQLAlchemy query with offset/limit pagination." },
      { name: "validate_email(email)", desc: "Regex-based email format validator." },
      { name: "format_response(data, status)", desc: "Standardises JSON API response structure." },
    ],
    imports: ["re", "flask"],
    classes: [],
    tags: ["Utilities", "⚠️ Dead code"],
  },
};

const riskColors = {
  danger:  { color: C.danger,  label: "Critical", bg: C.danger  + "12" },
  warning: { color: C.warning, label: "Warning",  bg: C.warning + "12" },
  muted:   { color: C.muted,   label: "Info",     bg: C.muted   + "12" },
};

function Sidebar({ navigate }) {
  const { pathname } = useLocation();
  return (
    <aside style={{ width: 220, minWidth: 220, background: C.card, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", zIndex: 10 }}>
      <div onClick={() => navigate("/")} style={{ padding: "20px 20px 16px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
        <DevMindLogo size={30} />
        <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: "-0.02em" }}>DevMind</span>
      </div>
      <nav style={{ flex: 1, padding: "12px 10px" }}>
        {navItems.map(({ icon: Icon, label, route }) => {
          const isActive = route === pathname;
          return (
            <button key={label} onClick={() => { if (route) navigate(route); }} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 12px", borderRadius: 8, background: isActive ? C.primary + "18" : "transparent", border: "none", color: isActive ? C.primary : C.muted, fontWeight: isActive ? 600 : 400, fontSize: 13, cursor: "pointer", textAlign: "left", marginBottom: 2, transition: "all 0.15s" }}>
              <Icon size={16} />{label}
            </button>
          );
        })}
      </nav>
      <div style={{ margin: "0 10px 16px", padding: "10px 12px", borderRadius: 8, border: `1px solid ${C.border}`, background: C.bg }}>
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

function FilePanel({ selectedId, onSelect }) {
  const [openFolders, setOpenFolders] = useState({ models: true, routes: true, db: true, utils: true });
  const toggleFolder = (id) => setOpenFolders(f => ({ ...f, [id]: !f[id] }));
  const visibleItems = fileTree.filter(item => !item.parent || openFolders[item.parent]);

  return (
    <div style={{ width: 240, minWidth: 240, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", background: C.bg, overflow: "hidden" }}>
      <div style={{ padding: "12px 16px", borderBottom: `1px solid ${C.border}`, fontSize: 11, color: C.muted, fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase" }}>
        Files · {fileTree.filter(f => f.type === "file").length}
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "6px 8px" }}>
        {visibleItems.map(item => {
          const isSelected = selectedId === item.id;
          const hasRisk = fileSummaries[item.id]?.risk;

          if (item.type === "folder") {
            return (
              <div key={item.id} onClick={() => toggleFolder(item.id)}
                style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 8px", paddingLeft: 8 + item.depth * 16, borderRadius: 6, cursor: "pointer", fontSize: 12, color: C.text, fontFamily: "monospace", fontWeight: 600 }}
                onMouseEnter={e => e.currentTarget.style.background = C.border + "50"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >
                {openFolders[item.id] ? <ChevronDown size={11} color={C.muted} /> : <ChevronRight size={11} color={C.muted} />}
                {item.name}
              </div>
            );
          }

          return (
            <div key={item.id} onClick={() => onSelect(item.id)}
              style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, padding: "6px 8px", paddingLeft: 8 + item.depth * 16, borderRadius: 6, cursor: "pointer", fontSize: 12, fontFamily: "monospace", color: isSelected ? C.primary : C.muted, background: isSelected ? C.primary + "12" : "transparent", border: `1px solid ${isSelected ? C.primary + "30" : "transparent"}`, transition: "all 0.15s" }}
              onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = C.border + "50"; }}
              onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = "transparent"; }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <FileCode2 size={11} color={isSelected ? C.primary : C.primary + "60"} />
                {item.name}
              </div>
              {hasRisk && <div style={{ width: 6, height: 6, borderRadius: "50%", flexShrink: 0, background: riskColors[hasRisk].color }} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SummaryPanel({ fileId }) {
  if (!fileId) {
    return (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
        <FileCode2 size={36} color={C.border} />
        <div style={{ fontSize: 14, color: C.muted }}>Select a file to view its summary</div>
        <div style={{ fontSize: 12, color: C.border }}>Click any file in the explorer on the left</div>
      </div>
    );
  }

  const s = fileSummaries[fileId];
  if (!s) return null;

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "24px" }}>
      {/* File header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: C.primary + "18", border: `1px solid ${C.primary}30`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <FileCode2 size={17} color={C.primary} />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: C.text, fontFamily: "monospace" }}>{s.path}</div>
            <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{s.language} · {s.lines} lines</div>
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
          {s.tags.map(t => (
            <span key={t} style={{ fontSize: 11, fontWeight: 500, color: t.startsWith("⚠️") ? C.warning : C.primary, background: t.startsWith("⚠️") ? C.warning + "12" : C.primary + "12", borderRadius: 5, padding: "2px 8px" }}>{t}</span>
          ))}
        </div>
        {s.risk && (
          <div style={{ padding: "10px 14px", borderRadius: 8, background: riskColors[s.risk].bg, border: `1px solid ${riskColors[s.risk].color}30`, display: "flex", alignItems: "flex-start", gap: 8 }}>
            <AlertTriangle size={13} color={riskColors[s.risk].color} style={{ marginTop: 1, flexShrink: 0 }} />
            <div>
              <span style={{ fontSize: 11, fontWeight: 600, color: riskColors[s.risk].color }}>{riskColors[s.risk].label}</span>
              <span style={{ fontSize: 11, color: C.muted, marginLeft: 6 }}>{s.riskNote}</span>
            </div>
          </div>
        )}
      </div>

      {/* AI Summary */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: C.muted, fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 10 }}>
          <Sparkles size={11} color={C.purple} /> AI Summary
        </div>
        <div style={{ padding: "14px 16px", borderRadius: 10, background: C.card, border: `1px solid ${C.border}`, fontSize: 13, color: C.muted, lineHeight: 1.75 }}>
          {s.purpose}
        </div>
      </div>

      {/* Functions + Classes */}
      <div style={{ display: "grid", gridTemplateColumns: s.classes.length > 0 ? "1fr 1fr" : "1fr", gap: 16, marginBottom: 20 }}>
        {s.functions.length > 0 && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: C.muted, fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 10 }}>
              <Zap size={11} color={C.warning} /> Functions · {s.functions.length}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {s.functions.map(fn => (
                <div key={fn.name} style={{ padding: "10px 12px", borderRadius: 8, background: C.card, border: `1px solid ${C.border}` }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.primary, fontFamily: "monospace", marginBottom: 4 }}>{fn.name}</div>
                  <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.6 }}>{fn.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}
        {s.classes.length > 0 && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: C.muted, fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 10 }}>
              <Package size={11} color={C.purple} /> Classes · {s.classes.length}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {s.classes.map(cls => (
                <div key={cls.name} style={{ padding: "10px 12px", borderRadius: 8, background: C.card, border: `1px solid ${C.border}` }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.purple, fontFamily: "monospace", marginBottom: 4 }}>{cls.name}</div>
                  <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.6 }}>{cls.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Imports */}
      {s.imports.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: C.muted, fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 10 }}>
            <GitMerge size={11} color={C.success} /> Imports · {s.imports.length}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {s.imports.map(imp => (
              <span key={imp} style={{ fontSize: 11, color: C.muted, background: C.card, border: `1px solid ${C.border}`, borderRadius: 5, padding: "3px 9px", fontFamily: "monospace" }}>{imp}</span>
            ))}
          </div>
        </div>
      )}

      {/* Stats footer */}
      <div style={{ display: "flex", gap: 10 }}>
        {[
          { icon: Hash,     label: "Lines",     value: s.lines },
          { icon: Zap,      label: "Functions", value: s.functions.length },
          { icon: Package,  label: "Classes",   value: s.classes.length },
          { icon: GitMerge, label: "Imports",   value: s.imports.length },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} style={{ flex: 1, padding: "12px", borderRadius: 8, background: C.card, border: `1px solid ${C.border}`, textAlign: "center" }}>
            <Icon size={13} color={C.muted} style={{ marginBottom: 6 }} />
            <div style={{ fontSize: 18, fontWeight: 700, color: C.text }}>{value}</div>
            <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Summary() {
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState(null);

  return (
    <div style={{ display: "flex", height: "100vh", width: "100%", background: C.bg, color: C.text, fontFamily: "'Inter', system-ui, sans-serif", overflow: "hidden" }}>
      <Sidebar navigate={navigate} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <header style={{ height: 56, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", padding: "0 24px", gap: 12, background: C.card, flexShrink: 0 }}>
          <FolderOpen size={15} color={C.primary} />
          <span style={{ fontSize: 14, fontWeight: 600 }}>Repository Explorer</span>
          <span style={{ fontSize: 10, color: C.muted, background: C.border, borderRadius: 4, padding: "1px 7px", fontFamily: "monospace" }}>flask-ecommerce-backend</span>
          <div style={{ flex: 1 }} />
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {[
              { label: "Files",   value: fileTree.filter(f => f.type === "file").length,   color: C.primary },
              { label: "Folders", value: fileTree.filter(f => f.type === "folder").length, color: C.purple },
              { label: "Issues",  value: Object.values(fileSummaries).filter(s => s.risk === "danger").length, color: C.danger },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ textAlign: "center" }}>
                <div style={{ fontSize: 15, fontWeight: 700, color, lineHeight: 1 }}>{value}</div>
                <div style={{ fontSize: 10, color: C.muted }}>{label}</div>
              </div>
            ))}
          </div>
        </header>
        <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
          <FilePanel selectedId={selectedFile} onSelect={setSelectedFile} />
          <SummaryPanel fileId={selectedFile} />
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
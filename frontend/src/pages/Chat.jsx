import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, FolderOpen, GitBranch, Bot,
  BarChart3, Settings, Send, Circle, FileCode2,
  User, Sparkles, ChevronRight, RotateCcw,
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
  { icon: FolderOpen,      label: "Repository", route: null },
  { icon: GitBranch,       label: "Graph",       route: "/graph" },
  { icon: Bot,             label: "AI Chat",     route: "/chat" },
  { icon: BarChart3,       label: "Metrics",    route: "/metrics" },
  { icon: Settings,        label: "Settings",   route: "/settings" },
];

// ── Mock responses keyed by question pattern ───────────────────
const mockResponses = [
  {
    match: ["auth", "login", "authentication"],
    files: ["routes/auth.py", "models/user.py", "utils/jwt.py"],
    answer: `The authentication flow in this repository works as follows:

1. **Login endpoint** — \`routes/auth.py:34\` handles \`POST /auth/login\`. It receives \`email\` and \`password\`, queries the user via \`models/user.py\`, and verifies the password hash using \`bcrypt\`.

2. **JWT generation** — On success, \`utils/jwt.py\` generates a signed access token (HS256) using the \`SECRET_KEY\` from \`config.py\`.

3. **Protected routes** — A \`@jwt_required\` decorator in \`utils/jwt.py\` validates the token on every protected endpoint.

⚠️ **Risk detected:** \`config.py:12\` has a hardcoded \`SECRET_KEY = "dev-secret-123"\`. This should be loaded from an environment variable before deployment.`,
  },
  {
    match: ["payment", "order", "checkout"],
    files: ["routes/orders.py", "models/order.py", "db/queries.py"],
    answer: `Order and payment handling is split across three files:

1. **Order creation** — \`routes/orders.py\` exposes \`POST /orders\`. It validates the cart, creates an \`Order\` record via \`models/order.py\`, and calls \`db/queries.py\` to persist line items.

2. **Database layer** — \`db/queries.py:89\` runs raw SQL for order inserts. 

⚠️ **Risk detected:** Line 89 in \`db/queries.py\` constructs a query using string formatting instead of parameterised queries — this is vulnerable to SQL injection. Recommend switching to SQLAlchemy ORM or using \`db.execute(text(...), params)\`.

3. **No payment gateway** is currently integrated. The orders module only records intent — actual payment processing would need to be added.`,
  },
  {
    match: ["explain", "overview", "what does", "what is", "purpose", "architecture"],
    files: ["app.py", "config.py", "models/user.py", "models/product.py"],
    answer: `This is a **Flask-based e-commerce backend** built with the following architecture:

**Core stack:** Python 3.11 · Flask · SQLAlchemy · PostgreSQL · JWT Auth

**Module breakdown:**
- \`app.py\` — Application factory, registers all blueprints and initialises extensions
- \`config.py\` — Environment config (⚠️ hardcoded secret key)
- \`routes/\` — Three blueprints: \`auth\`, \`products\`, \`orders\`
- \`models/\` — SQLAlchemy ORM models: \`User\`, \`Product\`, \`Order\`
- \`db/queries.py\` — Raw SQL helpers (⚠️ SQL injection risk)
- \`utils/\` — JWT helpers and shared utilities

**Health score: 91%** — The codebase is well-structured but has 2 critical security issues that should be addressed before production.`,
  },
  {
    match: ["risk", "issue", "problem", "bug", "security", "vulnerability"],
    files: ["config.py", "routes/auth.py", "models/user.py", "db/queries.py", "utils/helpers.py"],
    answer: `DevMind detected **5 issues** across the repository:

🔴 **Critical (2)**
- \`config.py:12\` — Hardcoded \`SECRET_KEY\`. Move to environment variable immediately.
- \`db/queries.py:89\` — SQL injection risk via string-formatted queries.

🟡 **Warning (2)**
- \`routes/auth.py:34\` — No rate limiting on the login endpoint. Vulnerable to brute-force attacks.
- \`models/user.py:5\` — Circular import with \`models/order.py\`. Can cause import errors at runtime.

⚪ **Info (1)**
- \`utils/helpers.py:201\` — Dead code block. Safe to remove to reduce maintenance burden.`,
  },
  {
    match: ["config", "secret", "environment", "env"],
    files: ["config.py"],
    answer: `\`config.py\` defines the application configuration class.

**Current state:**
\`\`\`python
class Config:
    SECRET_KEY = "dev-secret-123"   # ⚠️ hardcoded
    SQLALCHEMY_DATABASE_URI = "postgresql://localhost/shop"
    JWT_EXPIRY = 3600
\`\`\`

**Recommended fix:**
\`\`\`python
import os
class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY")
    SQLALCHEMY_DATABASE_URI = os.environ.get("DATABASE_URL")
    JWT_EXPIRY = int(os.environ.get("JWT_EXPIRY", 3600))
\`\`\`

Load values from a \`.env\` file using \`python-dotenv\` and never commit secrets to version control.`,
  },
  {
    match: ["dependency", "import", "circular", "graph"],
    files: ["models/user.py", "models/order.py", "app.py"],
    answer: `The dependency graph has **12 edges** across 11 files.

**Key relationships:**
- \`app.py\` is the root — it imports all three route blueprints and \`config.py\`
- \`routes/auth.py\` → \`models/user.py\` → \`utils/helpers.py\`
- \`routes/orders.py\` → \`models/order.py\` and \`db/queries.py\`
- \`routes/products.py\` → \`models/product.py\` → \`db/queries.py\`

⚠️ **Circular import detected:** \`models/user.py\` and \`models/order.py\` import each other (line 5 in user.py). This will cause a Python \`ImportError\` in certain execution paths. Resolve by extracting the shared dependency into a third module or using lazy imports.`,
  },
];

const fallbackResponse = {
  files: ["app.py"],
  answer: `I searched the repository for context related to your question.

Based on the parsed structure of **flask-ecommerce-backend**, I wasn't able to find a direct match in the indexed files. Try rephrasing your question, or ask about:

- Authentication and login flow
- Order and payment handling  
- Risk issues and security vulnerabilities
- Repository architecture overview
- Dependency graph and circular imports
- Config and environment variables`,
};

const suggestedQuestions = [
  "Explain this repository to a new developer",
  "How does login work?",
  "Which files have security risks?",
  "What will break if I modify auth.py?",
  "Explain the dependency graph",
  "How are orders handled?",
];

function getMockResponse(input) {
  const lower = input.toLowerCase();
  const match = mockResponses.find(r => r.match.some(k => lower.includes(k)));
  return match || fallbackResponse;
}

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

// ── Message bubble ─────────────────────────────────────────────
function Message({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div style={{
      display: "flex", gap: 12,
      flexDirection: isUser ? "row-reverse" : "row",
      alignItems: "flex-start",
    }}>
      {/* Avatar */}
      <div style={{
        width: 30, height: 30, borderRadius: 8, flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: isUser
          ? `linear-gradient(135deg, ${C.primary}, ${C.purple})`
          : C.card,
        border: isUser ? "none" : `1px solid ${C.border}`,
      }}>
        {isUser
          ? <User size={14} color="#fff" />
          : <DevMindLogo size={20} />
        }
      </div>

      <div style={{ maxWidth: "75%", display: "flex", flexDirection: "column", gap: 8 }}>
        {/* Bubble */}
        <div style={{
          padding: "12px 16px",
          borderRadius: isUser ? "14px 4px 14px 14px" : "4px 14px 14px 14px",
          background: isUser ? C.primary + "18" : C.card,
          border: `1px solid ${isUser ? C.primary + "30" : C.border}`,
          fontSize: 13, color: C.text, lineHeight: 1.7,
          whiteSpace: "pre-wrap",
        }}>
          {/* Render basic markdown-like bold and code */}
          {msg.content.split(/(\*\*[^*]+\*\*|`[^`]+`|\n)/g).map((part, i) => {
            if (part.startsWith("**") && part.endsWith("**"))
              return <strong key={i} style={{ color: C.text }}>{part.slice(2, -2)}</strong>;
            if (part.startsWith("`") && part.endsWith("`"))
              return <code key={i} style={{
                fontFamily: "monospace", fontSize: 12,
                background: C.bg, borderRadius: 4,
                padding: "1px 5px", color: C.primary,
              }}>{part.slice(1, -1)}</code>;
            if (part === "\n") return <br key={i} />;
            return part;
          })}
        </div>

        {/* Referenced files */}
        {msg.files && msg.files.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
            {msg.files.map(f => (
              <span key={f} style={{
                display: "flex", alignItems: "center", gap: 4,
                fontSize: 10, color: C.primary,
                background: C.primary + "10",
                border: `1px solid ${C.primary}25`,
                borderRadius: 5, padding: "2px 7px",
                fontFamily: "monospace",
              }}>
                <FileCode2 size={9} /> {f}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Typing indicator ───────────────────────────────────────────
function TypingIndicator() {
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
      <div style={{
        width: 30, height: 30, borderRadius: 8, flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: C.card, border: `1px solid ${C.border}`,
      }}>
        <DevMindLogo size={20} />
      </div>
      <div style={{
        padding: "14px 18px",
        borderRadius: "4px 14px 14px 14px",
        background: C.card, border: `1px solid ${C.border}`,
        display: "flex", alignItems: "center", gap: 5,
      }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: 6, height: 6, borderRadius: "50%",
            background: C.muted,
            animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
          }} />
        ))}
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────
export default function Chat() {
  const navigate = useNavigate();
  
  const [messages, setMessages] = useState([
    {
      id: 0, role: "assistant",
      content: `Hi! I'm DevMind AI. I've fully parsed **flask-ecommerce-backend** and built a dependency graph across 11 files.\n\nAsk me anything about the codebase — architecture, risks, specific files, or how features work.`,
      files: [],
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef();
  const inputRef = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const sendMessage = (text) => {
    const q = (text || input).trim();
    if (!q || typing) return;
    setInput("");

    const userMsg = { id: Date.now(), role: "user", content: q, files: [] };
    setMessages(prev => [...prev, userMsg]);
    setTyping(true);

    setTimeout(() => {
      const { answer, files } = getMockResponse(q);
      setTyping(false);
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: "assistant",
        content: answer,
        files,
      }]);
    }, 1200 + Math.random() * 600);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([{
      id: 0, role: "assistant",
      content: `Hi! I'm DevMind AI. I've fully parsed **flask-ecommerce-backend** and built a dependency graph across 11 files.\n\nAsk me anything about the codebase — architecture, risks, specific files, or how features work.`,
      files: [],
    }]);
  };

  const showSuggestions = messages.length <= 1;

  return (
    <div style={{
      display: "flex", height: "100vh", width: "100%",
      background: C.bg, color: C.text,
      fontFamily: "'Inter', system-ui, sans-serif",
      overflow: "hidden",
    }}>
      <Sidebar navigate={navigate} />

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* Header */}
        <header style={{
          height: 56, borderBottom: `1px solid ${C.border}`,
          display: "flex", alignItems: "center",
          padding: "0 24px", gap: 12,
          background: C.card, flexShrink: 0,
        }}>
          <Sparkles size={15} color={C.primary} />
          <span style={{ fontSize: 14, fontWeight: 600 }}>AI Chat</span>
          <span style={{
            fontSize: 10, color: C.muted,
            background: C.border, borderRadius: 4,
            padding: "1px 7px", fontFamily: "monospace",
          }}>flask-ecommerce-backend</span>

          <div style={{ flex: 1 }} />

          <button onClick={clearChat} style={{
            display: "flex", alignItems: "center", gap: 5,
            background: "none", border: `1px solid ${C.border}`,
            borderRadius: 7, padding: "5px 12px",
            color: C.muted, fontSize: 12, cursor: "pointer",
            transition: "all 0.15s",
          }}
            onMouseEnter={e => { e.currentTarget.style.color = C.text; e.currentTarget.style.borderColor = C.muted; }}
            onMouseLeave={e => { e.currentTarget.style.color = C.muted; e.currentTarget.style.borderColor = C.border; }}
          >
            <RotateCcw size={12} /> Clear
          </button>
        </header>

        {/* Messages */}
        <div style={{
          flex: 1, overflowY: "auto",
          padding: "24px", display: "flex",
          flexDirection: "column", gap: 20,
        }}>
          {messages.map(msg => <Message key={msg.id} msg={msg} />)}
          {typing && <TypingIndicator />}

          {/* Suggested questions — shown only at start */}
          {showSuggestions && !typing && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
              <div style={{ fontSize: 11, color: C.muted, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>
                Suggested questions
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {suggestedQuestions.map(q => (
                  <button key={q} onClick={() => sendMessage(q)} style={{
                    display: "flex", alignItems: "center", gap: 5,
                    fontSize: 12, color: C.text,
                    background: C.card, border: `1px solid ${C.border}`,
                    borderRadius: 8, padding: "7px 12px",
                    cursor: "pointer", transition: "all 0.15s",
                    textAlign: "left",
                  }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = C.primary; e.currentTarget.style.color = C.primary; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = C.text; }}
                  >
                    <ChevronRight size={11} /> {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input bar */}
        <div style={{
          padding: "16px 24px",
          borderTop: `1px solid ${C.border}`,
          background: C.card,
        }}>
          <div style={{
            display: "flex", alignItems: "flex-end", gap: 10,
            background: C.bg, border: `1px solid ${C.border}`,
            borderRadius: 12, padding: "10px 14px",
            transition: "border-color 0.15s",
          }}
            onFocusCapture={e => e.currentTarget.style.borderColor = C.primary + "60"}
            onBlurCapture={e => e.currentTarget.style.borderColor = C.border}
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything about the repository…"
              rows={1}
              style={{
                flex: 1, background: "none", border: "none",
                color: C.text, fontSize: 13, resize: "none",
                outline: "none", fontFamily: "inherit",
                lineHeight: 1.6, maxHeight: 120, overflowY: "auto",
              }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || typing}
              style={{
                width: 34, height: 34, borderRadius: 8, border: "none",
                background: input.trim() && !typing
                  ? `linear-gradient(135deg, ${C.primary}, ${C.purple})`
                  : C.border,
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: input.trim() && !typing ? "pointer" : "not-allowed",
                flexShrink: 0, transition: "all 0.2s",
              }}
            >
              <Send size={14} color={input.trim() && !typing ? "#fff" : C.muted} />
            </button>
          </div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 8, textAlign: "center" }}>
            Answers are grounded in parsed repository data · Enter to send · Shift+Enter for new line
          </div>
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }
        * { box-sizing: border-box; margin: 0; }
        textarea::placeholder { color: #52525B; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #09090B; }
        ::-webkit-scrollbar-thumb { background: #27272A; border-radius: 3px; }
      `}</style>
    </div>
  );
}
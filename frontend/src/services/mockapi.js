/**
 * DevMind – Mock API 
 * Simulates all backend endpoints used by the DevMind prototype.
 * Import this file in your frontend and call the exported functions
 * instead of real fetch() calls during development / demo.
 *
 * All async functions resolve after a realistic delay so the UI
 * can show loading states exactly as it would with a real backend.
 */

// ─── Utility ──────────

const delay = (ms) => new Promise((res) => setTimeout(res, ms));

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ─── Mock Data ───────────────────────────────────────────────────────────────

const MOCK_REPO_TREE = [
  {
    path: "src/auth/auth.py",
    language: "Python",
    size: 3420,
    functions: ["login", "logout", "verify_token", "refresh_token", "hash_password"],
    classes: ["AuthManager", "TokenStore"],
    imports: ["flask", "jwt", "bcrypt", "datetime", "os"],
  },
  {
    path: "src/auth/middleware.py",
    language: "Python",
    size: 1210,
    functions: ["require_auth", "optional_auth", "get_current_user"],
    classes: ["AuthMiddleware"],
    imports: ["auth", "flask", "functools"],
  },
  {
    path: "src/payments/stripe_handler.py",
    language: "Python",
    size: 5870,
    functions: [
      "create_checkout_session",
      "handle_webhook",
      "refund_payment",
      "get_customer",
      "create_subscription",
    ],
    classes: ["StripeClient", "WebhookValidator"],
    imports: ["stripe", "flask", "os", "json", "logging"],
  },
  {
    path: "src/payments/models.py",
    language: "Python",
    size: 1900,
    functions: ["create_payment_record", "update_payment_status"],
    classes: ["Payment", "Subscription"],
    imports: ["sqlalchemy", "datetime", "enum"],
  },
  {
    path: "src/api/routes.py",
    language: "Python",
    size: 4100,
    functions: [
      "register_routes",
      "health_check",
      "get_user",
      "update_profile",
      "delete_account",
    ],
    classes: [],
    imports: ["flask", "auth.middleware", "payments.stripe_handler", "db.models"],
  },
  {
    path: "src/db/models.py",
    language: "Python",
    size: 2600,
    functions: ["init_db", "get_session"],
    classes: ["User", "Session", "AuditLog"],
    imports: ["sqlalchemy", "datetime", "uuid"],
  },
  {
    path: "src/db/migrations/001_initial.sql",
    language: "SQL",
    size: 870,
    functions: [],
    classes: [],
    imports: [],
  },
  {
    path: "frontend/src/App.jsx",
    language: "JavaScript",
    size: 3200,
    functions: ["App", "useAuth", "PrivateRoute"],
    classes: [],
    imports: ["react", "react-router-dom", "axios", "./pages/Login", "./pages/Dashboard"],
  },
  {
    path: "frontend/src/pages/Login.jsx",
    language: "JavaScript",
    size: 1540,
    functions: ["Login", "handleSubmit", "handleOAuth"],
    classes: [],
    imports: ["react", "axios", "../hooks/useAuth"],
  },
  {
    path: "frontend/src/pages/Dashboard.jsx",
    language: "JavaScript",
    size: 2100,
    functions: ["Dashboard", "fetchUserData", "renderStats"],
    classes: [],
    imports: ["react", "recharts", "axios", "../components/Sidebar"],
  },
  {
    path: "frontend/src/components/Sidebar.jsx",
    language: "JavaScript",
    size: 980,
    functions: ["Sidebar", "NavItem"],
    classes: [],
    imports: ["react", "react-router-dom", "lucide-react"],
  },
  {
    path: "tests/test_auth.py",
    language: "Python",
    size: 2200,
    functions: ["test_login_success", "test_login_failure", "test_token_refresh", "test_logout"],
    classes: ["TestAuth"],
    imports: ["pytest", "src.auth.auth", "unittest.mock"],
  },
  {
    path: "tests/test_payments.py",
    language: "Python",
    size: 1800,
    functions: ["test_checkout_session", "test_webhook", "test_refund"],
    classes: ["TestPayments"],
    imports: ["pytest", "src.payments.stripe_handler", "unittest.mock"],
  },
  {
    path: "config/settings.py",
    language: "Python",
    size: 620,
    functions: ["load_env"],
    classes: ["Settings"],
    imports: ["os", "pydantic"],
  },
  {
    path: "requirements.txt",
    language: "Text",
    size: 340,
    functions: [],
    classes: [],
    imports: [],
  },
  {
    path: "package.json",
    language: "JSON",
    size: 420,
    functions: [],
    classes: [],
    imports: [],
  },
  {
    path: "docker-compose.yml",
    language: "YAML",
    size: 580,
    functions: [],
    classes: [],
    imports: [],
  },
  {
    path: "README.md",
    language: "Markdown",
    size: 2100,
    functions: [],
    classes: [],
    imports: [],
  },
];

const MOCK_DEPENDENCY_GRAPH = {
  nodes: [
    { id: "auth.py",            label: "auth/auth.py",                  group: "auth",     loc: 142 },
    { id: "middleware.py",      label: "auth/middleware.py",            group: "auth",     loc: 58  },
    { id: "stripe_handler.py",  label: "payments/stripe_handler.py",   group: "payments", loc: 231 },
    { id: "payments_models.py", label: "payments/models.py",           group: "payments", loc: 89  },
    { id: "routes.py",          label: "api/routes.py",                group: "api",      loc: 178 },
    { id: "db_models.py",       label: "db/models.py",                 group: "db",       loc: 112 },
    { id: "App.jsx",            label: "frontend/App.jsx",             group: "frontend", loc: 134 },
    { id: "Login.jsx",          label: "frontend/Login.jsx",           group: "frontend", loc: 67  },
    { id: "Dashboard.jsx",      label: "frontend/Dashboard.jsx",       group: "frontend", loc: 93  },
    { id: "Sidebar.jsx",        label: "frontend/Sidebar.jsx",         group: "frontend", loc: 44  },
    { id: "settings.py",        label: "config/settings.py",           group: "config",   loc: 31  },
  ],
  edges: [
    { from: "middleware.py",      to: "auth.py",            label: "imports" },
    { from: "routes.py",          to: "middleware.py",      label: "imports" },
    { from: "routes.py",          to: "stripe_handler.py",  label: "imports" },
    { from: "routes.py",          to: "db_models.py",       label: "imports" },
    { from: "stripe_handler.py",  to: "payments_models.py", label: "imports" },
    { from: "payments_models.py", to: "db_models.py",       label: "imports" },
    { from: "auth.py",            to: "settings.py",        label: "imports" },
    { from: "stripe_handler.py",  to: "settings.py",        label: "imports" },
    { from: "App.jsx",            to: "Login.jsx",           label: "imports" },
    { from: "App.jsx",            to: "Dashboard.jsx",       label: "imports" },
    { from: "Dashboard.jsx",      to: "Sidebar.jsx",         label: "imports" },
    { from: "Login.jsx",          to: "App.jsx",             label: "calls useAuth" },
  ],
};

const MOCK_PROJECT_SUMMARY = {
  name: "FullStack SaaS Boilerplate",
  purpose:
    "A production-ready SaaS starter with JWT authentication, Stripe billing, a React frontend, and a PostgreSQL-backed REST API built with Flask.",
  architecture: "Monorepo with a Python/Flask backend and a React/Vite frontend, containerised via Docker Compose.",
  mainModules: [
    {
      name: "Authentication (src/auth/)",
      description:
        "Handles user login, logout, JWT issuance & refresh, password hashing with bcrypt, and per-route auth middleware.",
    },
    {
      name: "Payments (src/payments/)",
      description:
        "Wraps the Stripe API for checkout sessions, subscriptions, refunds, and webhook signature validation.",
    },
    {
      name: "API Routes (src/api/)",
      description:
        "Registers all Flask blueprints, exposes REST endpoints for user management, and wires auth middleware.",
    },
    {
      name: "Database (src/db/)",
      description:
        "SQLAlchemy ORM models for Users, Sessions, and Audit Logs, plus Alembic migration scripts.",
    },
    {
      name: "Frontend (frontend/src/)",
      description:
        "React SPA with React Router, Axios for API calls, a Recharts dashboard, and protected routes.",
    },
  ],
  stats: {
    totalFiles: 18,
    totalLinesOfCode: 1243,
    languages: { Python: 9, JavaScript: 4, SQL: 1, YAML: 1, JSON: 1, Markdown: 1, Text: 1 },
    testCoverage: "62%",
    dependencies: 12,
  },
  highlights: [
    "JWT-based stateless authentication with refresh-token rotation",
    "Stripe webhook validation with idempotency checks",
    "Docker Compose for one-command local setup",
    "Separation of concerns: auth, payments, DB, and API are independent modules",
  ],
};

// Question → Answer map (case-insensitive substring matching)
const MOCK_QA_MAP = [
  {
    keywords: ["auth.py", "auth module", "authentication file"],
    answer: `**auth.py** is the core authentication module located at \`src/auth/auth.py\`.

**What it does:**
- \`login()\` – validates credentials, hashes passwords with bcrypt, and returns a signed JWT access token plus a refresh token stored in \`TokenStore\`.
- \`logout()\` – invalidates the refresh token from \`TokenStore\`.
- \`verify_token(token)\` – decodes and validates a JWT; raises \`AuthError\` on expiry or tampering.
- \`refresh_token(refresh_token)\` – issues a new access token if the refresh token is valid and not revoked.
- \`hash_password(plain)\` – bcrypt helper called during registration.

**Key dependencies:** \`flask\`, \`PyJWT\`, \`bcrypt\`, \`config/settings.py\` (for \`JWT_SECRET\`).

**Used by:** \`auth/middleware.py\` → \`api/routes.py\`.`,
  },
  {
    keywords: ["login", "how does login work", "sign in", "signin"],
    answer: `**Login flow across the codebase:**

1. **Frontend** – \`Login.jsx\` collects email + password and calls \`POST /api/auth/login\` via Axios.
2. **API** – \`routes.py\` routes the request to the auth blueprint.
3. **Auth** – \`auth.py → login()\` queries the DB for the user, runs \`bcrypt.checkpw()\`, then calls \`jwt.encode()\` to create an access token (15 min) and a refresh token (7 days).
4. **Response** – Tokens are returned in the JSON body; the frontend stores the access token in memory and the refresh token in an HttpOnly cookie.
5. **Subsequent requests** – \`middleware.py → require_auth()\` extracts the Bearer token from the \`Authorization\` header and calls \`verify_token()\` before reaching any protected route.`,
  },
  {
    keywords: ["payment", "payments", "stripe", "billing", "checkout", "subscription"],
    answer: `**Payment handling is in \`src/payments/stripe_handler.py\`.**

**Key functions:**
- \`create_checkout_session(user_id, price_id)\` – creates a Stripe Checkout Session and returns the hosted URL.
- \`create_subscription(customer_id, price_id)\` – sets up recurring billing.
- \`handle_webhook(payload, sig_header)\` – validates Stripe's webhook signature, then dispatches events (\`payment_intent.succeeded\`, \`customer.subscription.deleted\`, etc.) to update \`payments/models.py → Payment\` records.
- \`refund_payment(payment_intent_id)\` – issues a full refund via the Stripe API.
- \`get_customer(user_id)\` – retrieves or lazily creates a Stripe Customer object.

**Flow:** \`routes.py\` → \`stripe_handler.py\` → \`payments/models.py\` → \`db/models.py\`.`,
  },
  {
    keywords: ["database", "db", "models", "orm", "sql", "schema"],
    answer: `**Database layer is in \`src/db/\`.**

**ORM Models (\`db/models.py\`):**
| Model | Key columns |
|-------|------------|
| \`User\` | id (UUID), email, password_hash, created_at, is_active |
| \`Session\` | id, user_id (FK), refresh_token_hash, expires_at |
| \`AuditLog\` | id, user_id, action, ip_address, timestamp |

**Migrations:** SQL files in \`db/migrations/\`; \`001_initial.sql\` creates all three tables.

\`get_session()\` returns a SQLAlchemy scoped session. \`init_db()\` is called on app startup to run pending migrations.`,
  },
  {
    keywords: ["frontend", "react", "ui", "dashboard", "sidebar"],
    answer: `**Frontend lives in \`frontend/src/\`** – a Vite + React SPA.

**Component tree:**
\`\`\`
App.jsx
├── /login   → Login.jsx   (credential form + OAuth placeholder)
└── /dashboard → Dashboard.jsx
                 └── Sidebar.jsx  (nav links)
\`\`\`

**State management:** No Redux; auth state is managed by a custom \`useAuth\` hook inside \`App.jsx\` that stores the JWT access token in memory and exposes \`login()\`, \`logout()\`, and \`user\` to child components via React Context.

**API calls:** All made with Axios; a request interceptor attaches the \`Authorization: Bearer <token>\` header automatically.`,
  },
  {
    keywords: ["test", "tests", "coverage", "pytest", "unit test"],
    answer: `**Tests are in \`tests/\`** and run with \`pytest\`.

- \`test_auth.py\` – 4 test cases covering successful login, bad credentials, token refresh, and logout. Uses \`unittest.mock\` to patch the DB and JWT calls.
- \`test_payments.py\` – 3 test cases covering Stripe checkout session creation, webhook handling, and refund. The Stripe SDK is fully mocked.

**Current coverage:** ~62% (auth and payments covered; API routes and DB models lack tests).

Run with: \`pytest tests/ -v --cov=src\``,
  },
  {
    keywords: ["architecture", "overview", "structure", "explain", "what is", "describe"],
    answer: `**DevMind Analysis – Project Overview**

This is a **production-ready SaaS boilerplate** combining a Flask REST API with a React frontend, connected to PostgreSQL, and deployable via Docker Compose.

**Backend (Python/Flask):**
- \`src/auth/\` – JWT authentication + middleware
- \`src/payments/\` – Stripe billing integration
- \`src/api/\` – Route registration and endpoint logic
- \`src/db/\` – SQLAlchemy ORM models + migrations

**Frontend (React/Vite):**
- Protected routing via \`PrivateRoute\` in \`App.jsx\`
- Login page → Dashboard page with Recharts analytics
- Sidebar navigation component

**Infrastructure:** \`docker-compose.yml\` spins up the Flask API, React dev server, and PostgreSQL in three containers.

**Entry point:** \`src/api/routes.py\` is the central hub that wires together auth, payments, and DB.`,
  },
  {
    keywords: ["middleware", "require_auth", "protected route"],
    answer: `**\`auth/middleware.py\`** provides route-level authentication guards for Flask.

- \`@require_auth\` – a decorator that extracts the \`Authorization: Bearer <token>\` header, calls \`auth.verify_token()\`, and injects the \`current_user\` into the request context. Returns \`401 Unauthorized\` on failure.
- \`@optional_auth\` – same flow but does not block if no token is present; useful for endpoints that return different data for logged-in vs anonymous users.
- \`get_current_user()\` – helper to read the injected user object inside any view function.

Applied in \`routes.py\` via \`@require_auth\` on all protected endpoints.`,
  },
  {
    keywords: ["settings", "config", "environment", "env", ".env"],
    answer: `**\`config/settings.py\`** centralises all configuration using Pydantic's \`BaseSettings\`.

Key environment variables loaded:
| Variable | Used by |
|----------|---------|
| \`JWT_SECRET\` | \`auth.py\` for signing tokens |
| \`DATABASE_URL\` | \`db/models.py\` for SQLAlchemy engine |
| \`STRIPE_SECRET_KEY\` | \`stripe_handler.py\` |
| \`STRIPE_WEBHOOK_SECRET\` | Webhook signature validation |
| \`FRONTEND_URL\` | CORS origin whitelist |

Pydantic validates types and raises a clear error at startup if any required variable is missing.`,
  },
];

// Fallback answer for unrecognised questions
const FALLBACK_ANSWER = (question) =>
  `**DevMind Analysis**

I searched the repository knowledge base for *"${question}"* but could not find a direct match in the indexed files.

**Suggestions:**
- Try rephrasing with a specific file name (e.g., "Explain auth.py") or feature area (e.g., "How does payment work?").
- Files currently indexed: ${MOCK_REPO_TREE.map((f) => `\`${f.path.split("/").pop()}\``).join(", ")}.

If you are looking for something not yet indexed, try uploading the repository again or ask about one of the main modules: **auth**, **payments**, **API routes**, **database**, or **frontend**.`;

// ─── API Simulation Functions ─────────────────────────────────────────────────

/**
 * Simulate uploading a repository (GitHub URL or ZIP file).
 *
 * @param {string|File} source – GitHub URL string or a File object (ZIP).
 * @param {function} onProgress – optional callback(percent: number, message: string)
 * @returns {Promise<{ repoId: string, name: string, fileCount: number }>}
 */
export async function uploadRepository(source, onProgress) {
  const steps = [
    [5,  "Receiving repository…"],
    [20, "Extracting files…"],
    [40, "Detecting languages…"],
    [60, "Parsing source files…"],
    [80, "Building dependency graph…"],
    [95, "Indexing knowledge base…"],
    [100,"Done!"],
  ];

  for (const [pct, msg] of steps) {
    await delay(randomBetween(300, 700));
    if (onProgress) onProgress(pct, msg);
  }

  const repoName =
    typeof source === "string"
      ? source.split("/").filter(Boolean).slice(-2).join("/")
      : source.name.replace(/\.zip$/i, "");

  return {
    repoId: `repo_${Date.now()}`,
    name: repoName || "uploaded-project",
    fileCount: MOCK_REPO_TREE.length,
  };
}

/**
 * Return the full parsed file tree of the repository.
 *
 * @param {string} _repoId
 * @returns {Promise<Array>} array of file objects
 */
export async function getRepositoryTree(_repoId) {
  await delay(randomBetween(400, 800));
  return MOCK_REPO_TREE;
}

/**
 * Return repository-level statistics derived from parsing.
 *
 * @param {string} _repoId
 * @returns {Promise<object>}
 */
export async function getRepositoryStats(_repoId) {
  await delay(randomBetween(200, 500));

  const allFunctions = MOCK_REPO_TREE.flatMap((f) => f.functions);
  const allClasses   = MOCK_REPO_TREE.flatMap((f) => f.classes);
  const allImports   = [...new Set(MOCK_REPO_TREE.flatMap((f) => f.imports))];

  const langCounts = {};
  for (const file of MOCK_REPO_TREE) {
    langCounts[file.language] = (langCounts[file.language] || 0) + 1;
  }

  return {
    totalFiles:      MOCK_REPO_TREE.length,
    totalFunctions:  allFunctions.length,
    totalClasses:    allClasses.length,
    uniqueImports:   allImports.length,
    languageBreakdown: langCounts,
    totalSizeBytes:  MOCK_REPO_TREE.reduce((s, f) => s + f.size, 0),
  };
}

/**
 * Return the dependency graph (nodes + edges) for visualisation.
 *
 * @param {string} _repoId
 * @returns {Promise<{ nodes: Array, edges: Array }>}
 */
export async function getDependencyGraph(_repoId) {
  await delay(randomBetween(500, 900));
  return MOCK_DEPENDENCY_GRAPH;
}

/**
 * Return an AI-generated project summary.
 *
 * @param {string} _repoId
 * @returns {Promise<object>} project summary object
 */
export async function getProjectSummary(_repoId) {
  await delay(randomBetween(800, 1400));
  return MOCK_PROJECT_SUMMARY;
}

/**
 * Return parsed detail for a single file.
 *
 * @param {string} _repoId
 * @param {string} filePath – e.g. "src/auth/auth.py"
 * @returns {Promise<object|null>}
 */
export async function getFileDetail(_repoId, filePath) {
  await delay(randomBetween(200, 500));
  const file = MOCK_REPO_TREE.find(
    (f) => f.path === filePath || f.path.endsWith(filePath)
  );
  return file ?? null;
}

/**
 * Answer a natural-language question about the repository.
 *
 * @param {string} _repoId
 * @param {string} question – user's question
 * @returns {Promise<{ answer: string, sources: string[], confidence: number }>}
 */
export async function askQuestion(_repoId, question) {
  await delay(randomBetween(900, 1600));

  const q = question.toLowerCase();

  for (const entry of MOCK_QA_MAP) {
    if (entry.keywords.some((kw) => q.includes(kw))) {
      // Derive plausible source files from the answer text
      const sources = MOCK_REPO_TREE
        .filter((f) => entry.keywords.some((kw) => f.path.toLowerCase().includes(kw.split(".")[0])))
        .map((f) => f.path)
        .slice(0, 3);

      return {
        answer:     entry.answer,
        sources:    sources.length ? sources : [MOCK_REPO_TREE[0].path],
        confidence: randomBetween(82, 97) / 100,
        tokensUsed: randomBetween(220, 680),
      };
    }
  }

  return {
    answer:     FALLBACK_ANSWER(question),
    sources:    [],
    confidence: 0.42,
    tokensUsed: randomBetween(100, 250),
  };
}

/**
 * Return a list of detected code-quality issues (static analysis mock).
 *
 * @param {string} _repoId
 * @returns {Promise<Array>}
 */
export async function getCodeIssues(_repoId) {
  await delay(randomBetween(600, 1100));

  return [
    {
      id: "issue_001",
      file: "src/auth/auth.py",
      line: 47,
      type: "security",
      severity: "high",
      message: "JWT secret key read directly from os.environ without a fallback check — app will crash silently if unset.",
      suggestion: "Use config/settings.py (Pydantic Settings) which validates at startup.",
    },
    {
      id: "issue_002",
      file: "src/payments/stripe_handler.py",
      line: 112,
      type: "error-handling",
      severity: "medium",
      message: "handle_webhook() catches all exceptions with a bare `except:` clause, swallowing errors silently.",
      suggestion: "Catch specific Stripe exceptions and log them before returning a 400 response.",
    },
    {
      id: "issue_003",
      file: "src/api/routes.py",
      line: 23,
      type: "dead-code",
      severity: "low",
      message: "`health_check()` imports `db.models` but never uses it.",
      suggestion: "Remove the unused import to keep the module clean.",
    },
    {
      id: "issue_004",
      file: "frontend/src/pages/Login.jsx",
      line: 58,
      type: "ux",
      severity: "low",
      message: "handleOAuth() is defined but the OAuth button is conditionally rendered and currently unreachable.",
      suggestion: "Either implement OAuth or remove the dead button and handler.",
    },
    {
      id: "issue_005",
      file: "src/db/models.py",
      line: 31,
      type: "performance",
      severity: "medium",
      message: "`get_session()` creates a new engine on every call instead of reusing a module-level engine.",
      suggestion: "Initialise the engine once at import time and reuse it.",
    },
  ];
}

/**
 * Return overall repository health metrics.
 *
 * @param {string} _repoId
 * @returns {Promise<object>}
 */
export async function getHealthMetrics(_repoId) {
  await delay(randomBetween(400, 800));

  return {
    overallScore:        74,          // out of 100
    maintainability:     81,
    complexity:          68,
    testCoverage:        62,
    securityScore:       71,
    documentation:       55,
    moduleCoupling:      "medium",    // low | medium | high
    circularDependencies: 0,
    avgFunctionLength:   18,          // lines
    longestFile:         { path: "src/payments/stripe_handler.py", lines: 231 },
    grade:               "B",
  };
}

// ─── Default export (convenience object) ─────────────────────────────────────

const MockAPI = {
  uploadRepository,
  getRepositoryTree,
  getRepositoryStats,
  getDependencyGraph,
  getProjectSummary,
  getFileDetail,
  askQuestion,
  getCodeIssues,
  getHealthMetrics,
};

export default MockAPI;
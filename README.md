<div align="center">

<img src="https://img.shields.io/badge/DevMind-AI%20Repository%20Intelligence-6366f1?style=for-the-badge&logo=github" alt="DevMind"/>

#  DevMind
### AI-Powered Repository Intelligence Platform

*Stop reading code. Start understanding it.*

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg?style=flat-square)](LICENSE)
[![Status](https://img.shields.io/badge/Status-MVP%20%7C%20Brainwave%202026-orange?style=flat-square)]()
[![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61dafb?style=flat-square&logo=react)]()
[![Python](https://img.shields.io/badge/Backend-Python%20%2B%20FastAPI-3776ab?style=flat-square&logo=python)]()

</div>

---

##  What is DevMind?

DevMind is an AI-powered repository intelligence platform that helps developers **understand, analyze, and navigate complex codebases** — not file by file, but as a whole connected system.

Most AI coding tools answer questions about code you paste into a prompt. **DevMind is different.** It first builds a structured understanding of your *entire repository* — parsing every file, mapping every dependency, and generating a knowledge base — before the AI ever gets involved.

The result: answers that are accurate, context-aware, and grounded in real project structure.

> **Project Status:** This is an MVP built for **Brainwave 2026 Hackathon**. Advanced features are planned for future rounds.

---

##  Features (Round 1 MVP)

| Feature | Description |
|---|---|
|  **Repository Upload** | Upload via GitHub URL or ZIP archive |
|  **Repository Parsing** | Extracts files, classes, functions, imports, and language breakdown |
|  **Dependency Graph** | Interactive visualization of how files and modules relate |
|  **AI Summary** | Auto-generated explanation of project purpose, architecture, and key modules |
|  **Natural Language Q&A** | Ask questions like *"How does login work?"* or *"Which file handles payments?"* |
|  **Interactive Dashboard** | One-screen overview of repository health and structure |

---

##  How It Works

```
Upload Repository (GitHub URL / ZIP)
           │
           ▼
    Repository Parser
    ┌──────────────────────────────┐
    │  Files · Classes · Functions │
    │  Imports · Language Stats    │
    └──────────────────────────────┘
           │
           ▼
    Dependency Analysis
    ┌──────────────────────────────┐
    │  File → File relationships   │
    │  Import chains · Call graph  │
    └──────────────────────────────┘
           │
           ▼
    Repository Knowledge Base
    ┌──────────────────────────────┐
    │  Structured metadata         │
    │  Summaries · Embeddings      │
    └──────────────────────────────┘
           │
           ▼
    AI Layer (LLM)
    ┌──────────────────────────────┐
    │  Only relevant context sent  │
    │  No full-repo token bloat    │
    └──────────────────────────────┘
           │
           ▼
    Interactive Dashboard
```

> **Key insight:** The LLM receives only the most relevant fragments — not thousands of raw files. This drastically reduces hallucinations and improves answer quality.

---

##  Why DevMind?

| Problem | DevMind's Solution |
|---|---|
| AI tools only understand what you paste | DevMind parses the *entire* repository first |
| Hard to onboard onto unfamiliar projects | One-click AI summary explains purpose and architecture |
| Debugging requires manually tracing dependencies | Dependency graph shows relationships visually |
| "What breaks if I change this file?" is unanswerable | Dependency mapping enables impact tracing |

---

##  Application Screens

-  **Home** — Introduction and quick start
-  **Upload** — GitHub URL input or ZIP drag-and-drop
-  **Dashboard** — Repository overview: files, languages, health score
-  **Dependency Graph** — Interactive node graph of file relationships
-  **Summary** — AI-generated project explanation
-  **AI Chat** — Ask natural language questions about your codebase

---

##  Tech Stack

### Frontend
- **React** + **Vite** — fast, modern UI
- **React Flow** / **Cytoscape.js** — interactive dependency graph
- **Tailwind CSS** — styling

### Backend *(planned / in progress)*
- **Python** + **FastAPI** — REST API
- **AST / Tree-sitter** — language-agnostic code parsing
- **NetworkX** — dependency graph construction

### AI
- **Claude API** / **Gemini** / Open-source LLM
- Context-aware retrieval — only relevant code sent to the model

---

##  Project Structure

```
devmind/
│
├── frontend/
│   ├── src/
│   │   ├── pages/              # Home, Upload, Dashboard, Graph, Chat, Summary
│   │   ├── components/         # Navbar, FileTree, GraphViewer, ChatWindow
│   │   ├── services/
│   │   │   └── mockApi.js      # Pseudo-backend for MVP demo
│   │   ├── mock_data/          # Sample parsed repo, summary, dependency, chat JSON
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── backend/
│   ├── main.py                 # FastAPI entry point
│   ├── parser.py               # AST-based file parser
│   ├── dependency_graph.py     # Import relationship builder
│   ├── summary.py              # LLM summary generator
│   ├── chat.py                 # Q&A engine
│   └── api.py                  # Route definitions
│
├── sample_repositories/        # Demo repos for testing
│
└── README.md
```

---

##  Getting Started

### Prerequisites
- Node.js 18+
- Python 3.10+

### Frontend (MVP demo — no backend needed)
```bash
cd frontend
npm install
npm run dev
```
The frontend runs entirely on mock data for the Round 1 demo. No backend setup required.

### Backend (optional, for full functionality)
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

---

##  Roadmap

###  Round 1 MVP
- [x] Repository upload (GitHub URL / ZIP)
- [x] Repository parser (files, functions, classes, imports)
- [x] AI-generated repository summary
- [x] Dependency graph visualization
- [x] Natural language Q&A

###  Future Rounds
- [ ] Repository knowledge graph (persistent memory)
- [ ] Static code analysis (dead code, circular deps, complexity)
- [ ] Risk prediction engine (security issues, code smells)
- [ ] Code health score and maintainability metrics
- [ ] Change impact analysis ("what breaks if I modify X?")
- [ ] Pull request review assistant
- [ ] Multi-language support (JS, Java, Go, Rust)
- [ ] Security issue detection (hardcoded credentials, SQL injection)

---

##  Contributing

Contributions are welcome!

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push and open a Pull Request

Please report bugs or suggest features via [GitHub Issues]().

---

## License

Licensed under the [Apache License 2.0](LICENSE).

---

##  Vision

DevMind's long-term goal is to become an **open-source repository intelligence platform** — a reliable AI companion for understanding, debugging, onboarding, and maintaining complex software projects.

We believe developers shouldn't have to spend hours reading code to understand a project. DevMind makes that understanding **instant, visual, and interactive.**

---

<div align="center">

Built for **Brainwave 2026 Hackathon**

*Guru Gobind Singh Indraprastha University, Delhi*

</div>

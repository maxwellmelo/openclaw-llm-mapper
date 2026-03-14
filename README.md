# 🗺️ OpenClaw LLM Mapper

> Visual graph UI to map, analyze, and manage LLM assignments across OpenClaw agents and cron jobs.

![License](https://img.shields.io/badge/license-MIT-blue)
![Node](https://img.shields.io/badge/node-%3E%3D18-green)
![Tests](https://img.shields.io/badge/tests-25%20passing-brightgreen)

## ✨ Features

- **Interactive Graph** — Provider → LLM → Agent/Cron hierarchy rendered as a live node graph
- **Drag-to-Assign** — Drag a connection from any Model node to an Agent or Cron node to instantly assign the model
- **Side Panel** — Click any node to see details, current assignment, and model picker
- **Auto-Route** — Complexity analysis (keyword scoring, schedule frequency, timeout) suggests optimal model assignments
- **Dry-Run Mode** — Preview all changes before applying; nothing writes without explicit approval
- **Safe Writes** — Every save creates a timestamped backup (`.bak-YYYYMMDD-HHmmss`) and validates JSON before overwriting
- **Audit Log** — Full history of all assignments with timestamps and backup paths
- **Configurable Install Path** — Connect to any OpenClaw installation via the Settings toolbar
- **Premium Dark UI** — Depth/3D feel, motion effects, glow accents, per-provider color coding

## 📸 Screenshots

### Overview — Provider Zones (2-column grid)
![Overview](screenshots/overview.png)

### Provider Filter — Focus on a single provider
![Provider Filter](screenshots/provider-filter.png)

### 🦞🧹 Auto Layout — 1-click canvas reorganization
![Auto Layout](screenshots/auto-layout.png)

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                  Frontend (React + Vite)             │
│                                                      │
│  ┌─────────┐   ┌──────────┐   ┌──────────────────┐ │
│  │Toolbar  │   │Graph     │   │Side Panel        │ │
│  │Auto-Route│   │ReactFlow │   │Model Picker      │ │
│  │Settings │   │Drag-Drop │   │Recommendations   │ │
│  └─────────┘   └──────────┘   └──────────────────┘ │
│                     ↕ axios                          │
├─────────────────────────────────────────────────────┤
│                Backend (Express.js)                  │
│                                                      │
│  GET  /api/data       → parse openclaw.json + cron  │
│  POST /api/assign     → write with backup           │
│  POST /api/auto-route → complexity analysis          │
│  GET  /api/audit      → assignment history           │
│  GET  /api/health     → status check                │
│  POST /api/config     → update install path          │
├─────────────────────────────────────────────────────┤
│                OpenClaw Install                      │
│                                                      │
│  ~/.openclaw/openclaw.json  ← agents + model config │
│  ~/.openclaw/cron/jobs.json ← scheduled jobs        │
│  ~/.openclaw/agents/*/agent/models.json ← per-agent │
└─────────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18
- OpenClaw installed (default: `~/.openclaw`)

### Install & Run

```bash
# Clone
git clone https://github.com/maxwellmelo/openclaw-llm-mapper.git
cd openclaw-llm-mapper

# Install root dependencies
npm install

# Install backend dependencies
cd backend && npm install && cd ..

# Install frontend dependencies
cd frontend && npm install && cd ..

# Run both backend + frontend together
npm run dev
```

- **Backend:** http://localhost:3847
- **Frontend:** http://localhost:5173

### Build for Production

```bash
npm run build
# Frontend dist is in frontend/dist/
# Serve with: cd backend && node server.js
# Backend also serves frontend static files (if configured)
```

### Custom OpenClaw Path

If your OpenClaw is installed elsewhere:

```bash
OPENCLAW_PATH=/custom/path/.openclaw npm run backend
```

Or set it in the UI via **Settings** (gear icon) → **OpenClaw Path**.

## 🔄 How Auto-Route Works

The complexity analyzer scores each agent/cron based on:

| Factor | Weight |
|--------|--------|
| Task keywords (analys, report, audit…) | +3 each |
| Medium keywords (check, monitor, update…) | +1 each |
| Light keywords (ping, status, alert…) | −1 each |
| Schedule frequency (every 5min = lighter) | −2 |
| Timeout > 120s | +2 |
| Message length > 500 chars | +2 |
| Role keywords (architect, planner, opus…) | +3 each |

**Complexity → Model mapping:**
- 🔴 Heavy (score ≥ 5) → claude-opus / gpt-5.4 / gemini-3.1-pro
- 🟡 Medium (score 2–4) → claude-sonnet / gemini-3.1-pro / gpt-5.3
- 🟢 Light (score < 2) → claude-haiku / gemini-flash / gpt-mini

## 🛡️ Safety Notes

1. **Backups are always created** — before any write, a `.bak-YYYYMMDD-HHmmss` copy is made
2. **JSON validation** — data is re-parsed before writing (no malformed files possible)
3. **Dry-run by default** — auto-route shows a preview diff before applying
4. **Audit trail** — every change is logged to `backend/audit-log.json`
5. **No destructive commands** — the app only writes `model` fields, never deletes agents or jobs

## 📁 Project Structure

```
openclaw-llm-mapper/
├── backend/
│   ├── server.js          # Express API server
│   ├── package.json
│   └── audit-log.json     # Runtime: created on first assignment
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── components/
│   │   │   ├── nodes/     # Provider, Model, Agent, Cron nodes
│   │   │   ├── GraphView.tsx
│   │   │   ├── SidePanel.tsx
│   │   │   ├── Toolbar.tsx
│   │   │   ├── AuditLog.tsx
│   │   │   └── AutoRoutePreview.tsx
│   │   ├── store/         # Zustand state management
│   │   ├── utils/         # API client + graph builder
│   │   └── types/         # TypeScript interfaces
│   ├── public/
│   └── package.json
├── test/
│   └── smoke.test.js      # 25 smoke tests
└── package.json           # Root workspace
```

## 🧪 Tests

```bash
npm test
# Runs 25 smoke tests against a temp backend instance
# Tests: health, config, data structure, assign, auto-route, audit, validation
```

## 📝 License

MIT — use freely.

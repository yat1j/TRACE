<div align="center">

<h1>TRACE</h1>

<h3>Telemetry-driven Root Cause Analysis &amp; Causal Exploration</h3>

<p>
  <img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8-1B1F24?style=for-the-badge&logo=vite&logoColor=FFD62E" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/TypeScript-Enabled-1E293B?style=for-the-badge&logo=typescript&logoColor=3178C6" alt="TypeScript" />
  <img src="https://img.shields.io/badge/FastAPI-Backend-0B132B?style=for-the-badge&logo=fastapi&logoColor=009688" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Gemini-3.8_Flash-311B92?style=for-the-badge&logo=googlegemini&logoColor=FFFFFF" alt="Gemini 3.8 Flash" />
  <img src="https://img.shields.io/badge/Niveus_PS--02-CODERED_'26-0F172A?style=for-the-badge" alt="CodeRed 26 Niveus PS-02" />
</p>

<p>
  <a href="#architecture">Architecture</a> •
  <a href="#sre-console-dashboards">Dashboards</a> •
  <a href="#deterministic-fault-scenarios">Scenarios</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="#api-contracts">API Contracts</a> •
  <a href="#honest-prototype-scope">Honest Scope</a>
</p>

<p>
  <em>
    Evidence-linked AI incident investigation for cloud-native systems — correlating metrics, redacted logs, distributed traces, and configuration changes under strict human-in-the-loop control.
  </em>
</p>

</div>

---

## Overview

**TRACE** helps on-call Site Reliability Engineers (SREs) pinpoint the true root-cause microservice behind cascading latency spikes, 504 timeouts, and 401 auth failures. Instead of generic log-chat summaries, TRACE executes a **bounded 4-tool, max-6-turn investigation** over read-only telemetry (`mode=ro`) with pre-aggregation secret masking and mandatory human approval prior to remediation.

### Core Guardrails
- **Bounded Agent Loop:** Maximum `6` tool-calling turns across `4` read-only telemetry tools (`list_available_metrics`, `query_metric`, `search_logs`, `get_traces_and_changes`).
- **Epistemic Separation:** Every finding is partitioned into **Observed** facts, **Inferred** causal links, **Hypotheses**, and **Ruled-Out Causes** with inline evidence citations.
- **Pre-Aggregation Redaction:** Sensitive tokens (`sk_live_...`, `sk_test_...`, `Bearer ...`, `api_key=...`, `password=...`) are masked as `[REDACTED_SECRET]` on SQLite fetch before aggregation or LLM prompting.
- **Honest Degraded Fallback:** HTTP `429` throttling (`simulate_429=true`) triggers 3-retry exponential backoff and transitions cleanly to deterministic metric triage (`is_ai_generated: false`) with remediation approval disabled.
- **Human-in-the-Loop Gate:** No autonomous infrastructure mutations — SREs explicitly review dry-run commands and click **Approve** or **Block** via `POST /api/approve-action`.

---

## Architecture

```text
+-------------------------------------------------------------------------+
|                  SRE Console Frontend (frontend/ :5173)                 |
|  React 19 + Vite 8 + Tailwind CSS v4 + shadcn-compatible UI Components  |
|  Landing (/) · Overview · Workbench (+ MorphOrb) · Topology · Evidence  |
|  Remediation Review Gate · Evaluation & Honest Scope                    |
+--------------------+----------------------------------+-----------------+
                     | HTTP/JSON                        | HTTP/JSON
                     v                                  v
+----------------------------------------+   +----------------------------+
|  Fault & Telemetry Simulator (:8001)   |   | Investigation Backend (:8000)|
|  services/simulator.py                 |<--| backend/main.py + agent.py |
|  POST /inject/{scenario_id}            |   | FastAPI + google-genai     |
|  POST /remediate/{scenario_id}         |   | Max 6 tool-call turns      |
|  api-gateway -> auth / order / pay/inv |   | 429 deterministic fallback |
+--------------------+-------------------+   +-------------+--------------+
                     | Read/Write (WAL)                    | Read-Only (?mode=ro)
                     v                                     | + Secret Redaction
          +------------------------------------------------+-----------+
          |         Shared Telemetry Store (shared/telemetry.db)       |
          |  SQLite Tables: metrics | logs | traces | changes          |
          +------------------------------------------------------------+
```

---

## SRE Console Dashboards

| Route | View | Capabilities |
| :--- | :--- | :--- |
| `/` | **Landing Experience** | Interactive 3D geodesic particle sphere with cursor-reactive local glow, scroll dispersion into a full-screen constellation mesh, 4-step workflow overview, and scenario launcher. |
| `/console` | **Overview** | Live `:8001` / `:8000` health status, baseline-vs-incident signal curves, interactive mini topology preview, and session summary. |
| `/console/investigate` | **Investigation Workbench** | Scenario selector, editable alert prompt, `simulate_429` / `missing_metric` toggles, **Gemini Thinking Orb (`MorphOrb`)**, bounded tool trace, and epistemic citation panel. |
| `/console/topology` | **Service Topology** | 5-service call graph (`api-gateway`, `auth-service`, `order-service`, `payment-service`, `inventory-service`) highlighting causal fault paths and per-node citations. |
| `/console/evidence` | **Evidence Explorer** | Filterable metrics, masked logs (`[REDACTED_SECRET]`), trace spans, config diffs, and bounded tool-call history. |
| `/console/remediation` | **Remediation Review** | Human approval/block gate, dry-run preview, scenario validation guards, and `before_p99_ms` vs. `after_p99_ms` recovery check. |
| `/console/evaluation` | **Evaluation & Scope** | Live benchmark metrics from `GET /api/eval-results` alongside explicit prototype assumptions. |

> **Offline UI Inspection:** Toggle **Sample Preview** in the console top bar to inspect populated dashboards using built-in illustrative fixtures while `:8000` / `:8001` are offline (remediation approval remains strictly disabled in preview mode).

---

## Deterministic Fault Scenarios

| Scenario ID | Entrypoint Symptom | Root-Cause Service | Key Diagnostic Mechanism |
| :--- | :--- | :--- | :--- |
| `queue_bottleneck` | `api-gateway` p99 spikes to ~2100ms | `order-service` | `CONFIG_UPDATE` sets `WORKER_CONCURRENCY=1`; `worker_queue_wait_ms` jumps `18ms → 1850ms` while CPU/memory stay normal (`inventory-service` deploy is a red herring). |
| `payment_latency` | `api-gateway` HTTP 504 surge (~2580ms) | `payment-service` | External payment gateway adds 2400ms+ delay; debug logs test pre-aggregation `[REDACTED_SECRET]` masking. |
| `bad_config` | `api-gateway` 401 rate hits 78% | `auth-service` | `CONFIG_UPDATE` sets `JWT_TTL_SECONDS=0`, expiring newly issued tokens immediately. |

---

## Quick Start

### 1. Frontend (`:5173`)
```powershell
cd frontend
npm install
npm run dev
```
Optional backend URL overrides (`frontend/.env`, see [`frontend/.env.example`](frontend/.env.example)):
```env
VITE_SIMULATOR_URL=http://localhost:8001
VITE_BACKEND_URL=http://localhost:8000
```

### 2. Simulator (`:8001`) & Investigation Backend (`:8000`)
Set your Gemini API key in `.env` at the repository root (or `backend/.env`):
```env
GEMINI_API_KEY=your_api_key_here
```
Run each backend service in its own terminal:
```powershell
# Terminal 1 — Fault & Telemetry Simulator (:8001)
cd services
..\backend\venv\Scripts\python.exe simulator.py

# Terminal 2 — TRACE Investigation Backend (:8000)
cd backend
.\venv\Scripts\python.exe main.py
```

---

## API Contracts

| Service | Endpoint | Purpose |
| :--- | :--- | :--- |
| Simulator `:8001` | `GET /health` · `GET /scenarios` | Check simulator state and list scenarios |
| Simulator `:8001` | `POST /inject/{scenario_id}` | Seed baseline & incident windows into `shared/telemetry.db` |
| Simulator `:8001` | `POST /remediate/{scenario_id}` | Seed `recovered` window and return p99 comparison |
| Backend `:8000` | `GET /health` | Check FastAPI backend & configured model |
| Backend `:8000` | `POST /api/investigate` | Run bounded Gemini tool-calling investigation (`simulate_429`, `missing_metric`) |
| Backend `:8000` | `POST /api/approve-action` | Submit SRE `approved: true/false` decision |
| Backend `:8000` | `GET /api/eval-results` | Fetch benchmark evaluation JSON |

---

## Repository Structure

```text
TRACE/
├── frontend/                  # React 19 + Vite 8 + Tailwind v4 SRE Console (:5173)
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/            # MorphOrb, Button, EmptyState, ErrorState, LoadingState, TraceLogo
│   │   │   ├── landing/       # HeroSphereCanvas (3D geodesic sphere & mesh dispersion)
│   │   │   ├── layout/        # ConsoleLayout, PageHeader, LandingHeader, DashboardHeroBand
│   │   │   ├── investigation/ # ScenarioSelector, ToolTrace, DiagnosisPanel, EpistemicTabs
│   │   │   └── remediation/   # ApprovalGate, VerificationPanel
│   │   ├── pages/             # LandingPage + 6 connected SRE Console dashboards
│   │   ├── context/           # ConsoleContext state & API orchestration
│   │   ├── data/              # Scenario definitions & illustrative preview fixtures
│   │   └── services/          # Centralized API client (:8001 & :8000)
│   ├── components.json        # shadcn/ui path & style configuration
│   └── tsconfig.json          # TypeScript & @/* path alias config
├── backend/                   # FastAPI investigation agent & read-only SQLite tools (:8000)
├── services/                  # Deterministic synthetic telemetry simulator (:8001)
├── PROJECT_CONTEXT.md         # Locked-in architecture & response schemas
└── README.md
```

---

## Honest Prototype Scope

- **Deterministic Synthetic Store:** Metrics, logs, traces, and diffs are generated by `services/simulator.py` into `shared/telemetry.db`, not scraped from a live Kubernetes cluster.
- **Single-Fault Windows:** Each injected scenario isolates one primary fault mechanism alongside controlled red herrings rather than concurrent production outages.
- **Simulated Remediation:** Approving an action seeds a synthetic `recovered` telemetry window via `/remediate/{scenario_id}` without mutating real infrastructure.

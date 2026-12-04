# TRACE — Telemetry-driven Root Cause Analysis & Causal Exploration

> **CODERED '26 · Niveus Solutions PS-02 — AI Incident Investigation for Cloud-Native Systems**  
> An evidence-linked incident investigation platform for on-call SREs that correlates metrics, logs, distributed traces, and configuration/deployment diffs under explicit human-in-the-loop control.

---

## Architecture Overview

```text
+-------------------------------------------------------------------------+
|                  SRE Console Frontend (frontend/ :5173)                 |
|  React 19 + Vite 8 + Tailwind CSS v4 + shadcn-style UI (TypeScript/JSX) |
|  Landing (/) · Overview · Workbench (+ Gemini Thinking Orb) · Topology  |
|  Evidence Explorer · Human Remediation Gate · Evaluation & Honest Scope |
+--------------------+----------------------------------+-----------------+
                     | HTTP/JSON                        | HTTP/JSON
                     v                                  v
+----------------------------------------+   +----------------------------+
|  Fault & Telemetry Simulator (:8001)   |   | Investigation Backend (:8000)|
|  services/simulator.py                 |<--| backend/main.py + agent.py |
|  POST /inject/{scenario_id}            |   | FastAPI + google-genai     |
|  POST /remediate/{scenario_id}         |   | Bounded 4-tool / 6-turn    |
|  api-gateway -> auth / order / pay/inv |   | + 429 deterministic fallback|
+--------------------+-------------------+   +-------------+--------------+
                     | Read/Write (WAL)                    | Read-Only (?mode=ro)
                     v                                     | + Pre-Aggregation Redaction
          +------------------------------------------------+-----------+
          |         Shared Telemetry Store (shared/telemetry.db)       |
          |  SQLite Tables: metrics | logs | traces | changes          |
          +------------------------------------------------------------+
```

---

## Key Features

### Frontend (`frontend/`)
- **Landing Page (`/`):** Interactive 3D geodesic sphere & cursor-reactive local illumination canvas (`HeroSphereCanvas`) that smoothly disperses into a full-viewport constellation mesh on scroll into **How TRACE Works** and **Deterministic Synthetic Scenarios**.
- **6 Connected SRE Console Dashboards (`/console/*`):**
  1. **Overview (`/console`):** Live simulator (`:8001`) and investigation API (`:8000`) health probes, deterministic baseline-vs-incident telemetry curves, 5-service topology preview, and session summary.
  2. **Investigation Workbench (`/console/investigate`):** Scenario selector (`queue_bottleneck`, `payment_latency`, `bad_config`), editable alert title, chaos toggles (`simulate_429`, `missing_metric`), **Gemini Investigation Assistant** thinking orb (`MorphOrb`), bounded tool-call timeline, and epistemic diagnosis (`Observed` / `Inferred` / `Hypotheses` + citations drawer + ruled-out causes).
  3. **Service Topology (`/console/topology`):** Interactive 5-service call graph (`api-gateway`, `auth-service`, `order-service`, `payment-service`, `inventory-service`) highlighting causal fault paths and per-service citations.
  4. **Evidence Explorer (`/console/evidence`):** Searchable, filterable view across metrics, redacted logs (`[REDACTED_SECRET]`), trace spans, config diffs, and bounded tool history.
  5. **Remediation Review (`/console/remediation`):** Explicit human-in-the-loop **Approve** / **Block** gate with confirmation modal, dry-run command inspection, and `before_p99_ms` vs. `after_p99_ms` recovery verification.
  6. **Evaluation & Honest Scope (`/console/evaluation`):** Live benchmark metrics from `GET /api/eval-results` alongside explicit prototype assumptions and scope disclosures.
- **Sample Preview Mode:** Built-in illustrative preview fixture toggle in the console top bar (`Sample Preview`) for frontend inspection when `:8000`/`:8001` are offline, clearly labeled and blocked from triggering remediation approvals.

### Core Reliability & Security Guardrails
- **Bounded Tool Execution:** Maximum 6 turns over 4 read-only tools (`list_available_metrics`, `query_metric`, `search_logs`, `get_traces_and_changes`).
- **Read-Only Telemetry & Secret Redaction:** SQLite opened in `?mode=ro`; sensitive credentials (`sk_live_...`, `sk_test_...`, `Bearer ...`, `api_key=...`, `password=...`) are redacted as `[REDACTED_SECRET]` prior to aggregation or LLM prompting.
- **Honest Degraded Fallback:** HTTP `429` throttling or `simulate_429=true` switches cleanly to deterministic metric triage (`is_ai_generated: false`) with automated remediation approval disabled.

---

## Deterministic Fault Scenarios

| Scenario ID | Entrypoint Symptom | Root-Cause Service | Key Diagnostic Mechanism |
| :--- | :--- | :--- | :--- |
| `queue_bottleneck` | `api-gateway` p99 spikes to ~2100ms | `order-service` | `CONFIG_UPDATE` sets `WORKER_CONCURRENCY=1`; `worker_queue_wait_ms` jumps `18ms → 1850ms` while CPU/memory stay normal (`inventory-service` deploy is a red herring). |
| `payment_latency` | `api-gateway` HTTP 504 surge (~2580ms) | `payment-service` | External gateway latency jumps `90ms → 2450ms`; debug logs embed a test secret to verify `[REDACTED_SECRET]` masking. |
| `bad_config` | `api-gateway` 401 rate jumps to 78% | `auth-service` | `CONFIG_UPDATE` sets `JWT_TTL_SECONDS=0`, immediately expiring newly issued tokens. |

---

## Getting Started

### 1. Frontend Console (`:5173`)
```powershell
cd frontend
npm install
npm run dev
```
Optional environment configuration (`frontend/.env`, see [frontend/.env.example](frontend/.env.example)):
```env
VITE_SIMULATOR_URL=http://localhost:8001
VITE_BACKEND_URL=http://localhost:8000
```

### 2. Simulator (`:8001`) & Investigation Backend (`:8000`)
Create `.env` in the repository root (or `backend/.env`) with your Gemini API key:
```env
GEMINI_API_KEY=your_api_key_here
```
Then start the Python services in separate terminals:
```powershell
# Terminal 1 — Fault & Telemetry Simulator (:8001)
cd services
..\backend\venv\Scripts\python.exe simulator.py

# Terminal 2 — TRACE Investigation Backend (:8000)
cd backend
.\venv\Scripts\python.exe main.py
```

---

## Repository Structure

```text
TRACE/
├── frontend/                  # React + Vite + Tailwind v4 SRE Console (:5173)
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/            # Reusable primitives (MorphOrb, Button, EmptyState, etc.)
│   │   │   ├── landing/       # Geodesic HeroSphereCanvas
│   │   │   ├── layout/        # ConsoleLayout, PageHeader, LandingHeader, DashboardHeroBand
│   │   │   ├── investigation/ # ScenarioSelector, ToolTrace, DiagnosisPanel, EpistemicTabs
│   │   │   └── remediation/   # ApprovalGate, VerificationPanel
│   │   ├── pages/             # LandingPage + 6 SRE Console dashboards
│   │   ├── context/           # ConsoleContext state & API orchestration
│   │   ├── data/              # Scenario metadata & illustrative offline fixtures
│   │   └── services/          # API client (:8001 simulator, :8000 backend)
│   ├── components.json        # shadcn/ui path & style configuration
│   └── tsconfig.json          # TypeScript + @/* path alias config
├── backend/                   # FastAPI investigation agent & read-only SQLite tools (:8000)
├── services/                  # Deterministic synthetic telemetry simulator (:8001)
├── PROJECT_CONTEXT.md         # System architecture & exact API contracts
└── README.md
```

---

## Honest Prototype Scope
- Telemetry is generated deterministically by `services/simulator.py` into `shared/telemetry.db` rather than scraped from a live Kubernetes cluster.
- Each scenario exercises one primary fault mechanism with controlled red herrings.
- Remediation approval (`POST /api/approve-action`) records a simulated `recovered` window in the testbed and does not mutate live production infrastructure.

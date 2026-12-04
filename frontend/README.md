# TRACE Frontend — SRE Console & Landing Experience

React 19 + Vite 8 + Tailwind CSS v4 frontend for **TRACE** (*Telemetry-driven Root Cause Analysis & Causal Exploration*).

---

## Routes

| Route | View | Purpose |
| :--- | :--- | :--- |
| `/` | Landing Page | Interactive geodesic 3D sphere, cursor-reactive illumination, scroll dispersion into constellation mesh, workflow & scenario quick-launch. |
| `/console` | Overview | Simulator (`:8001`) & Investigation API (`:8000`) health status, scenario telemetry cards, mini topology map, active session summary. |
| `/console/investigate` | Investigation Workbench | Scenario selection, alert override, chaos toggles (`simulate_429`, `missing_metric`), Gemini Thinking Orb (`MorphOrb`), tool-call trace, epistemic breakdown, citations drawer. |
| `/console/topology` | Service Topology | Interactive 5-service call graph (`api-gateway`, `auth-service`, `order-service`, `payment-service`, `inventory-service`) with per-node evidence inspector. |
| `/console/evidence` | Evidence Explorer | Filterable metrics, redacted logs (`[REDACTED_SECRET]`), trace spans, config diffs, and bounded tool history. |
| `/console/remediation` | Remediation Review | Human-in-the-loop Approve / Block gate with confirmation dialog and `before_p99_ms` → `after_p99_ms` recovery check. |
| `/console/evaluation` | Evaluation & Scope | Live benchmark metrics from `GET /api/eval-results` and prototype boundary disclosures. |

---

## Tech Stack & Structure

- **Framework:** React 19, Vite 8 (`@tailwindcss/vite`, `@/*` path alias)
- **Styling:** Tailwind CSS v4 (`src/index.css`)
- **UI Primitives (`src/components/ui/`):**
  - `ai-thiking-orb-and-input.tsx` (`MorphOrb` thinking animation & incident prompt stage)
  - `saa-s-template.tsx` (`Button` variants & SaaS layout primitives)
  - `TraceLogo.jsx`, `EmptyState.jsx`, `ErrorState.jsx`, `LoadingState.jsx`, `RedactedSnippet.jsx`, `MetricCard.jsx`, `StatusBadge.jsx`
- **Shadcn & TypeScript Support:** Configured via `components.json`, `tsconfig.json`, and `src/lib/utils.ts`.

---

## Local Setup & Scripts

```powershell
cd frontend
npm install
npm run dev
```

Available scripts:
- `npm run dev` — Start Vite dev server (`http://localhost:5173`)
- `npm run lint` — Run ESLint checks
- `npm run build` — Build production bundle to `dist/`
- `npm run preview` — Preview production build locally

### Backend Integration Environment Variables

Create `frontend/.env` (optional; defaults shown below):

```env
VITE_SIMULATOR_URL=http://localhost:8001
VITE_BACKEND_URL=http://localhost:8000
```

When `:8000` or `:8001` are offline, click **Sample Preview** in the console top bar to explore populated dashboards using illustrative fixture data (remediation approval remains disabled in preview mode).

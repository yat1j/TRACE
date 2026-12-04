<div align="center">

<h2>TRACE Frontend — SRE Console</h2>

<p>
  <img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8-1B1F24?style=for-the-badge&logo=vite&logoColor=FFD62E" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/TypeScript-Enabled-1E293B?style=for-the-badge&logo=typescript&logoColor=3178C6" alt="TypeScript" />
  <img src="https://img.shields.io/badge/shadcn%2Fui-Structure-09090B?style=for-the-badge" alt="shadcn structure" />
</p>

<p>
  <em>Interactive 3D geodesic landing experience and 6-dashboard SRE incident console for TRACE.</em>
</p>

</div>

---

## Routes

| Route | Page | Description |
| :--- | :--- | :--- |
| `/` | Landing Page | 3D geodesic sphere (`HeroSphereCanvas`), cursor-reactive local glow, scroll-linked dispersion mesh, 4-step workflow & scenarios. |
| `/console` | Overview | Simulator (`:8001`) & Investigation API (`:8000`) status, scenario signal charts, topology preview, session summary. |
| `/console/investigate` | Investigation Workbench | Scenario selection, alert override, chaos toggles (`simulate_429`, `missing_metric`), **Gemini Thinking Orb (`MorphOrb`)**, trace & diagnosis. |
| `/console/topology` | Service Topology | 5-service call graph (`api-gateway`, `auth-service`, `order-service`, `payment-service`, `inventory-service`) + citation inspector. |
| `/console/evidence` | Evidence Explorer | Searchable metrics, masked logs (`[REDACTED_SECRET]`), trace spans, config diffs, and bounded tool history. |
| `/console/remediation` | Remediation Review | Human-in-the-loop Approve / Block gate with confirmation modal and `before_p99_ms` → `after_p99_ms` recovery check. |
| `/console/evaluation` | Evaluation & Scope | Live benchmark metrics from `GET /api/eval-results` and prototype boundary disclosures. |

---

## UI Architecture

- **Framework:** React 19 + Vite 8 (`@tailwindcss/vite`, `@/*` path alias)
- **Styling:** Tailwind CSS v4 (`src/index.css`)
- **UI Components (`src/components/ui/`):**
  - `ai-thiking-orb-and-input.tsx` (`MorphOrb` thinking orb & prompt card)
  - `saa-s-template.tsx` (`Button` variants & SaaS framing)
  - `TraceLogo.jsx`, `EmptyState.jsx`, `ErrorState.jsx`, `LoadingState.jsx`, `RedactedSnippet.jsx`, `MetricCard.jsx`, `StatusBadge.jsx`
- **Shadcn & TypeScript Support:** Configured in `components.json`, `tsconfig.json`, and `src/lib/utils.ts`.

---

## Commands & Environment

```powershell
cd frontend
npm install
npm run dev
```

| Script | Action |
| :--- | :--- |
| `npm run dev` | Start Vite dev server at `http://localhost:5173` |
| `npm run lint` | Run ESLint across JS/JSX sources |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Serve built `dist/` bundle locally |

### Backend Endpoints (`frontend/.env`)
Create `frontend/.env` to override defaults:
```env
VITE_SIMULATOR_URL=http://localhost:8001
VITE_BACKEND_URL=http://localhost:8000
```

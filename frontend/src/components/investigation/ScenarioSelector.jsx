import { Eye, Play, RefreshCw, RotateCcw } from 'lucide-react'
import { SCENARIOS } from '../../data/scenarios.js'
import { Button } from '../ui/saa-s-template.tsx'

function ToggleItem({ checked, onChange, label, description }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="saas-subcard flex w-full items-start justify-between gap-2.5 rounded-md p-2.5 text-left transition hover:border-white/20"
    >
      <div className="min-w-0 flex-1">
        <div className="font-mono text-[11.5px] font-medium text-zinc-100">
          {label}
        </div>
        <div className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-zinc-400">
          {description}
        </div>
      </div>
      <span
        className={`mt-0.5 inline-flex h-4 w-7 shrink-0 items-center rounded-full p-0.5 transition-colors ${
          checked ? 'bg-white' : 'bg-zinc-800'
        }`}
      >
        <span
          className={`h-3 w-3 rounded-full transition-transform ${
            checked ? 'translate-x-3 bg-black' : 'translate-x-0 bg-zinc-400'
          }`}
        />
      </span>
    </button>
  )
}

export default function ScenarioSelector({
  selectedScenario,
  onSelectScenario,
  alertTitle,
  onAlertTitleChange,
  alertTitleEdited,
  onResetAlertTitle,
  simulate429,
  onToggle429,
  missingMetric,
  onToggleMissingMetric,
  isRunning,
  phaseText,
  isIllustrativePreview,
  onRunInvestigation,
  onLoadPreview,
}) {
  return (
    <section
      aria-labelledby="trigger-heading"
      className="saas-card flex h-full flex-col justify-between gap-4 rounded-xl p-5"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <div>
            <h2 id="trigger-heading" className="text-sm font-medium text-white">
              Incident Trigger
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Seeds :8001 then investigates :8000
            </p>
          </div>
          <span className="rounded border border-white/10 bg-zinc-950 px-2 py-0.5 font-mono text-[11px] font-medium text-[#7C8DFF]">
            {selectedScenario}
          </span>
        </div>

        {/* 3 Compact Scenario Choices */}
        <div className="space-y-2" role="radiogroup" aria-label="Fault scenario">
          {SCENARIOS.map((sc) => {
            const isSelected = selectedScenario === sc.id
            return (
              <button
                key={sc.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectScenario(sc.id)}
                className={`w-full rounded-md border px-3 py-2.5 text-left transition ${
                  isSelected
                    ? 'border-white/35 bg-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                    : 'border-white/[0.07] bg-zinc-950/90 hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-white">
                    {sc.name}
                  </span>
                  <span className="font-mono text-[10.5px] text-zinc-400">
                    {sc.targetService}
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-1 text-[11px] text-zinc-400">
                  {sc.symptom}
                </p>
              </button>
            )
          })}
        </div>

        {/* Editable Alert Title */}
        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="alert-title-input"
              className="text-xs font-medium text-zinc-300"
            >
              Alert Title
            </label>
            {alertTitleEdited && (
              <button
                type="button"
                onClick={onResetAlertTitle}
                className="inline-flex items-center gap-1 text-xs text-[#7C8DFF] hover:text-white"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
          <input
            id="alert-title-input"
            type="text"
            value={alertTitle}
            onChange={(e) => onAlertTitleChange(e.target.value)}
            placeholder="Alert title sent to POST /api/investigate"
            className="mt-1.5 w-full rounded-md border border-white/[0.1] bg-black px-3 py-2 text-xs text-zinc-100 placeholder-zinc-600 focus:border-white/35 focus:outline-none"
          />
        </div>

        {/* Chaos & Observability Toggles Side-by-Side */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <ToggleItem
            checked={simulate429}
            onChange={onToggle429}
            label="simulate_429"
            description="HTTP 429 rate-limit fallback."
          />
          <ToggleItem
            checked={missingMetric}
            onChange={onToggleMissingMetric}
            label="missing_metric"
            description="Omits primary queue metric."
          />
        </div>
      </div>

      <div className="space-y-2 border-t border-white/[0.08] pt-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            variant="gradient"
            disabled={isRunning}
            onClick={onRunInvestigation}
            className="flex-1"
          >
            {isRunning ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Running...</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Run Investigation</span>
              </>
            )}
          </Button>

          {!isIllustrativePreview && (
            <Button
              type="button"
              variant="secondary"
              disabled={isRunning}
              onClick={onLoadPreview}
            >
              <Eye className="h-3.5 w-3.5 text-[#7C8DFF]" aria-hidden="true" />
              <span>Preview</span>
            </Button>
          )}
        </div>

        {isRunning && phaseText && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-md border border-white/15 bg-white/[0.04] px-3 py-2 text-xs leading-relaxed text-zinc-200"
          >
            {phaseText}
          </div>
        )}
      </div>
    </section>
  )
}

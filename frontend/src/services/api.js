export const SIMULATOR_BASE_URL =
  import.meta.env?.VITE_SIMULATOR_URL || 'http://localhost:8001'
export const BACKEND_BASE_URL =
  import.meta.env?.VITE_BACKEND_URL || 'http://localhost:8000'

export class ApiError extends Error {
  constructor(message, { status = null, url = '', detail = null, isNetwork = false } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.url = url
    this.detail = detail
    this.isNetwork = isNetwork
  }
}

async function requestJson(url, options = {}, timeoutMs = 10000) {
  const controller = new AbortController()
  const timerId = window.setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    })

    const rawText = await response.text()
    let parsed = null
    if (rawText) {
      try {
        parsed = JSON.parse(rawText)
      } catch {
        parsed = null
      }
    }

    if (!response.ok) {
      const detail =
        parsed?.detail ||
        parsed?.message ||
        rawText ||
        `HTTP ${response.status}`
      throw new ApiError(`Request failed (${response.status}): ${detail}`, {
        status: response.status,
        url,
        detail,
      })
    }

    if (parsed === null) {
      throw new ApiError('Server returned an empty or non-JSON response.', {
        status: response.status,
        url,
      })
    }

    return parsed
  } catch (err) {
    if (err instanceof ApiError) {
      throw err
    }
    if (err?.name === 'AbortError') {
      throw new ApiError(
        `Request timed out after ${Math.round(timeoutMs / 1000)}s (${url}).`,
        { url, isNetwork: true },
      )
    }
    throw new ApiError(
      `Unable to reach service at ${url}. Verify the server is running.`,
      { url, isNetwork: true, detail: err?.message || String(err) },
    )
  } finally {
    window.clearTimeout(timerId)
  }
}

export function getSimulatorHealth() {
  return requestJson(`${SIMULATOR_BASE_URL}/health`, { method: 'GET' }, 4500)
}

export function getBackendHealth() {
  return requestJson(`${BACKEND_BASE_URL}/health`, { method: 'GET' }, 4500)
}

export function getScenarios() {
  return requestJson(`${SIMULATOR_BASE_URL}/scenarios`, { method: 'GET' }, 5000)
}

export function injectScenario(scenarioId) {
  return requestJson(
    `${SIMULATOR_BASE_URL}/inject/${encodeURIComponent(scenarioId)}`,
    { method: 'POST' },
    10000,
  )
}

export function runInvestigation({
  scenario_id,
  alert_title = '',
  simulate_429 = false,
  missing_metric = false,
}) {
  return requestJson(
    `${BACKEND_BASE_URL}/api/investigate`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scenario_id,
        alert_title,
        simulate_429: Boolean(simulate_429),
        missing_metric: Boolean(missing_metric),
      }),
    },
    90000,
  )
}

export function approveRemediation({ scenario_id, approved }) {
  return requestJson(
    `${BACKEND_BASE_URL}/api/approve-action`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scenario_id,
        approved: Boolean(approved),
      }),
    },
    18000,
  )
}

export function getEvalResults() {
  return requestJson(
    `${BACKEND_BASE_URL}/api/eval-results`,
    { method: 'GET' },
    8000,
  )
}

export function isValidVerificationResponse(data) {
  if (!data || typeof data !== 'object') return false
  if (data.status !== 'executed_and_verified') return false
  const v = data.verification
  if (!v || typeof v !== 'object') return false
  if (v.status !== 'recovered') return false
  const hasBefore = typeof v.before_p99_ms === 'number' && Number.isFinite(v.before_p99_ms)
  const hasAfter = typeof v.after_p99_ms === 'number' && Number.isFinite(v.after_p99_ms)
  return hasBefore && hasAfter && Boolean(v.applied_action)
}

export function parseEvalPayload(raw) {
  if (!raw || typeof raw !== 'object') {
    return { status: 'placeholder', reason: 'Empty evaluation payload.' }
  }
  if (raw.status === 'placeholder') {
    return {
      status: 'placeholder',
      message:
        raw.message ||
        'Evaluation results not yet generated. Run the eval harness to populate eval/results.json.',
      resultsPath: raw.results_path || null,
    }
  }

  // Shape A: { trace: {...}, baseline: {...}, per_scenario: [...] }
  if (raw.trace && raw.baseline) {
    return {
      status: 'ready',
      total_trials: raw.total_trials ?? raw.trace.total_trials ?? null,
      trace: raw.trace,
      baseline: raw.baseline,
      per_scenario: Array.isArray(raw.per_scenario) ? raw.per_scenario : [],
      raw,
    }
  }

  // Shape B: { methods: { trace: {...}, baseline: {...} }, per_scenario: [...] }
  if (raw.methods && (raw.methods.trace || raw.methods.TRACE)) {
    const t = raw.methods.trace || raw.methods.TRACE
    const b = raw.methods.baseline || raw.methods.raw_log_baseline || null
    return {
      status: 'ready',
      total_trials: raw.total_trials ?? t?.total_trials ?? null,
      trace: {
        method: t?.method || 'TRACE (Tool-Connected Gemini)',
        top1_accuracy_pct: t?.top1_accuracy_pct ?? t?.accuracy_pct ?? null,
        top3_accuracy_pct: t?.top3_accuracy_pct ?? null,
        correct_trials: t?.correct_trials ?? null,
        total_trials: t?.total_trials ?? null,
        avg_mttd_ms: t?.avg_mttd_ms ?? t?.avg_latency_ms ?? null,
        avg_tokens: t?.avg_tokens ?? null,
        cost_per_incident_usd: t?.cost_per_incident_usd ?? t?.avg_cost_usd ?? null,
        misses: t?.misses ?? null,
      },
      baseline: b
        ? {
            method: b?.method || 'Raw-Log Gemini Baseline',
            top1_accuracy_pct: b?.top1_accuracy_pct ?? b?.accuracy_pct ?? null,
            top3_accuracy_pct: b?.top3_accuracy_pct ?? null,
            correct_trials: b?.correct_trials ?? null,
            total_trials: b?.total_trials ?? null,
            avg_mttd_ms: b?.avg_mttd_ms ?? b?.avg_latency_ms ?? null,
            avg_tokens: b?.avg_tokens ?? null,
            cost_per_incident_usd:
              b?.cost_per_incident_usd ?? b?.avg_cost_usd ?? null,
            misses: b?.misses ?? null,
          }
        : null,
      per_scenario: Array.isArray(raw.per_scenario) ? raw.per_scenario : [],
      raw,
    }
  }

  // Shape C: { summary: {...}, scenarios: [...] } from genuine eval output
  if (
    raw.summary &&
    Number(raw.summary.total_scenarios) > 0 &&
    Array.isArray(raw.scenarios) &&
    raw.scenarios.length > 0
  ) {
    return {
      status: 'ready',
      summary: raw.summary,
      scenarios: raw.scenarios,
      raw,
    }
  }

  return {
    status: 'placeholder',
    message:
      raw.message ||
      'Evaluation results not yet generated. Run the eval harness to produce measured benchmark output.',
    resultsPath: raw.results_path || null,
  }
}

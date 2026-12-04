import { useCallback, useEffect, useRef, useState } from 'react'
import { ConsoleContext } from './consoleContext.js'
import { buildIllustrativePreview } from '../data/illustrativePreview.js'
import { getScenarioById } from '../data/scenarios.js'
import {
  approveRemediation,
  getBackendHealth,
  getEvalResults,
  getScenarios,
  getSimulatorHealth,
  injectScenario,
  isValidVerificationResponse,
  parseEvalPayload,
  runInvestigation,
} from '../services/api.js'

export function ConsoleProvider({ children }) {
  const [selectedScenario, setSelectedScenarioState] =
    useState('queue_bottleneck')
  const [alertTitle, setAlertTitle] = useState(
    () => getScenarioById('queue_bottleneck').defaultAlert,
  )
  const [alertTitleEdited, setAlertTitleEdited] = useState(false)
  const [simulate429, setSimulate429] = useState(false)
  const [missingMetric, setMissingMetric] = useState(false)

  // Live service health & simulator state
  const [simulatorHealth, setSimulatorHealth] = useState({
    status: 'unknown',
    data: null,
    error: null,
    checkedAt: null,
  })
  const [backendHealth, setBackendHealth] = useState({
    status: 'unknown',
    data: null,
    error: null,
    checkedAt: null,
  })
  const [simulatorCatalog, setSimulatorCatalog] = useState(null)
  const [healthRefreshing, setHealthRefreshing] = useState(false)

  // Investigation state (strictly API-driven; never populated with fake success)
  const [investigationState, setInvestigationState] = useState('idle')
  const [investigationPhase, setInvestigationPhase] = useState('')
  const [investigationError, setInvestigationError] = useState(null)
  const [investigation, setInvestigation] = useState(null)
  const [isIllustrativePreview, setIsIllustrativePreview] = useState(false)
  const [lastInjectMeta, setLastInjectMeta] = useState(null)
  const [activeCitationId, setActiveCitationId] = useState(null)

  // Remediation review gate state machine
  // 'idle' | 'submitting' | 'blocked' | 'verified' | 'error'
  const [gateState, setGateState] = useState('idle')
  const [gateError, setGateError] = useState(null)
  const [verification, setVerification] = useState(null)
  const [gateDecisionMeta, setGateDecisionMeta] = useState(null)
  const approvalInFlightRef = useRef(false)

  // Evaluation results state
  const [evalState, setEvalState] = useState('idle')
  const [evalData, setEvalData] = useState(null)
  const [evalError, setEvalError] = useState(null)

  const selectScenario = useCallback(
    (scenarioId, { preserveAlertIfEdited = false } = {}) => {
      const scenarioObj = getScenarioById(scenarioId)
      setSelectedScenarioState(scenarioObj.id)
      if (!preserveAlertIfEdited || !alertTitleEdited) {
        setAlertTitle(scenarioObj.defaultAlert)
        setAlertTitleEdited(false)
      }
      if (isIllustrativePreview) {
        const preview = buildIllustrativePreview(scenarioObj.id, {
          simulate429,
          missingMetric,
        })
        setInvestigation(preview)
        setActiveCitationId(preview.citations?.[0]?.id || null)
        setInvestigationState(
          preview.status === 'degraded_fallback'
            ? 'degraded_fallback'
            : 'completed',
        )
      }
      // Reset gate state when switching to a scenario that doesn't match the current decision
      setGateState('idle')
      setGateError(null)
      setVerification(null)
      setGateDecisionMeta(null)
    },
    [alertTitleEdited, isIllustrativePreview, missingMetric, simulate429],
  )

  const loadIllustrativePreview = useCallback(
    (overrideScenarioId = null) => {
      const targetId = overrideScenarioId || selectedScenario
      const scenarioObj = getScenarioById(targetId)
      if (targetId !== selectedScenario) {
        setSelectedScenarioState(targetId)
        setAlertTitle(scenarioObj.defaultAlert)
        setAlertTitleEdited(false)
      }
      const preview = buildIllustrativePreview(targetId, {
        simulate429,
        missingMetric,
      })
      setIsIllustrativePreview(true)
      setInvestigation(preview)
      setInvestigationError(null)
      setInvestigationPhase('')
      setActiveCitationId(preview.citations?.[0]?.id || null)
      setInvestigationState(
        preview.status === 'degraded_fallback'
          ? 'degraded_fallback'
          : 'completed',
      )
      setGateState('idle')
      setGateError(null)
      setVerification(null)
      setGateDecisionMeta(null)
    },
    [missingMetric, selectedScenario, simulate429],
  )

  const clearIllustrativePreview = useCallback(() => {
    setIsIllustrativePreview(false)
    setInvestigation(null)
    setInvestigationState('idle')
    setInvestigationError(null)
    setActiveCitationId(null)
    setGateState('idle')
    setGateError(null)
    setVerification(null)
  }, [])

  const handleAlertTitleChange = useCallback((value) => {
    setAlertTitle(value)
    setAlertTitleEdited(true)
  }, [])

  const resetAlertTitleToDefault = useCallback(() => {
    const scenarioObj = getScenarioById(selectedScenario)
    setAlertTitle(scenarioObj.defaultAlert)
    setAlertTitleEdited(false)
  }, [selectedScenario])

  const refreshSystemStatus = useCallback(async () => {
    setHealthRefreshing(true)
    const nowIso = new Date().toISOString()

    const [simRes, backRes, catRes] = await Promise.allSettled([
      getSimulatorHealth(),
      getBackendHealth(),
      getScenarios(),
    ])

    if (simRes.status === 'fulfilled') {
      setSimulatorHealth({
        status: simRes.value?.status === 'ok' ? 'connected' : 'degraded',
        data: simRes.value,
        error: null,
        checkedAt: nowIso,
      })
    } else {
      setSimulatorHealth({
        status: 'disconnected',
        data: null,
        error: simRes.reason?.message || 'Simulator (:8001) unreachable',
        checkedAt: nowIso,
      })
    }

    if (backRes.status === 'fulfilled') {
      setBackendHealth({
        status: backRes.value?.status === 'ok' ? 'connected' : 'degraded',
        data: backRes.value,
        error: null,
        checkedAt: nowIso,
      })
    } else {
      setBackendHealth({
        status: 'disconnected',
        data: null,
        error: backRes.reason?.message || 'Backend (:8000) unreachable',
        checkedAt: nowIso,
      })
    }

    if (catRes.status === 'fulfilled') {
      setSimulatorCatalog(catRes.value)
    }

    setHealthRefreshing(false)
  }, [])

  const triggerInvestigation = useCallback(
    async (overrideScenarioId = null, options = {}) => {
      const targetScenarioId = overrideScenarioId || selectedScenario
      const scenarioObj = getScenarioById(targetScenarioId)
      if (overrideScenarioId && overrideScenarioId !== selectedScenario) {
        setSelectedScenarioState(targetScenarioId)
        setAlertTitle(scenarioObj.defaultAlert)
        setAlertTitleEdited(false)
      }

      const customPrompt =
        typeof options?.alertOverride === 'string' && options.alertOverride.trim()
          ? options.alertOverride.trim()
          : null

      const effectiveAlertInput =
        customPrompt ||
        (overrideScenarioId && overrideScenarioId !== selectedScenario
          ? scenarioObj.defaultAlert
          : alertTitle.trim() || scenarioObj.defaultAlert)

      if (customPrompt) {
        setAlertTitle(customPrompt)
        setAlertTitleEdited(true)
      }

      setInvestigationState('injecting')
      setIsIllustrativePreview(false)
      setInvestigationPhase(
        `Seeding deterministic telemetry via POST /inject/${targetScenarioId}...`,
      )
      setInvestigationError(null)
      setGateState('idle')
      setGateError(null)
      setVerification(null)
      setGateDecisionMeta(null)

      try {
        const injectMeta = await injectScenario(targetScenarioId)
        setLastInjectMeta(injectMeta)

        const resolvedAlertTitle =
          customPrompt ||
          (alertTitleEdited && !(overrideScenarioId && overrideScenarioId !== selectedScenario)
            ? effectiveAlertInput
            : injectMeta?.alert_title || effectiveAlertInput)

        setInvestigationState('investigating')
        setInvestigationPhase(
          simulate429
            ? 'Invoking POST /api/investigate with simulate_429=true (bounded backoff & fallback)...'
            : 'Invoking POST /api/investigate (Gemini bounded tool-calling loop, max 6 turns)...',
        )

        const data = await runInvestigation({
          scenario_id: targetScenarioId,
          alert_title: resolvedAlertTitle,
          simulate_429: simulate429,
          missing_metric: missingMetric,
        })

        const enriched = {
          ...data,
          incident_id: data.incident_id || injectMeta?.incident_id || null,
          alert_title: data.alert_title || resolvedAlertTitle,
          affected_entry_service:
            data.affected_entry_service ||
            injectMeta?.affected_entry_service ||
            'api-gateway',
          time_window: data.time_window || injectMeta?.time_window || null,
          _received_at: new Date().toISOString(),
          _requested_missing_metric: missingMetric,
          _requested_simulate_429: simulate429,
        }

        setInvestigation(enriched)
        setActiveCitationId(enriched.citations?.[0]?.id || null)

        const isDegraded =
          enriched.status === 'degraded_fallback' ||
          enriched.is_ai_generated === false
        setInvestigationState(isDegraded ? 'degraded_fallback' : 'completed')
        setInvestigationPhase('')
        refreshSystemStatus()
        return enriched
      } catch (err) {
        setInvestigationState('error')
        setInvestigationPhase('')
        setInvestigationError(
          err?.message ||
            'Failed to complete fault injection or investigation request.',
        )
        refreshSystemStatus()
        return null
      }
    },
    [
      alertTitle,
      alertTitleEdited,
      missingMetric,
      refreshSystemStatus,
      selectedScenario,
      simulate429,
    ],
  )

  const handleToggle429 = useCallback(
    (nextVal) => {
      setSimulate429(nextVal)
      if (isIllustrativePreview) {
        const preview = buildIllustrativePreview(selectedScenario, {
          simulate429: nextVal,
          missingMetric,
        })
        setInvestigation(preview)
        setActiveCitationId(preview.citations?.[0]?.id || null)
        setInvestigationState(
          preview.status === 'degraded_fallback'
            ? 'degraded_fallback'
            : 'completed',
        )
      }
    },
    [isIllustrativePreview, missingMetric, selectedScenario],
  )

  const handleToggleMissingMetric = useCallback(
    (nextVal) => {
      setMissingMetric(nextVal)
      if (isIllustrativePreview) {
        const preview = buildIllustrativePreview(selectedScenario, {
          simulate429,
          missingMetric: nextVal,
        })
        setInvestigation(preview)
        setActiveCitationId(preview.citations?.[0]?.id || null)
        setInvestigationState(
          preview.status === 'degraded_fallback'
            ? 'degraded_fallback'
            : 'completed',
        )
      }
    },
    [isIllustrativePreview, selectedScenario, simulate429],
  )

  const submitRemediationDecision = useCallback(
    async (approved) => {
      if (approvalInFlightRef.current) return null

      if (isIllustrativePreview) {
        setGateState('error')
        setGateError(
          'Illustrative preview mode is active. Remediation approval requires a live investigation from :8000 and :8001.',
        )
        return null
      }

      // Guard: require a completed AI investigation matching the selected scenario when approving
      if (approved) {
        const isDegraded =
          investigation?.status === 'degraded_fallback' ||
          investigation?.is_ai_generated === false
        const scenarioMismatch =
          !investigation || investigation.scenario_id !== selectedScenario
        if (isDegraded || scenarioMismatch || investigationState === 'error') {
          setGateState('error')
          setGateError(
            isDegraded
              ? 'Approval disabled while investigation is in deterministic degraded fallback mode.'
              : 'Run a completed AI investigation for the selected scenario before approving remediation.',
          )
          return null
        }
      }

      approvalInFlightRef.current = true
      setGateState('submitting')
      setGateError(null)

      try {
        const response = await approveRemediation({
          scenario_id: selectedScenario,
          approved,
        })

        if (!approved) {
          if (response?.status === 'blocked') {
            setGateState('blocked')
            setVerification(null)
            setGateDecisionMeta({
              scenario_id: response.scenario_id || selectedScenario,
              message: response.message || 'Action blocked by SRE',
              decidedAt: new Date().toISOString(),
            })
            refreshSystemStatus()
            return response
          }
          setGateState('error')
          setGateError(
            `Unexpected response when blocking action: ${JSON.stringify(response)}`,
          )
          return null
        }

        if (!isValidVerificationResponse(response)) {
          setGateState('error')
          setGateError(
            'Backend did not return a valid "executed_and_verified" status with recovery verification metrics. Remediation cannot be confirmed.',
          )
          setVerification(null)
          return null
        }

        setGateState('verified')
        setVerification(response.verification)
        setGateDecisionMeta({
          scenario_id: response.scenario_id || selectedScenario,
          decidedAt: new Date().toISOString(),
        })
        refreshSystemStatus()
        return response
      } catch (err) {
        setGateState('error')
        setVerification(null)
        setGateError(
          err?.message ||
            'Approval request failed. No remediation confirmation was received.',
        )
        return null
      } finally {
        approvalInFlightRef.current = false
      }
    },
    [
      investigation,
      investigationState,
      isIllustrativePreview,
      refreshSystemStatus,
      selectedScenario,
    ],
  )

  const refreshEvalResults = useCallback(async () => {
    setEvalState('loading')
    setEvalError(null)
    try {
      const raw = await getEvalResults()
      const parsed = parseEvalPayload(raw)
      if (parsed.status === 'ready') {
        setEvalState('ready')
        setEvalData(parsed)
      } else {
        setEvalState('placeholder')
        setEvalData(parsed)
      }
    } catch (err) {
      setEvalState('error')
      setEvalError(
        err?.message ||
          'Unable to fetch evaluation results from GET /api/eval-results.',
      )
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    Promise.allSettled([
      getSimulatorHealth(),
      getBackendHealth(),
      getScenarios(),
    ]).then(([simRes, backRes, catRes]) => {
      if (cancelled) return
      const nowIso = new Date().toISOString()

      if (simRes.status === 'fulfilled') {
        setSimulatorHealth({
          status: simRes.value?.status === 'ok' ? 'connected' : 'degraded',
          data: simRes.value,
          error: null,
          checkedAt: nowIso,
        })
      } else {
        setSimulatorHealth({
          status: 'disconnected',
          data: null,
          error: simRes.reason?.message || 'Simulator (:8001) unreachable',
          checkedAt: nowIso,
        })
      }

      if (backRes.status === 'fulfilled') {
        setBackendHealth({
          status: backRes.value?.status === 'ok' ? 'connected' : 'degraded',
          data: backRes.value,
          error: null,
          checkedAt: nowIso,
        })
      } else {
        setBackendHealth({
          status: 'disconnected',
          data: null,
          error: backRes.reason?.message || 'Backend (:8000) unreachable',
          checkedAt: nowIso,
        })
      }

      if (catRes.status === 'fulfilled') {
        setSimulatorCatalog(catRes.value)
      }
    })

    return () => {
      cancelled = true
    }
  }, [])

  const value = {
    selectedScenario,
    selectScenario,
    alertTitle,
    setAlertTitle: handleAlertTitleChange,
    alertTitleEdited,
    resetAlertTitleToDefault,
    simulate429,
    setSimulate429: handleToggle429,
    missingMetric,
    setMissingMetric: handleToggleMissingMetric,

    simulatorHealth,
    backendHealth,
    simulatorCatalog,
    healthRefreshing,
    refreshSystemStatus,

    investigationState,
    investigationPhase,
    investigationError,
    investigation,
    isIllustrativePreview,
    loadIllustrativePreview,
    clearIllustrativePreview,
    lastInjectMeta,
    activeCitationId,
    setActiveCitationId,
    triggerInvestigation,

    gateState,
    gateError,
    verification,
    gateDecisionMeta,
    submitRemediationDecision,

    evalState,
    evalData,
    evalError,
    refreshEvalResults,
  }

  return (
    <ConsoleContext.Provider value={value}>{children}</ConsoleContext.Provider>
  )
}

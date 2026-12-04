import { getScenarioById } from './scenarios.js'

const BASE_PREVIEWS = {
  queue_bottleneck: {
    status: 'completed',
    is_ai_generated: true,
    scenario_id: 'queue_bottleneck',
    incident_id: 'preview-queue_bottleneck-001',
    alert_title: 'High p99 Latency on api-gateway (2100ms > 500ms SLO)',
    affected_entry_service: 'api-gateway',
    model: 'gemini-3.8-flash',
    root_cause_service: 'order-service',
    root_cause_title: 'Order Worker Pool Starvation (WORKER_CONCURRENCY=1)',
    confidence_score: 94,
    uncertainty_reason:
      'All core telemetry signals aligned; minor residual variance from synthetic sampling window.',
    observability_gaps: [],
    epistemic_breakdown: {
      observed: [
        'order-service.worker_queue_wait_ms spiked from 18.0ms baseline to 1850.0ms incident avg (+10178%).',
        'order-service cpu_percent (32.0%) and memory_percent (44.0%) remained flat.',
        'CONFIG_UPDATE on order-service changed WORKER_CONCURRENCY from 16 to 1.',
      ],
      inferred: [
        'Single-worker concurrency caused internal request queuing that propagated 1950ms+ delays to api-gateway.',
      ],
      hypotheses: [
        'Restoring WORKER_CONCURRENCY=16 will drain the backlog and return api-gateway p99 latency near 118ms.',
      ],
    },
    ruled_out_causes: [
      {
        service: 'inventory-service',
        reason:
          'Recent v2.4.1 deploy is a red herring; order-service -> inventory-service spans remained healthy at 35ms OK.',
      },
      {
        service: 'auth-service',
        reason: 'api-gateway -> auth-service trace spans remained healthy at 19ms OK.',
      },
    ],
    citations: [
      {
        id: 'C1',
        source_type: 'metric',
        service: 'order-service',
        reference: 'metrics.order-service.worker_queue_wait_ms',
        snippet:
          'baseline_avg=18.0, incident_avg=1850.0, incident_p99=1882.4, delta_pct=+10177.78%',
      },
      {
        id: 'C2',
        source_type: 'trace',
        service: 'order-service',
        reference: 'traces.tr-902 (api-gateway -> order-service)',
        snippet:
          'edge=api-gateway -> order-service | avg_duration_ms=1965.0 | status=TIMEOUT_WARN | error_msg="order-service response exceeded 1500ms soft timeout"',
      },
      {
        id: 'C3',
        source_type: 'change',
        service: 'order-service',
        reference: 'changes.order-service.CONFIG_UPDATE',
        snippet: '- WORKER_CONCURRENCY=16\n+ WORKER_CONCURRENCY=1',
      },
      {
        id: 'C4',
        source_type: 'log',
        service: 'order-service',
        reference: 'logs.order-service.ERROR',
        snippet:
          '[ERROR] trace_id=tr-903 Request waited 1850ms in worker queue before dispatch (WORKER_CONCURRENCY=1)',
      },
    ],
    proposed_remediation: {
      action_title: 'Scale order-service WORKER_CONCURRENCY from 1 to 16',
      dry_run_command:
        'kubectl set env deployment/order-service WORKER_CONCURRENCY=16 --dry-run=client',
      risk_level: 'LOW',
      expected_impact:
        'Eliminates worker queue starvation and restores api-gateway p99 latency from ~2100ms to ~118ms.',
    },
    investigation_trace: [
      {
        step_num: 1,
        tool_name: 'list_available_metrics',
        args: { missing_metric_mode: false },
        result_summary:
          'Found 4 metrics across 2 services: api-gateway.p99_latency_ms, order-service.cpu_percent, order-service.memory_percent, order-service.worker_queue_wait_ms',
      },
      {
        step_num: 2,
        tool_name: 'query_metric',
        args: { service: 'order-service', metric_name: 'worker_queue_wait_ms' },
        result_summary:
          'order-service.worker_queue_wait_ms: baseline_avg=18.0, incident_avg=1850.0, incident_p99=1882.4, delta=+10177.78%',
      },
      {
        step_num: 3,
        tool_name: 'get_traces_and_changes',
        args: { service: 'order-service' },
        result_summary:
          'order-service: 2 slow/failed span groups, 2 healthy span groups, 2 recent changes; worst span api-gateway -> order-service (1965.0ms, TIMEOUT_WARN)',
      },
      {
        step_num: 4,
        tool_name: 'search_logs',
        args: { service: 'order-service', level: 'ERROR' },
        result_summary:
          'Returned 5 ERROR logs for order-service; latest: "Request waited 1850ms in worker queue before dispatch (WORKER_CONCURRENCY=1)"',
      },
    ],
    retry_attempts: 0,
    duration_ms: 2140.4,
    input_tokens: 1840,
    output_tokens: 420,
    estimated_cost_usd: 0.000528,
  },

  payment_latency: {
    status: 'completed',
    is_ai_generated: true,
    scenario_id: 'payment_latency',
    incident_id: 'preview-payment_latency-001',
    alert_title: 'HTTP 504 Gateway Timeout Surge on api-gateway (p99=2580ms)',
    affected_entry_service: 'api-gateway',
    model: 'gemini-3.8-flash',
    root_cause_service: 'payment-service',
    root_cause_title:
      'External Payment Gateway Latency Cascade (payment_external_latency_ms=2450ms)',
    confidence_score: 96,
    uncertainty_reason:
      'External vendor gateway resides outside internal instrumentation; internal span timing isolates the stall cleanly to payment-service.',
    observability_gaps: [],
    epistemic_breakdown: {
      observed: [
        'payment-service.payment_external_latency_ms spiked from 90.0ms baseline to 2450.0ms incident avg.',
        'api-gateway.http_504_rate jumped from 0.0% baseline to 42.5% during incident.',
        'payment-service DEBUG log contained a credential that was scrubbed as [REDACTED_SECRET] pre-aggregation.',
      ],
      inferred: [
        'Exceeding caller timeouts on payment-service caused cascading HTTP 504 responses through order-service to api-gateway.',
      ],
      hypotheses: [
        'Failing over payment-service to the secondary payment gateway with a circuit breaker will restore p99 latency near 124ms.',
      ],
    },
    ruled_out_causes: [
      {
        service: 'order-service',
        reason: 'Only fails while awaiting downstream payment-service RPC.',
      },
      {
        service: 'auth-service',
        reason: 'Token validation telemetry remained normal throughout the incident.',
      },
    ],
    citations: [
      {
        id: 'C1',
        source_type: 'metric',
        service: 'payment-service',
        reference: 'metrics.payment-service.payment_external_latency_ms',
        snippet:
          'baseline_avg=90.0, incident_avg=2450.0, incident_p99=2498.5, delta_pct=+2622.22%',
      },
      {
        id: 'C2',
        source_type: 'trace',
        service: 'payment-service',
        reference: 'traces.tr-904 (order-service -> payment-service)',
        snippet:
          'edge=order-service -> payment-service | avg_duration_ms=2450.0 | status=HTTP_504 | error_msg="Upstream payment gateway delayed 2400ms+"',
      },
      {
        id: 'C3',
        source_type: 'log',
        service: 'payment-service',
        reference: 'logs.payment-service.DEBUG',
        snippet:
          '[DEBUG] Calling external payment gateway endpoint=https://pay-v2.vendor.internal/v2/charge [REDACTED_SECRET] timeout_ms=2500',
      },
    ],
    proposed_remediation: {
      action_title:
        'Fail over payment-service to secondary payment gateway with circuit breaker',
      dry_run_command:
        'kubectl set env deployment/payment-service PSP_FAILOVER=secondary CIRCUIT_BREAKER_MS=800 --dry-run=client',
      risk_level: 'MEDIUM',
      expected_impact:
        'Eliminates upstream HTTP 504 cascades and returns gateway p99 latency from 2580ms to ~124ms.',
    },
    investigation_trace: [
      {
        step_num: 1,
        tool_name: 'list_available_metrics',
        args: { missing_metric_mode: false },
        result_summary:
          'Found 4 metrics across 2 services: api-gateway.http_504_rate, api-gateway.p99_latency_ms, payment-service.cpu_percent, payment-service.payment_external_latency_ms',
      },
      {
        step_num: 2,
        tool_name: 'query_metric',
        args: {
          service: 'payment-service',
          metric_name: 'payment_external_latency_ms',
        },
        result_summary:
          'payment-service.payment_external_latency_ms: baseline_avg=90.0, incident_avg=2450.0, incident_p99=2498.5, delta=+2622.22%',
      },
      {
        step_num: 3,
        tool_name: 'get_traces_and_changes',
        args: { service: 'payment-service' },
        result_summary:
          'payment-service: 1 slow/failed span group, 0 healthy span groups, 1 recent change; worst span order-service -> payment-service (2450.0ms, HTTP_504)',
      },
      {
        step_num: 4,
        tool_name: 'search_logs',
        args: { service: 'payment-service', level: 'ALL' },
        result_summary:
          'Returned 8 ALL logs for payment-service; credential masked as [REDACTED_SECRET]',
      },
    ],
    retry_attempts: 0,
    duration_ms: 1980.6,
    input_tokens: 1710,
    output_tokens: 390,
    estimated_cost_usd: 0.000491,
  },

  bad_config: {
    status: 'completed',
    is_ai_generated: true,
    scenario_id: 'bad_config',
    incident_id: 'preview-bad_config-001',
    alert_title: 'Authentication 401 Spike on api-gateway (auth_401_rate=78%)',
    affected_entry_service: 'api-gateway',
    model: 'gemini-3.8-flash',
    root_cause_service: 'auth-service',
    root_cause_title: 'Bad Config Rollout: JWT_TTL_SECONDS=0 Causes Instant Expiry',
    confidence_score: 98,
    uncertainty_reason:
      'Change diff timestamp, auth_401_rate spike, and HTTP_401 trace spans align directly.',
    observability_gaps: [],
    epistemic_breakdown: {
      observed: [
        'auth-service.auth_401_rate surged from 0.1% baseline to 78.0% incident avg.',
        'CONFIG_UPDATE on auth-service changed JWT_TTL_SECONDS from 3600 to 0.',
        'api-gateway -> auth-service spans failed with status HTTP_401.',
      ],
      inferred: [
        'Setting JWT_TTL_SECONDS=0 causes newly issued tokens to expire immediately on validation.',
      ],
      hypotheses: [
        'Rolling back JWT_TTL_SECONDS to 3600 will restore token validation and drop auth_401_rate to 0.1%.',
      ],
    },
    ruled_out_causes: [
      {
        service: 'order-service',
        reason: 'api-gateway -> order-service spans remained healthy at 92ms OK.',
      },
      {
        service: 'api-gateway',
        reason: 'Relaying 401 failures verbatim from auth-service middleware.',
      },
    ],
    citations: [
      {
        id: 'C1',
        source_type: 'change',
        service: 'auth-service',
        reference: 'changes.auth-service.CONFIG_UPDATE',
        snippet: '- JWT_TTL_SECONDS=3600\n+ JWT_TTL_SECONDS=0',
      },
      {
        id: 'C2',
        source_type: 'metric',
        service: 'auth-service',
        reference: 'metrics.auth-service.auth_401_rate',
        snippet:
          'baseline_avg=0.1, incident_avg=78.0, incident_p99=79.8, delta_pct=+77900.0%',
      },
      {
        id: 'C3',
        source_type: 'trace',
        service: 'auth-service',
        reference: 'traces.tr-905 (api-gateway -> auth-service)',
        snippet:
          'edge=api-gateway -> auth-service | avg_duration_ms=50.0 | status=HTTP_401 | error_msg="Token validation failed: expired immediately (ttl=0)"',
      },
    ],
    proposed_remediation: {
      action_title: 'Rollback auth-service JWT_TTL_SECONDS from 0 to 3600',
      dry_run_command:
        'kubectl set env deployment/auth-service JWT_TTL_SECONDS=3600 --dry-run=client',
      risk_level: 'LOW',
      expected_impact:
        'Restores 1-hour JWT TTL and returns auth_401_rate from 78% to 0.1%.',
    },
    investigation_trace: [
      {
        step_num: 1,
        tool_name: 'list_available_metrics',
        args: { missing_metric_mode: false },
        result_summary:
          'Found 4 metrics across 2 services: api-gateway.p99_latency_ms, auth-service.auth_401_rate, auth-service.cpu_percent, auth-service.memory_percent',
      },
      {
        step_num: 2,
        tool_name: 'query_metric',
        args: { service: 'auth-service', metric_name: 'auth_401_rate' },
        result_summary:
          'auth-service.auth_401_rate: baseline_avg=0.1, incident_avg=78.0, incident_p99=79.8, delta=+77900.0%',
      },
      {
        step_num: 3,
        tool_name: 'get_traces_and_changes',
        args: { service: 'auth-service' },
        result_summary:
          'auth-service: 1 slow/failed span group, 1 healthy span group, 1 recent change; worst span api-gateway -> auth-service (50.0ms, HTTP_401)',
      },
      {
        step_num: 4,
        tool_name: 'search_logs',
        args: { service: 'auth-service', level: 'ERROR' },
        result_summary:
          'Returned 6 ERROR logs for auth-service; latest: "Token validation failed: expired immediately (ttl=0)"',
      },
    ],
    retry_attempts: 0,
    duration_ms: 1740.2,
    input_tokens: 1590,
    output_tokens: 365,
    estimated_cost_usd: 0.000458,
  },
}

export function buildIllustrativePreview(
  scenarioId,
  { simulate429 = false, missingMetric = false } = {},
) {
  const sc = getScenarioById(scenarioId)
  const base = BASE_PREVIEWS[sc.id] || BASE_PREVIEWS.queue_bottleneck

  if (simulate429) {
    return {
      status: 'degraded_fallback',
      banner:
        'Gemini API Rate-Limited (HTTP 429) — Showing Deterministic Metric Triage Fallback',
      is_ai_generated: false,
      fallback_reason: 'Simulated HTTP 429 RESOURCE_EXHAUSTED from Gemini API',
      scenario_id: sc.id,
      incident_id: `preview-429-${sc.id}`,
      alert_title: sc.defaultAlert,
      model: 'gemini-3.8-flash',
      root_cause_service: sc.targetService,
      root_cause_title: `[Deterministic Triage Fallback — Non-AI] Top metric anomaly on ${sc.targetService}`,
      confidence_score: missingMetric ? 25 : 35,
      uncertainty_reason:
        'Gemini AI investigation could not complete due to rate limiting. Output is deterministic rule-based metric triage, NOT AI root-cause analysis.',
      epistemic_breakdown: {
        observed: [`Deterministic scan flagged primary anomaly on ${sc.targetService}: ${sc.keySignal}.`],
        inferred: [],
        hypotheses: [
          `Inspect ${sc.targetService} manually; full AI causal elimination pending Gemini recovery.`,
        ],
      },
      ruled_out_causes: [],
      citations: base.citations.filter((c) => c.source_type === 'metric'),
      observability_gaps: [
        'AI causal reasoning unavailable: Gemini API returned HTTP 429 / rate limit.',
        ...(missingMetric
          ? ['Uninstrumented telemetry gap active (missing_metric=true).']
          : []),
      ],
      proposed_remediation: {
        action_title: `Manual SRE inspection of ${sc.targetService} (Deterministic Fallback)`,
        dry_run_command: `kubectl get pods -l app=${sc.targetService} && kubectl logs -l app=${sc.targetService} --tail=100`,
        risk_level: 'LOW',
        expected_impact:
          'Read-only diagnostic inspection only; automated remediation withheld in fallback mode.',
      },
      top_metric_anomalies: [
        {
          service: sc.targetService,
          metric_name: sc.id === 'queue_bottleneck' ? 'worker_queue_wait_ms' : sc.id === 'payment_latency' ? 'payment_external_latency_ms' : 'auth_401_rate',
          baseline_avg: sc.id === 'queue_bottleneck' ? 18.0 : sc.id === 'payment_latency' ? 90.0 : 0.1,
          incident_avg: sc.id === 'queue_bottleneck' ? 1850.0 : sc.id === 'payment_latency' ? 2450.0 : 78.0,
          incident_p99: sc.id === 'queue_bottleneck' ? 1882.4 : sc.id === 'payment_latency' ? 2498.5 : 79.8,
          delta_pct: sc.id === 'queue_bottleneck' ? 10177.8 : sc.id === 'payment_latency' ? 2622.2 : 77900.0,
          severity: 'CRITICAL',
        },
      ],
      investigation_trace: [
        {
          step_num: 1,
          tool_name: 'list_available_metrics',
          args: { missing_metric_mode: missingMetric },
          result_summary: `Deterministic scan enumerated metrics (missing_metric_mode=${missingMetric}).`,
        },
      ],
      retry_attempts: 3,
      duration_ms: 148.5,
      input_tokens: 0,
      output_tokens: 0,
      estimated_cost_usd: 0,
      _is_illustrative_preview: true,
    }
  }

  if (missingMetric && sc.id === 'queue_bottleneck') {
    return {
      ...base,
      confidence_score: 58,
      uncertainty_reason:
        'worker_queue_wait_ms is uninstrumented (missing_metric=true). Trace and logs implicate order-service queuing, but queue wait latency cannot be quantified directly.',
      observability_gaps: [
        'Missing metric stream: order-service.worker_queue_wait_ms omitted from list_available_metrics.',
        'Confidence reduced because queue saturation magnitude cannot be corroborated via metrics.',
      ],
      citations: base.citations.filter(
        (c) => !c.reference.includes('worker_queue_wait_ms'),
      ),
      investigation_trace: base.investigation_trace.map((step) =>
        step.step_num === 1
          ? {
              ...step,
              args: { missing_metric_mode: true },
              result_summary:
                'Found 3 metrics (missing_metric_mode=True): api-gateway.p99_latency_ms, order-service.cpu_percent, order-service.memory_percent',
            }
          : step.step_num === 2
            ? {
                ...step,
                result_summary:
                  'order-service.worker_queue_wait_ms: unavailable (not instrumented / observability gap)',
              }
            : step,
      ),
      _is_illustrative_preview: true,
    }
  }

  return {
    ...base,
    _is_illustrative_preview: true,
  }
}

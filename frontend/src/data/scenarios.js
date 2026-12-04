export const SCENARIOS = [
  {
    id: 'queue_bottleneck',
    name: 'Queue bottleneck',
    title: 'Order Worker Pool Starvation',
    badge: 'HERO DEMO',
    targetService: 'order-service',
    entryService: 'api-gateway',
    symptom: 'High gateway p99 latency (2100ms > 500ms SLO)',
    keySignal: 'worker_queue_wait_ms (18ms -> 1850ms)',
    twist:
      'CPU (32%) and memory (44%) appear normal, plus an unrelated inventory-service v2.4.1 deploy.',
    summary:
      'WORKER_CONCURRENCY=1 starves async order workers while CPU and memory readings stay flat, accompanied by an unrelated inventory deployment.',
    defaultAlert: 'High p99 Latency on api-gateway (2100ms > 500ms SLO)',
    verificationNote:
      'Primary recovery signal: api-gateway p99 latency drops toward baseline (~118ms) as order worker queue drains.',
    expectedOutcomeHint: 'p99 latency & worker queue drain',
    causalPath: ['api-gateway', 'order-service'],
    redHerringService: 'inventory-service',
  },
  {
    id: 'payment_latency',
    name: 'Payment latency',
    title: 'Upstream Payment Latency Cascade',
    badge: 'SECRET GUARD',
    targetService: 'payment-service',
    entryService: 'api-gateway',
    symptom: 'Cascading HTTP 504 errors (p99=2580ms)',
    keySignal: 'payment_external_latency_ms (90ms -> 2450ms)',
    twist:
      'External PSP slowdown triggers 504s upstream while DEBUG logs contain sensitive API credentials masked before LLM/UI exposure.',
    summary:
      'Upstream external payment gateway adds a 2400ms+ delay, triggering HTTP 504 cascades across order-service and api-gateway while debug logs test secret redaction.',
    defaultAlert: 'HTTP 504 Gateway Timeout Surge on api-gateway (p99=2580ms)',
    verificationNote:
      'Primary recovery signal: api-gateway p99 latency recovers (~124ms) alongside simulated elimination of upstream HTTP 504 cascades.',
    expectedOutcomeHint: 'p99 latency & HTTP 504 cascade stop',
    causalPath: ['api-gateway', 'order-service', 'payment-service'],
    redHerringService: null,
  },
  {
    id: 'bad_config',
    name: 'Bad configuration',
    title: 'Zero-TTL JWT Misconfiguration',
    badge: 'CONFIG DRIFT',
    targetService: 'auth-service',
    entryService: 'api-gateway',
    symptom: 'Authentication 401 spike (auth_401_rate=78%)',
    keySignal: 'JWT_TTL_SECONDS changed from 3600 to 0',
    twist:
      'Severe authentication failure rate (78%) despite a comparatively modest gateway p99 latency shift (110ms -> 340ms).',
    summary:
      'CONFIG_UPDATE on auth-service sets JWT_TTL_SECONDS=0, expiring newly issued tokens immediately and driving a 78% 401 spike.',
    defaultAlert: 'Authentication 401 Spike on api-gateway (auth_401_rate=78%)',
    verificationNote:
      'Simulator verifies gateway p99 latency recovery (~112ms); auth_401_rate returns to 0.1% in recovered telemetry.',
    expectedOutcomeHint: 'p99 latency & auth_401_rate recovery',
    causalPath: ['api-gateway', 'auth-service'],
    redHerringService: null,
  },
]

export function getScenarioById(scenarioId) {
  return SCENARIOS.find((s) => s.id === scenarioId) || SCENARIOS[0]
}

export const TOPOLOGY_SERVICES = [
  {
    id: 'api-gateway',
    label: 'api-gateway',
    role: 'Edge Entrypoint',
    description:
      'Ingress proxy routing checkout, order, and authentication requests; surfaces SLO symptoms first.',
    x: 90,
    y: 170,
  },
  {
    id: 'auth-service',
    label: 'auth-service',
    role: 'Token Validation',
    description:
      'Issues and verifies JWT session tokens for incoming requests from api-gateway.',
    x: 340,
    y: 72,
  },
  {
    id: 'order-service',
    label: 'order-service',
    role: 'Core Orchestrator',
    description:
      'Processes async order workflows via worker pools and calls inventory and payment downstream.',
    x: 340,
    y: 252,
  },
  {
    id: 'inventory-service',
    label: 'inventory-service',
    role: 'Stock Reservation',
    description:
      'Manages SKU stock checks; includes a benign v2.4.1 deploy red herring in queue_bottleneck.',
    x: 610,
    y: 152,
  },
  {
    id: 'payment-service',
    label: 'payment-service',
    role: 'Payment Adapter',
    description:
      'Calls external payment gateway endpoints and emits redacted debug/error telemetry.',
    x: 610,
    y: 300,
  },
]

export const TOPOLOGY_EDGES = [
  { id: 'gw-auth', from: 'api-gateway', to: 'auth-service' },
  { id: 'gw-order', from: 'api-gateway', to: 'order-service' },
  { id: 'order-inv', from: 'order-service', to: 'inventory-service' },
  { id: 'order-pay', from: 'order-service', to: 'payment-service' },
]

export const CONSOLE_NAV_ITEMS = [
  {
    path: '/console',
    label: 'Overview',
    description: 'Service connectivity, active scenario status, and launchpad.',
  },
  {
    path: '/console/investigate',
    label: 'Investigation',
    description: 'Trigger synthetic incidents, inspect tool trace, and review diagnosis.',
  },
  {
    path: '/console/topology',
    label: 'Service Topology',
    description: 'Synthetic 5-service call graph linked to active diagnosis evidence.',
  },
  {
    path: '/console/evidence',
    label: 'Evidence Explorer',
    description: 'Searchable metrics, logs, traces, config diffs, and tool history.',
  },
  {
    path: '/console/remediation',
    label: 'Remediation Review',
    description: 'Human-in-the-loop approval gate and simulated recovery verification.',
  },
  {
    path: '/console/evaluation',
    label: 'Evaluation & Scope',
    description: 'Benchmark comparison results and transparent testbed boundaries.',
  },
]

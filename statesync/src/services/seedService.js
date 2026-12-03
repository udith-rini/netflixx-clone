import { STORES, getAll, getSessionValue, putMany, setSessionValue } from './indexedDbService';
import { ensureCurrentDevice } from './deviceService';

export const COMPONENT_CATALOG = [
  {
    id: 'comp_auth_gate',
    name: 'Session Auth Gate',
    category: 'Security',
    description: 'Zero-trust token refresh & silent session hydration.',
    defaultConfig: { priority: 'high', autoRefresh: true, region: 'global' },
  },
  {
    id: 'comp_telemetry_chart',
    name: 'Live Telemetry Chart',
    category: 'Analytics',
    description: 'Streaming performance metrics & checkpoint latency.',
    defaultConfig: { priority: 'high', intervalMs: 2500, mode: 'area' },
  },
  {
    id: 'comp_edge_cache',
    name: 'IndexedDB Edge Cache',
    category: 'Storage',
    description: 'Local-first read/write cache with optimistic queue.',
    defaultConfig: { priority: 'critical', compression: true, ttlHours: 72 },
  },
  {
    id: 'comp_webhook_relay',
    name: 'Webhook Event Relay',
    category: 'Integration',
    description: 'Durable retry queue for outbound state webhooks.',
    defaultConfig: { priority: 'medium', maxRetries: 5, backoff: 'exponential' },
  },
  {
    id: 'comp_checkout_flow',
    name: 'Resumable Checkout Form',
    category: 'Workflow',
    description: 'Multi-step form state preserved across tab crashes.',
    defaultConfig: { priority: 'high', persistDrafts: true, stepLock: false },
  },
  {
    id: 'comp_conflict_guard',
    name: 'Optimistic Lock Guard',
    category: 'Sync',
    description: 'Vector/version verification before cloud commits.',
    defaultConfig: { priority: 'critical', strategy: 'prompt', autoSnapshot: true },
  },
  {
    id: 'comp_toast_center',
    name: 'Recovery Banner UI',
    category: 'UX',
    description: 'Non-intrusive session restoration status notifications.',
    defaultConfig: { priority: 'low', position: 'top-right', autoDismiss: true },
  },
];

export async function initializeSeedDataIfNeeded() {
  const alreadySeeded = await getSessionValue('seeded_v1');
  const existingProjects = await getAll(STORES.PROJECTS);

  if (alreadySeeded && existingProjects.length > 0) {
    await ensureCurrentDevice();
    return;
  }

  const currentDevice = await ensureCurrentDevice({
    lastActiveRoute: 'dashboard',
    lastActiveProjectId: 'proj_atlas_checkout',
  });

  const now = Date.now();
  const iso = (minutesAgo) => new Date(now - minutesAgo * 60000).toISOString();

  const remoteMacId = 'dev_macbook_pro';
  const remotePhoneId = 'dev_iphone_16';

  const devices = [
    currentDevice,
    {
      id: remoteMacId,
      name: 'MacBook Pro 16" · Chrome',
      os: 'macOS',
      browser: 'Google Chrome',
      deviceType: 'desktop',
      isCurrent: false,
      status: 'standby',
      lastActiveProjectId: 'proj_pulse_onboarding',
      lastActiveRoute: 'editor',
      lastSeenAt: iso(14),
      createdAt: iso(4320),
      viewport: '1728×1117',
    },
    {
      id: remotePhoneId,
      name: 'iPhone 16 Pro · Safari',
      os: 'iOS',
      browser: 'Apple Safari',
      deviceType: 'mobile',
      isCurrent: false,
      status: 'standby',
      lastActiveProjectId: 'proj_nebula_telemetry',
      lastActiveRoute: 'history',
      lastSeenAt: iso(95),
      createdAt: iso(8640),
      viewport: '393×852',
    },
  ];

  const projects = [
    {
      id: 'proj_atlas_checkout',
      title: 'Atlas Checkout & Fraud Gate',
      description:
        'Resilient multi-step checkout pipeline that preserves cart state, payment intent drafts, and fraud-scoring telemetry across sudden disconnects.',
      category: 'FinTech Flow',
      version: 4,
      baseVersion: 4,
      syncStatus: 'synced',
      lastDeviceId: currentDevice.id,
      lastDeviceName: currentDevice.name,
      selectedComponents: [
        { id: 'comp_auth_gate', name: 'Session Auth Gate', category: 'Security', enabled: true, variant: 'strict' },
        { id: 'comp_edge_cache', name: 'IndexedDB Edge Cache', category: 'Storage', enabled: true, variant: 'persistent' },
        { id: 'comp_checkout_flow', name: 'Resumable Checkout Form', category: 'Workflow', enabled: true, variant: 'multi-step' },
        { id: 'comp_conflict_guard', name: 'Optimistic Lock Guard', category: 'Sync', enabled: true, variant: 'manual-merge' },
      ],
      workflowSteps: [
        { id: 'step_1', title: 'Hydrate cart & customer session', assignee: 'Core SDK', completed: true, notes: 'Restored via IndexedDB in <12ms.' },
        { id: 'step_2', title: 'Validate shipping address offline', assignee: 'Edge Worker', completed: true, notes: 'Cached postal rules verified.' },
        { id: 'step_3', title: 'Run risk scoring & 3DS preflight', assignee: 'Risk Engine', completed: false, notes: 'Awaiting final latency threshold sign-off.' },
        { id: 'step_4', title: 'Commit order & flush telemetry queue', assignee: 'Cloud Sync', completed: false, notes: 'Auto-flushes on reconnect.' },
      ],
      chartData: {
        activeMetric: 'State Checkpoints',
        series: [
          { label: 'Mon', value: 42, latency: 18 },
          { label: 'Tue', value: 58, latency: 15 },
          { label: 'Wed', value: 64, latency: 14 },
          { label: 'Thu', value: 79, latency: 12 },
          { label: 'Fri', value: 92, latency: 11 },
          { label: 'Sat', value: 86, latency: 13 },
          { label: 'Sun', value: 104, latency: 9 },
        ],
      },
      uiState: { activeTab: 'overview', activeStepId: 'step_3' },
      updatedAt: iso(18),
      createdAt: iso(2880),
    },
    {
      id: 'proj_nebula_telemetry',
      title: 'Nebula Edge Telemetry Console',
      description:
        'Real-time observability workspace tracking node heartbeats, offline buffer depth, and automatic session hand-off between desktop and mobile.',
      category: 'Observability',
      version: 2,
      baseVersion: 2,
      syncStatus: 'synced',
      lastDeviceId: remotePhoneId,
      lastDeviceName: 'iPhone 16 Pro · Safari',
      selectedComponents: [
        { id: 'comp_telemetry_chart', name: 'Live Telemetry Chart', category: 'Analytics', enabled: true, variant: 'streaming' },
        { id: 'comp_webhook_relay', name: 'Webhook Event Relay', category: 'Integration', enabled: true, variant: 'retry-5x' },
        { id: 'comp_toast_center', name: 'Recovery Banner UI', category: 'UX', enabled: false, variant: 'minimal' },
      ],
      workflowSteps: [
        { id: 'step_n1', title: 'Attach regional edge collectors', assignee: 'Infra', completed: true, notes: 'US-East and EU-Central active.' },
        { id: 'step_n2', title: 'Configure offline ring buffer (64MB)', assignee: 'Storage', completed: true, notes: 'IndexedDB quota confirmed.' },
        { id: 'step_n3', title: 'Verify mobile hand-off snapshot', assignee: 'QA', completed: false, notes: 'Reviewed history timeline on Safari.' },
      ],
      chartData: {
        activeMetric: 'Throughput',
        series: [
          { label: 'Mon', value: 68, latency: 22 },
          { label: 'Tue', value: 72, latency: 21 },
          { label: 'Wed', value: 61, latency: 24 },
          { label: 'Thu', value: 88, latency: 17 },
          { label: 'Fri', value: 95, latency: 16 },
          { label: 'Sat', value: 91, latency: 15 },
          { label: 'Sun', value: 99, latency: 14 },
        ],
      },
      uiState: { activeTab: 'charts', activeStepId: 'step_n3' },
      updatedAt: iso(62),
      createdAt: iso(4100),
    },
    {
      id: 'proj_pulse_onboarding',
      title: 'Pulse Zero-Drop Onboarding',
      description:
        'Enterprise tenant provisioning workflow where admins configure SSO, data residency, and webhook endpoints without losing progress on refresh.',
      category: 'SaaS Provisioning',
      version: 3,
      baseVersion: 3,
      syncStatus: 'conflict',
      lastDeviceId: currentDevice.id,
      lastDeviceName: currentDevice.name,
      selectedComponents: [
        { id: 'comp_auth_gate', name: 'Session Auth Gate', category: 'Security', enabled: true, variant: 'sso-saml' },
        { id: 'comp_edge_cache', name: 'IndexedDB Edge Cache', category: 'Storage', enabled: true, variant: 'persistent' },
        { id: 'comp_conflict_guard', name: 'Optimistic Lock Guard', category: 'Sync', enabled: true, variant: 'prompt' },
      ],
      workflowSteps: [
        { id: 'step_p1', title: 'Verify domain & SAML metadata', assignee: 'Security', completed: true, notes: 'Domain TXT record validated.' },
        { id: 'step_p2', title: 'Pin EU-West data residency policy', assignee: 'Compliance', completed: true, notes: 'Local policy locked.' },
        { id: 'step_p3', title: 'Provision initial workspace roles', assignee: 'Admin UI', completed: false, notes: 'Edited locally while offline.' },
      ],
      chartData: {
        activeMetric: 'Completion %',
        series: [
          { label: 'Mon', value: 35, latency: 26 },
          { label: 'Tue', value: 49, latency: 23 },
          { label: 'Wed', value: 57, latency: 20 },
          { label: 'Thu', value: 74, latency: 19 },
          { label: 'Fri', value: 81, latency: 16 },
          { label: 'Sat', value: 84, latency: 15 },
          { label: 'Sun', value: 89, latency: 13 },
        ],
      },
      uiState: { activeTab: 'workflow', activeStepId: 'step_p3' },
      updatedAt: iso(8),
      createdAt: iso(5400),
    },
  ];

  const snapshots = [
    {
      id: 'snap_atlas_v4',
      projectId: 'proj_atlas_checkout',
      version: 4,
      triggerType: 'Auto-capture',
      summary: 'Updated Risk Engine workflow step notes & telemetry series',
      deviceId: currentDevice.id,
      deviceName: currentDevice.name,
      statePayload: structuredClone(projects[0]),
      createdAt: iso(18),
    },
    {
      id: 'snap_atlas_v3',
      projectId: 'proj_atlas_checkout',
      version: 3,
      triggerType: 'Manual Checkpoint',
      summary: 'Completed offline shipping validation & enabled Optimistic Lock Guard',
      deviceId: currentDevice.id,
      deviceName: currentDevice.name,
      statePayload: {
        ...structuredClone(projects[0]),
        version: 3,
        workflowSteps: projects[0].workflowSteps.map((s, idx) =>
          idx === 1 ? { ...s, completed: true } : s
        ),
        selectedComponents: projects[0].selectedComponents.slice(0, 3),
      },
      createdAt: iso(140),
    },
    {
      id: 'snap_nebula_v2',
      projectId: 'proj_nebula_telemetry',
      version: 2,
      triggerType: 'Cloud Pull',
      summary: 'Synced mobile QA review checkpoint from iPhone 16 Pro',
      deviceId: remotePhoneId,
      deviceName: 'iPhone 16 Pro · Safari',
      statePayload: structuredClone(projects[1]),
      createdAt: iso(62),
    },
    {
      id: 'snap_pulse_v3',
      projectId: 'proj_pulse_onboarding',
      version: 3,
      triggerType: 'Auto-capture',
      summary: 'Offline draft update on workspace role provisioning',
      deviceId: currentDevice.id,
      deviceName: currentDevice.name,
      statePayload: structuredClone(projects[2]),
      createdAt: iso(8),
    },
  ];

  const remotePulse = structuredClone(projects[2]);
  remotePulse.version = 4;
  remotePulse.baseVersion = 4;
  remotePulse.title = 'Pulse Zero-Drop Onboarding (EU Enterprise)';
  remotePulse.description =
    'Enterprise tenant provisioning workflow with enforced SOC2 audit trail, SSO verification, and automated webhook retries across devices.';
  remotePulse.lastDeviceId = remoteMacId;
  remotePulse.lastDeviceName = 'MacBook Pro 16" · Chrome';
  remotePulse.updatedAt = iso(5);
  remotePulse.selectedComponents = [
    ...remotePulse.selectedComponents,
    { id: 'comp_webhook_relay', name: 'Webhook Event Relay', category: 'Integration', enabled: true, variant: 'retry-5x' },
  ];
  remotePulse.workflowSteps = remotePulse.workflowSteps.map((s) =>
    s.id === 'step_p3'
      ? { ...s, completed: true, notes: 'Approved and provisioned from MacBook Pro.' }
      : s
  );

  const conflicts = [
    {
      id: 'conf_pulse_initial',
      projectId: 'proj_pulse_onboarding',
      localVersion: 3,
      remoteVersion: 4,
      localState: structuredClone(projects[2]),
      remoteState: remotePulse,
      status: 'unresolved',
      resolvedStrategy: null,
      detectedAt: iso(4),
      resolvedAt: null,
    },
  ];

  const recoveryLogs = [
    {
      id: 'rec_init_1',
      type: 'hydration',
      title: 'StateSync Local Engine Initialized',
      details: 'IndexedDB object stores mounted and 3 workspace states verified.',
      deviceName: currentDevice.name,
      timestamp: iso(1),
    },
  ];

  await Promise.all([
    putMany(STORES.DEVICES, devices),
    putMany(STORES.PROJECTS, projects),
    putMany(STORES.SNAPSHOTS, snapshots),
    putMany(STORES.CONFLICTS, conflicts),
    putMany(STORES.RECOVERY_LOGS, recoveryLogs),
    setSessionValue('cloud_mirror', {
      proj_atlas_checkout: structuredClone(projects[0]),
      proj_nebula_telemetry: structuredClone(projects[1]),
      proj_pulse_onboarding: structuredClone(remotePulse),
    }),
    setSessionValue('seeded_v1', true),
  ]);
}

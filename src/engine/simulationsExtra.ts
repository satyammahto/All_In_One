// Pure deterministic simulation engines for the 18 expanded concepts across all 6 tracks
import { avalancheHashHex, PacketRow, ProductRow } from './simulations';

// ============================================================================
// 1. ALGORITHMS EXTRA: Hash Tables, Stacks/Queues, BFS vs DFS
// ============================================================================

export function hashKeyToBucket(key: string, bucketCount = 8): {
  codeSum: number;
  bucketIndex: number;
} {
  const normalized = key.trim().toLowerCase();
  let codeSum = 0;
  for (let i = 0; i < normalized.length; i++) {
    codeSum += normalized.charCodeAt(i) * (i + 1);
  }
  return {
    codeSum,
    bucketIndex: bucketCount > 0 ? codeSum % bucketCount : 0,
  };
}

export interface GraphNodeDef {
  id: string;
  x: number;
  y: number;
  neighbors: string[];
}

export const SAMPLE_GRAPH_NODES: GraphNodeDef[] = [
  { id: 'A', x: 95, y: 130, neighbors: ['B', 'C'] },
  { id: 'B', x: 225, y: 65, neighbors: ['A', 'D', 'E'] },
  { id: 'C', x: 225, y: 195, neighbors: ['A', 'F'] },
  { id: 'D', x: 375, y: 45, neighbors: ['B', 'G'] },
  { id: 'E', x: 375, y: 130, neighbors: ['B', 'G'] },
  { id: 'F', x: 375, y: 215, neighbors: ['C', 'G'] },
  { id: 'G', x: 515, y: 130, neighbors: ['D', 'E', 'F'] },
];

export interface TraversalFrame {
  current: string;
  visited: string[];
  frontier: string[];
  edgeFrom: string | null;
}

export function computeGraphTraversal(
  mode: 'bfs' | 'dfs',
  startId = 'A'
): TraversalFrame[] {
  const map = new Map(SAMPLE_GRAPH_NODES.map((n) => [n.id, n]));
  const visited = new Set<string>();
  const frames: TraversalFrame[] = [];

  // Queue for BFS, Stack for DFS
  const frontier: { id: string; from: string | null }[] = [{ id: startId, from: null }];

  while (frontier.length > 0) {
    const next = mode === 'bfs' ? frontier.shift()! : frontier.pop()!;
    if (visited.has(next.id)) continue;
    visited.add(next.id);

    const node = map.get(next.id);
    if (node) {
      const neighbors = mode === 'dfs' ? [...node.neighbors].reverse() : node.neighbors;
      for (const nb of neighbors) {
        if (!visited.has(nb) && !frontier.some((f) => f.id === nb)) {
          frontier.push({ id: nb, from: next.id });
        }
      }
    }

    frames.push({
      current: next.id,
      visited: Array.from(visited),
      frontier: frontier.map((f) => f.id),
      edgeFrom: next.from,
    });
  }

  return frames;
}

// ============================================================================
// 2. SYSTEM DESIGN EXTRA: CDN, Message Queues, Token Bucket Rate Limiter
// ============================================================================

export interface CdnMetrics {
  tokyoMs: number;
  londonMs: number;
  originLoadPct: number;
  cacheHitLabel: string;
}

export function computeCdnMetrics(cdnEnabled: boolean, cacheWarm: boolean): CdnMetrics {
  if (!cdnEnabled) {
    return {
      tokyoMs: 168,
      londonMs: 84,
      originLoadPct: 100,
      cacheHitLabel: 'Origin Direct (0% Edge)',
    };
  }
  if (!cacheWarm) {
    return {
      tokyoMs: 174,
      londonMs: 90,
      originLoadPct: 100,
      cacheHitLabel: 'Edge MISS → Populating PoPs',
    };
  }
  return {
    tokyoMs: 12,
    londonMs: 9,
    originLoadPct: 8,
    cacheHitLabel: 'Edge HIT (92% Offloaded)',
  };
}

export interface QueueSimMetrics {
  incomingRps: number;
  workerCapacity: number;
  queuedJobs: number;
  droppedRequests: number;
  workerUtilizationPct: number;
  status: 'smooth' | 'buffering' | 'dropping';
}

export function computeQueueSimulation(
  incomingRps: number,
  useQueue: boolean,
  workers: number
): QueueSimMetrics {
  const safeWorkers = Math.max(1, Math.min(4, workers));
  const workerCapacity = safeWorkers * 120;
  const excess = Math.max(0, incomingRps - workerCapacity);

  if (!useQueue) {
    return {
      incomingRps,
      workerCapacity,
      queuedJobs: 0,
      droppedRequests: excess,
      workerUtilizationPct: Math.min(100, Math.round((incomingRps / workerCapacity) * 100)),
      status: excess > 0 ? 'dropping' : 'smooth',
    };
  }

  return {
    incomingRps,
    workerCapacity,
    queuedJobs: excess,
    droppedRequests: 0,
    workerUtilizationPct: Math.min(100, Math.round((incomingRps / workerCapacity) * 100)),
    status: excess > 0 ? 'buffering' : 'smooth',
  };
}

export interface TokenBucketState {
  tokens: number;
  capacity: number;
  accepted: number;
  rejected: number;
}

export function stepTokenBucket(
  state: TokenBucketState,
  action: 'send-one' | 'send-burst' | 'refill'
): { next: TokenBucketState; lastResult: '200 OK' | '429 Limited' | 'Refilled' } {
  if (action === 'refill') {
    return {
      next: { ...state, tokens: Math.min(state.capacity, state.tokens + 3) },
      lastResult: 'Refilled',
    };
  }

  const needed = action === 'send-burst' ? 5 : 1;
  const canAccept = Math.min(needed, state.tokens);
  const dropped = needed - canAccept;

  return {
    next: {
      ...state,
      tokens: state.tokens - canAccept,
      accepted: state.accepted + canAccept,
      rejected: state.rejected + dropped,
    },
    lastResult: dropped > 0 ? '429 Limited' : '200 OK',
  };
}

// ============================================================================
// 3. NETWORKING EXTRA: TLS 1.3 Handshake, WebSockets, NAT Routing
// ============================================================================

export function buildTlsPacketFlow(): PacketRow[] {
  return [
    { no: 1, timeSec: '0.000s', source: '192.168.1.10', destination: '203.0.113.10', protocol: 'TCP', info: 'TCP 3-way handshake complete (Port 443)', sizeBytes: '192 B', stepIndex: 0 },
    { no: 2, timeSec: '0.018s', source: '192.168.1.10', destination: '203.0.113.10', protocol: 'TLS', info: 'ClientHello (TLS 1.3, X25519 KeyShare)', sizeBytes: '517 B', stepIndex: 1 },
    { no: 3, timeSec: '0.036s', source: '203.0.113.10', destination: '192.168.1.10', protocol: 'TLS', info: 'ServerHello + KeyShare + Cert + Finished', sizeBytes: '2.9 KB', stepIndex: 2 },
    { no: 4, timeSec: '0.041s', source: '192.168.1.10', destination: '203.0.113.10', protocol: 'TLS', info: 'Verify CA Chain + Client Finished (AES-GCM)', sizeBytes: '80 B', stepIndex: 2 },
    { no: 5, timeSec: '0.044s', source: '192.168.1.10', destination: '203.0.113.10', protocol: 'HTTP', info: 'Encrypted Application Data: GET /account', sizeBytes: '412 B', stepIndex: 3 },
    { no: 6, timeSec: '0.062s', source: '203.0.113.10', destination: '192.168.1.10', protocol: 'HTTP', info: 'Encrypted Application Data: 200 OK', sizeBytes: '1.8 KB', stepIndex: 3 },
  ];
}

export interface WebSocketFrame {
  id: number;
  direction: 'client-to-server' | 'server-to-client';
  label: string;
  overheadBytes: number;
}

export function buildWebSocketComparison(mode: 'polling' | 'websocket'): {
  frames: WebSocketFrame[];
  totalHeaderBytes: number;
  latencyLabel: string;
} {
  if (mode === 'polling') {
    const frames: WebSocketFrame[] = [
      { id: 1, direction: 'client-to-server', label: 'GET /messages (empty)', overheadBytes: 420 },
      { id: 2, direction: 'server-to-client', label: '200 OK [] (no new msg)', overheadBytes: 310 },
      { id: 3, direction: 'client-to-server', label: 'GET /messages (empty)', overheadBytes: 420 },
      { id: 4, direction: 'server-to-client', label: '200 OK ["Hi!"]', overheadBytes: 325 },
    ];
    return {
      frames,
      totalHeaderBytes: frames.reduce((s, f) => s + f.overheadBytes, 0),
      latencyLabel: '~1,500 ms avg poll wait',
    };
  }

  const frames: WebSocketFrame[] = [
    { id: 1, direction: 'client-to-server', label: 'Upgrade: websocket → 101 Switching Protocols', overheadBytes: 180 },
    { id: 2, direction: 'server-to-client', label: 'WS Frame [PUSH]: "Hi!"', overheadBytes: 6 },
    { id: 3, direction: 'client-to-server', label: 'WS Frame [SEND]: "Typing..."', overheadBytes: 6 },
    { id: 4, direction: 'server-to-client', label: 'WS Frame [PUSH]: "New order #84"', overheadBytes: 6 },
  ];
  return {
    frames,
    totalHeaderBytes: frames.reduce((s, f) => s + f.overheadBytes, 0),
    latencyLabel: '~14 ms instant push',
  };
}

// ============================================================================
// 4. SQL EXTRA: GROUP BY / HAVING, B-Tree Index Speed, ACID Transactions
// ============================================================================

export interface CategoryAggregateRow {
  category: ProductRow['category'];
  itemCount: number;
  avgPrice: number;
  totalValue: number;
  passesHaving: boolean;
}

export function computeCategoryAggregates(
  rows: ProductRow[],
  minCount: number
): CategoryAggregateRow[] {
  const grouped = new Map<ProductRow['category'], ProductRow[]>();
  for (const r of rows) {
    const list = grouped.get(r.category) ?? [];
    list.push(r);
    grouped.set(r.category, list);
  }

  const result: CategoryAggregateRow[] = [];
  for (const [category, items] of grouped.entries()) {
    const totalValue = items.reduce((sum, i) => sum + i.price, 0);
    const avgPrice = Math.round(totalValue / items.length);
    result.push({
      category,
      itemCount: items.length,
      avgPrice,
      totalValue,
      passesHaving: items.length >= minCount,
    });
  }

  return result.sort((a, b) => b.itemCount - a.itemCount || b.avgPrice - a.avgPrice);
}

export interface IndexScanMetrics {
  totalRows: number;
  rowsScanned: number;
  pagesRead: number;
  queryTimeMs: number;
  speedupFactor: number;
}

export function computeIndexScanMetrics(
  totalRows: number,
  useIndex: boolean
): IndexScanMetrics {
  const safeRows = Math.max(1000, Math.min(10000000, totalRows));
  const fullPages = Math.ceil(safeRows / 200);
  const fullMs = Number((safeRows * 0.00042).toFixed(1));

  if (!useIndex) {
    return {
      totalRows: safeRows,
      rowsScanned: safeRows,
      pagesRead: fullPages,
      queryTimeMs: fullMs,
      speedupFactor: 1,
    };
  }

  const treeDepth = Math.max(2, Math.ceil(Math.log(safeRows) / Math.log(100)));
  const indexMs = Number((0.4 + treeDepth * 0.35).toFixed(1));
  return {
    totalRows: safeRows,
    rowsScanned: 1,
    pagesRead: treeDepth + 1,
    queryTimeMs: indexMs,
    speedupFactor: Math.max(1, Math.round(fullMs / indexMs)),
  };
}

// ============================================================================
// 5. CRYPTOGRAPHY EXTRA: Symmetric ECB vs GCM, Signatures, Password Salting
// ============================================================================

export function computeBlockCipherPreview(
  blockA: string,
  blockB: string,
  mode: 'ECB' | 'AES-GCM'
): { cipherA: string; cipherB: string; leakedPattern: boolean; authTag: string } {
  if (mode === 'ECB') {
    const cA = avalancheHashHex(`ECB:${blockA}`).slice(0, 8);
    const cB = avalancheHashHex(`ECB:${blockB}`).slice(0, 8);
    return {
      cipherA: cA,
      cipherB: cB,
      leakedPattern: blockA === blockB,
      authTag: 'NONE (malleable)',
    };
  }

  const cA = avalancheHashHex(`GCM:nonce=7a2f:ctr=1:${blockA}`).slice(0, 8);
  const cB = avalancheHashHex(`GCM:nonce=7a2f:ctr=2:${blockB}`).slice(0, 8);
  const authTag = avalancheHashHex(`TAG:${cA}:${cB}`).slice(0, 8);
  return {
    cipherA: cA,
    cipherB: cB,
    leakedPattern: false,
    authTag,
  };
}

export function verifyEducationalSignature(
  originalMessage: string,
  receivedMessage: string
): {
  signedDigest: string;
  receivedDigest: string;
  signatureHex: string;
  valid: boolean;
} {
  const signedDigest = avalancheHashHex(originalMessage).slice(0, 12);
  const receivedDigest = avalancheHashHex(receivedMessage).slice(0, 12);
  const signatureHex = avalancheHashHex(`PRIV_ALICE:${signedDigest}`).slice(0, 12);
  return {
    signedDigest,
    receivedDigest,
    signatureHex,
    valid: signedDigest === receivedDigest,
  };
}

export interface SaltedUserRow {
  username: string;
  password: string;
  salt: string;
  storedHash: string;
}

export function computeSaltedPasswordRows(
  sharedPassword: string,
  useSalt: boolean
): SaltedUserRow[] {
  const users = [
    { username: 'alice', salt: '9f3c81a2' },
    { username: 'bob', salt: '4e7b19d0' },
  ];
  return users.map((u) => ({
    username: u.username,
    password: sharedPassword,
    salt: useSalt ? u.salt : '(none)',
    storedHash: avalancheHashHex(
      useSalt ? `argon2id$${u.salt}$${sharedPassword}` : sharedPassword
    ).slice(0, 12),
  }));
}

// ============================================================================
// 6. ELECTRONICS EXTRA: Voltage Divider, RC Capacitor, Digital Logic Gates
// ============================================================================

export interface VoltageDividerResult {
  vin: number;
  r1: number;
  r2: number;
  vout: number;
  ratioPct: number;
  currentMa: number;
}

export function computeVoltageDivider(
  vin: number,
  r1: number,
  r2: number
): VoltageDividerResult {
  const safeR1 = Math.max(100, r1);
  const safeR2 = Math.max(100, r2);
  const ratio = safeR2 / (safeR1 + safeR2);
  const vout = Number((vin * ratio).toFixed(2));
  const currentMa = Number(((vin / (safeR1 + safeR2)) * 1000).toFixed(2));
  return {
    vin,
    r1: safeR1,
    r2: safeR2,
    vout,
    ratioPct: Math.round(ratio * 100),
    currentMa,
  };
}

export function computeCapacitorVoltage(
  vSupply: number,
  tauProgress: number, // 0 to 5 time constants
  charging: boolean
): number {
  const t = Math.max(0, Math.min(5, tauProgress));
  if (charging) {
    return Number((vSupply * (1 - Math.exp(-t))).toFixed(2));
  }
  return Number((vSupply * Math.exp(-t)).toFixed(2));
}

export type LogicGateType = 'AND' | 'OR' | 'XOR' | 'NAND';

export function evaluateLogicGate(
  gate: LogicGateType,
  a: boolean,
  b: boolean
): boolean {
  switch (gate) {
    case 'AND':
      return a && b;
    case 'OR':
      return a || b;
    case 'XOR':
      return a !== b;
    case 'NAND':
      return !(a && b);
  }
}

// Pure deterministic simulation engines for all 6 tracks

// 1. ALGORITHMS
export interface BigOStepCounts {
  n: number;
  constant: number;
  logarithmic: number;
  linear: number;
  quadratic: number;
}

export function computeBigOSteps(n: number): BigOStepCounts {
  const safeN = Math.max(1, Math.min(64, Math.round(n)));
  return {
    n: safeN,
    constant: 1,
    logarithmic: Math.max(1, Math.floor(Math.log2(safeN))),
    linear: safeN,
    quadratic: safeN * safeN,
  };
}

export interface BinarySearchFrame {
  low: number;
  mid: number;
  high: number;
  midValue: number;
  comparison: 'equal' | 'go-right' | 'go-left';
}

export function binarySearchTrace(sortedArr: number[], target: number): {
  frames: BinarySearchFrame[];
  foundIndex: number;
} {
  const frames: BinarySearchFrame[] = [];
  let low = 0;
  let high = sortedArr.length - 1;
  let foundIndex = -1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const midValue = sortedArr[mid];
    if (midValue === target) {
      frames.push({ low, mid, high, midValue, comparison: 'equal' });
      foundIndex = mid;
      break;
    } else if (midValue < target) {
      frames.push({ low, mid, high, midValue, comparison: 'go-right' });
      low = mid + 1;
    } else {
      frames.push({ low, mid, high, midValue, comparison: 'go-left' });
      high = mid - 1;
    }
  }

  return { frames, foundIndex };
}

export interface SortingComparison {
  n: number;
  bubbleComparisons: number;
  quickComparisons: number;
  speedup: number;
}

export function computeSortingComparison(n: number): SortingComparison {
  const safeN = Math.max(4, Math.min(256, Math.round(n)));
  const bubbleComparisons = Math.round((safeN * (safeN - 1)) / 2);
  const quickComparisons = Math.max(1, Math.round(safeN * Math.log2(safeN)));
  return {
    n: safeN,
    bubbleComparisons,
    quickComparisons,
    speedup: Number((bubbleComparisons / quickComparisons).toFixed(1)),
  };
}

// 2. SYSTEM DESIGN
export interface RequestLatencyInput {
  dnsCached: boolean;
  tlsResumed: boolean;
  dbSlowQuery: boolean;
  distantRegion: boolean;
}

export interface RequestLatencyResult {
  dnsMs: number;
  connectMs: number;
  serverDbMs: number;
  downloadMs: number;
  totalMs: number;
}

export function computeRequestLatency(input: RequestLatencyInput): RequestLatencyResult {
  const regionMultiplier = input.distantRegion ? 2.6 : 1;
  const dnsMs = input.dnsCached ? 2 : Math.round(24 * regionMultiplier);
  const connectMs = Math.round((input.tlsResumed ? 18 : 44) * regionMultiplier);
  const serverDbMs = input.dbSlowQuery ? 310 : 38;
  const downloadMs = Math.round(16 * regionMultiplier);
  const totalMs = dnsMs + connectMs + serverDbMs + downloadMs;
  return { dnsMs, connectMs, serverDbMs, downloadMs, totalMs };
}

export interface ClusterLoadResult {
  rps: number;
  servers: number;
  cacheHitRate: number;
  dbRps: number;
  perServerRps: number;
  avgLatencyMs: number;
  status: 'nominal' | 'elevated' | 'overloaded';
}

export function computeClusterMetrics(
  rps: number,
  servers: number,
  cacheHitRate: number
): ClusterLoadResult {
  const safeRps = Math.max(50, Math.min(2000, rps));
  const safeServers = Math.max(1, Math.min(4, servers));
  const safeHit = Math.max(0, Math.min(0.95, cacheHitRate));
  const dbRps = Math.round(safeRps * (1 - safeHit));
  const perServerRps = Math.round(safeRps / safeServers);
  const cacheLatency = 4;
  const dbLatency = dbRps > 450 ? 220 : dbRps > 250 ? 85 : 28;
  const avgLatencyMs = Math.round(safeHit * cacheLatency + (1 - safeHit) * dbLatency + perServerRps * 0.04);

  let status: 'nominal' | 'elevated' | 'overloaded' = 'nominal';
  if (perServerRps > 550 || dbRps > 450) {
    status = 'overloaded';
  } else if (perServerRps > 320 || dbRps > 250) {
    status = 'elevated';
  }

  return {
    rps: safeRps,
    servers: safeServers,
    cacheHitRate: safeHit,
    dbRps,
    perServerRps,
    avgLatencyMs,
    status,
  };
}

// 3. NETWORKING & PROTOCOLS
export interface PacketRow {
  no: number;
  timeSec: string;
  source: string;
  destination: string;
  protocol: 'DNS' | 'TCP' | 'HTTP' | 'TLS';
  info: string;
  sizeBytes: string;
  stepIndex: number;
  dropped?: boolean;
}

export function buildHttpPacketFlow(): PacketRow[] {
  return [
    { no: 1, timeSec: '0.000s', source: '192.168.1.10', destination: '8.8.8.8', protocol: 'DNS', info: 'Standard query A shop.example', sizeBytes: '75 B', stepIndex: 1 },
    { no: 2, timeSec: '0.012s', source: '8.8.8.8', destination: '192.168.1.10', protocol: 'DNS', info: 'Response A 203.0.113.10 (TTL 300)', sizeBytes: '91 B', stepIndex: 1 },
    { no: 3, timeSec: '0.024s', source: '192.168.1.10', destination: '203.0.113.10', protocol: 'TCP', info: '52344 -> 80 [SYN] Seq=0', sizeBytes: '66 B', stepIndex: 2 },
    { no: 4, timeSec: '0.041s', source: '203.0.113.10', destination: '192.168.1.10', protocol: 'TCP', info: '80 -> 52344 [SYN, ACK] Seq=0 Ack=1', sizeBytes: '66 B', stepIndex: 2 },
    { no: 5, timeSec: '0.058s', source: '192.168.1.10', destination: '203.0.113.10', protocol: 'TCP', info: '52344 -> 80 [ACK] Seq=1 Ack=1', sizeBytes: '60 B', stepIndex: 2 },
    { no: 6, timeSec: '0.060s', source: '192.168.1.10', destination: '203.0.113.10', protocol: 'HTTP', info: 'GET /index.html HTTP/1.1', sizeBytes: '484 B', stepIndex: 3 },
    { no: 7, timeSec: '0.089s', source: '203.0.113.10', destination: '192.168.1.10', protocol: 'HTTP', info: 'HTTP/1.1 200 OK (text/html, 9 segments)', sizeBytes: '12.8 KB', stepIndex: 4 },
  ];
}

export function buildTcpHandshakeFlow(simulateDrop: boolean): PacketRow[] {
  const base: PacketRow[] = [
    { no: 1, timeSec: '0.000s', source: '192.168.1.10', destination: '203.0.113.10', protocol: 'TCP', info: '52344 -> 443 [SYN] Seq=0 Win=65535', sizeBytes: '66 B', stepIndex: 1 },
    { no: 2, timeSec: '0.018s', source: '203.0.113.10', destination: '192.168.1.10', protocol: 'TCP', info: '443 -> 52344 [SYN, ACK] Seq=0 Ack=1', sizeBytes: '66 B', stepIndex: 2 },
    { no: 3, timeSec: '0.031s', source: '192.168.1.10', destination: '203.0.113.10', protocol: 'TCP', info: '52344 -> 443 [ACK] Seq=1 Ack=1', sizeBytes: '60 B', stepIndex: 3 },
    {
      no: 4,
      timeSec: '0.045s',
      source: '192.168.1.10',
      destination: '203.0.113.10',
      protocol: 'TCP',
      info: simulateDrop ? '[DROPPED] PSH, ACK Seq=1 Len=1460' : 'PSH, ACK Seq=1 Len=1460',
      sizeBytes: '1.5 KB',
      stepIndex: 4,
      dropped: simulateDrop,
    },
  ];
  if (simulateDrop) {
    base.push({
      no: 5,
      timeSec: '0.245s',
      source: '192.168.1.10',
      destination: '203.0.113.10',
      protocol: 'TCP',
      info: '[RETRANSMIT] PSH, ACK Seq=1 Len=1460',
      sizeBytes: '1.5 KB',
      stepIndex: 4,
    });
    base.push({
      no: 6,
      timeSec: '0.264s',
      source: '203.0.113.10',
      destination: '192.168.1.10',
      protocol: 'TCP',
      info: '443 -> 52344 [ACK] Ack=1461',
      sizeBytes: '60 B',
      stepIndex: 4,
    });
  } else {
    base.push({
      no: 5,
      timeSec: '0.064s',
      source: '203.0.113.10',
      destination: '192.168.1.10',
      protocol: 'TCP',
      info: '443 -> 52344 [ACK] Ack=1461',
      sizeBytes: '60 B',
      stepIndex: 4,
    });
  }
  return base;
}

// 4. SQL & DATABASES
export interface ProductRow {
  id: number;
  name: string;
  category: 'Lighting' | 'Furniture' | 'Kitchen' | 'Decor';
  price: number;
  rating: number;
}

export const SAMPLE_PRODUCTS: ProductRow[] = [
  { id: 1, name: 'Lamp', category: 'Lighting', price: 40, rating: 4.6 },
  { id: 2, name: 'Desk', category: 'Furniture', price: 120, rating: 4.8 },
  { id: 3, name: 'Chair', category: 'Furniture', price: 75, rating: 4.1 },
  { id: 4, name: 'Mug', category: 'Kitchen', price: 12, rating: 4.9 },
  { id: 5, name: 'Rug', category: 'Decor', price: 60, rating: 3.9 },
  { id: 6, name: 'Shelf', category: 'Furniture', price: 90, rating: 4.3 },
];

export interface SqlFilterOptions {
  category: 'All' | ProductRow['category'];
  maxPrice: number;
  sortBy: 'id' | 'price_asc' | 'price_desc' | 'rating_desc';
  limit: number;
}

export function executeProductQuery(
  rows: ProductRow[],
  options: SqlFilterOptions
): { results: ProductRow[]; sql: string } {
  const filtered = rows.filter((row) => {
    const catMatch = options.category === 'All' || row.category === options.category;
    const priceMatch = row.price <= options.maxPrice;
    return catMatch && priceMatch;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (options.sortBy === 'price_asc') return a.price - b.price;
    if (options.sortBy === 'price_desc') return b.price - a.price;
    if (options.sortBy === 'rating_desc') return b.rating - a.rating;
    return a.id - b.id;
  });

  const limited = sorted.slice(0, Math.max(1, options.limit));

  const whereClauses: string[] = [];
  if (options.category !== 'All') whereClauses.push(`category = '${options.category}'`);
  if (options.maxPrice < 150) whereClauses.push(`price <= ${options.maxPrice}`);

  const orderClause =
    options.sortBy === 'price_asc'
      ? '\nORDER BY price ASC'
      : options.sortBy === 'price_desc'
      ? '\nORDER BY price DESC'
      : options.sortBy === 'rating_desc'
      ? '\nORDER BY rating DESC'
      : '';

  const whereText = whereClauses.length > 0 ? `\nWHERE ${whereClauses.join(' AND ')}` : '';
  const limitText = options.limit < rows.length ? `\nLIMIT ${options.limit}` : '';

  const sql = `SELECT id, name, category, price, rating\nFROM products${whereText}${orderClause}${limitText};`;

  return { results: limited, sql };
}

export interface CustomerRow {
  id: number;
  name: string;
  city: string;
}

export interface OrderRow {
  orderId: number;
  customerId: number;
  item: string;
  amount: number;
}

export const SAMPLE_CUSTOMERS: CustomerRow[] = [
  { id: 1, name: 'Maya', city: 'Oslo' },
  { id: 2, name: 'Kenji', city: 'Kyoto' },
  { id: 3, name: 'Elena', city: 'Lisbon' },
];

export const SAMPLE_ORDERS: OrderRow[] = [
  { orderId: 101, customerId: 1, item: 'Desk', amount: 120 },
  { orderId: 102, customerId: 1, item: 'Lamp', amount: 40 },
  { orderId: 103, customerId: 2, item: 'Mug', amount: 12 },
];

export interface JoinedRow {
  customerName: string;
  city: string;
  orderId: number | null;
  item: string | null;
  amount: number | null;
}

export function executeCustomerOrderJoin(
  customers: CustomerRow[],
  orders: OrderRow[],
  joinType: 'INNER' | 'LEFT'
): JoinedRow[] {
  const output: JoinedRow[] = [];
  for (const c of customers) {
    const matched = orders.filter((o) => o.customerId === c.id);
    if (matched.length > 0) {
      for (const o of matched) {
        output.push({
          customerName: c.name,
          city: c.city,
          orderId: o.orderId,
          item: o.item,
          amount: o.amount,
        });
      }
    } else if (joinType === 'LEFT') {
      output.push({
        customerName: c.name,
        city: c.city,
        orderId: null,
        item: null,
        amount: null,
      });
    }
  }
  return output;
}

// 5. CRYPTOGRAPHY
export function modPow(base: number, exp: number, mod: number): number {
  let result = 1;
  let b = ((base % mod) + mod) % mod;
  let e = Math.max(0, Math.floor(exp));
  while (e > 0) {
    if (e % 2 === 1) result = (result * b) % mod;
    b = (b * b) % mod;
    e = Math.floor(e / 2);
  }
  return result;
}

export interface DiffieHellmanResult {
  p: number;
  g: number;
  aliceSecret: number;
  bobSecret: number;
  alicePublic: number;
  bobPublic: number;
  aliceShared: number;
  bobShared: number;
  keysMatch: boolean;
}

export function computeDiffieHellman(
  p: number,
  g: number,
  aliceSecret: number,
  bobSecret: number
): DiffieHellmanResult {
  const alicePublic = modPow(g, aliceSecret, p);
  const bobPublic = modPow(g, bobSecret, p);
  const aliceShared = modPow(bobPublic, aliceSecret, p);
  const bobShared = modPow(alicePublic, bobSecret, p);
  return {
    p,
    g,
    aliceSecret,
    bobSecret,
    alicePublic,
    bobPublic,
    aliceShared,
    bobShared,
    keysMatch: aliceShared === bobShared,
  };
}

// Deterministic 64-bit avalanche hash (educational fast digest showing full bit diffusion)
export function avalancheHashHex(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const p1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const p2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${p1}${p2}`;
}

export function countHexBitDiff(hexA: string, hexB: string): { changedBits: number; totalBits: number } {
  const len = Math.min(hexA.length, hexB.length);
  let changedBits = 0;
  for (let i = 0; i < len; i++) {
    const x = parseInt(hexA[i], 16) ^ parseInt(hexB[i], 16);
    for (let b = 0; b < 4; b++) {
      if ((x >> b) & 1) changedBits++;
    }
  }
  return { changedBits, totalBits: len * 4 };
}

// 6. ELECTRONICS & CIRCUITS
export interface CircuitInput {
  voltage: number;
  resistance: number;
  switchClosed: boolean;
  topology: 'single' | 'series' | 'parallel';
  secondBulbRemoved?: boolean;
}

export interface CircuitMetrics {
  equivalentResistance: number;
  currentAmps: number;
  powerWatts: number;
  bulb1Brightness: number; // 0 to 1
  bulb2Brightness: number; // 0 to 1
  stateLabel: 'OPEN CIRCUIT' | 'NOMINAL' | 'OVERLOAD';
}

export function computeCircuitMetrics(input: CircuitInput): CircuitMetrics {
  const v = Math.max(0, Math.min(24, input.voltage));
  const r = Math.max(1, Math.min(100, input.resistance));

  if (!input.switchClosed) {
    return {
      equivalentResistance: input.topology === 'series' ? r * 2 : input.topology === 'parallel' ? r / 2 : r,
      currentAmps: 0,
      powerWatts: 0,
      bulb1Brightness: 0,
      bulb2Brightness: 0,
      stateLabel: 'OPEN CIRCUIT',
    };
  }

  if (input.topology === 'series') {
    if (input.secondBulbRemoved) {
      return {
        equivalentResistance: Infinity,
        currentAmps: 0,
        powerWatts: 0,
        bulb1Brightness: 0,
        bulb2Brightness: 0,
        stateLabel: 'OPEN CIRCUIT',
      };
    }
    const eqR = r * 2;
    const currentAmps = Number((v / eqR).toFixed(2));
    const powerWatts = Number((v * currentAmps).toFixed(2));
    const perBulbPower = powerWatts / 2;
    const brightness = Math.min(1, perBulbPower / 12);
    return {
      equivalentResistance: eqR,
      currentAmps,
      powerWatts,
      bulb1Brightness: Number(brightness.toFixed(2)),
      bulb2Brightness: Number(brightness.toFixed(2)),
      stateLabel: currentAmps > 1.8 ? 'OVERLOAD' : 'NOMINAL',
    };
  }

  if (input.topology === 'parallel') {
    const eqR = input.secondBulbRemoved ? r : Number((r / 2).toFixed(2));
    const currentAmps = Number((v / eqR).toFixed(2));
    const powerWatts = Number((v * currentAmps).toFixed(2));
    const branchCurrent = v / r;
    const branchPower = v * branchCurrent;
    const brightness = Math.min(1, branchPower / 12);
    return {
      equivalentResistance: eqR,
      currentAmps,
      powerWatts,
      bulb1Brightness: Number(brightness.toFixed(2)),
      bulb2Brightness: input.secondBulbRemoved ? 0 : Number(brightness.toFixed(2)),
      stateLabel: currentAmps > 2.6 ? 'OVERLOAD' : 'NOMINAL',
    };
  }

  // Single bulb
  const currentAmps = Number((v / r).toFixed(2));
  const powerWatts = Number((v * currentAmps).toFixed(2));
  const brightness = Math.min(1, powerWatts / 12);
  return {
    equivalentResistance: r,
    currentAmps,
    powerWatts,
    bulb1Brightness: Number(brightness.toFixed(2)),
    bulb2Brightness: 0,
    stateLabel: currentAmps > 1.8 ? 'OVERLOAD' : 'NOMINAL',
  };
}

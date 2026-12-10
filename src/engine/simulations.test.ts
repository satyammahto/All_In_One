import test from 'node:test';
import assert from 'node:assert/strict';
import {
  avalancheHashHex,
  binarySearchTrace,
  buildHttpPacketFlow,
  buildTcpHandshakeFlow,
  computeBigOSteps,
  computeCircuitMetrics,
  computeClusterMetrics,
  computeDiffieHellman,
  computeRequestLatency,
  computeSortingComparison,
  countHexBitDiff,
  executeCustomerOrderJoin,
  executeProductQuery,
  SAMPLE_CUSTOMERS,
  SAMPLE_ORDERS,
  SAMPLE_PRODUCTS,
} from './simulations';
import {
  computeQuizScore,
  computeTrackProgress,
  DEFAULT_PROGRESS,
  markLessonCompleted,
  recordQuizAnswer,
  searchLessons,
} from './progress';
import {
  easeOutCubic,
  easeOutExpo,
  interpolateRecord,
  lerp,
} from './easing';
import {
  buildTlsPacketFlow,
  buildWebSocketComparison,
  computeBlockCipherPreview,
  computeCapacitorVoltage,
  computeCategoryAggregates,
  computeCdnMetrics,
  computeGraphTraversal,
  computeIndexScanMetrics,
  computeQueueSimulation,
  computeSaltedPasswordRows,
  computeVoltageDivider,
  evaluateLogicGate,
  hashKeyToBucket,
  stepTokenBucket,
  verifyEducationalSignature,
} from './simulationsExtra';
import type { Lesson, QuizQuestion } from '../types/course';

test('Algorithms: Big-O scales accurately for n = 2, 4, 8', () => {
  assert.deepEqual(computeBigOSteps(2), { n: 2, constant: 1, logarithmic: 1, linear: 2, quadratic: 4 });
  assert.deepEqual(computeBigOSteps(4), { n: 4, constant: 1, logarithmic: 2, linear: 4, quadratic: 16 });
  assert.deepEqual(computeBigOSteps(8), { n: 8, constant: 1, logarithmic: 3, linear: 8, quadratic: 64 });
});

test('Algorithms: Binary search finds target in log2(n) steps', () => {
  const arr = [4, 11, 19, 27, 35, 42, 58, 63, 79];
  const trace = binarySearchTrace(arr, 58);
  assert.equal(trace.foundIndex, 6);
  assert.ok(trace.frames.length <= 4);
  const missing = binarySearchTrace(arr, 50);
  assert.equal(missing.foundIndex, -1);
});

test('Algorithms: Quick sort outperforms bubble sort as n grows', () => {
  const cmp = computeSortingComparison(32);
  assert.equal(cmp.bubbleComparisons, 496);
  assert.equal(cmp.quickComparisons, 160);
  assert.ok(cmp.speedup > 3);
});

test('System Design: Request latency reflects cache, slow query, and distance', () => {
  const fast = computeRequestLatency({ dnsCached: true, tlsResumed: true, dbSlowQuery: false, distantRegion: false });
  const slow = computeRequestLatency({ dnsCached: false, tlsResumed: false, dbSlowQuery: true, distantRegion: true });
  assert.ok(fast.totalMs < 100);
  assert.ok(slow.totalMs > 450);
  assert.equal(fast.dnsMs, 2);
});

test('System Design: Load balancer and cache reduce overload', () => {
  const overloaded = computeClusterMetrics(900, 1, 0);
  const scaled = computeClusterMetrics(900, 3, 0.8);
  assert.equal(overloaded.status, 'overloaded');
  assert.equal(scaled.status, 'nominal');
  assert.ok(scaled.avgLatencyMs < overloaded.avgLatencyMs);
});

test('Networking: HTTP and TCP packet flows generate valid ordered frames', () => {
  const http = buildHttpPacketFlow();
  assert.equal(http.length, 7);
  assert.equal(http[0].protocol, 'DNS');
  assert.equal(http[6].protocol, 'HTTP');

  const tcpClean = buildTcpHandshakeFlow(false);
  const tcpDrop = buildTcpHandshakeFlow(true);
  assert.equal(tcpClean.length, 5);
  assert.equal(tcpDrop.length, 6);
  assert.equal(tcpDrop[3].dropped, true);
});

test('SQL: Filtering, ordering, limiting, and joins return exact rows', () => {
  const { results, sql } = executeProductQuery(SAMPLE_PRODUCTS, {
    category: 'Furniture',
    maxPrice: 100,
    sortBy: 'price_asc',
    limit: 6,
  });
  assert.deepEqual(
    results.map((r) => r.name),
    ['Chair', 'Shelf']
  );
  assert.match(sql, /WHERE category = 'Furniture' AND price <= 100/);

  const inner = executeCustomerOrderJoin(SAMPLE_CUSTOMERS, SAMPLE_ORDERS, 'INNER');
  const left = executeCustomerOrderJoin(SAMPLE_CUSTOMERS, SAMPLE_ORDERS, 'LEFT');
  assert.equal(inner.length, 3);
  assert.equal(left.length, 4);
  assert.equal(left[3].customerName, 'Elena');
  assert.equal(left[3].orderId, null);
});

test('Cryptography: Diffie-Hellman derives identical shared secret and hash exhibits avalanche', () => {
  const dh = computeDiffieHellman(23, 5, 6, 15);
  assert.equal(dh.keysMatch, true);
  assert.equal(dh.aliceShared, 2);
  assert.equal(dh.bobShared, 2);

  const h1 = avalancheHashHex('Pay Alice $50');
  const h2 = avalancheHashHex('Pay Alice $51');
  assert.notEqual(h1, h2);
  const diff = countHexBitDiff(h1, h2);
  assert.equal(diff.totalBits, 64);
  assert.ok(diff.changedBits >= 18);
});

test('Electronics: Ohm law, open switch, series, and parallel circuits calculate accurately', () => {
  const open = computeCircuitMetrics({ voltage: 9, resistance: 10, switchClosed: false, topology: 'single' });
  assert.equal(open.currentAmps, 0);
  assert.equal(open.stateLabel, 'OPEN CIRCUIT');

  const single = computeCircuitMetrics({ voltage: 12, resistance: 10, switchClosed: true, topology: 'single' });
  assert.equal(single.currentAmps, 1.2);
  assert.equal(single.powerWatts, 14.4);
  assert.equal(single.stateLabel, 'NOMINAL');

  const seriesBroken = computeCircuitMetrics({
    voltage: 12,
    resistance: 10,
    switchClosed: true,
    topology: 'series',
    secondBulbRemoved: true,
  });
  assert.equal(seriesBroken.bulb1Brightness, 0);

  const parallelBroken = computeCircuitMetrics({
    voltage: 12,
    resistance: 10,
    switchClosed: true,
    topology: 'parallel',
    secondBulbRemoved: true,
  });
  assert.ok(parallelBroken.bulb1Brightness > 0.8);
  assert.equal(parallelBroken.bulb2Brightness, 0);
});

test('Progress & Search: tracks completion, quiz score, and lesson search', () => {
  const mockLessons: Lesson[] = [
    {
      id: 'algo-big-o',
      trackId: 'algorithms',
      chapterIndex: 1,
      chapterTitle: 'Foundations',
      lessonNumberInChapter: 1,
      chapterLessonCount: 2,
      title: 'Big-O Notation',
      subtitle: 'Count steps not seconds',
      durationMin: 6,
      difficulty: 'Beginner',
      visualId: 'algo-big-o',
      steps: [{ id: 's1', shortLabel: 'Intro', categoryLabel: 'Concept', heading: 'Count steps', paragraphs: ['p'], calloutTitle: 'Notice', calloutText: 'c' }],
      youWillLearn: ['O(1) vs O(n^2)'],
    },
    {
      id: 'crypto-dh',
      trackId: 'cryptography',
      chapterIndex: 1,
      chapterTitle: 'Public Keys',
      lessonNumberInChapter: 1,
      chapterLessonCount: 1,
      title: 'Diffie-Hellman Key Exchange',
      subtitle: 'Agree on a secret in public',
      durationMin: 8,
      difficulty: 'Intermediate',
      visualId: 'crypto-dh',
      steps: [{ id: 's1', shortLabel: 'Mix', categoryLabel: 'Math', heading: 'Shared prime', paragraphs: ['p'], calloutTitle: 'Key idea', calloutText: 'c' }],
      youWillLearn: ['Modular exponentiation'],
    },
  ];

  const p1 = markLessonCompleted(DEFAULT_PROGRESS, 'algo-big-o');
  assert.deepEqual(computeTrackProgress(mockLessons, p1.completedLessons), { completed: 1, total: 2, percent: 50 });
  assert.deepEqual(computeTrackProgress(mockLessons, p1.completedLessons, 'algorithms'), { completed: 1, total: 1, percent: 100 });

  const mockQ: QuizQuestion[] = [
    { id: 'q1', trackId: 'algorithms', prompt: 'p', options: ['a', 'b'], correctIndex: 1, explanation: 'e' },
  ];
  const p2 = recordQuizAnswer(p1, 'q1', 1);
  assert.deepEqual(computeQuizScore(mockQ, p2.quizAnswers), { answered: 1, correct: 1, total: 1 });

  const hits = searchLessons(mockLessons, 'diffie');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].id, 'crypto-dh');
});

test('Motion Easing: cubic, expo, lerp, and record interpolation stay bounded and smooth', () => {
  assert.equal(easeOutCubic(0), 0);
  assert.equal(easeOutCubic(1), 1);
  assert.equal(easeOutCubic(-0.5), 0);
  assert.equal(easeOutCubic(1.5), 1);
  assert.ok(easeOutCubic(0.5) > 0.8);

  assert.equal(easeOutExpo(0), 0);
  assert.equal(easeOutExpo(1), 1);
  assert.ok(easeOutExpo(0.5) > 0.95);

  assert.equal(lerp(10, 20, 0.25), 12.5);

  const mid = interpolateRecord({ a: 0, b: 100 }, { a: 100, b: 200 }, 0.5);
  assert.equal(mid.a, 87.5);
  assert.equal(mid.b, 187.5);
});

test('Expanded Algorithms: Hash bucketing & BFS vs DFS traversal order', () => {
  const h = hashKeyToBucket('ada', 8);
  assert.ok(h.bucketIndex >= 0 && h.bucketIndex < 8);
  const bfs = computeGraphTraversal('bfs', 'A');
  const dfs = computeGraphTraversal('dfs', 'A');
  assert.equal(bfs.length, 7);
  assert.equal(dfs.length, 7);
  assert.deepEqual(bfs.slice(0, 3).map((f) => f.current), ['A', 'B', 'C']);
  assert.deepEqual(dfs.slice(0, 3).map((f) => f.current), ['A', 'B', 'D']);
});

test('Expanded System Design: CDN, Message Queue buffering, and Token Bucket', () => {
  const cold = computeCdnMetrics(false, false);
  const warm = computeCdnMetrics(true, true);
  assert.ok(warm.tokyoMs < cold.tokyoMs / 5);

  const syncOverload = computeQueueSimulation(420, false, 2);
  const asyncSafe = computeQueueSimulation(420, true, 2);
  assert.equal(syncOverload.droppedRequests, 180);
  assert.equal(asyncSafe.droppedRequests, 0);
  assert.equal(asyncSafe.queuedJobs, 180);

  const burst = stepTokenBucket({ tokens: 3, capacity: 8, accepted: 0, rejected: 0 }, 'send-burst');
  assert.equal(burst.next.tokens, 0);
  assert.equal(burst.next.accepted, 3);
  assert.equal(burst.next.rejected, 2);
  assert.equal(burst.lastResult, '429 Limited');
});

test('Expanded Networking, SQL, Crypto & Electronics engines calculate accurately', () => {
  assert.equal(buildTlsPacketFlow().length, 6);
  const poll = buildWebSocketComparison('polling');
  const ws = buildWebSocketComparison('websocket');
  assert.ok(ws.totalHeaderBytes < poll.totalHeaderBytes);

  const aggs = computeCategoryAggregates(SAMPLE_PRODUCTS, 2);
  assert.equal(aggs.filter((a) => a.passesHaving).length, 1);
  assert.equal(aggs.find((a) => a.passesHaving)?.category, 'Furniture');

  const scan = computeIndexScanMetrics(1000000, false);
  const btree = computeIndexScanMetrics(1000000, true);
  assert.ok(btree.queryTimeMs < scan.queryTimeMs / 50);

  const ecb = computeBlockCipherPreview('PAY $500', 'PAY $500', 'ECB');
  const gcm = computeBlockCipherPreview('PAY $500', 'PAY $500', 'AES-GCM');
  assert.equal(ecb.leakedPattern, true);
  assert.equal(gcm.leakedPattern, false);

  assert.equal(verifyEducationalSignature('Pay $250', 'Pay $250').valid, true);
  assert.equal(verifyEducationalSignature('Pay $250', 'Pay $950').valid, false);

  const unsalted = computeSaltedPasswordRows('secret', false);
  const salted = computeSaltedPasswordRows('secret', true);
  assert.equal(unsalted[0].storedHash, unsalted[1].storedHash);
  assert.notEqual(salted[0].storedHash, salted[1].storedHash);

  const div = computeVoltageDivider(12, 1000, 1000);
  assert.equal(div.vout, 6);
  assert.ok(computeCapacitorVoltage(9, 1, true) > 5.5);
  assert.equal(evaluateLogicGate('AND', true, false), false);
  assert.equal(evaluateLogicGate('XOR', true, true), false);
  assert.equal(evaluateLogicGate('XOR', true, false), true);
  assert.equal(evaluateLogicGate('NAND', true, true), false);
});

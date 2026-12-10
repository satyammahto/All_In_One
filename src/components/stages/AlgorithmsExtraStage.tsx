import React, { useMemo, useState } from 'react';
import {
  computeGraphTraversal,
  hashKeyToBucket,
  SAMPLE_GRAPH_NODES,
} from '../../engine/simulationsExtra';
import { Lesson } from '../../types/course';
import { MovingPacket } from './MotionPrimitives';

interface AlgorithmsExtraStageProps {
  lesson: Lesson;
  stepIndex: number;
  isPaused: boolean;
}

const DEFAULT_HASH_KEYS = ['ada', 'grace', 'alan', 'linus'];
const PRESET_CANDIDATES = ['ada', 'grace', 'alan', 'linus', 'ken', 'edsger'];

export const AlgorithmsExtraStage: React.FC<AlgorithmsExtraStageProps> = ({
  lesson,
  stepIndex,
  isPaused,
}) => {
  // 1. Hash table state
  const [insertedKeys, setInsertedKeys] = useState<string[]>(DEFAULT_HASH_KEYS);
  const [activeKey, setActiveKey] = useState<string>('ada');

  // 2. Stack & Queue state
  const [stackItems, setStackItems] = useState<string[]>(['A1', 'B2', 'C3']);
  const [queueItems, setQueueItems] = useState<string[]>(['Job 1', 'Job 2', 'Job 3']);
  const [itemCounter, setItemCounter] = useState(4);

  // 3. BFS vs DFS state
  const [graphModeOverride, setGraphModeOverride] = useState<'bfs' | 'dfs' | null>(null);
  const [graphStepOverride, setGraphStepOverride] = useState<number | null>(null);

  const activeHash = useMemo(() => hashKeyToBucket(activeKey, 8), [activeKey]);
  const buckets = useMemo(() => {
    const table: string[][] = Array.from({ length: 8 }, () => []);
    for (const k of insertedKeys) {
      const { bucketIndex } = hashKeyToBucket(k, 8);
      if (!table[bucketIndex].includes(k)) {
        table[bucketIndex].push(k);
      }
    }
    return table;
  }, [insertedKeys]);

  const effectiveGraphMode: 'bfs' | 'dfs' =
    graphModeOverride ?? (stepIndex >= 2 ? 'dfs' : 'bfs');
  const graphFrames = useMemo(
    () => computeGraphTraversal(effectiveGraphMode, 'A'),
    [effectiveGraphMode]
  );
  const effectiveGraphStep = Math.min(
    graphFrames.length - 1,
    graphStepOverride ?? Math.min(graphFrames.length - 1, stepIndex + 1)
  );
  const currentGraphFrame = graphFrames[effectiveGraphStep] ?? graphFrames[0];

  if (lesson.visualId === 'algo-hash-table') {
    const loadFactor = (insertedKeys.length / 8).toFixed(2);
    const hasCollision = buckets.some((b) => b.length > 1);
    const bucketX = 72 + activeHash.bucketIndex * 66;
    const wirePath = `M 305 42 C 305 88, ${bucketX} 68, ${bucketX} 112`;

    return (
      <div className={`flex flex-col h-full justify-between gap-4 ${isPaused ? 'motion-paused' : ''}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {PRESET_CANDIDATES.map((k) => {
              const selected = activeKey === k;
              const alreadyIn = insertedKeys.includes(k);
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setActiveKey(k);
                    if (!alreadyIn) {
                      setInsertedKeys((prev) => [...prev, k]);
                    }
                  }}
                  className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-all duration-200 cursor-pointer ${
                    selected
                      ? 'bg-[#D95D39] text-white border-[#D95D39]'
                      : alreadyIn
                      ? 'bg-white/90 dark:bg-[#23252C] border-[#1D1B18]/20 dark:border-white/20 text-[#1D1B18] dark:text-[#EFECE6]'
                      : 'bg-white/50 dark:bg-[#1C1E25] border-dashed border-[#1D1B18]/25 dark:border-white/25 text-[#5A564F] dark:text-[#A8A49B]'
                  }`}
                >
                  {alreadyIn ? k : `+ ${k}`}
                </button>
              );
            })}
          </div>
          <span className="text-xs font-mono text-[#5A564F] dark:text-[#A8A49B] tabular-nums">
            Load factor: <strong>{loadFactor}</strong>
          </span>
        </div>

        {/* SVG Hash Routing & Bucket Array */}
        <div className="flex-1 flex items-center justify-center min-h-[250px]">
          <svg
            viewBox="0 0 610 250"
            className="w-full max-w-[610px] h-auto select-none"
            role="img"
            aria-label="Hash table routing key through hash function into indexed buckets"
          >
            {/* Hash Function Box */}
            <g transform="translate(170, 6)">
              <rect
                width="270"
                height="36"
                rx="8"
                fill="#1D1B18"
                stroke="#D95D39"
                strokeWidth="1.6"
              />
              <text
                x="135"
                y="22"
                textAnchor="middle"
                fontSize="11.5"
                fontFamily="JetBrains Mono, monospace"
                fill="#FCFBF8"
              >
                hash("{activeKey}") = {activeHash.codeSum} % 8 → [{activeHash.bucketIndex}]
              </text>
            </g>

            {/* Animated Routing Curve */}
            <path
              d={wirePath}
              fill="none"
              stroke="#D95D39"
              strokeWidth="2.4"
              strokeDasharray="6 5"
              className="animate-dash-flow"
            />
            <MovingPacket path={wirePath} color="#D95D39" durationSec={1.25} radius={4.5} isPaused={isPaused} />

            {/* 8 Buckets */}
            {buckets.map((chain, idx) => {
              const bx = 42 + idx * 66;
              const isTarget = idx === activeHash.bucketIndex;
              const isColliding = chain.length > 1;
              return (
                <g key={idx} transform={`translate(${bx}, 115)`}>
                  <rect
                    width="58"
                    height="34"
                    rx="6"
                    fill={isTarget ? '#D95D39' : '#FCFBF8'}
                    stroke={isTarget ? '#1D1B18' : '#1D1B18'}
                    strokeOpacity={isTarget ? 1 : 0.35}
                    strokeWidth={isTarget ? 1.8 : 1.2}
                    style={{ transition: 'fill 260ms ease' }}
                  />
                  <text
                    x="29"
                    y="21"
                    textAnchor="middle"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="600"
                    fill={isTarget ? '#FFFFFF' : '#1D1B18'}
                  >
                    [{idx}]
                  </text>

                  {/* Chained entries */}
                  {chain.map((entry, cIdx) => {
                    const cy = 48 + cIdx * 34;
                    const entryActive = entry === activeKey;
                    return (
                      <g key={entry} transform={`translate(0, ${cy})`}>
                        <g className="animate-cube-pop">
                          <line x1="29" y1="-13" x2="29" y2="0" stroke="#1D1B18" strokeOpacity="0.45" strokeWidth="1.4" />
                          <rect
                            x="2"
                            y="0"
                            width="54"
                            height="24"
                            rx="5"
                            fill={entryActive ? '#FFF1EC' : '#FFFFFF'}
                            stroke={isColliding ? '#D95D39' : '#1D1B18'}
                            strokeWidth={entryActive ? 1.8 : 1.1}
                          />
                          <text
                            x="29"
                            y="16"
                            textAnchor="middle"
                            fontSize="10.5"
                            fontFamily="JetBrains Mono, monospace"
                            fontWeight={entryActive ? '700' : '500'}
                            fill="#1D1B18"
                          >
                            {entry}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono border-t border-[#1D1B18]/10 dark:border-white/10 pt-3">
          <span>
            {hasCollision
              ? 'Collision detected: separate chaining links entries in the same bucket.'
              : 'No collisions yet — every lookup resolves in O(1) direct jump.'}
          </span>
          <span className="text-[#B84423] dark:text-[#F28C6E]">Average Lookup: O(1)</span>
        </div>
      </div>
    );
  }

  if (lesson.visualId === 'algo-stack-queue') {
    const pushStack = () => {
      if (stackItems.length >= 5) return;
      const code = `${String.fromCharCode(64 + ((itemCounter % 26) || 1))}${itemCounter}`;
      setStackItems((prev) => [...prev, code]);
      setItemCounter((n) => n + 1);
    };
    const popStack = () => setStackItems((prev) => prev.slice(0, -1));
    const enqueue = () => {
      if (queueItems.length >= 5) return;
      setQueueItems((prev) => [...prev, `Job ${itemCounter}`]);
      setItemCounter((n) => n + 1);
    };
    const dequeue = () => setQueueItems((prev) => prev.slice(1));

    return (
      <div className={`flex flex-col h-full justify-between gap-4 ${isPaused ? 'motion-paused' : ''}`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
          {/* LIFO Stack Column */}
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-xl p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-[#1D1B18] dark:text-[#EFECE6]">
                  Stack (LIFO)
                </div>
                <div className="text-[11px] font-mono text-[#6B665D] dark:text-[#9E9A91]">
                  Last In, First Out
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={pushStack}
                  disabled={stackItems.length >= 5}
                  className="px-2.5 py-1 text-xs font-mono rounded-md bg-[#D95D39] text-white disabled:opacity-40 cursor-pointer"
                >
                  Push
                </button>
                <button
                  type="button"
                  onClick={popStack}
                  disabled={stackItems.length === 0}
                  className="px-2.5 py-1 text-xs font-mono rounded-md border border-[#1D1B18]/20 dark:border-white/20 disabled:opacity-40 cursor-pointer"
                >
                  Pop
                </button>
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-end items-center py-2 min-h-[180px]">
              <div className="w-40 border-x-2 border-b-2 border-[#1D1B18]/35 dark:border-white/30 rounded-b-xl p-2 flex flex-col-reverse gap-1.5 min-h-[168px]">
                {stackItems.map((item, idx) => {
                  const isTop = idx === stackItems.length - 1;
                  return (
                    <div
                      key={item}
                      className={`animate-cube-pop flex items-center justify-between px-3 py-1.5 rounded-md font-mono text-xs border transition-colors ${
                        isTop
                          ? 'bg-[#D95D39] text-white border-[#1D1B18]/30 font-semibold'
                          : 'bg-[#F5F2EB] dark:bg-[#262934] text-[#1D1B18] dark:text-[#EFECE6] border-[#1D1B18]/15 dark:border-white/15'
                      }`}
                    >
                      <span>{item}</span>
                      {isTop && <span className="text-[10px] opacity-90">← TOP</span>}
                    </div>
                  );
                })}
                {stackItems.length === 0 && (
                  <div className="text-center text-xs font-mono text-[#787268] my-auto">
                    (empty stack)
                  </div>
                )}
              </div>
            </div>

            <div className="text-[11px] font-mono text-[#6B665D] dark:text-[#9E9A91]">
              Used in: Call Stack, Undo/Redo, DFS
            </div>
          </div>

          {/* FIFO Queue Column */}
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-xl p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-[#1D1B18] dark:text-[#EFECE6]">
                  Queue (FIFO)
                </div>
                <div className="text-[11px] font-mono text-[#6B665D] dark:text-[#9E9A91]">
                  First In, First Out
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={enqueue}
                  disabled={queueItems.length >= 5}
                  className="px-2.5 py-1 text-xs font-mono rounded-md bg-[#1D1B18] dark:bg-[#EFECE6] text-white dark:text-[#131418] disabled:opacity-40 cursor-pointer"
                >
                  Enqueue
                </button>
                <button
                  type="button"
                  onClick={dequeue}
                  disabled={queueItems.length === 0}
                  className="px-2.5 py-1 text-xs font-mono rounded-md border border-[#1D1B18]/20 dark:border-white/20 disabled:opacity-40 cursor-pointer"
                >
                  Dequeue
                </button>
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-center gap-2 min-h-[180px]">
              <div className="flex justify-between text-[10px] font-mono text-[#6B665D] dark:text-[#9E9A91] px-1">
                <span>← DEQUEUE (HEAD)</span>
                <span>ENQUEUE (TAIL) →</span>
              </div>
              <div className="border-y-2 border-[#1D1B18]/30 dark:border-white/30 py-3 px-2 flex items-center gap-1.5 overflow-x-auto min-h-[68px]">
                {queueItems.map((item, idx) => {
                  const isHead = idx === 0;
                  return (
                    <div
                      key={item}
                      className={`animate-row-in px-2.5 py-2 rounded-md font-mono text-xs border whitespace-nowrap shrink-0 transition-colors ${
                        isHead
                          ? 'bg-[#4A8550] text-white border-[#1D1B18]/25 font-semibold'
                          : 'bg-[#F5F2EB] dark:bg-[#262934] text-[#1D1B18] dark:text-[#EFECE6] border-[#1D1B18]/15 dark:border-white/15'
                      }`}
                    >
                      {item}
                    </div>
                  );
                })}
                {queueItems.length === 0 && (
                  <div className="text-xs font-mono text-[#787268] mx-auto">(empty queue)</div>
                )}
              </div>
            </div>

            <div className="text-[11px] font-mono text-[#6B665D] dark:text-[#9E9A91]">
              Used in: Print Spoolers, Job Queues, BFS
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs font-mono text-[#5A564F] dark:text-[#A8A49B] border-t border-[#1D1B18]/10 dark:border-white/10 pt-3">
          <span>Both push/pop and enqueue/dequeue run in O(1) time.</span>
          <span>Same memory, opposite ordering rule</span>
        </div>
      </div>
    );
  }

  // BFS vs DFS Graph Traversal
  const visitedSet = new Set(currentGraphFrame.visited);
  const frontierSet = new Set(currentGraphFrame.frontier);
  const edges: [string, string][] = [
    ['A', 'B'],
    ['A', 'C'],
    ['B', 'D'],
    ['B', 'E'],
    ['C', 'F'],
    ['D', 'G'],
    ['E', 'G'],
    ['F', 'G'],
  ];
  const nodeMap = new Map(SAMPLE_GRAPH_NODES.map((n) => [n.id, n]));

  return (
    <div className={`flex flex-col h-full justify-between gap-4 ${isPaused ? 'motion-paused' : ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(['bfs', 'dfs'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setGraphModeOverride(m);
                setGraphStepOverride(0);
              }}
              className={`px-3 py-1.5 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                effectiveGraphMode === m
                  ? 'bg-[#D95D39] text-white border-[#D95D39]'
                  : 'bg-white/85 dark:bg-[#23252C] border-[#1D1B18]/15 dark:border-white/15'
              }`}
            >
              {m === 'bfs' ? 'BFS (Queue · Wavefront)' : 'DFS (Stack · Deep Path)'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              setGraphStepOverride(Math.max(0, effectiveGraphStep - 1))
            }
            disabled={effectiveGraphStep === 0}
            className="px-2.5 py-1 text-xs font-mono rounded-md border border-[#1D1B18]/15 dark:border-white/15 disabled:opacity-40 cursor-pointer"
          >
            Prev
          </button>
          <button
            type="button"
            onClick={() =>
              setGraphStepOverride(
                effectiveGraphStep < graphFrames.length - 1 ? effectiveGraphStep + 1 : 0
              )
            }
            className="px-2.5 py-1 text-xs font-mono rounded-md bg-[#1D1B18] dark:bg-[#EFECE6] text-white dark:text-[#131418] cursor-pointer"
          >
            {effectiveGraphStep < graphFrames.length - 1 ? 'Step Visit →' : 'Restart'}
          </button>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center min-h-[240px]">
        <svg
          viewBox="0 0 600 255"
          className="w-full max-w-[600px] h-auto select-none"
          role="img"
          aria-label="Graph traversal visualization comparing BFS and DFS"
        >
          {edges.map(([u, v]) => {
            const nu = nodeMap.get(u)!;
            const nv = nodeMap.get(v)!;
            const isActiveEdge =
              currentGraphFrame.edgeFrom === u && currentGraphFrame.current === v;
            const bothVisited = visitedSet.has(u) && visitedSet.has(v);
            const pathStr = `M ${nu.x} ${nu.y} L ${nv.x} ${nv.y}`;
            return (
              <g key={`${u}-${v}`}>
                <line
                  x1={nu.x}
                  y1={nu.y}
                  x2={nv.x}
                  y2={nv.y}
                  stroke={isActiveEdge ? '#D95D39' : bothVisited ? '#4A8550' : '#1D1B18'}
                  strokeOpacity={isActiveEdge ? 1 : bothVisited ? 0.65 : 0.18}
                  strokeWidth={isActiveEdge ? 3.2 : 2}
                  strokeDasharray={isActiveEdge ? '6 4' : undefined}
                  className={isActiveEdge ? 'animate-dash-flow' : ''}
                  style={{ transition: 'stroke 260ms ease, stroke-opacity 260ms ease' }}
                />
                {isActiveEdge && (
                  <MovingPacket path={pathStr} color="#D95D39" durationSec={1.1} radius={4.5} isPaused={isPaused} />
                )}
              </g>
            );
          })}

          {SAMPLE_GRAPH_NODES.map((n) => {
            const isCurrent = currentGraphFrame.current === n.id;
            const isVisited = visitedSet.has(n.id);
            const isFrontier = frontierSet.has(n.id);
            return (
              <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
                {isCurrent && (
                  <circle
                    r="24"
                    fill="none"
                    stroke="#D95D39"
                    strokeWidth="2"
                    className="animate-node-pulse"
                  />
                )}
                <circle
                  r="20"
                  fill={
                    isCurrent
                      ? '#D95D39'
                      : isVisited
                      ? '#4A8550'
                      : isFrontier
                      ? '#FDE68A'
                      : '#FCFBF8'
                  }
                  stroke="#1D1B18"
                  strokeWidth={isCurrent ? 2.2 : 1.5}
                  style={{ transition: 'fill 260ms ease' }}
                />
                <text
                  y="5"
                  textAnchor="middle"
                  fontSize="13"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                  fill={isCurrent || isVisited ? '#FFFFFF' : '#1D1B18'}
                >
                  {n.id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono border-t border-[#1D1B18]/10 dark:border-white/10 pt-3">
        <span>
          Visited: <strong>{currentGraphFrame.visited.join(' → ')}</strong>
        </span>
        <span>
          {effectiveGraphMode === 'bfs' ? 'Queue' : 'Stack'}:{' '}
          <strong>[{currentGraphFrame.frontier.join(', ') || 'empty'}]</strong>
        </span>
      </div>
    </div>
  );
};

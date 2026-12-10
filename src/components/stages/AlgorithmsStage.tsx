import React, { useMemo, useState } from 'react';
import {
  binarySearchTrace,
  computeBigOSteps,
  computeSortingComparison,
} from '../../engine/simulations';
import { useAnimatedValues } from '../../hooks/useAnimatedNumber';
import { Lesson } from '../../types/course';
import { AlgorithmsExtraStage } from './AlgorithmsExtraStage';

interface AlgorithmsStageProps {
  lesson: Lesson;
  stepIndex: number;
  isPaused: boolean;
  onBigOChange?: (n: number) => void;
}

const BINARY_ARRAY = [4, 11, 19, 27, 35, 42, 58, 63, 79];

function IsoCube({
  x,
  y,
  size = 16,
  fillTop = '#FCFBF8',
  fillLeft = '#1F2024',
  fillRight = '#D95D39',
  delayMs = 0,
}: {
  x: number;
  y: number;
  size?: number;
  fillTop?: string;
  fillLeft?: string;
  fillRight?: string;
  delayMs?: number;
}) {
  const dx = size * 0.86;
  const dy = size * 0.5;
  const h = size * 0.85;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <g
        className="animate-cube-pop"
        style={{ animationDelay: `${delayMs}ms` }}
      >
        <polygon
          points={`0,${-dy} ${dx},0 0,${dy} ${-dx},0`}
          fill={fillTop}
          stroke="#1D1B18"
          strokeWidth="1.2"
        />
        <polygon
          points={`${-dx},0 0,${dy} 0,${dy + h} ${-dx},${h}`}
          fill={fillLeft}
          stroke="#1D1B18"
          strokeWidth="1.2"
        />
        <polygon
          points={`0,${dy} ${dx},0 ${dx},${h} 0,${dy + h}`}
          fill={fillRight}
          stroke="#1D1B18"
          strokeWidth="1.2"
        />
      </g>
    </g>
  );
}

export const AlgorithmsStage: React.FC<AlgorithmsStageProps> = ({
  lesson,
  stepIndex,
  isPaused,
  onBigOChange,
}) => {
  const [customN, setCustomN] = useState<number | null>(null);
  const [searchTarget, setSearchTarget] = useState<number>(58);
  const [sortSize, setSortSize] = useState<number>(32);

  const activeN = useMemo(() => {
    if (customN !== null) return customN;
    if (stepIndex === 0) return 2;
    if (stepIndex === 1) return 4;
    return 8;
  }, [customN, stepIndex]);

  const bigO = useMemo(() => computeBigOSteps(activeN), [activeN]);

  // Smoothly interpolate tower heights & displayed step counts at 60fps
  const targetHeights = useMemo(() => {
    const calcH = (baseH: number, steps: number, idx: number) => {
      const dynamicExtra = Math.min(62, Math.log2(steps + 1) * 12.5);
      return baseH + dynamicExtra * (idx === 0 ? 0.08 : 0.68);
    };
    return {
      h0: calcH(34, bigO.constant, 0),
      h1: calcH(48, bigO.logarithmic, 1),
      h2: calcH(68, bigO.linear, 2),
      h3: calcH(88, bigO.quadratic, 3),
      s0: bigO.constant,
      s1: bigO.logarithmic,
      s2: bigO.linear,
      s3: bigO.quadratic,
    };
  }, [bigO]);

  const animBigO = useAnimatedValues(targetHeights, 520);

  const comparison = useMemo(() => computeSortingComparison(sortSize), [sortSize]);
  const animSortStats = useAnimatedValues(
    {
      bubble: comparison.bubbleComparisons,
      quick: comparison.quickComparisons,
      speedup: comparison.speedup,
    },
    480
  );

  if (
    lesson.visualId === 'algo-hash-table' ||
    lesson.visualId === 'algo-stack-queue' ||
    lesson.visualId === 'algo-bfs-dfs'
  ) {
    return <AlgorithmsExtraStage lesson={lesson} stepIndex={stepIndex} isPaused={isPaused} />;
  }

  if (lesson.visualId === 'algo-big-o') {
    const towerMetrics = [
      { key: 'O(1)', label: 'O(1)', steps: bigO.constant, animSteps: Math.round(animBigO.s0), x: 96, y: 318, h: animBigO.h0, w: 46, d: 24, labelYOffset: 16, visibleCubes: Math.min(bigO.constant, 9) },
      { key: 'O(log n)', label: 'O(log n)', steps: bigO.logarithmic, animSteps: Math.round(animBigO.s1), x: 222, y: 274, h: animBigO.h1, w: 46, d: 24, labelYOffset: 14, visibleCubes: Math.min(bigO.logarithmic, 9) },
      { key: 'O(n)', label: 'O(n)', steps: bigO.linear, animSteps: Math.round(animBigO.s2), x: 356, y: 226, h: animBigO.h2, w: 46, d: 24, labelYOffset: 12, visibleCubes: Math.min(bigO.linear, 9) },
      { key: 'O(n²)', label: 'O(n²)', steps: bigO.quadratic, animSteps: Math.round(animBigO.s3), x: 496, y: 176, h: animBigO.h3, w: 46, d: 24, labelYOffset: 10, visibleCubes: Math.min(bigO.quadratic, 9) },
    ];

    return (
      <div className={`flex flex-col h-full justify-between gap-4 ${isPaused ? 'motion-paused' : ''}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-3">
            <label
              htmlFor="bigo-n-slider"
              className="text-xs font-medium text-[#5A564F] dark:text-[#A8A49B]"
            >
              Input size <span className="font-mono font-semibold text-[#1D1B18] dark:text-[#EFECE6] tabular-nums">n = {activeN}</span>
            </label>
            <input
              id="bigo-n-slider"
              type="range"
              min={2}
              max={16}
              step={2}
              value={activeN}
              onChange={(e) => {
                const next = Number(e.target.value);
                setCustomN(next);
                onBigOChange?.(next);
              }}
              className="w-32 accent-[#D95D39] cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-1.5">
            {[2, 4, 8, 16].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setCustomN(preset);
                  onBigOChange?.(preset);
                }}
                className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  activeN === preset
                    ? 'bg-[#D95D39] text-white border-[#D95D39] scale-[1.03]'
                    : 'bg-white/80 dark:bg-[#23252C] text-[#4A4640] dark:text-[#C5C1B8] border-[#1D1B18]/12 dark:border-white/12 hover:border-[#D95D39]/50'
                }`}
              >
                n={preset}
              </button>
            ))}
          </div>
        </div>

        <div className="relative flex-1 min-h-[340px] flex items-center justify-center overflow-hidden">
          <svg
            viewBox="0 0 680 390"
            className="w-full max-w-[680px] h-auto select-none"
            role="img"
            aria-label={`Isometric Big-O step comparison for n equals ${activeN}`}
          >
            <defs>
              <pattern
                id="coralHatch"
                width="8"
                height="8"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <rect width="8" height="8" fill="#FCFBF8" />
                <line x1="0" y1="0" x2="0" y2="8" stroke="#D95D39" strokeWidth="4" />
              </pattern>
            </defs>

            {/* Floating input tag with gentle hover breath */}
            <g transform="translate(262, 18)">
              <g className="animate-float-gentle">
                <rect
                  x="0"
                  y="0"
                  width="92"
                  height="29"
                  rx="8"
                  fill="#D95D39"
                  stroke="#1D1B18"
                  strokeWidth="1.4"
                />
                <text
                  x="46"
                  y="19"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="12.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                >
                  n = {activeN}
                </text>
              </g>
              <path
                d={`M 92 15 L 188 15 L 222 ${Math.max(36, Math.round(176 - animBigO.h3 - 30))}`}
                fill="none"
                stroke="#D95D39"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                className="animate-dash-flow"
              />
              <circle cx="222" cy={Math.max(36, Math.round(176 - animBigO.h3 - 30))} r="3.5" fill="#D95D39" />
            </g>

            {/* Layer 1: Smoothly morphing isometric pedestals & cascading cubes */}
            {towerMetrics.map((t) => (
              <g key={t.key}>
                <polygon
                  points={`${t.x},${t.y - t.h - t.d} ${t.x + t.w},${t.y - t.h} ${t.x},${t.y - t.h + t.d} ${t.x - t.w},${t.y - t.h}`}
                  fill="#FCFBF8"
                  stroke="#1D1B18"
                  strokeWidth="1.7"
                />
                <polygon
                  points={`${t.x - t.w},${t.y - t.h} ${t.x},${t.y - t.h + t.d} ${t.x},${t.y + t.d} ${t.x - t.w},${t.y}`}
                  fill="#23252A"
                  stroke="#1D1B18"
                  strokeWidth="1.7"
                />
                <polygon
                  points={`${t.x},${t.y - t.h + t.d} ${t.x + t.w},${t.y - t.h} ${t.x + t.w},${t.y} ${t.x},${t.y + t.d}`}
                  fill="url(#coralHatch)"
                  stroke="#1D1B18"
                  strokeWidth="1.7"
                />

                <text
                  x={t.x - t.w * 0.5}
                  y={t.y - t.h * 0.35 + t.labelYOffset}
                  textAnchor="middle"
                  fill="#FCFBF8"
                  fontSize={t.label.length > 5 ? '10' : '11.5'}
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                >
                  {t.label}
                </text>

                {Array.from({ length: t.visibleCubes }).map((_, cIdx) => {
                  const col = cIdx % 3;
                  const row = Math.floor(cIdx / 3);
                  const cx = t.x + (col - 1) * 14 - row * 9 + (t.visibleCubes === 1 ? 14 : 0);
                  const cy = t.y - t.h - 7 + col * 5 - row * 10 - (t.visibleCubes > 3 ? 5 : 0);
                  return (
                    <IsoCube
                      key={`${t.key}-${cIdx}`}
                      x={cx}
                      y={cy}
                      size={10.5}
                      fillTop="#FFFFFF"
                      fillLeft="#3B3D44"
                      fillRight="#E58B70"
                      delayMs={cIdx * 50}
                    />
                  );
                })}
              </g>
            ))}

            {/* Layer 2: Non-overlapping step callouts with smoothly rolling numbers */}
            {towerMetrics.map((t, idx) => {
              const badgeX = idx === 3 ? t.x + t.w + 26 : t.x + 12;
              const badgeY = idx === 3 ? t.y - t.h * 0.45 - 13 : t.y + t.d + 14;
              const lineStartX = idx === 3 ? t.x + t.w * 0.65 : t.x + t.w * 0.45;
              const lineStartY = idx === 3 ? t.y - t.h * 0.45 : t.y + t.d * 0.65;
              const lineEndX = idx === 3 ? badgeX : badgeX + 44;
              const lineEndY = idx === 3 ? badgeY + 13 : badgeY;
              return (
                <g key={`badge-${t.key}`}>
                  <line
                    x1={lineStartX}
                    y1={lineStartY}
                    x2={lineEndX}
                    y2={lineEndY}
                    stroke="#1D1B18"
                    strokeWidth="1.4"
                  />
                  <circle cx={lineStartX} cy={lineStartY} r="3" fill="#1D1B18" />
                  <g transform={`translate(${badgeX}, ${badgeY})`}>
                    <rect
                      x="0"
                      y="0"
                      width="88"
                      height="26"
                      rx="7"
                      fill="#23252A"
                      stroke="#1D1B18"
                      strokeWidth="1.2"
                    />
                    <text
                      x="44"
                      y="17"
                      textAnchor="middle"
                      fill="#FCFBF8"
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="500"
                    >
                      {t.animSteps} {t.animSteps === 1 ? 'step' : 'steps'}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A564F] dark:text-[#A8A49B] border-t border-[#1D1B18]/8 dark:border-white/10 pt-3">
          <span className="font-mono tabular-nums">
            O(1): <strong className="text-[#1D1B18] dark:text-[#EFECE6]">{Math.round(animBigO.s0)}</strong> · O(log n):{' '}
            <strong className="text-[#1D1B18] dark:text-[#EFECE6]">{Math.round(animBigO.s1)}</strong> · O(n):{' '}
            <strong className="text-[#1D1B18] dark:text-[#EFECE6]">{Math.round(animBigO.s2)}</strong> · O(n²):{' '}
            <strong className="text-[#D95D39]">{Math.round(animBigO.s3)}</strong>
          </span>
          <span>Each cube = 1 unit of work</span>
        </div>
      </div>
    );
  }

  if (lesson.visualId === 'algo-binary-search') {
    const trace = binarySearchTrace(BINARY_ARRAY, searchTarget);
    const frameIdx =
      stepIndex === 0
        ? -1
        : Math.min(trace.frames.length - 1, Math.max(0, stepIndex - 1));
    const currentFrame = frameIdx >= 0 ? trace.frames[frameIdx] : null;
    const midPercent = currentFrame ? ((currentFrame.mid + 0.5) / BINARY_ARRAY.length) * 100 : 50;

    return (
      <div className={`flex flex-col h-full justify-between gap-5 ${isPaused ? 'motion-paused' : ''}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#5A564F] dark:text-[#A8A49B]">
            Target value:{' '}
            <span className="font-mono font-semibold text-[#D95D39]">{searchTarget}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[11, 35, 58, 79, 50].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setSearchTarget(val)}
                className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  searchTarget === val
                    ? 'bg-[#D95D39] text-white border-[#D95D39] scale-[1.03]'
                    : 'bg-white/80 dark:bg-[#23252C] text-[#3F3C36] dark:text-[#C5C1B8] border-[#1D1B18]/12 dark:border-white/12 hover:border-[#D95D39]/50'
                }`}
              >
                {val === 50 ? '50 (missing)' : `Find ${val}`}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center gap-5 py-4">
          <div className="w-full max-w-[600px]">
            <div className="grid grid-cols-9 gap-2">
              {BINARY_ARRAY.map((val, idx) => {
                const inWindow = !currentFrame || (idx >= currentFrame.low && idx <= currentFrame.high);
                const isMid = currentFrame?.mid === idx;
                const isFound = isMid && currentFrame?.comparison === 'equal';

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSearchTarget(val)}
                    className={`relative flex flex-col items-center justify-center py-4 px-1 rounded-xl border-2 font-mono transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${
                      isMid ? '-translate-y-3 scale-[1.06] shadow-md' : 'translate-y-0 scale-100'
                    } ${inWindow ? 'opacity-100' : 'opacity-25 scale-95'} ${
                      isFound
                        ? 'bg-[#4A8550] text-white border-[#1D1B18]'
                        : isMid
                        ? 'bg-[#D95D39] text-white border-[#1D1B18]'
                        : 'bg-[#FCFBF8] dark:bg-[#23252C] text-[#1D1B18] dark:text-[#EFECE6] border-[#1D1B18]/20 dark:border-white/15 hover:-translate-y-0.5'
                    }`}
                  >
                    <span className="text-[10px] opacity-65 mb-1">[{idx}]</span>
                    <span className="text-base font-semibold tabular-nums">{val}</span>
                  </button>
                );
              })}
            </div>

            {/* Gliding Midpoint Pointer Rail */}
            <div className="relative h-7 mt-2">
              {currentFrame && (
                <div
                  className="absolute top-0 -translate-x-1/2 transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col items-center"
                  style={{ left: `${midPercent}%` }}
                >
                  <span className="text-[10px] font-mono font-semibold text-[#D95D39] whitespace-nowrap">
                    ▲ MID [{currentFrame.mid}]
                  </span>
                </div>
              )}
            </div>
          </div>

          <div
            key={`${searchTarget}-${frameIdx}`}
            className="animate-step-in w-full max-w-[600px] bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs font-mono"
          >
            {currentFrame ? (
              <>
                <div className="flex items-center gap-4 tabular-nums">
                  <span>low = <strong>{currentFrame.low}</strong></span>
                  <span>mid = <strong className="text-[#D95D39]">{currentFrame.mid}</strong> (val {currentFrame.midValue})</span>
                  <span>high = <strong>{currentFrame.high}</strong></span>
                </div>
                <span className="font-sans font-medium text-[#1D1B18] dark:text-[#EFECE6]">
                  {currentFrame.comparison === 'equal'
                    ? `Found ${searchTarget} at index ${currentFrame.mid} in ${frameIdx + 1} step(s)`
                    : currentFrame.comparison === 'go-right'
                    ? `${currentFrame.midValue} < ${searchTarget} → discard left half`
                    : `${currentFrame.midValue} > ${searchTarget} → discard right half`}
                </span>
              </>
            ) : (
              <span>Sorted array ready (9 elements). Advance to inspect index 4 (midpoint).</span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-[#5A564F] dark:text-[#A8A49B] border-t border-[#1D1B18]/8 dark:border-white/10 pt-3">
          <span className="font-mono tabular-nums">
            Total comparisons for {searchTarget}: <strong>{trace.frames.length}</strong> (Linear scan would take up to 9)
          </span>
          <span>Click any box to search for it</span>
        </div>
      </div>
    );
  }

  // algo-sorting with smooth animated bar transitions and rolling comparison counters
  const baseBars = [68, 24, 88, 42, 16, 74, 52, 34];
  const stepBars =
    stepIndex === 0
      ? baseBars
      : stepIndex === 1
      ? [24, 68, 42, 16, 74, 52, 34, 88]
      : stepIndex === 2
      ? [24, 16, 34, 42, 68, 88, 74, 52]
      : [16, 24, 34, 42, 52, 68, 74, 88];

  return (
    <div className={`flex flex-col h-full justify-between gap-5 ${isPaused ? 'motion-paused' : ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span key={stepIndex} className="animate-step-in text-xs text-[#5A564F] dark:text-[#A8A49B]">
          {stepIndex === 0 && 'Initial unsorted array (8 items)'}
          {stepIndex === 1 && 'Bubble Sort pass 1: largest bar (88) bubbles to the right edge'}
          {stepIndex === 2 && 'Quick Sort partition around pivot 42: smaller left, larger right'}
          {stepIndex >= 3 && 'Fully sorted array — compare total comparisons below'}
        </span>
        <div className="flex items-center gap-1.5">
          {[16, 32, 64, 128].map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setSortSize(sz)}
              className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                sortSize === sz
                  ? 'bg-[#D95D39] text-white border-[#D95D39] scale-[1.03]'
                  : 'bg-white/80 dark:bg-[#23252C] text-[#3F3C36] dark:text-[#C5C1B8] border-[#1D1B18]/12 dark:border-white/12'
              }`}
            >
              n={sz}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex items-end justify-center gap-3 px-4 py-6 min-h-[240px]">
        {stepBars.map((val, idx) => {
          const isPivot = stepIndex === 2 && val === 42;
          const isSettled = (stepIndex === 1 && idx === 7) || stepIndex >= 3;
          return (
            <div key={idx} className="flex flex-col items-center gap-2 flex-1 max-w-[54px]">
              <span className="text-xs font-mono tabular-nums text-[#5A564F] dark:text-[#A8A49B] transition-all duration-300">
                {val}
              </span>
              <div
                style={{
                  height: `${val * 2}px`,
                  transitionDelay: `${idx * 25}ms`,
                }}
                className={`w-full rounded-t-lg border-2 border-[#1D1B18] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isPivot
                    ? 'bg-[#D95D39] -translate-y-1.5 shadow-md'
                    : isSettled
                    ? 'bg-[#4A8550]'
                    : 'bg-[#23252A] dark:bg-[#E5E1D8]'
                }`}
              />
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-3 border-t border-[#1D1B18]/8 dark:border-white/10 pt-3 font-mono text-xs tabular-nums">
        <div className="bg-white/75 dark:bg-[#1E2027] border border-[#1D1B18]/10 dark:border-white/10 rounded-lg px-3 py-2">
          <div className="text-[11px] text-[#6B665D] dark:text-[#9E9A91] font-sans">Bubble O(n²)</div>
          <div className="text-sm font-semibold text-[#D95D39]">{Math.round(animSortStats.bubble).toLocaleString()} ops</div>
        </div>
        <div className="bg-white/75 dark:bg-[#1E2027] border border-[#1D1B18]/10 dark:border-white/10 rounded-lg px-3 py-2">
          <div className="text-[11px] text-[#6B665D] dark:text-[#9E9A91] font-sans">Quick O(n log n)</div>
          <div className="text-sm font-semibold text-[#4A8550]">{Math.round(animSortStats.quick).toLocaleString()} ops</div>
        </div>
        <div className="bg-white/75 dark:bg-[#1E2027] border border-[#1D1B18]/10 dark:border-white/10 rounded-lg px-3 py-2">
          <div className="text-[11px] text-[#6B665D] dark:text-[#9E9A91] font-sans">Quick Sort Speedup</div>
          <div className="text-sm font-semibold text-[#1D1B18] dark:text-[#EFECE6]">{animSortStats.speedup.toFixed(1)}× faster</div>
        </div>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { SAMPLE_PRODUCTS } from '../../engine/simulations';
import {
  computeCategoryAggregates,
  computeIndexScanMetrics,
} from '../../engine/simulationsExtra';
import { useAnimatedValues } from '../../hooks/useAnimatedNumber';
import { Lesson } from '../../types/course';
import { MovingPacket } from './MotionPrimitives';

interface SqlExtraStageProps {
  lesson: Lesson;
  stepIndex: number;
  isPaused: boolean;
}

export const SqlExtraStage: React.FC<SqlExtraStageProps> = ({
  lesson,
  stepIndex,
  isPaused,
}) => {
  // 1. GROUP BY / HAVING state
  const [minCount, setMinCount] = useState(1);

  // 2. B-Tree Index state
  const [useIndexOverride, setUseIndexOverride] = useState<boolean | null>(null);
  const [tableRows, setTableRows] = useState(1000000);

  // 3. ACID Transaction state
  const [txPhase, setTxPhase] = useState<'ready' | 'debited' | 'committed' | 'rolled-back'>('ready');

  const aggregates = useMemo(
    () => computeCategoryAggregates(SAMPLE_PRODUCTS, minCount),
    [minCount]
  );

  const useIndex = useIndexOverride ?? stepIndex >= 1;
  const indexMetrics = useMemo(
    () => computeIndexScanMetrics(tableRows, useIndex),
    [tableRows, useIndex]
  );
  const animIndex = useAnimatedValues(
    {
      rowsScanned: indexMetrics.rowsScanned,
      queryTimeMs: indexMetrics.queryTimeMs,
      pagesRead: indexMetrics.pagesRead,
    },
    400
  );

  if (lesson.visualId === 'sql-group-by') {
    const sqlText = `SELECT category, COUNT(*) AS items, AVG(price) AS avg_price\nFROM products\nGROUP BY category${
      minCount > 1 ? `\nHAVING COUNT(*) >= ${minCount}` : ''
    };`;

    return (
      <div className={`flex flex-col h-full justify-between gap-3 ${isPaused ? 'motion-paused' : ''}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono text-[#9F4718] dark:text-[#F09A68] font-semibold">
            Aggregating 6 rows into category buckets
          </span>
          <label className="flex items-center gap-2 text-xs font-mono">
            <span>HAVING COUNT(*) &gt;= {minCount}</span>
            <input
              type="range"
              min={1}
              max={3}
              step={1}
              value={minCount}
              onChange={(e) => setMinCount(Number(e.target.value))}
              className="accent-[#C25E28] w-24 cursor-pointer"
            />
          </label>
        </div>

        {/* Live Animated Funnel Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 items-center">
          {aggregates.map((row, idx) => (
            <div
              key={row.category}
              className={`animate-row-in rounded-xl border p-3.5 transition-all duration-300 ${
                row.passesHaving
                  ? 'bg-white/95 dark:bg-[#1E2027] border-[#C25E28]/35 shadow-xs'
                  : 'bg-white/40 dark:bg-[#1A1C22]/50 border-[#1D1B18]/10 dark:border-white/10 opacity-40'
              }`}
              style={{ animationDelay: `${idx * 60}ms` }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-bold text-[#C25E28] dark:text-[#F09A68]">
                  {row.category}
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#C25E28]/12 text-[#9F4718] dark:text-[#F09A68]">
                  COUNT: {row.itemCount}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums">
                <div>
                  <div className="text-[10px] font-sans text-[#6B665D] dark:text-[#9E9A91]">AVG(price)</div>
                  <div className="font-semibold">${row.avgPrice}</div>
                </div>
                <div>
                  <div className="text-[10px] font-sans text-[#6B665D] dark:text-[#9E9A91]">SUM(price)</div>
                  <div className="font-semibold">${row.totalValue}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <pre className="rounded-xl bg-[#1D1E23] text-[#E6E3DC] p-3 font-mono text-[11px] overflow-x-auto leading-relaxed">
          {sqlText}
        </pre>
      </div>
    );
  }

  if (lesson.visualId === 'sql-indexes') {
    const btreePath1 = 'M 300 44 L 185 110';
    const btreePath2 = 'M 185 138 L 235 196';
    const fullScanPath = 'M 54 118 L 546 118';

    return (
      <div className={`flex flex-col h-full justify-between gap-3 ${isPaused ? 'motion-paused' : ''}`}>
        <div className="grid grid-cols-3 gap-2 font-mono text-xs tabular-nums">
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
            <div className="text-[10px] font-sans text-[#6B665D] dark:text-[#9E9A91]">Rows Scanned</div>
            <div className={`font-semibold text-sm ${useIndex ? 'text-[#34653A] dark:text-[#86C88C]' : 'text-[#D95D39]'}`}>
              {Math.round(animIndex.rowsScanned).toLocaleString()}
            </div>
          </div>
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
            <div className="text-[10px] font-sans text-[#6B665D] dark:text-[#9E9A91]">Disk Pages Read</div>
            <div className="font-semibold text-sm">{Math.round(animIndex.pagesRead).toLocaleString()}</div>
          </div>
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
            <div className="text-[10px] font-sans text-[#6B665D] dark:text-[#9E9A91]">Execution Time</div>
            <div className={`font-semibold text-sm ${useIndex ? 'text-[#34653A] dark:text-[#86C88C]' : 'text-[#D95D39]'}`}>
              {animIndex.queryTimeMs.toFixed(1)} ms
            </div>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center min-h-[215px]">
          {useIndex ? (
            <svg viewBox="0 0 600 225" className="w-full max-w-[600px] h-auto select-none">
              <path d={btreePath1} fill="none" stroke="#C25E28" strokeWidth="2.5" strokeDasharray="6 4" className="animate-dash-flow" />
              <path d={btreePath2} fill="none" stroke="#4A8550" strokeWidth="2.5" strokeDasharray="6 4" className="animate-dash-flow" />
              <path d="M 300 44 L 415 110" fill="none" stroke="#1D1B18" strokeOpacity="0.18" strokeWidth="1.5" />
              <MovingPacket path={btreePath1} color="#C25E28" durationSec={1.0} isPaused={isPaused} />
              <MovingPacket path={btreePath2} color="#4A8550" durationSec={1.0} beginSec={0.5} isPaused={isPaused} />

              {/* Root */}
              <rect x="215" y="10" width="170" height="36" rx="8" fill="#1D1B18" />
              <text x="300" y="32" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fill="#FCFBF8">
                Root: [ 500,000 ]
              </text>

              {/* Branches */}
              <rect x="105" y="102" width="160" height="36" rx="8" fill="#FFF4ED" stroke="#C25E28" strokeWidth="1.8" />
              <text x="185" y="124" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#9F4718">
                Branch: 1 .. 499k
              </text>

              <rect x="335" y="102" width="160" height="36" rx="8" fill="#FCFBF8" stroke="#1D1B18" strokeOpacity="0.25" strokeWidth="1.2" />
              <text x="415" y="124" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fill="#6B665D">
                Branch: 500k .. 1M
              </text>

              {/* Leaf Hit */}
              <rect x="135" y="182" width="210" height="36" rx="8" fill="#E8F5E9" stroke="#4A8550" strokeWidth="2" />
              <text x="240" y="204" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#2E5D34">
                Leaf Page → Row #142,810 ✓
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 600 225" className="w-full max-w-[600px] h-auto select-none">
              <text x="300" y="54" textAnchor="middle" fontSize="12" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#D95D39">
                Sequential Full Table Scan (checking every page...)
              </text>
              {Array.from({ length: 12 }).map((_, i) => (
                <rect
                  key={i}
                  x={44 + i * 43}
                  y="88"
                  width="35"
                  height="60"
                  rx="5"
                  fill={i === 9 ? '#E8F5E9' : '#FFF1EC'}
                  stroke={i === 9 ? '#4A8550' : '#D95D39'}
                  strokeWidth="1.5"
                />
              ))}
              <path d={fullScanPath} fill="none" stroke="#D95D39" strokeWidth="2.5" strokeDasharray="6 4" className="animate-dash-flow" />
              <MovingPacket path={fullScanPath} color="#D95D39" durationSec={1.8} isPaused={isPaused} />
              <text x="300" y="180" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fill="#5A564F">
                O(n): Scans all {tableRows.toLocaleString()} rows ({indexMetrics.pagesRead.toLocaleString()} pages)
              </text>
            </svg>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1D1B18]/10 dark:border-white/10 pt-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setUseIndexOverride(!useIndex)}
              className={`px-3 py-1.5 text-xs font-mono rounded-md border cursor-pointer ${
                useIndex ? 'bg-[#4A8550] text-white border-[#4A8550]' : 'bg-[#D95D39] text-white border-[#D95D39]'
              }`}
            >
              {useIndex ? 'B-Tree Index: ON' : 'Full Table Scan'}
            </button>
            <button
              type="button"
              onClick={() => setTableRows(tableRows === 1000000 ? 100000 : 1000000)}
              className="px-2.5 py-1.5 text-xs font-mono rounded-md border border-[#1D1B18]/15 dark:border-white/15 bg-white/85 dark:bg-[#23252C] cursor-pointer"
            >
              Table: {tableRows === 1000000 ? '1M rows' : '100K rows'}
            </button>
          </div>
          <span className="text-xs font-mono text-[#34653A] dark:text-[#86C88C]">
            {useIndex ? `${indexMetrics.speedupFactor}× faster with B-Tree` : 'No index on email column'}
          </span>
        </div>
      </div>
    );
  }

  // ACID Transactions & Rollback
  const effectivePhase =
    txPhase !== 'ready'
      ? txPhase
      : stepIndex === 0
      ? 'ready'
      : stepIndex === 1
      ? 'debited'
      : stepIndex === 2
      ? 'rolled-back'
      : 'committed';

  const mayaBal =
    effectivePhase === 'debited' || effectivePhase === 'committed' ? 400 : 500;
  const kenjiBal = effectivePhase === 'committed' ? 300 : 200;
  const animBal = useAnimatedValues({ maya: mayaBal, kenji: kenjiBal }, 360);
  const transferPath = 'M 192 108 L 408 108';
  const rollbackPath = 'M 300 108 L 192 108';

  return (
    <div className={`flex flex-col h-full justify-between gap-4 ${isPaused ? 'motion-paused' : ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="font-semibold text-[#C25E28] dark:text-[#F09A68]">
          ACID TRANSFER: Maya → Kenji ($100)
        </span>
        <span
          className={`px-2 py-0.5 rounded font-semibold ${
            effectivePhase === 'committed'
              ? 'bg-[#4A8550]/15 text-[#34653A] dark:text-[#86C88C]'
              : effectivePhase === 'rolled-back'
              ? 'bg-[#D95D39]/15 text-[#B84423] dark:text-[#F28C6E]'
              : 'bg-[#1D1B18]/8 dark:bg-white/10'
          }`}
        >
          STATE: {effectivePhase.toUpperCase()}
        </span>
      </div>

      <div className="flex-1 flex items-center justify-center min-h-[215px]">
        <svg viewBox="0 0 600 215" className="w-full max-w-[600px] h-auto select-none">
          {/* Maya Account */}
          <rect x="34" y="64" width="158" height="88" rx="12" fill="#FCFBF8" stroke="#1D1B18" strokeWidth="1.8" />
          <text x="113" y="92" textAnchor="middle" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1D1B18">
            Maya (Acct #1)
          </text>
          <text x="113" y="128" textAnchor="middle" fontSize="22" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#C25E28">
            ${Math.round(animBal.maya)}
          </text>

          {/* Wire */}
          <path
            d={transferPath}
            fill="none"
            stroke={effectivePhase === 'rolled-back' ? '#D95D39' : '#4A8550'}
            strokeWidth="2.6"
            strokeDasharray="6 5"
            className={effectivePhase === 'ready' ? '' : 'animate-dash-flow'}
          />
          {effectivePhase === 'committed' && (
            <MovingPacket path={transferPath} color="#4A8550" durationSec={1.2} isPaused={isPaused} />
          )}
          {effectivePhase === 'rolled-back' && (
            <MovingPacket path={rollbackPath} color="#D95D39" durationSec={1.0} isPaused={isPaused} />
          )}

          {/* Mid-wire badge */}
          <rect x="230" y="54" width="140" height="32" rx="8" fill={effectivePhase === 'rolled-back' ? '#FEF2F2' : '#FFF4ED'} stroke={effectivePhase === 'rolled-back' ? '#D95D39' : '#C25E28'} strokeWidth="1.4" />
          <text x="300" y="74" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill={effectivePhase === 'rolled-back' ? '#B91C1C' : '#9F4718'}>
            {effectivePhase === 'committed'
              ? 'COMMIT ✓ ($700 total)'
              : effectivePhase === 'rolled-back'
              ? 'CRASH → ROLLBACK!'
              : effectivePhase === 'debited'
              ? 'UNCOMMITTED -$100'
              : 'BEGIN TRANSACTION'}
          </text>

          {/* Kenji Account */}
          <rect x="408" y="64" width="158" height="88" rx="12" fill="#FCFBF8" stroke="#1D1B18" strokeWidth="1.8" />
          <text x="487" y="92" textAnchor="middle" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1D1B18">
            Kenji (Acct #2)
          </text>
          <text x="487" y="128" textAnchor="middle" fontSize="22" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#34653A">
            ${Math.round(animBal.kenji)}
          </text>

          <text x="300" y="186" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fill="#5A564F">
            Total Bank Conservation Invariant: ${Math.round(animBal.maya) + Math.round(animBal.kenji)} (Expected: $700)
          </text>
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1D1B18]/10 dark:border-white/10 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTxPhase('committed')}
            className="px-3 py-1.5 text-xs font-mono rounded-md bg-[#4A8550] text-white cursor-pointer"
          >
            Run &amp; COMMIT
          </button>
          <button
            type="button"
            onClick={() => setTxPhase('rolled-back')}
            className="px-3 py-1.5 text-xs font-mono rounded-md bg-[#D95D39] text-white cursor-pointer"
          >
            Simulate Crash (ROLLBACK)
          </button>
          <button
            type="button"
            onClick={() => setTxPhase('ready')}
            className="px-3 py-1.5 text-xs font-mono rounded-md border border-[#1D1B18]/20 dark:border-white/20 bg-white/85 dark:bg-[#23252C] cursor-pointer"
          >
            Reset
          </button>
        </div>
        <span className="text-[11px] font-mono text-[#6B665D] dark:text-[#9E9A91]">
          All-or-nothing Atomicity
        </span>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { computeCircuitMetrics } from '../../engine/simulations';
import { useAnimatedValues } from '../../hooks/useAnimatedNumber';
import { Lesson } from '../../types/course';
import { MovingPacket } from './MotionPrimitives';
import { ElectronicsExtraStage } from './ElectronicsExtraStage';

interface ElectronicsStageProps {
  lesson: Lesson;
  stepIndex: number;
  isPaused: boolean;
  onCircuitUpdate?: (metrics: {
    voltage: number;
    resistance: number;
    currentAmps: number;
    powerWatts: number;
    stateLabel: string;
  }) => void;
}

export const ElectronicsStage: React.FC<ElectronicsStageProps> = ({
  lesson,
  stepIndex,
  isPaused,
  onCircuitUpdate,
}) => {
  const [switchOverride, setSwitchOverride] = useState<boolean | null>(null);
  const [voltage, setVoltage] = useState(9);
  const [resistance, setResistance] = useState(10);
  const [topologyOverride, setTopologyOverride] = useState<'series' | 'parallel' | null>(null);
  const [bulb2Removed, setBulb2Removed] = useState(false);

  const isOpenClosedLesson = lesson.visualId === 'elec-open-closed';
  const isSeriesParallel = lesson.visualId === 'elec-series-parallel';

  const switchClosed = useMemo(() => {
    if (switchOverride !== null) return switchOverride;
    if (isOpenClosedLesson) return stepIndex >= 2 && stepIndex < 3;
    return true;
  }, [switchOverride, isOpenClosedLesson, stepIndex]);

  const topology = useMemo<'single' | 'series' | 'parallel'>(() => {
    if (!isSeriesParallel) return 'single';
    if (topologyOverride) return topologyOverride;
    return stepIndex === 0 ? 'series' : 'parallel';
  }, [isSeriesParallel, topologyOverride, stepIndex]);

  const effectiveVoltage = lesson.visualId === 'elec-ohms-law' ? voltage : isSeriesParallel ? 12 : 9;
  const effectiveResistance = lesson.visualId === 'elec-ohms-law' ? resistance : 10;

  const metrics = useMemo(() => {
    const res = computeCircuitMetrics({
      voltage: effectiveVoltage,
      resistance: effectiveResistance,
      switchClosed,
      topology,
      secondBulbRemoved: isSeriesParallel ? bulb2Removed : false,
    });
    onCircuitUpdate?.({
      voltage: effectiveVoltage,
      resistance: res.equivalentResistance,
      currentAmps: res.currentAmps,
      powerWatts: res.powerWatts,
      stateLabel: res.stateLabel,
    });
    return res;
  }, [effectiveVoltage, effectiveResistance, switchClosed, topology, isSeriesParallel, bulb2Removed, onCircuitUpdate]);

  const anim = useAnimatedValues(
    {
      currentAmps: metrics.currentAmps,
      powerWatts: metrics.powerWatts,
      b1: metrics.bulb1Brightness,
      b2: metrics.bulb2Brightness,
    },
    420
  );

  const loopDuration = metrics.currentAmps > 0 ? Math.max(1.2, Math.min(5.2, 3.6 / Math.max(0.35, metrics.currentAmps))) : 4;
  const electronColor = metrics.stateLabel === 'OVERLOAD' ? '#DC2626' : '#14B8A6';

  const statusColor =
    metrics.stateLabel === 'OVERLOAD'
      ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
      : metrics.stateLabel === 'OPEN CIRCUIT'
      ? 'text-[#6B665D] dark:text-[#9E9A91]'
      : 'text-[#0C615A] dark:text-[#5EEAD4]';

  const singlePath = 'M 110 95 L 110 55 L 520 55 L 520 225 L 110 225 L 110 185';
  const parallelBranch1 = 'M 110 95 L 110 55 L 355 55 L 355 225 L 110 225 L 110 185';
  const parallelBranch2 = 'M 110 95 L 110 55 L 495 55 L 495 225 L 110 225 L 110 185';

  if (
    lesson.visualId === 'elec-voltage-divider' ||
    lesson.visualId === 'elec-capacitor' ||
    lesson.visualId === 'elec-logic-gates'
  ) {
    return <ElectronicsExtraStage lesson={lesson} stepIndex={stepIndex} isPaused={isPaused} />;
  }

  return (
    <div className={`flex flex-col h-full justify-between gap-4 ${isPaused ? 'motion-paused' : ''}`}>
      {/* Workbench Live Multimeter Bar with rolling numbers */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs tabular-nums">
        <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
          <div className="text-[10px] text-[#6B665D] dark:text-[#9E9A91] font-sans">Voltage (V)</div>
          <div className="font-semibold text-sm">{effectiveVoltage} V</div>
        </div>
        <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
          <div className="text-[10px] text-[#6B665D] dark:text-[#9E9A91] font-sans">Current (I)</div>
          <div className="font-semibold text-sm text-[#0F766E] dark:text-[#5EEAD4]">
            {anim.currentAmps.toFixed(2)} A
          </div>
        </div>
        <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
          <div className="text-[10px] text-[#6B665D] dark:text-[#9E9A91] font-sans">Power (P)</div>
          <div className="font-semibold text-sm">{anim.powerWatts.toFixed(1)} W</div>
        </div>
        <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
          <div className="text-[10px] text-[#6B665D] dark:text-[#9E9A91] font-sans">Circuit State</div>
          <div className={`font-semibold text-xs mt-0.5 ${statusColor}`}>
            {metrics.stateLabel === 'OVERLOAD'
              ? '▲ OVERLOAD'
              : metrics.stateLabel === 'OPEN CIRCUIT'
              ? '○ OPEN'
              : '● NOMINAL'}
          </div>
        </div>
      </div>

      {/* Interactive SVG Circuit Workbench with Orbiting Electron Beads & Pivoting Switch */}
      <div className="flex-1 flex items-center justify-center min-h-[260px]">
        <svg
          viewBox="0 0 640 280"
          className="w-full max-w-[640px] h-auto select-none"
          role="img"
          aria-label="Interactive electronics circuit workbench"
        >
          {topology === 'parallel' ? (
            <>
              <path
                d={parallelBranch2}
                fill="none"
                stroke="#B4693A"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 355 55 L 355 225"
                fill="none"
                stroke="#B4693A"
                strokeWidth="5"
              />
              {/* Orbiting electron beads on Branch 1 */}
              {metrics.bulb1Brightness > 0 &&
                [0, 1, 2, 3].map((i) => (
                  <MovingPacket
                    key={`p1-${i}`}
                    path={parallelBranch1}
                    color={electronColor}
                    durationSec={loopDuration}
                    beginSec={(i * loopDuration) / 4}
                    radius={4}
                    isPaused={isPaused}
                  />
                ))}
              {/* Orbiting electron beads on Branch 2 */}
              {metrics.bulb2Brightness > 0 &&
                [0, 1, 2, 3].map((i) => (
                  <MovingPacket
                    key={`p2-${i}`}
                    path={parallelBranch2}
                    color={electronColor}
                    durationSec={loopDuration * 1.15}
                    beginSec={((i + 0.5) * loopDuration * 1.15) / 4}
                    radius={4}
                    isPaused={isPaused}
                  />
                ))}
            </>
          ) : (
            <>
              <path
                d={singlePath}
                fill="none"
                stroke="#B4693A"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {metrics.currentAmps > 0 &&
                [0, 1, 2, 3, 4, 5].map((i) => (
                  <MovingPacket
                    key={`s-${i}`}
                    path={singlePath}
                    color={electronColor}
                    durationSec={loopDuration}
                    beginSec={(i * loopDuration) / 6}
                    radius={4.2}
                    isPaused={isPaused}
                  />
                ))}
            </>
          )}

          {/* Battery Block (Left) */}
          <g transform="translate(80, 95)">
            <rect x="0" y="0" width="60" height="90" rx="8" fill="#23252A" stroke="#1D1B18" strokeWidth="2" />
            <rect x="0" y="0" width="60" height="26" rx="6" fill="#D97706" stroke="#1D1B18" strokeWidth="1.6" />
            <text x="30" y="17" textAnchor="middle" fill="#1D1B18" fontSize="12" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              +
            </text>
            <text x="30" y="54" textAnchor="middle" fill="#FCFBF8" fontSize="14" fontFamily="JetBrains Mono, monospace" fontWeight="700">
              {effectiveVoltage}V
            </text>
            <text x="30" y="76" textAnchor="middle" fill="#A8A49B" fontSize="12" fontFamily="JetBrains Mono, monospace">
              −
            </text>
          </g>

          {/* Interactive Clickable Knife Switch with Smooth Rotational Pivot */}
          <g
            transform="translate(215, 55)"
            onClick={() => setSwitchOverride(!switchClosed)}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label={switchClosed ? 'Open circuit switch' : 'Close circuit switch'}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSwitchOverride(!switchClosed);
              }
            }}
          >
            <rect x="-42" y="-22" width="84" height="44" rx="8" fill="#F5F2EB" stroke="#1D1B18" strokeWidth="1.4" />
            <circle cx="-24" cy="0" r="5" fill="#B4693A" stroke="#1D1B18" strokeWidth="1.5" />
            <circle cx="24" cy="0" r="5" fill="#B4693A" stroke="#1D1B18" strokeWidth="1.5" />
            <g
              style={{
                transform: switchClosed ? 'rotate(0deg)' : 'rotate(-32deg)',
                transformOrigin: '-24px 0px',
                transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <line
                x1="-24"
                y1="0"
                x2="24"
                y2="0"
                stroke="#1D1B18"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <circle cx="22" cy="0" r="3" fill="#0F766E" />
            </g>
            <text x="0" y="36" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="600" fill="currentColor">
              Switch ({switchClosed ? 'CLOSED' : 'OPEN'})
            </text>
          </g>

          {/* Resistor Component */}
          {lesson.visualId === 'elec-ohms-law' && (
            <g transform="translate(315, 225)">
              <rect x="-46" y="-14" width="92" height="28" rx="8" fill="#E8D7B9" stroke="#1D1B18" strokeWidth="1.6" />
              <rect x="-26" y="-14" width="7" height="28" fill="#B84423" />
              <rect x="-8" y="-14" width="7" height="28" fill="#1D1B18" />
              <rect x="10" y="-14" width="7" height="28" fill="#D97706" />
              <text x="0" y="30" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="600" fill="currentColor">
                Resistor ({effectiveResistance} Ω)
              </text>
            </g>
          )}

          {/* Bulb 1 with smooth animated halo bloom & breathing glow */}
          <g transform={topology === 'parallel' ? 'translate(355, 140)' : topology === 'series' ? 'translate(390, 55)' : 'translate(520, 140)'}>
            {anim.b1 > 0.02 && (
              <circle
                cx="0"
                cy="0"
                r={26 + anim.b1 * 30}
                fill="#F59E0B"
                opacity={0.14 + anim.b1 * 0.38}
                className="animate-bulb-breathe"
              />
            )}
            <circle
              cx="0"
              cy="0"
              r="24"
              fill={anim.b1 > 0.05 ? '#FEF08A' : '#FCFBF8'}
              stroke="#1D1B18"
              strokeWidth="2"
              className="transition-colors duration-300"
            />
            <path d="M -8 6 Q 0 -10 8 6" fill="none" stroke={anim.b1 > 0.05 ? '#B45309' : '#6B665D'} strokeWidth="2.2" />
            <text x="0" y="42" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="600" fill="currentColor">
              Bulb 1 ({Math.round(anim.b1 * 100)}%)
            </text>
          </g>

          {/* Bulb 2 (for Series / Parallel) */}
          {isSeriesParallel && (
            <g transform={topology === 'parallel' ? 'translate(495, 140)' : 'translate(520, 140)'} className="transition-opacity duration-300" opacity={bulb2Removed ? 0.35 : 1}>
              {!bulb2Removed && anim.b2 > 0.02 && (
                <circle
                  cx="0"
                  cy="0"
                  r={26 + anim.b2 * 30}
                  fill="#F59E0B"
                  opacity={0.14 + anim.b2 * 0.38}
                  className="animate-bulb-breathe"
                />
              )}
              <circle
                cx="0"
                cy="0"
                r="24"
                fill={!bulb2Removed && anim.b2 > 0.05 ? '#FEF08A' : '#FCFBF8'}
                stroke="#1D1B18"
                strokeWidth="2"
                strokeDasharray={bulb2Removed ? '4 4' : undefined}
                className="transition-colors duration-300"
              />
              {!bulb2Removed ? (
                <path d="M -8 6 Q 0 -10 8 6" fill="none" stroke={anim.b2 > 0.05 ? '#B45309' : '#6B665D'} strokeWidth="2.2" />
              ) : (
                <text x="0" y="4" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#B91C1C" fontWeight="700">
                  OUT
                </text>
              )}
              <text x="0" y="42" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="600" fill="currentColor">
                {bulb2Removed ? 'Bulb 2 Removed' : `Bulb 2 (${Math.round(anim.b2 * 100)}%)`}
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Workbench Interactive Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1D1B18]/8 dark:border-white/10 pt-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSwitchOverride(!switchClosed)}
            className={`px-3 py-1.5 font-medium rounded-md border transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
              switchClosed
                ? 'bg-[#0F766E] text-white border-[#0F766E]'
                : 'bg-white/90 dark:bg-[#23252C] text-[#1D1B18] dark:text-[#EFECE6] border-[#1D1B18]/20 dark:border-white/20'
            }`}
          >
            {switchClosed ? 'Open Switch' : 'Close Switch'}
          </button>

          {lesson.visualId === 'elec-ohms-law' && (
            <>
              <label className="flex items-center gap-2 ml-2">
                <span>Voltage <strong className="font-mono">{voltage}V</strong></span>
                <input
                  type="range"
                  min={3}
                  max={18}
                  step={3}
                  value={voltage}
                  onChange={(e) => setVoltage(Number(e.target.value))}
                  className="w-24 accent-[#0F766E] cursor-pointer"
                />
              </label>
              <label className="flex items-center gap-2 ml-2">
                <span>Resistance <strong className="font-mono">{resistance}Ω</strong></span>
                <input
                  type="range"
                  min={4}
                  max={30}
                  step={2}
                  value={resistance}
                  onChange={(e) => setResistance(Number(e.target.value))}
                  className="w-24 accent-[#B4693A] cursor-pointer"
                />
              </label>
            </>
          )}

          {isSeriesParallel && (
            <>
              <div className="inline-flex p-0.5 rounded-lg bg-[#1D1B18]/8 dark:bg-white/10">
                {(['series', 'parallel'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setTopologyOverride(mode)}
                    className={`px-2.5 py-1 rounded-md font-medium capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      topology === mode
                        ? 'bg-[#0F766E] text-white'
                        : 'text-[#4A4640] dark:text-[#C5C1B8]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setBulb2Removed((v) => !v)}
                className={`px-3 py-1.5 font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  bulb2Removed
                    ? 'bg-[#D95D39] text-white border-[#D95D39]'
                    : 'bg-white/90 dark:bg-[#23252C] text-[#1D1B18] dark:text-[#EFECE6] border-[#1D1B18]/15 dark:border-white/15'
                }`}
              >
                {bulb2Removed ? 'Reinstall Bulb 2' : 'Remove Bulb 2'}
              </button>
            </>
          )}
        </div>
        <span className="font-mono text-[#6B665D] dark:text-[#9E9A91]">
          R_eq = {Number.isFinite(metrics.equivalentResistance) ? `${metrics.equivalentResistance} Ω` : '∞ (Open)'}
        </span>
      </div>
    </div>
  );
};

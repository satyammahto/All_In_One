import React, { useMemo, useState } from 'react';
import {
  computeCapacitorVoltage,
  computeVoltageDivider,
  evaluateLogicGate,
  LogicGateType,
} from '../../engine/simulationsExtra';
import { useAnimatedValues } from '../../hooks/useAnimatedNumber';
import { Lesson } from '../../types/course';
import { MovingPacket } from './MotionPrimitives';

interface ElectronicsExtraStageProps {
  lesson: Lesson;
  stepIndex: number;
  isPaused: boolean;
}

export const ElectronicsExtraStage: React.FC<ElectronicsExtraStageProps> = ({
  lesson,
  stepIndex,
  isPaused,
}) => {
  // 1. Voltage Divider state
  const [vin, setVin] = useState(12);
  const [r1, setR1] = useState(1000);
  const [r2, setR2] = useState(1000);

  // 2. Capacitor RC state
  const [chargingOverride, setChargingOverride] = useState<boolean | null>(null);
  const [tauProgress, setTauProgress] = useState(2.2);

  // 3. Logic Gates state
  const [gateType, setGateType] = useState<LogicGateType>('AND');
  const [inputA, setInputA] = useState(true);
  const [inputB, setInputB] = useState(false);

  const divider = useMemo(() => computeVoltageDivider(vin, r1, r2), [vin, r1, r2]);
  const animDivider = useAnimatedValues(
    { vout: divider.vout, ratioPct: divider.ratioPct, currentMa: divider.currentMa },
    340
  );

  const isCharging = chargingOverride ?? stepIndex !== 2;
  const effectiveTau = stepIndex === 0 ? 0.5 : tauProgress;
  const capVoltage = useMemo(
    () => computeCapacitorVoltage(9, effectiveTau, isCharging),
    [effectiveTau, isCharging]
  );
  const animCap = useAnimatedValues({ vc: capVoltage }, 320);

  if (lesson.visualId === 'elec-voltage-divider') {
    const loopPath = 'M 150 40 L 310 40 L 310 215 L 150 215 L 150 40';
    return (
      <div className={`flex flex-col h-full justify-between gap-3 ${isPaused ? 'motion-paused' : ''}`}>
        <div className="grid grid-cols-3 gap-2 font-mono text-xs tabular-nums">
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
            <div className="text-[10px] font-sans text-[#6B665D] dark:text-[#9E9A91]">Input (Vin)</div>
            <div className="font-semibold text-sm">{vin} V</div>
          </div>
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#0F766E]/30 rounded-lg px-2.5 py-2">
            <div className="text-[10px] font-sans text-[#0C615A] dark:text-[#5EEAD4]">Output (Vout)</div>
            <div className="font-semibold text-sm text-[#0C615A] dark:text-[#5EEAD4]">
              {animDivider.vout.toFixed(2)} V ({Math.round(animDivider.ratioPct)}%)
            </div>
          </div>
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
            <div className="text-[10px] font-sans text-[#6B665D] dark:text-[#9E9A91]">Loop Current</div>
            <div className="font-semibold text-sm">{animDivider.currentMa.toFixed(1)} mA</div>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center min-h-[215px]">
          <svg viewBox="0 0 580 240" className="w-full max-w-[580px] h-auto select-none">
            <path d={loopPath} fill="none" stroke="#B45309" strokeWidth="4" strokeLinejoin="round" />
            {[0, 0.7, 1.4, 2.1].map((d) => (
              <MovingPacket key={d} path={loopPath} color="#14B8A6" durationSec={2.8} beginSec={d} radius={4} isPaused={isPaused} />
            ))}

            {/* Battery */}
            <rect x="122" y="96" width="56" height="64" rx="8" fill="#1D1B18" />
            <text x="150" y="132" textAnchor="middle" fontSize="13" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#FCFBF8">
              {vin}V
            </text>

            {/* R1 */}
            <rect x="282" y="64" width="56" height="42" rx="6" fill="#FEF3C7" stroke="#1D1B18" strokeWidth="1.6" />
            <text x="310" y="89" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1D1B18">
              R1 {(r1 / 1000).toFixed(1)}k
            </text>

            {/* Vout Tap Line */}
            <line x1="310" y1="126" x2="425" y2="126" stroke="#0F766E" strokeWidth="3" />
            <circle cx="310" cy="126" r="5" fill="#0F766E" />
            <rect x="425" y="94" width="124" height="64" rx="10" fill="#ECFDF5" stroke="#0F766E" strokeWidth="1.8" />
            <text x="487" y="118" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#0C615A">
              Vout Probe
            </text>
            <text x="487" y="142" textAnchor="middle" fontSize="16" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#0F766E">
              {animDivider.vout.toFixed(2)} V
            </text>

            {/* R2 */}
            <rect x="282" y="148" width="56" height="42" rx="6" fill="#E0F2FE" stroke="#1D1B18" strokeWidth="1.6" />
            <text x="310" y="173" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1D1B18">
              R2 {(r2 / 1000).toFixed(1)}k
            </text>
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1D1B18]/10 dark:border-white/10 pt-3 text-xs font-mono">
          <div className="flex items-center gap-1.5">
            {[5, 9, 12].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVin(v)}
                className={`px-2 py-1 rounded border cursor-pointer ${
                  vin === v ? 'bg-[#0F766E] text-white border-[#0F766E]' : 'bg-white/85 dark:bg-[#23252C] border-[#1D1B18]/15'
                }`}
              >
                {v}V
              </button>
            ))}
          </div>
          <label className="flex items-center gap-1.5">
            <span>R1: {(r1 / 1000).toFixed(1)}kΩ</span>
            <input type="range" min={500} max={5000} step={500} value={r1} onChange={(e) => setR1(Number(e.target.value))} className="accent-[#0F766E] w-20 cursor-pointer" />
          </label>
          <label className="flex items-center gap-1.5">
            <span>R2: {(r2 / 1000).toFixed(1)}kΩ</span>
            <input type="range" min={500} max={5000} step={500} value={r2} onChange={(e) => setR2(Number(e.target.value))} className="accent-[#0F766E] w-20 cursor-pointer" />
          </label>
        </div>
      </div>
    );
  }

  if (lesson.visualId === 'elec-capacitor') {
    const chargeFraction = animCap.vc / 9;
    const curvePoints = Array.from({ length: 26 }, (_, i) => {
      const t = (i / 25) * 5;
      const v = computeCapacitorVoltage(9, t, isCharging);
      const px = 290 + (t / 5) * 260;
      const py = 188 - (v / 9) * 130;
      return `${px.toFixed(1)},${py.toFixed(1)}`;
    }).join(' ');
    const dotX = 290 + (effectiveTau / 5) * 260;
    const dotY = 188 - (animCap.vc / 9) * 130;

    return (
      <div className={`flex flex-col h-full justify-between gap-3 ${isPaused ? 'motion-paused' : ''}`}>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setChargingOverride(true)}
              className={`px-3 py-1.5 rounded-md border cursor-pointer ${
                isCharging ? 'bg-[#0F766E] text-white border-[#0F766E]' : 'bg-white/85 dark:bg-[#23252C] border-[#1D1B18]/15'
              }`}
            >
              Charge (From 9V)
            </button>
            <button
              type="button"
              onClick={() => setChargingOverride(false)}
              className={`px-3 py-1.5 rounded-md border cursor-pointer ${
                !isCharging ? 'bg-[#D95D39] text-white border-[#D95D39]' : 'bg-white/85 dark:bg-[#23252C] border-[#1D1B18]/15'
              }`}
            >
              Discharge (Into Load)
            </button>
          </div>
          <span className="font-semibold text-[#0C615A] dark:text-[#5EEAD4]">
            Vc = {animCap.vc.toFixed(2)} V ({Math.round(chargeFraction * 100)}%)
          </span>
        </div>

        <div className="flex-1 flex items-center justify-center min-h-[215px]">
          <svg viewBox="0 0 580 220" className="w-full max-w-[580px] h-auto select-none">
            {/* Capacitor Plates Visualization */}
            <rect x="30" y="24" width="210" height="176" rx="12" fill="#FCFBF8" stroke="#1D1B18" strokeOpacity="0.2" />
            <text x="135" y="46" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1D1B18">
              Parallel-Plate Capacitor
            </text>
            {/* Top Plate (+) */}
            <rect x="74" y="88" width="122" height="10" rx="2" fill="#1D1B18" />
            {/* Dielectric Electric Field Glow */}
            <rect
              x="80"
              y="102"
              width="110"
              height="34"
              rx="4"
              fill="#14B8A6"
              fillOpacity={0.08 + chargeFraction * 0.42}
            />
            {/* Bottom Plate (-) */}
            <rect x="74" y="140" width="122" height="10" rx="2" fill="#1D1B18" />
            <text x="135" y="80" textAnchor="middle" fontSize="12" fontFamily="JetBrains Mono, monospace" fill="#D95D39" opacity={Math.max(0.15, chargeFraction)}>
              + + + + +
            </text>
            <text x="135" y="168" textAnchor="middle" fontSize="12" fontFamily="JetBrains Mono, monospace" fill="#1445A8" opacity={Math.max(0.15, chargeFraction)}>
              - - - - -
            </text>

            {/* RC Curve Graph */}
            <line x1="290" y1="188" x2="555" y2="188" stroke="#1D1B18" strokeOpacity="0.35" strokeWidth="1.5" />
            <line x1="290" y1="45" x2="290" y2="188" stroke="#1D1B18" strokeOpacity="0.35" strokeWidth="1.5" />
            <polyline fill="none" stroke={isCharging ? '#0F766E' : '#D95D39'} strokeWidth="2.8" points={curvePoints} />
            <circle cx={dotX} cy={dotY} r="7" fill={isCharging ? '#0F766E' : '#D95D39'} stroke="#FCFBF8" strokeWidth="2" />
            <text x="422" y="34" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1D1B18">
              RC Curve · τ = R × C
            </text>
            <text x="422" y="208" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#6B665D">
              Time: {effectiveTau.toFixed(1)}τ (at 1τ ≈ 63% change)
            </text>
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1D1B18]/10 dark:border-white/10 pt-3 text-xs font-mono">
          <label className="flex items-center gap-2">
            <span>Scrub Time (t / τ): {effectiveTau.toFixed(1)}τ</span>
            <input
              type="range"
              min={0}
              max={5}
              step={0.1}
              value={tauProgress}
              onChange={(e) => setTauProgress(Number(e.target.value))}
              className="accent-[#0F766E] w-40 cursor-pointer"
            />
          </label>
          <span className="text-[#6B665D] dark:text-[#9E9A91]">Stores energy in an electric field</span>
        </div>
      </div>
    );
  }

  // Digital Logic Gates (AND, OR, XOR, NAND)
  const outputHigh = evaluateLogicGate(gateType, inputA, inputB);
  const pathA = 'M 122 72 L 240 72 L 240 94 L 270 94';
  const pathB = 'M 122 156 L 240 156 L 240 134 L 270 134';
  const pathOut = 'M 366 114 L 478 114';

  const truthRows: [boolean, boolean][] = [
    [false, false],
    [false, true],
    [true, false],
    [true, true],
  ];

  return (
    <div className={`flex flex-col h-full justify-between gap-3 ${isPaused ? 'motion-paused' : ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(['AND', 'OR', 'XOR', 'NAND'] as LogicGateType[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGateType(g)}
              className={`px-3 py-1 text-xs font-mono font-semibold rounded-md border cursor-pointer ${
                gateType === g
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'bg-white/85 dark:bg-[#23252C] border-[#1D1B18]/15 dark:border-white/15'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInputA((v) => !v)}
            className={`px-2.5 py-1 text-xs font-mono rounded-md border cursor-pointer ${
              inputA ? 'bg-[#0F766E] text-white border-[#0F766E]' : 'bg-white/85 dark:bg-[#23252C] border-[#1D1B18]/20'
            }`}
          >
            Input A: {inputA ? '1 (HIGH)' : '0 (LOW)'}
          </button>
          <button
            type="button"
            onClick={() => setInputB((v) => !v)}
            className={`px-2.5 py-1 text-xs font-mono rounded-md border cursor-pointer ${
              inputB ? 'bg-[#0F766E] text-white border-[#0F766E]' : 'bg-white/85 dark:bg-[#23252C] border-[#1D1B18]/20'
            }`}
          >
            Input B: {inputB ? '1 (HIGH)' : '0 (LOW)'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_168px] gap-3 flex-1 items-center">
        <svg viewBox="0 0 560 220" className="w-full h-auto select-none">
          {/* Traces */}
          <path d={pathA} fill="none" stroke={inputA ? '#0F766E' : '#94A3B8'} strokeWidth="3.5" strokeLinejoin="round" />
          <path d={pathB} fill="none" stroke={inputB ? '#0F766E' : '#94A3B8'} strokeWidth="3.5" strokeLinejoin="round" />
          <path d={pathOut} fill="none" stroke={outputHigh ? '#F59E0B' : '#94A3B8'} strokeWidth="4" />

          {inputA && <MovingPacket path={pathA} color="#14B8A6" durationSec={1.1} radius={4} isPaused={isPaused} />}
          {inputB && <MovingPacket path={pathB} color="#14B8A6" durationSec={1.1} beginSec={0.35} radius={4} isPaused={isPaused} />}
          {outputHigh && <MovingPacket path={pathOut} color="#F59E0B" durationSec={0.85} radius={4.5} isPaused={isPaused} />}

          {/* Input Switch Pads */}
          <rect x="26" y="48" width="96" height="48" rx="8" fill={inputA ? '#0F766E' : '#FCFBF8'} stroke="#1D1B18" strokeWidth="1.6" />
          <text x="74" y="77" textAnchor="middle" fontSize="13" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill={inputA ? '#FFFFFF' : '#1D1B18'}>
            A = {inputA ? '1' : '0'}
          </text>

          <rect x="26" y="132" width="96" height="48" rx="8" fill={inputB ? '#0F766E' : '#FCFBF8'} stroke="#1D1B18" strokeWidth="1.6" />
          <text x="74" y="161" textAnchor="middle" fontSize="13" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill={inputB ? '#FFFFFF' : '#1D1B18'}>
            B = {inputB ? '1' : '0'}
          </text>

          {/* Logic Gate IC Body */}
          <rect x="270" y="70" width="96" height="88" rx="14" fill="#1D1B18" stroke="#0F766E" strokeWidth="2" />
          <text x="318" y="119" textAnchor="middle" fontSize="16" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#FCFBF8">
            {gateType}
          </text>

          {/* Output LED */}
          {outputHigh && (
            <circle cx="504" cy="114" r="36" fill="#F59E0B" fillOpacity="0.28" className="animate-bulb-breathe" />
          )}
          <circle
            cx="504"
            cy="114"
            r="22"
            fill={outputHigh ? '#F59E0B' : '#E5E7EB'}
            stroke="#1D1B18"
            strokeWidth="1.8"
            style={{ transition: 'fill 240ms ease' }}
          />
          <text x="504" y="119" textAnchor="middle" fontSize="14" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1D1B18">
            {outputHigh ? '1' : '0'}
          </text>
        </svg>

        {/* Live Highlighted Truth Table */}
        <div className="bg-white/95 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-xl overflow-hidden font-mono text-xs">
          <div className="grid grid-cols-3 px-3 py-1.5 bg-[#1D1B18]/6 dark:bg-white/6 font-semibold text-center">
            <span>A</span>
            <span>B</span>
            <span>OUT</span>
          </div>
          <div className="divide-y divide-[#1D1B18]/10 dark:divide-white/10">
            {truthRows.map(([a, b]) => {
              const out = evaluateLogicGate(gateType, a, b);
              const isActive = a === inputA && b === inputB;
              return (
                <button
                  key={`${a}-${b}`}
                  type="button"
                  onClick={() => {
                    setInputA(a);
                    setInputB(b);
                  }}
                  className={`w-full grid grid-cols-3 px-3 py-2 text-center transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#0F766E] text-white font-bold'
                      : 'hover:bg-[#1D1B18]/5 dark:hover:bg-white/5'
                  }`}
                >
                  <span>{a ? '1' : '0'}</span>
                  <span>{b ? '1' : '0'}</span>
                  <span>{out ? '1' : '0'}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

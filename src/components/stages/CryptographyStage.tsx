import React, { useMemo, useState } from 'react';
import { Lock, LockOpen, ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  avalancheHashHex,
  computeDiffieHellman,
  countHexBitDiff,
} from '../../engine/simulations';
import { useAnimatedValues } from '../../hooks/useAnimatedNumber';
import { Lesson } from '../../types/course';
import { MovingPacket } from './MotionPrimitives';
import { CryptographyExtraStage } from './CryptographyExtraStage';

interface CryptographyStageProps {
  lesson: Lesson;
  stepIndex: number;
  isPaused: boolean;
}

const BASELINE_MESSAGE = 'Pay Alice $50';

export const CryptographyStage: React.FC<CryptographyStageProps> = ({
  lesson,
  stepIndex,
  isPaused,
}) => {
  const [tlsOverride, setTlsOverride] = useState<boolean | null>(null);
  const [aliceSecret, setAliceSecret] = useState(6);
  const [bobSecret, setBobSecret] = useState(15);
  const [hashInput, setHashInput] = useState('Pay Alice $51');

  const isEncrypted = tlsOverride !== null ? tlsOverride : stepIndex >= 2;
  const animClass = isPaused ? 'animate-dash-paused' : '';

  const dh = useMemo(
    () => computeDiffieHellman(23, 5, aliceSecret, bobSecret),
    [aliceSecret, bobSecret]
  );

  const baselineHash = useMemo(() => avalancheHashHex(BASELINE_MESSAGE), []);
  const liveHash = useMemo(() => avalancheHashHex(hashInput), [hashInput]);
  const bitDiff = useMemo(
    () => countHexBitDiff(baselineHash, liveHash),
    [baselineHash, liveHash]
  );
  const animBitDiff = useAnimatedValues({ changed: bitDiff.changedBits }, 320);

  if (
    lesson.visualId === 'crypto-symmetric' ||
    lesson.visualId === 'crypto-signatures' ||
    lesson.visualId === 'crypto-salting'
  ) {
    return <CryptographyExtraStage lesson={lesson} stepIndex={stepIndex} isPaused={isPaused} />;
  }

  if (lesson.visualId === 'crypto-wire') {
    const showEve = stepIndex >= 1;
    const wireText = isEncrypted
      ? '8f3a 91c0 e4b2 7d19 a6f0 33cb [AUTH TAG OK]'
      : 'GET /balance?user=alice&pin=4912';
    const wirePath = 'M 135 125 L 505 125';
    const returnPath = 'M 505 137 L 135 137';
    const eveTapPath = 'M 320 125 L 320 192';

    return (
      <div className={`flex flex-col h-full justify-between gap-4 ${isPaused ? 'motion-paused' : ''}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-mono">
            {isEncrypted ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#34653A] dark:text-[#86C88C]">
                <ShieldCheck className="w-4 h-4" />
                ENCRYPTED (AES-256-GCM)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">
                <ShieldAlert className="w-4 h-4" />
                PLAINTEXT EXPOSED ON WIRE
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setTlsOverride(!isEncrypted)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
              isEncrypted
                ? 'bg-[#5B46A8] text-white border-[#5B46A8]'
                : 'bg-white/90 dark:bg-[#23252C] text-[#1D1B18] dark:text-[#EFECE6] border-[#1D1B18]/20 dark:border-white/20'
            }`}
          >
            {isEncrypted ? <Lock className="w-3.5 h-3.5" /> : <LockOpen className="w-3.5 h-3.5" />}
            TLS Lock: {isEncrypted ? 'Enabled' : 'Off'}
          </button>
        </div>

        <div className="flex-1 flex items-center justify-center min-h-[250px]">
          <svg
            viewBox="0 0 640 265"
            className="w-full max-w-[640px] h-auto select-none"
            role="img"
            aria-label="Isometric diagram of Alice, Eve eavesdropping on the wire, and Alice's Bank"
          >
            {/* Wire from Alice to Bank */}
            <path
              d={wirePath}
              fill="none"
              stroke={isEncrypted ? '#5B46A8' : '#D95D39'}
              strokeWidth="3"
              strokeDasharray="7 6"
              className={`animate-dash-flow ${animClass}`}
            />
            <MovingPacket
              path={wirePath}
              color={isEncrypted ? '#5B46A8' : '#D95D39'}
              durationSec={1.6}
              radius={5.5}
              isPaused={isPaused}
            />
            <MovingPacket
              path={returnPath}
              color={isEncrypted ? '#4A8550' : '#D97706'}
              durationSec={1.8}
              beginSec={0.85}
              radius={4.5}
              isPaused={isPaused}
            />

            {/* Eve tap wire with intercepted packets */}
            {showEve && (
              <>
                <path
                  d={eveTapPath}
                  fill="none"
                  stroke={isEncrypted ? '#5B46A8' : '#B91C1C'}
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  className={`animate-dash-flow ${animClass}`}
                />
                <MovingPacket
                  path={eveTapPath}
                  color={isEncrypted ? '#5B46A8' : '#B91C1C'}
                  durationSec={1.15}
                  beginSec={0.4}
                  radius={4}
                  isPaused={isPaused}
                />
              </>
            )}

            {/* Alice Node */}
            <g transform="translate(86, 125)">
              <polygon points="0,-24 44,0 0,24 -44,0" fill="#EFEBF9" stroke="#1D1B18" strokeWidth="1.6" />
              <polygon points="-44,0 0,24 0,44 -44,20" fill="#5B46A8" stroke="#1D1B18" strokeWidth="1.6" />
              <polygon points="0,24 44,0 44,20 0,44" fill="#8470CC" stroke="#1D1B18" strokeWidth="1.6" />
              <text x="0" y="-34" textAnchor="middle" fontSize="12" fontFamily="DM Sans, sans-serif" fontWeight="600" fill="currentColor">
                Alice (Café Wi-Fi)
              </text>
            </g>

            {/* Floating Wire Payload Callout */}
            <g transform="translate(320, 68)">
              <g className="animate-float-gentle">
                <rect
                  x="-112"
                  y="-18"
                  width="224"
                  height="34"
                  rx="8"
                  fill={isEncrypted ? '#23252A' : '#FFF4F1'}
                  stroke={isEncrypted ? '#5B46A8' : '#D95D39'}
                  strokeWidth="1.6"
                  className="transition-colors duration-300"
                />
                <text
                  x="0"
                  y="3"
                  textAnchor="middle"
                  fontSize="10.5"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                  fill={isEncrypted ? '#D9D1FA' : '#B84423'}
                >
                  {isEncrypted ? 'LOCKED: 8f3a 91c0 e4b2...' : 'PLAIN: pin=4912 balance?'}
                </text>
              </g>
            </g>

            {/* Eve Node */}
            <g transform="translate(320, 215)" className="transition-opacity duration-300" opacity={showEve ? 1 : 0.25}>
              <rect
                x="-126"
                y="-24"
                width="252"
                height="48"
                rx="10"
                fill={isEncrypted ? '#F5F2EB' : '#FEE2E2'}
                stroke={isEncrypted ? '#1D1B1855' : '#B91C1C'}
                strokeWidth="1.6"
                className="transition-colors duration-300"
              />
              <text x="0" y="-5" textAnchor="middle" fontSize="11" fontFamily="DM Sans, sans-serif" fontWeight="600" fill="#1D1B18">
                Eve (Wire Eavesdropper)
              </text>
              <text x="0" y="13" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill={isEncrypted ? '#4A4640' : '#B91C1C'}>
                {isEncrypted ? 'Sees random noise only' : 'Reads PIN 4912 & balance!'}
              </text>
            </g>

            {/* Bank Node */}
            <g transform="translate(554, 125)">
              {isEncrypted && (
                <circle cx="0" cy="12" r="36" fill="none" stroke="#4A8550" strokeWidth="1.8" className="animate-node-pulse" />
              )}
              <polygon points="0,-24 44,0 0,24 -44,0" fill="#E3F1E5" stroke="#1D1B18" strokeWidth="1.6" />
              <polygon points="-44,0 0,24 0,48 -44,24" fill="#23252A" stroke="#1D1B18" strokeWidth="1.6" />
              <polygon points="0,24 44,0 44,24 0,48" fill="#4A8550" stroke="#1D1B18" strokeWidth="1.6" />
              <text x="0" y="-34" textAnchor="middle" fontSize="12" fontFamily="DM Sans, sans-serif" fontWeight="600" fill="currentColor">
                Alice’s Bank
              </text>
            </g>
          </svg>
        </div>

        <div className="bg-[#1F2024] text-[#EFECE6] rounded-xl px-3.5 py-2.5 font-mono text-xs flex flex-wrap items-center justify-between gap-2">
          <span className="text-[#9E9A91]">Captured wire frame:</span>
          <span className={isEncrypted ? 'text-[#B5A5F7]' : 'text-[#FCA5A5]'}>{wireText}</span>
        </div>
      </div>
    );
  }

  if (lesson.visualId === 'crypto-dh') {
    return (
      <div className={`flex flex-col h-full justify-between gap-3 ${isPaused ? 'motion-paused' : ''}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-xl p-3 text-xs">
          <div className="font-mono">
            Public: <strong>p = {dh.p}</strong>, <strong>g = {dh.g}</strong>
          </div>
          <label className="flex items-center gap-2">
            <span>Alice secret <strong className="font-mono text-[#5B46A8]">a = {aliceSecret}</strong></span>
            <input
              type="range"
              min={2}
              max={19}
              value={aliceSecret}
              onChange={(e) => setAliceSecret(Number(e.target.value))}
              className="w-24 accent-[#5B46A8] cursor-pointer"
            />
          </label>
          <label className="flex items-center gap-2">
            <span>Bob secret <strong className="font-mono text-[#0F766E]">b = {bobSecret}</strong></span>
            <input
              type="range"
              min={2}
              max={19}
              value={bobSecret}
              onChange={(e) => setBobSecret(Number(e.target.value))}
              className="w-24 accent-[#0F766E] cursor-pointer"
            />
          </label>
        </div>

        {/* Live Animated Public Exchange Wire */}
        <div className="bg-white/75 dark:bg-[#1E2027] border border-[#1D1B18]/10 dark:border-white/10 rounded-xl px-3 py-1.5">
          <svg viewBox="0 0 600 42" className="w-full h-10 select-none">
            <text x="16" y="25" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="600" fill="#5B46A8">
              Alice
            </text>
            <text x="584" y="25" textAnchor="end" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="600" fill="#0F766E">
              Bob
            </text>
            <path d="M 74 14 L 526 14" stroke="#5B46A8" strokeWidth="2" strokeDasharray="5 5" className={stepIndex >= 2 ? 'animate-dash-flow' : 'opacity-30'} />
            <path d="M 526 30 L 74 30" stroke="#0F766E" strokeWidth="2" strokeDasharray="5 5" className={stepIndex >= 2 ? 'animate-dash-flow' : 'opacity-30'} />
            {stepIndex >= 2 && (
              <>
                <MovingPacket path="M 74 14 L 526 14" color="#5B46A8" durationSec={1.6} radius={4.5} isPaused={isPaused} />
                <MovingPacket path="M 526 30 L 74 30" color="#0F766E" durationSec={1.6} beginSec={0.75} radius={4.5} isPaused={isPaused} />
              </>
            )}
            <text x="300" y="10" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#5B46A8">
              A = {dh.alicePublic} →
            </text>
            <text x="300" y="40" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#0F766E">
              ← B = {dh.bobPublic}
            </text>
          </svg>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 flex-1 items-stretch">
          <div className="bg-white/95 dark:bg-[#1E2027] border-2 border-[#5B46A8]/50 rounded-xl p-4 flex flex-col justify-between transition-all duration-300">
            <div>
              <div className="text-xs font-semibold text-[#5B46A8] dark:text-[#B5A5F7] mb-1">Alice (Private Side)</div>
              <div className="font-mono text-xs space-y-2 mt-2 tabular-nums">
                <div>Secret exponent: <strong>a = {dh.aliceSecret}</strong></div>
                <div className={`transition-opacity duration-300 ${stepIndex >= 1 ? 'opacity-100' : 'opacity-35'}`}>
                  Public mix A = 5^{dh.aliceSecret} mod 23 = <strong className="text-[#5B46A8]">{dh.alicePublic}</strong>
                </div>
                <div className={`transition-opacity duration-300 ${stepIndex >= 3 ? 'opacity-100' : 'opacity-35'}`}>
                  Shared s = {dh.bobPublic}^{dh.aliceSecret} mod 23 ={' '}
                  <strong className="text-base text-[#34653A] dark:text-[#86C88C]">{dh.aliceShared}</strong>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-2 border-t border-[#1D1B18]/10 dark:border-white/10 font-mono text-xs">
              Final Key: <strong className="text-[#34653A] dark:text-[#86C88C]">{stepIndex >= 3 ? dh.aliceShared : 'Pending'}</strong>
            </div>
          </div>

          <div className="bg-[#F5F2EB] dark:bg-[#181A20] border border-dashed border-[#1D1B18]/25 dark:border-white/20 rounded-xl p-4 flex flex-col justify-between text-center">
            <div>
              <div className="text-xs font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">Open Wire (Eve Sees)</div>
              <div className="font-mono text-xs mt-3 space-y-2 tabular-nums">
                <div>p = {dh.p}, g = {dh.g}</div>
                <div className={`transition-opacity duration-300 ${stepIndex >= 2 ? 'opacity-100' : 'opacity-35'}`}>
                  Alice → Bob: <strong>A = {dh.alicePublic}</strong>
                </div>
                <div className={`transition-opacity duration-300 ${stepIndex >= 2 ? 'opacity-100' : 'opacity-35'}`}>
                  Bob → Alice: <strong>B = {dh.bobPublic}</strong>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-2 border-t border-[#1D1B18]/10 dark:border-white/10 text-[11px] text-[#6B665D] dark:text-[#9E9A91]">
              Eve lacks both private a & b, so she cannot compute s = {dh.aliceShared} at 2048-bit scale.
            </div>
          </div>

          <div className="bg-white/95 dark:bg-[#1E2027] border-2 border-[#0F766E]/50 rounded-xl p-4 flex flex-col justify-between transition-all duration-300">
            <div>
              <div className="text-xs font-semibold text-[#0F766E] dark:text-[#5EEAD4] mb-1">Bob (Private Side)</div>
              <div className="font-mono text-xs space-y-2 mt-2 tabular-nums">
                <div>Secret exponent: <strong>b = {dh.bobSecret}</strong></div>
                <div className={`transition-opacity duration-300 ${stepIndex >= 1 ? 'opacity-100' : 'opacity-35'}`}>
                  Public mix B = 5^{dh.bobSecret} mod 23 = <strong className="text-[#0F766E]">{dh.bobPublic}</strong>
                </div>
                <div className={`transition-opacity duration-300 ${stepIndex >= 3 ? 'opacity-100' : 'opacity-35'}`}>
                  Shared s = {dh.alicePublic}^{dh.bobSecret} mod 23 ={' '}
                  <strong className="text-base text-[#34653A] dark:text-[#86C88C]">{dh.bobShared}</strong>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-2 border-t border-[#1D1B18]/10 dark:border-white/10 font-mono text-xs">
              Final Key: <strong className="text-[#34653A] dark:text-[#86C88C]">{stepIndex >= 3 ? dh.bobShared : 'Pending'}</strong>
            </div>
          </div>
        </div>

        <div className="text-xs font-mono flex items-center justify-between border-t border-[#1D1B18]/8 dark:border-white/10 pt-3">
          <span className="text-[#34653A] dark:text-[#86C88C] font-semibold">
            ● Keys Match: {dh.aliceShared} === {dh.bobShared}
          </span>
          <span className="text-[#6B665D] dark:text-[#9E9A91]">Drag a or b sliders to verify</span>
        </div>
      </div>
    );
  }

  // crypto-hash with staggered bit-flip animation
  const baseBits = BigInt(`0x${baselineHash}`).toString(2).padStart(64, '0');
  const liveBits = BigInt(`0x${liveHash}`).toString(2).padStart(64, '0');
  const pctFlipped = Math.round((animBitDiff.changed / bitDiff.totalBits) * 100);

  return (
    <div className="flex flex-col h-full justify-between gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-xl p-3">
          <div className="text-[11px] text-[#6B665D] dark:text-[#9E9A91] mb-1">Original message</div>
          <div className="font-mono text-sm font-medium mb-2">{BASELINE_MESSAGE}</div>
          <div className="font-mono text-xs text-[#5B46A8] dark:text-[#B5A5F7] break-all">
            Digest: {baselineHash}
          </div>
        </div>

        <div className="bg-white/95 dark:bg-[#1E2027] border-2 border-[#5B46A8] rounded-xl p-3">
          <label htmlFor="hash-live-input" className="block text-[11px] text-[#5B46A8] dark:text-[#B5A5F7] font-medium mb-1">
            Edit message (watch bits flip!)
          </label>
          <input
            id="hash-live-input"
            type="text"
            value={hashInput}
            onChange={(e) => setHashInput(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-md bg-[#F5F2EB] dark:bg-[#252832] border border-[#1D1B18]/15 dark:border-white/15 font-mono text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-[#5B46A8]"
          />
          <div className="font-mono text-xs text-[#D95D39] break-all">
            Digest: {liveHash}
          </div>
        </div>
      </div>

      <div className="bg-white/95 dark:bg-[#1E2027] border border-[#1D1B18]/15 dark:border-white/15 rounded-xl p-4 flex-1 flex flex-col justify-center">
        <div className="flex items-center justify-between text-xs mb-3">
          <span className="font-medium">64-bit Digest Comparison Matrix</span>
          <span className="font-mono tabular-nums text-[#5B46A8] dark:text-[#B5A5F7] font-semibold">
            {Math.round(animBitDiff.changed)} / {bitDiff.totalBits} bits flipped ({pctFlipped}%)
          </span>
        </div>
        <div className="grid grid-cols-16 gap-1 font-mono text-[10px]">
          {liveBits.split('').map((bit, i) => {
            const flipped = bit !== baseBits[i];
            return (
              <div
                key={`${i}-${bit}`}
                style={{ animationDelay: `${(i % 16) * 18}ms` }}
                className={`h-7 rounded flex items-center justify-center font-semibold transition-colors duration-200 ${
                  flipped
                    ? 'animate-bit-flip bg-[#5B46A8] text-white'
                    : 'bg-[#F5F2EB] dark:bg-[#262932] text-[#6B665D] dark:text-[#9E9A91]'
                }`}
              >
                {bit}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-[#6B665D] dark:text-[#9E9A91] border-t border-[#1D1B18]/8 dark:border-white/10 pt-3">
        <span>Purple cells = flipped bits compared to baseline</span>
        <button
          type="button"
          onClick={() => setHashInput(BASELINE_MESSAGE)}
          className="font-mono text-[#5B46A8] dark:text-[#B5A5F7] hover:underline cursor-pointer"
        >
          Reset to identical text (0% diff)
        </button>
      </div>
    </div>
  );
};

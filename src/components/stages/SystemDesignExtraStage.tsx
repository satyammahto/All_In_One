import React, { useMemo, useState } from 'react';
import {
  computeCdnMetrics,
  computeQueueSimulation,
  stepTokenBucket,
  TokenBucketState,
} from '../../engine/simulationsExtra';
import { useAnimatedValues } from '../../hooks/useAnimatedNumber';
import { Lesson } from '../../types/course';
import { MovingPacket } from './MotionPrimitives';

interface SystemDesignExtraStageProps {
  lesson: Lesson;
  stepIndex: number;
  isPaused: boolean;
}

export const SystemDesignExtraStage: React.FC<SystemDesignExtraStageProps> = ({
  lesson,
  stepIndex,
  isPaused,
}) => {
  // 1. CDN state
  const [cdnOverride, setCdnOverride] = useState<boolean | null>(null);
  const [cacheWarmOverride, setCacheWarmOverride] = useState<boolean | null>(null);

  // 2. Message Queue state
  const [useQueueOverride, setUseQueueOverride] = useState<boolean | null>(null);
  const [spikeRps, setSpikeRps] = useState(420);

  // 3. Token Bucket Rate Limiter state
  const [bucket, setBucket] = useState<TokenBucketState>({
    tokens: 6,
    capacity: 8,
    accepted: 2,
    rejected: 0,
  });
  const [lastLimitResult, setLastLimitResult] = useState<'200 OK' | '429 Limited' | 'Refilled'>('200 OK');

  const cdnEnabled = cdnOverride ?? stepIndex >= 1;
  const cacheWarm = cacheWarmOverride ?? stepIndex >= 2;
  const cdn = useMemo(
    () => computeCdnMetrics(cdnEnabled, cacheWarm),
    [cdnEnabled, cacheWarm]
  );
  const animCdn = useAnimatedValues(
    { tokyoMs: cdn.tokyoMs, londonMs: cdn.londonMs, originLoad: cdn.originLoadPct },
    380
  );

  const useQueue = useQueueOverride ?? stepIndex >= 1;
  const queueMetrics = useMemo(
    () => computeQueueSimulation(spikeRps, useQueue, 2),
    [spikeRps, useQueue]
  );
  const animQueue = useAnimatedValues(
    {
      queued: queueMetrics.queuedJobs,
      dropped: queueMetrics.droppedRequests,
      util: queueMetrics.workerUtilizationPct,
    },
    340
  );

  const animBucket = useAnimatedValues(
    { tokens: bucket.tokens, accepted: bucket.accepted, rejected: bucket.rejected },
    260
  );

  if (lesson.visualId === 'sys-cdn') {
    const directTokyo = 'M 540 165 Q 320 220 110 135';
    const directLondon = 'M 330 62 Q 215 70 110 120';
    const edgeTokyo = 'M 540 165 L 445 148';
    const edgeLondon = 'M 330 62 L 265 92';
    const edgeFill = 'M 110 130 L 445 148';

    return (
      <div className={`flex flex-col h-full justify-between gap-4 ${isPaused ? 'motion-paused' : ''}`}>
        <div className="grid grid-cols-3 gap-2 font-mono text-xs tabular-nums">
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
            <div className="text-[10px] font-sans text-[#6B665D] dark:text-[#9E9A91]">Tokyo User RTT</div>
            <div className={`font-semibold text-sm ${cdn.tokyoMs < 30 ? 'text-[#34653A] dark:text-[#86C88C]' : 'text-[#D95D39]'}`}>
              {Math.round(animCdn.tokyoMs)} ms
            </div>
          </div>
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
            <div className="text-[10px] font-sans text-[#6B665D] dark:text-[#9E9A91]">London User RTT</div>
            <div className={`font-semibold text-sm ${cdn.londonMs < 30 ? 'text-[#34653A] dark:text-[#86C88C]' : 'text-[#D95D39]'}`}>
              {Math.round(animCdn.londonMs)} ms
            </div>
          </div>
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
            <div className="text-[10px] font-sans text-[#6B665D] dark:text-[#9E9A91]">Origin Traffic</div>
            <div className="font-semibold text-sm">{Math.round(animCdn.originLoad)}%</div>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center min-h-[240px]">
          <svg viewBox="0 0 620 245" className="w-full max-w-[620px] h-auto select-none">
            {/* Direct paths when CDN off */}
            {!cdnEnabled && (
              <>
                <path d={directTokyo} fill="none" stroke="#D95D39" strokeWidth="2.2" strokeDasharray="6 5" className="animate-dash-flow" />
                <path d={directLondon} fill="none" stroke="#D95D39" strokeWidth="2.2" strokeDasharray="6 5" className="animate-dash-flow" />
                <MovingPacket path={directTokyo} color="#D95D39" durationSec={2.3} isPaused={isPaused} />
                <MovingPacket path={directLondon} color="#D95D39" durationSec={1.7} beginSec={0.5} isPaused={isPaused} />
              </>
            )}

            {/* Edge paths when CDN on */}
            {cdnEnabled && (
              <>
                <path d={edgeTokyo} fill="none" stroke="#4A8550" strokeWidth="2.4" strokeDasharray="5 4" className="animate-dash-flow" />
                <path d={edgeLondon} fill="none" stroke="#4A8550" strokeWidth="2.4" strokeDasharray="5 4" className="animate-dash-flow" />
                <MovingPacket path={edgeTokyo} color="#4A8550" durationSec={0.85} isPaused={isPaused} />
                <MovingPacket path={edgeLondon} color="#4A8550" durationSec={0.85} beginSec={0.3} isPaused={isPaused} />
                {!cacheWarm && (
                  <>
                    <path d={edgeFill} fill="none" stroke="#C25E28" strokeWidth="2" strokeDasharray="5 5" className="animate-dash-flow" />
                    <MovingPacket path={edgeFill} color="#C25E28" durationSec={1.8} isPaused={isPaused} />
                  </>
                )}
              </>
            )}

            {/* US-East Origin */}
            <g transform="translate(46, 98)">
              <rect width="122" height="62" rx="10" fill="#FCFBF8" stroke="#1D1B18" strokeWidth="1.6" />
              <text x="61" y="27" textAnchor="middle" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1D1B18">
                Origin (US-East)
              </text>
              <text x="61" y="45" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#6B665D">
                Primary Server
              </text>
            </g>

            {/* Edge PoPs */}
            <g opacity={cdnEnabled ? 1 : 0.25} style={{ transition: 'opacity 300ms ease' }}>
              <g transform="translate(215, 76)">
                <rect width="98" height="44" rx="8" fill="#E8F5E9" stroke="#4A8550" strokeWidth="1.5" />
                <text x="49" y="20" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#2E5D34">
                  EU Edge PoP
                </text>
                <text x="49" y="35" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#34653A">
                  {cacheWarm ? 'CACHE HIT' : 'COLD MISS'}
                </text>
              </g>
              <g transform="translate(388, 126)">
                <rect width="104" height="44" rx="8" fill="#E8F5E9" stroke="#4A8550" strokeWidth="1.5" />
                <text x="52" y="20" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#2E5D34">
                  Asia Edge PoP
                </text>
                <text x="52" y="35" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#34653A">
                  {cacheWarm ? 'CACHE HIT' : 'COLD MISS'}
                </text>
              </g>
            </g>

            {/* Users */}
            <g transform="translate(302, 26)">
              <rect width="98" height="36" rx="8" fill="#1D1B18" />
              <text x="49" y="22" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fill="#FCFBF8">
                London User
              </text>
            </g>
            <g transform="translate(502, 152)">
              <rect width="98" height="36" rx="8" fill="#1D1B18" />
              <text x="49" y="22" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fill="#FCFBF8">
                Tokyo User
              </text>
            </g>
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1D1B18]/10 dark:border-white/10 pt-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCdnOverride(!cdnEnabled)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                cdnEnabled ? 'bg-[#4A8550] text-white border-[#4A8550]' : 'bg-white/85 dark:bg-[#23252C] border-[#1D1B18]/15 dark:border-white/15'
              }`}
            >
              CDN Edge: {cdnEnabled ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              disabled={!cdnEnabled}
              onClick={() => setCacheWarmOverride(!cacheWarm)}
              className="px-3 py-1.5 text-xs font-medium rounded-md border border-[#1D1B18]/15 dark:border-white/15 bg-white/85 dark:bg-[#23252C] disabled:opacity-40 cursor-pointer"
            >
              Edge Cache: {cacheWarm ? 'Warm (HIT)' : 'Cold (MISS)'}
            </button>
          </div>
          <span className="text-xs font-mono text-[#5A564F] dark:text-[#A8A49B]">{cdn.cacheHitLabel}</span>
        </div>
      </div>
    );
  }

  if (lesson.visualId === 'sys-message-queue') {
    const slots = Math.min(8, Math.ceil(queueMetrics.queuedJobs / 35));
    return (
      <div className={`flex flex-col h-full justify-between gap-4 ${isPaused ? 'motion-paused' : ''}`}>
        <div className="grid grid-cols-3 gap-2 font-mono text-xs tabular-nums">
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
            <div className="text-[10px] font-sans text-[#6B665D] dark:text-[#9E9A91]">Incoming Spike</div>
            <div className="font-semibold text-sm">{spikeRps} req/s</div>
          </div>
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
            <div className="text-[10px] font-sans text-[#6B665D] dark:text-[#9E9A91]">Queued Safely</div>
            <div className="font-semibold text-sm text-[#4A8550] dark:text-[#86C88C]">
              {Math.round(animQueue.queued)} jobs
            </div>
          </div>
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
            <div className="text-[10px] font-sans text-[#6B665D] dark:text-[#9E9A91]">Dropped (503)</div>
            <div className={`font-semibold text-sm ${queueMetrics.droppedRequests > 0 ? 'text-[#D95D39]' : ''}`}>
              {Math.round(animQueue.dropped)} req/s
            </div>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center min-h-[220px]">
          <svg viewBox="0 0 600 205" className="w-full max-w-[600px] h-auto select-none">
            {/* Producer API */}
            <rect x="24" y="66" width="114" height="68" rx="10" fill="#FCFBF8" stroke="#1D1B18" strokeWidth="1.6" />
            <text x="81" y="96" textAnchor="middle" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1D1B18">
              Checkout API
            </text>
            <text x="81" y="114" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#6B665D">
              {spikeRps} req/s
            </text>

            {/* Flow Producer -> Queue (or Direct) */}
            <path
              d={useQueue ? 'M 138 100 L 210 100' : 'M 138 100 L 442 100'}
              fill="none"
              stroke={queueMetrics.droppedRequests > 0 ? '#D95D39' : '#4A8550'}
              strokeWidth="2.4"
              strokeDasharray="6 5"
              className="animate-dash-flow"
            />
            <MovingPacket
              path={useQueue ? 'M 138 100 L 210 100' : 'M 138 100 L 442 100'}
              color={queueMetrics.droppedRequests > 0 ? '#D95D39' : '#4A8550'}
              durationSec={0.95}
              isPaused={isPaused}
            />

            {/* Message Queue Buffer */}
            {useQueue && (
              <g transform="translate(212, 62)">
                <rect width="166" height="76" rx="10" fill="#F0F7F1" stroke="#4A8550" strokeWidth="1.8" />
                <text x="83" y="20" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#2E5D34">
                  Message Queue Buffer
                </text>
                {Array.from({ length: 8 }).map((_, i) => (
                  <rect
                    key={i}
                    x={12 + i * 18}
                    y="34"
                    width="13"
                    height="28"
                    rx="3"
                    fill={i < slots ? '#4A8550' : '#4A855022'}
                    style={{ transition: 'fill 240ms ease' }}
                  />
                ))}
              </g>
            )}

            {/* Flow Queue -> Workers */}
            {useQueue && (
              <>
                <path d="M 378 86 L 446 66" fill="none" stroke="#4A8550" strokeWidth="2.2" strokeDasharray="5 5" className="animate-dash-flow" />
                <path d="M 378 114 L 446 134" fill="none" stroke="#4A8550" strokeWidth="2.2" strokeDasharray="5 5" className="animate-dash-flow" />
                <MovingPacket path="M 378 86 L 446 66" color="#4A8550" durationSec={1.1} isPaused={isPaused} />
                <MovingPacket path="M 378 114 L 446 134" color="#4A8550" durationSec={1.1} beginSec={0.45} isPaused={isPaused} />
              </>
            )}

            {/* Worker Pool */}
            {[0, 1].map((w) => (
              <g key={w} transform={`translate(448, ${w === 0 ? 36 : 112})`}>
                <rect
                  width="128"
                  height="52"
                  rx="9"
                  fill="#FCFBF8"
                  stroke={queueMetrics.droppedRequests > 0 ? '#D95D39' : '#1D1B18'}
                  strokeWidth="1.5"
                />
                <text x="64" y="24" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1D1B18">
                  Email Worker {w + 1}
                </text>
                <text x="64" y="40" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#6B665D">
                  Cap: 120 jobs/s · {Math.round(animQueue.util)}%
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1D1B18]/10 dark:border-white/10 pt-3">
          <button
            type="button"
            onClick={() => setUseQueueOverride(!useQueue)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
              useQueue ? 'bg-[#4A8550] text-white border-[#4A8550]' : 'bg-white/85 dark:bg-[#23252C] border-[#1D1B18]/15 dark:border-white/15'
            }`}
          >
            Architecture: {useQueue ? 'Async Queue' : 'Direct Sync'}
          </button>
          <label className="flex items-center gap-2 text-xs font-mono">
            <span>Spike: {spikeRps} req/s</span>
            <input
              type="range"
              min={120}
              max={540}
              step={30}
              value={spikeRps}
              onChange={(e) => setSpikeRps(Number(e.target.value))}
              className="accent-[#4A8550] w-32 cursor-pointer"
            />
          </label>
        </div>
      </div>
    );
  }

  // Token Bucket Rate Limiter
  const handleBucketAction = (action: 'send-one' | 'send-burst' | 'refill') => {
    const res = stepTokenBucket(bucket, action);
    setBucket(res.next);
    setLastLimitResult(res.lastResult);
  };

  const fillPct = Math.round((animBucket.tokens / bucket.capacity) * 100);
  const acceptPath = 'M 150 112 L 456 112';
  const rejectPath = 'M 150 112 Q 260 170 215 196';

  return (
    <div className={`flex flex-col h-full justify-between gap-4 ${isPaused ? 'motion-paused' : ''}`}>
      <div className="grid grid-cols-3 gap-2 font-mono text-xs tabular-nums">
        <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
          <div className="text-[10px] font-sans text-[#6B665D] dark:text-[#9E9A91]">Tokens Available</div>
          <div className="font-semibold text-sm">
            {Math.round(animBucket.tokens)} / {bucket.capacity}
          </div>
        </div>
        <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
          <div className="text-[10px] font-sans text-[#6B665D] dark:text-[#9E9A91]">Allowed (200 OK)</div>
          <div className="font-semibold text-sm text-[#34653A] dark:text-[#86C88C]">
            {Math.round(animBucket.accepted)}
          </div>
        </div>
        <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
          <div className="text-[10px] font-sans text-[#6B665D] dark:text-[#9E9A91]">Blocked (429)</div>
          <div className={`font-semibold text-sm ${bucket.rejected > 0 ? 'text-[#D95D39]' : ''}`}>
            {Math.round(animBucket.rejected)}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center min-h-[225px]">
        <svg viewBox="0 0 600 220" className="w-full max-w-[600px] h-auto select-none">
          {/* Client */}
          <rect x="28" y="84" width="118" height="56" rx="10" fill="#FCFBF8" stroke="#1D1B18" strokeWidth="1.6" />
          <text x="87" y="110" textAnchor="middle" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1D1B18">
            API Client
          </text>
          <text x="87" y="126" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#6B665D">
            Last: {lastLimitResult}
          </text>

          {/* Path through Token Bucket */}
          <path d={acceptPath} fill="none" stroke="#4A8550" strokeWidth="2.4" strokeDasharray="6 5" className="animate-dash-flow" />
          {lastLimitResult !== '429 Limited' && (
            <MovingPacket path={acceptPath} color="#4A8550" durationSec={1.3} isPaused={isPaused} />
          )}

          {lastLimitResult === '429 Limited' && (
            <>
              <path d={rejectPath} fill="none" stroke="#D95D39" strokeWidth="2.2" strokeDasharray="5 4" className="animate-dash-flow" />
              <MovingPacket path={rejectPath} color="#D95D39" durationSec={1.0} isPaused={isPaused} />
              <text x="215" y="212" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#D95D39">
                429 Too Many Requests
              </text>
            </>
          )}

          {/* Token Bucket Tank */}
          <g transform="translate(245, 40)">
            <rect width="112" height="122" rx="10" fill="#FCFBF8" stroke="#1D1B18" strokeWidth="1.8" />
            <rect
              x="6"
              y={116 - Math.max(0, (fillPct / 100) * 92)}
              width="100"
              height={Math.max(0, (fillPct / 100) * 92)}
              rx="6"
              fill={bucket.tokens === 0 ? '#D95D3930' : '#4A855045'}
              style={{ transition: 'all 260ms ease' }}
            />
            <text x="56" y="20" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1D1B18">
              Token Bucket
            </text>
            <text x="56" y="80" textAnchor="middle" fontSize="18" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1D1B18">
              {Math.round(animBucket.tokens)}
            </text>
            <text x="56" y="98" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#5A564F">
              tokens left
            </text>
          </g>

          {/* Backend API */}
          <rect x="458" y="84" width="118" height="56" rx="10" fill="#E8F5E9" stroke="#4A8550" strokeWidth="1.6" />
          <text x="517" y="110" textAnchor="middle" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#2E5D34">
            Core API
          </text>
          <text x="517" y="126" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#34653A">
            Protected
          </text>
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1D1B18]/10 dark:border-white/10 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleBucketAction('send-one')}
            className="px-3 py-1.5 text-xs font-mono rounded-md bg-[#4A8550] text-white cursor-pointer"
          >
            Send Request (1)
          </button>
          <button
            type="button"
            onClick={() => handleBucketAction('send-burst')}
            className="px-3 py-1.5 text-xs font-mono rounded-md bg-[#D95D39] text-white cursor-pointer"
          >
            Send Burst (5×)
          </button>
          <button
            type="button"
            onClick={() => handleBucketAction('refill')}
            className="px-3 py-1.5 text-xs font-mono rounded-md border border-[#1D1B18]/20 dark:border-white/20 bg-white/85 dark:bg-[#23252C] cursor-pointer"
          >
            Refill +3 Tokens
          </button>
        </div>
        <span className="text-[11px] font-mono text-[#6B665D] dark:text-[#9E9A91]">
          Allows short bursts, caps steady rate
        </span>
      </div>
    </div>
  );
};

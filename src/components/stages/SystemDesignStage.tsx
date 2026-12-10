import React, { useMemo, useState } from 'react';
import { computeClusterMetrics, computeRequestLatency } from '../../engine/simulations';
import { useAnimatedValues } from '../../hooks/useAnimatedNumber';
import { Lesson } from '../../types/course';
import { MovingPacket } from './MotionPrimitives';
import { SystemDesignExtraStage } from './SystemDesignExtraStage';

interface SystemDesignStageProps {
  lesson: Lesson;
  stepIndex: number;
  isPaused: boolean;
}

export const SystemDesignStage: React.FC<SystemDesignStageProps> = ({
  lesson,
  stepIndex,
  isPaused,
}) => {
  const [dnsCached, setDnsCached] = useState(false);
  const [dbSlowQuery, setDbSlowQuery] = useState(false);
  const [distantRegion, setDistantRegion] = useState(false);

  const [rps, setRps] = useState(900);
  const [servers, setServers] = useState<number | null>(null);
  const [cacheHit, setCacheHit] = useState<number | null>(null);

  const [selectedUser, setSelectedUser] = useState(104);

  const latency = useMemo(
    () =>
      computeRequestLatency({
        dnsCached,
        tlsResumed: false,
        dbSlowQuery,
        distantRegion,
      }),
    [dnsCached, dbSlowQuery, distantRegion]
  );

  const animLatency = useAnimatedValues(
    {
      dnsMs: latency.dnsMs,
      connectMs: latency.connectMs,
      serverDbMs: latency.serverDbMs,
      downloadMs: latency.downloadMs,
      totalMs: latency.totalMs,
    },
    380
  );

  const effectiveServers = servers ?? (stepIndex === 0 ? 1 : 3);
  const effectiveCache = cacheHit ?? (stepIndex < 2 ? 0 : 0.8);
  const cluster = useMemo(
    () => computeClusterMetrics(rps, effectiveServers, effectiveCache),
    [rps, effectiveServers, effectiveCache]
  );
  const animCluster = useAnimatedValues(
    {
      perServerRps: cluster.perServerRps,
      dbRps: cluster.dbRps,
      avgLatencyMs: cluster.avgLatencyMs,
    },
    380
  );

  if (
    lesson.visualId === 'sys-cdn' ||
    lesson.visualId === 'sys-message-queue' ||
    lesson.visualId === 'sys-rate-limiter'
  ) {
    return <SystemDesignExtraStage lesson={lesson} stepIndex={stepIndex} isPaused={isPaused} />;
  }

  if (lesson.visualId === 'sys-request-flow') {
    const showDns = stepIndex >= 1;
    const showConnect = stepIndex >= 2;
    const showDb = stepIndex >= 3;
    const showDone = stepIndex >= 4;

    const animClass = isPaused ? 'animate-dash-paused' : '';
    const dnsPath = 'M 150 185 L 270 95';
    const dnsReturnPath = 'M 270 95 L 150 185';
    const connectPath = 'M 165 200 L 395 165';
    const dbPath = 'M 455 155 L 545 105';
    const dbReturnPath = 'M 545 105 L 455 155';
    const responsePath = 'M 395 182 L 172 216';

    return (
      <div className={`flex flex-col h-full justify-between gap-4 ${isPaused ? 'motion-paused' : ''}`}>
        {/* Top Latency Breakdown Strip with rolling counters */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono text-xs tabular-nums">
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2 transition-colors">
            <div className="text-[10px] text-[#6B665D] dark:text-[#9E9A91] font-sans">DNS Lookup</div>
            <div className="font-semibold text-sm">{showDns ? `${Math.round(animLatency.dnsMs)} ms` : '—'}</div>
          </div>
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2 transition-colors">
            <div className="text-[10px] text-[#6B665D] dark:text-[#9E9A91] font-sans">Connect</div>
            <div className="font-semibold text-sm">{showConnect ? `${Math.round(animLatency.connectMs)} ms` : '—'}</div>
          </div>
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2 transition-colors">
            <div className="text-[10px] text-[#6B665D] dark:text-[#9E9A91] font-sans">Server + DB</div>
            <div className={`font-semibold text-sm transition-colors ${dbSlowQuery && showDb ? 'text-[#D95D39]' : ''}`}>
              {showDb ? `${Math.round(animLatency.serverDbMs)} ms` : '—'}
            </div>
          </div>
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2 transition-colors">
            <div className="text-[10px] text-[#6B665D] dark:text-[#9E9A91] font-sans">Download</div>
            <div className="font-semibold text-sm">{showDone ? `${Math.round(animLatency.downloadMs)} ms` : '—'}</div>
          </div>
          <div className="col-span-2 sm:col-span-1 bg-[#4A8550]/12 dark:bg-[#4A8550]/20 border border-[#4A8550]/35 rounded-lg px-2.5 py-2">
            <div className="text-[10px] text-[#34653A] dark:text-[#86C88C] font-sans">Total</div>
            <div className="font-semibold text-sm text-[#1D1B18] dark:text-[#EFECE6]">
              {showDone ? `${Math.round(animLatency.totalMs)} ms` : '—'}
            </div>
          </div>
        </div>

        {/* Isometric Request Topology with Live Gliding Packets */}
        <div className="flex-1 flex items-center justify-center min-h-[270px]">
          <svg
            viewBox="0 0 640 310"
            className="w-full max-w-[640px] h-auto select-none"
            role="img"
            aria-label="Isometric diagram of how a web request travels across DNS, App Server, and Database"
          >
            {/* Paths */}
            <path
              d={dnsPath}
              fill="none"
              stroke={showDns ? '#4A8550' : '#1D1B1833'}
              strokeWidth={showDns ? 2.4 : 1.5}
              strokeDasharray="6 6"
              className={showDns ? `animate-dash-flow ${animClass}` : ''}
            />
            <path
              d={connectPath}
              fill="none"
              stroke={showConnect ? '#D95D39' : '#1D1B1822'}
              strokeWidth={showConnect ? 2.5 : 1.5}
              strokeDasharray="6 6"
              className={showConnect ? `animate-dash-flow ${animClass}` : ''}
            />
            <path
              d={dbPath}
              fill="none"
              stroke={showDb ? '#1445A8' : '#1D1B1822'}
              strokeWidth={showDb ? 2.5 : 1.5}
              strokeDasharray="6 6"
              className={showDb ? `animate-dash-flow ${animClass}` : ''}
            />
            {showDone && (
              <path
                d={responsePath}
                fill="none"
                stroke="#4A8550"
                strokeWidth="2.5"
                strokeDasharray="6 6"
                className={`animate-dash-flow ${animClass}`}
              />
            )}

            {/* Luminous gliding packets along active hops */}
            {showDns && (
              <>
                <MovingPacket path={dnsPath} color="#4A8550" durationSec={dnsCached ? 0.9 : 1.5} isPaused={isPaused} />
                <MovingPacket path={dnsReturnPath} color="#7AB580" durationSec={dnsCached ? 0.9 : 1.5} beginSec={0.75} isPaused={isPaused} />
              </>
            )}
            {showConnect && (
              <MovingPacket path={connectPath} color="#D95D39" durationSec={distantRegion ? 2.4 : 1.35} isPaused={isPaused} />
            )}
            {showDb && (
              <>
                <MovingPacket path={dbPath} color="#1445A8" durationSec={dbSlowQuery ? 2.5 : 1.15} isPaused={isPaused} />
                <MovingPacket path={dbReturnPath} color="#3B82F6" durationSec={dbSlowQuery ? 2.5 : 1.15} beginSec={0.6} isPaused={isPaused} />
              </>
            )}
            {showDone && (
              <MovingPacket path={responsePath} color="#4A8550" durationSec={distantRegion ? 2.2 : 1.25} beginSec={0.35} isPaused={isPaused} />
            )}

            {/* Node 1: Laptop (You) */}
            <g transform="translate(115, 200)">
              {stepIndex === 0 && (
                <circle cx="0" cy="0" r="36" fill="none" stroke="#4A8550" strokeWidth="2" className="animate-node-pulse" />
              )}
              <polygon points="0,-24 46,0 0,24 -46,0" fill="#F0EAE0" stroke="#1D1B18" strokeWidth="1.6" />
              <polygon points="-46,0 0,24 0,34 -46,10" fill="#D9D1C4" stroke="#1D1B18" strokeWidth="1.6" />
              <polygon points="0,24 46,0 46,10 0,34" fill="#C4BBB0" stroke="#1D1B18" strokeWidth="1.6" />
              <polygon points="-24,-10 4,-24 22,-45 -6,-31" fill="#FCFBF8" stroke="#1D1B18" strokeWidth="1.6" />
              <polygon points="-19,-13 2,-23 15,-38 -5,-28" fill="#5B46A8" opacity="0.25" />
              <g className="animate-float-gentle">
                <rect x="-66" y="-66" width="132" height="24" rx="12" fill="#FFFFFF" stroke="#1D1B18" strokeWidth="1.4" />
                <text x="0" y="-50" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fill="#1D1B18" fontWeight="600">
                  https://shop.example
                </text>
              </g>
              <text x="0" y="52" textAnchor="middle" fontSize="12" fontFamily="DM Sans, sans-serif" fontWeight="600" fill="currentColor">
                You (Browser)
              </text>
            </g>

            {/* Node 2: DNS Resolver */}
            <g transform="translate(295, 82)" className="transition-opacity duration-300" opacity={showDns ? 1 : 0.35}>
              {stepIndex === 1 && (
                <circle cx="0" cy="10" r="32" fill="none" stroke="#4A8550" strokeWidth="2" className="animate-node-pulse" />
              )}
              <polygon points="0,-20 38,0 0,20 -38,0" fill="#E3F1E5" stroke="#1D1B18" strokeWidth="1.6" />
              <polygon points="-38,0 0,20 0,40 -38,20" fill="#4A8550" stroke="#1D1B18" strokeWidth="1.6" />
              <polygon points="0,20 38,0 38,20 0,40" fill="#7AB580" stroke="#1D1B18" strokeWidth="1.6" />
              <text x="0" y="-28" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="600" fill="currentColor">
                DNS 8.8.8.8
              </text>
              {showDns && (
                <text x="0" y="56" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fill="#34653A">
                  {dnsCached ? 'CACHE HIT (2ms)' : '203.0.113.10'}
                </text>
              )}
            </g>

            {/* Node 3: App Server */}
            <g transform="translate(425, 165)" className="transition-opacity duration-300" opacity={showConnect ? 1 : 0.35}>
              {stepIndex === 2 && (
                <circle cx="0" cy="20" r="38" fill="none" stroke="#D95D39" strokeWidth="2" className="animate-node-pulse" />
              )}
              <polygon points="0,-24 42,0 0,24 -42,0" fill="#FCFBF8" stroke="#1D1B18" strokeWidth="1.6" />
              <polygon points="-42,0 0,24 0,60 -42,36" fill="#23252A" stroke="#1D1B18" strokeWidth="1.6" />
              <polygon points="0,24 42,0 42,36 0,60" fill="#D95D39" stroke="#1D1B18" strokeWidth="1.6" />
              <text x="0" y="78" textAnchor="middle" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="600" fill="currentColor">
                App Server
              </text>
            </g>

            {/* Node 4: Database */}
            <g transform="translate(565, 95)" className="transition-opacity duration-300" opacity={showDb ? 1 : 0.35}>
              {stepIndex === 3 && (
                <circle cx="0" cy="4" r="34" fill="none" stroke="#1445A8" strokeWidth="2" className="animate-node-pulse" />
              )}
              <ellipse cx="0" cy="-16" rx="30" ry="13" fill="#DCE8FA" stroke="#1D1B18" strokeWidth="1.6" />
              <path d="M -30 -16 L -30 22 A 30 13 0 0 0 30 22 L 30 -16" fill="#1445A8" stroke="#1D1B18" strokeWidth="1.6" />
              <ellipse cx="0" cy="3" rx="30" ry="13" fill="none" stroke="#FCFBF8" strokeWidth="1.2" opacity="0.6" />
              <text x="0" y="50" textAnchor="middle" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="600" fill="currentColor">
                Database
              </text>
            </g>
          </svg>
        </div>

        {/* Interactive Condition Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1D1B18]/8 dark:border-white/10 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setDnsCached((v) => !v)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                dnsCached
                  ? 'bg-[#4A8550] text-white border-[#4A8550]'
                  : 'bg-white/80 dark:bg-[#23252C] text-[#3F3C36] dark:text-[#C5C1B8] border-[#1D1B18]/15 dark:border-white/15'
              }`}
            >
              DNS Cached: {dnsCached ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              onClick={() => setDbSlowQuery((v) => !v)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                dbSlowQuery
                  ? 'bg-[#D95D39] text-white border-[#D95D39]'
                  : 'bg-white/80 dark:bg-[#23252C] text-[#3F3C36] dark:text-[#C5C1B8] border-[#1D1B18]/15 dark:border-white/15'
              }`}
            >
              Slow DB Query: {dbSlowQuery ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              onClick={() => setDistantRegion((v) => !v)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                distantRegion
                  ? 'bg-[#5B46A8] text-white border-[#5B46A8]'
                  : 'bg-white/80 dark:bg-[#23252C] text-[#3F3C36] dark:text-[#C5C1B8] border-[#1D1B18]/15 dark:border-white/15'
              }`}
            >
              Distant Region: {distantRegion ? 'On' : 'Off'}
            </button>
          </div>
          <span className="text-xs text-[#6B665D] dark:text-[#9E9A91]">Toggle real-world bottlenecks</span>
        </div>
      </div>
    );
  }

  if (lesson.visualId === 'sys-load-cache') {
    const animClass = isPaused ? 'animate-dash-paused' : '';
    const pktSpeed = Math.max(0.65, 2.0 - rps / 1100);
    const statusStyle =
      cluster.status === 'overloaded'
        ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
        : cluster.status === 'elevated'
        ? 'text-[#B45309] dark:text-[#FCD34D]'
        : 'text-[#34653A] dark:text-[#86C88C]';
    const statusText =
      cluster.status === 'overloaded'
        ? '▲ OVERLOADED'
        : cluster.status === 'elevated'
        ? '◆ ELEVATED'
        : '● NOMINAL';

    return (
      <div className={`flex flex-col h-full justify-between gap-4 ${isPaused ? 'motion-paused' : ''}`}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs tabular-nums">
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
            <div className="text-[10px] text-[#6B665D] dark:text-[#9E9A91] font-sans">Per-Server Load</div>
            <div className="font-semibold text-sm">{Math.round(animCluster.perServerRps)} req/s</div>
          </div>
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
            <div className="text-[10px] text-[#6B665D] dark:text-[#9E9A91] font-sans">Database Reads</div>
            <div className="font-semibold text-sm">{Math.round(animCluster.dbRps)} req/s</div>
          </div>
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
            <div className="text-[10px] text-[#6B665D] dark:text-[#9E9A91] font-sans">Avg Latency</div>
            <div className="font-semibold text-sm">{Math.round(animCluster.avgLatencyMs)} ms</div>
          </div>
          <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-lg px-2.5 py-2">
            <div className="text-[10px] text-[#6B665D] dark:text-[#9E9A91] font-sans">Cluster Health</div>
            <div className={`font-semibold text-xs mt-0.5 ${statusStyle}`}>{statusText}</div>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center min-h-[250px]">
          <svg
            viewBox="0 0 640 270"
            className="w-full max-w-[640px] h-auto select-none"
            role="img"
            aria-label="Load balancer, app server fleet, Redis cache, and primary database flow"
          >
            <line
              x1="92"
              y1="135"
              x2="182"
              y2="135"
              stroke="#4A8550"
              strokeWidth="2.5"
              strokeDasharray="6 6"
              className={`animate-dash-flow-fast ${animClass}`}
            />
            <MovingPacket path="M 92 135 L 182 135" color="#4A8550" durationSec={pktSpeed * 0.7} radius={4.5} isPaused={isPaused} />

            {Array.from({ length: effectiveServers }).map((_, idx) => {
              const spacing = 54;
              const startY = 135 - ((effectiveServers - 1) * spacing) / 2;
              const sy = startY + idx * spacing;
              const lbPath = `M 250 135 C 285 135, 290 ${sy}, 330 ${sy}`;
              const cachePath = `M 412 ${sy} C 445 ${sy}, 455 78, 495 78`;
              const dbPath = `M 412 ${sy} C 445 ${sy}, 455 190, 495 190`;
              return (
                <g key={idx}>
                  <path
                    d={lbPath}
                    fill="none"
                    stroke={cluster.perServerRps > 500 ? '#D95D39' : '#4A8550'}
                    strokeWidth="2.2"
                    strokeDasharray="5 5"
                    className={`animate-dash-flow ${animClass}`}
                  />
                  <MovingPacket
                    path={lbPath}
                    color={cluster.perServerRps > 500 ? '#D95D39' : '#4A8550'}
                    durationSec={pktSpeed}
                    beginSec={idx * 0.25}
                    radius={4}
                    isPaused={isPaused}
                  />
                  {effectiveCache > 0 && (
                    <>
                      <path
                        d={cachePath}
                        fill="none"
                        stroke="#0F766E"
                        strokeWidth="2"
                        strokeDasharray="5 5"
                        className={`animate-dash-flow ${animClass}`}
                      />
                      <MovingPacket
                        path={cachePath}
                        color="#0F766E"
                        durationSec={pktSpeed * 0.9}
                        beginSec={idx * 0.3}
                        radius={3.8}
                        isPaused={isPaused}
                      />
                    </>
                  )}
                  <path
                    d={dbPath}
                    fill="none"
                    stroke={cluster.dbRps > 400 ? '#D95D39' : '#1445A8'}
                    strokeWidth={cluster.dbRps > 400 ? 2.6 : 1.8}
                    strokeDasharray="5 5"
                    className={`animate-dash-flow ${animClass}`}
                  />
                  <MovingPacket
                    path={dbPath}
                    color={cluster.dbRps > 400 ? '#D95D39' : '#1445A8'}
                    durationSec={pktSpeed * 1.35}
                    beginSec={idx * 0.4}
                    radius={3.8}
                    isPaused={isPaused}
                  />
                  <rect
                    x="330"
                    y={sy - 19}
                    width="82"
                    height="38"
                    rx="8"
                    fill="#FCFBF8"
                    stroke="#1D1B18"
                    strokeWidth="1.6"
                  />
                  <text
                    x="371"
                    y={sy + 4}
                    textAnchor="middle"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="600"
                    fill="#1D1B18"
                  >
                    App #{idx + 1}
                  </text>
                </g>
              );
            })}

            <rect x="18" y="106" width="74" height="58" rx="10" fill="#23252A" stroke="#1D1B18" strokeWidth="1.6" />
            <text x="55" y="132" textAnchor="middle" fill="#FCFBF8" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="600">
              {rps}
            </text>
            <text x="55" y="148" textAnchor="middle" fill="#C4C0B8" fontSize="9.5" fontFamily="DM Sans, sans-serif">
              req / sec
            </text>

            <rect x="182" y="104" width="68" height="62" rx="10" fill="#4A8550" stroke="#1D1B18" strokeWidth="1.6" />
            <text x="216" y="132" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="600">
              LB
            </text>
            <text x="216" y="148" textAnchor="middle" fill="#E6F4E8" fontSize="9" fontFamily="DM Sans, sans-serif">
              Round-robin
            </text>

            <g className="transition-opacity duration-300" opacity={effectiveCache > 0 ? 1 : 0.35}>
              <rect x="495" y="48" width="122" height="60" rx="10" fill="#E2F5F2" stroke="#1D1B18" strokeWidth="1.6" />
              <text x="556" y="74" textAnchor="middle" fill="#0C615A" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="600">
                Redis Cache
              </text>
              <text x="556" y="92" textAnchor="middle" fill="#0F766E" fontSize="10" fontFamily="JetBrains Mono, monospace">
                {Math.round(effectiveCache * 100)}% hit · 4ms
              </text>
            </g>

            <rect
              x="495"
              y="160"
              width="122"
              height="60"
              rx="10"
              fill={cluster.dbRps > 450 ? '#FDE8E3' : '#E7EFFC'}
              stroke="#1D1B18"
              strokeWidth="1.6"
            />
            <text x="556" y="186" textAnchor="middle" fill="#1D1B18" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="600">
              Primary DB
            </text>
            <text x="556" y="204" textAnchor="middle" fill={cluster.dbRps > 450 ? '#B91C1C' : '#1445A8'} fontSize="10" fontFamily="JetBrains Mono, monospace">
              {Math.round(animCluster.dbRps)} req/s
            </text>
          </svg>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-[#1D1B18]/8 dark:border-white/10 pt-3 text-xs">
          <label className="flex flex-col gap-1">
            <span className="text-[#5A564F] dark:text-[#A8A49B]">
              Traffic: <strong className="font-mono text-[#1D1B18] dark:text-[#EFECE6]">{rps} req/s</strong>
            </span>
            <input
              type="range"
              min={200}
              max={1500}
              step={100}
              value={rps}
              onChange={(e) => setRps(Number(e.target.value))}
              className="accent-[#4A8550] cursor-pointer"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[#5A564F] dark:text-[#A8A49B]">
              App Servers: <strong className="font-mono text-[#1D1B18] dark:text-[#EFECE6]">{effectiveServers}</strong>
            </span>
            <input
              type="range"
              min={1}
              max={4}
              step={1}
              value={effectiveServers}
              onChange={(e) => setServers(Number(e.target.value))}
              className="accent-[#4A8550] cursor-pointer"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[#5A564F] dark:text-[#A8A49B]">
              Cache Hit Rate: <strong className="font-mono text-[#1D1B18] dark:text-[#EFECE6]">{Math.round(effectiveCache * 100)}%</strong>
            </span>
            <input
              type="range"
              min={0}
              max={90}
              step={10}
              value={Math.round(effectiveCache * 100)}
              onChange={(e) => setCacheHit(Number(e.target.value) / 100)}
              className="accent-[#0F766E] cursor-pointer"
            />
          </label>
        </div>
      </div>
    );
  }

  // sys-sharding
  const targetShard = selectedUser % 3;
  const userIds = [102, 104, 205, 309, 412, 518];

  return (
    <div className={`flex flex-col h-full justify-between gap-4 ${isPaused ? 'motion-paused' : ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-[#5A564F] dark:text-[#A8A49B]">
          Shard key formula:{' '}
          <code className="font-mono font-semibold text-[#1D1B18] dark:text-[#EFECE6]">
            user_id % 3 = {selectedUser} % 3 = Shard {targetShard}
          </code>
        </span>
        <div className="flex flex-wrap gap-1.5">
          {userIds.map((uid) => (
            <button
              key={uid}
              type="button"
              onClick={() => setSelectedUser(uid)}
              className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                selectedUser === uid
                  ? 'bg-[#4A8550] text-white border-[#4A8550] scale-[1.03]'
                  : 'bg-white/80 dark:bg-[#23252C] text-[#3F3C36] dark:text-[#C5C1B8] border-[#1D1B18]/12 dark:border-white/12'
              }`}
            >
              user_{uid}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center min-h-[250px]">
        <svg viewBox="0 0 600 250" className="w-full max-w-[600px] h-auto select-none">
          {[0, 1, 2].map((shard) => {
            const sy = 50 + shard * 75;
            const isTarget = stepIndex >= 2 ? shard === targetShard : shard === 0;
            const routePath = `M 230 125 C 290 125, 310 ${sy}, 375 ${sy}`;
            return (
              <g key={shard}>
                <path
                  d={routePath}
                  fill="none"
                  stroke={isTarget ? '#4A8550' : '#1D1B1822'}
                  strokeWidth={isTarget ? 2.8 : 1.5}
                  strokeDasharray="6 6"
                  className={isTarget && !isPaused ? 'animate-dash-flow' : ''}
                />
                {isTarget && (
                  <MovingPacket path={routePath} color="#4A8550" durationSec={1.3} radius={5} isPaused={isPaused} />
                )}
                <rect
                  x="375"
                  y={sy - 24}
                  width="190"
                  height="48"
                  rx="10"
                  fill={isTarget ? '#E3F1E5' : '#FCFBF8'}
                  stroke={isTarget ? '#4A8550' : '#1D1B1844'}
                  strokeWidth={isTarget ? 2 : 1.4}
                  className="transition-all duration-300"
                />
                <text x="395" y={sy - 2} fontSize="12" fontFamily="JetBrains Mono, monospace" fontWeight="600" fill="#1D1B18">
                  {stepIndex < 2 ? (shard === 0 ? 'Primary DB (Writes)' : `Read Replica #${shard}`) : `Shard ${shard} (key % 3 == ${shard})`}
                </text>
                <text x="395" y={sy + 14} fontSize="10" fontFamily="DM Sans, sans-serif" fill="#4A4640">
                  {isTarget ? `Active route for user_${selectedUser}` : 'Standby partition'}
                </text>
              </g>
            );
          })}

          <rect x="40" y="92" width="190" height="66" rx="12" fill="#23252A" stroke="#1D1B18" strokeWidth="1.6" />
          <text x="135" y="120" textAnchor="middle" fill="#FCFBF8" fontSize="12" fontFamily="JetBrains Mono, monospace" fontWeight="600">
            Query Router
          </text>
          <text x="135" y="139" textAnchor="middle" fill="#86C88C" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
            {stepIndex < 2 ? 'Writes → Primary' : `hash(${selectedUser}) → Shard ${targetShard}`}
          </text>
        </svg>
      </div>

      <div className="text-xs text-[#5A564F] dark:text-[#A8A49B] border-t border-[#1D1B18]/8 dark:border-white/10 pt-3 flex justify-between">
        <span>{stepIndex < 2 ? 'Mode: Primary + Async Read Replicas' : 'Mode: Horizontal Hash Sharding (3 nodes)'}</span>
        <span>Click any user ID to trace routing</span>
      </div>
    </div>
  );
};

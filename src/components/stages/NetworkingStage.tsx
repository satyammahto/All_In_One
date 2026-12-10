import React, { useMemo, useState } from 'react';
import { buildHttpPacketFlow, buildTcpHandshakeFlow } from '../../engine/simulations';
import { Lesson } from '../../types/course';
import { MovingPacket } from './MotionPrimitives';
import { NetworkingExtraStage } from './NetworkingExtraStage';

interface NetworkingStageProps {
  lesson: Lesson;
  stepIndex: number;
  isPaused: boolean;
}

export const NetworkingStage: React.FC<NetworkingStageProps> = ({
  lesson,
  stepIndex,
  isPaused,
}) => {
  const [viewMode, setViewMode] = useState<'network' | 'sequence'>('network');
  const [simulateDrop, setSimulateDrop] = useState(false);

  const packets = useMemo(() => {
    if (lesson.visualId === 'net-tcp') return buildTcpHandshakeFlow(simulateDrop);
    return buildHttpPacketFlow();
  }, [lesson.visualId, simulateDrop]);

  const animClass = isPaused ? 'animate-dash-paused' : '';

  if (
    lesson.visualId === 'net-tls' ||
    lesson.visualId === 'net-websocket' ||
    lesson.visualId === 'net-routing'
  ) {
    return <NetworkingExtraStage lesson={lesson} stepIndex={stepIndex} isPaused={isPaused} />;
  }

  if (lesson.visualId === 'net-dns') {
    const tiers = [
      { label: 'Client / OS', ip: '192.168.1.10', x: 75, y: 155, active: stepIndex >= 0 },
      { label: 'Recursive Resolver', ip: '8.8.8.8', x: 230, y: 155, active: stepIndex >= 0 },
      { label: 'Root Server (.)', ip: '198.41.0.4', x: 425, y: 55, active: stepIndex >= 1 },
      { label: '.com TLD Server', ip: '192.5.6.30', x: 425, y: 155, active: stepIndex >= 2 },
      { label: 'Authoritative NS', ip: '203.0.113.42', x: 425, y: 255, active: stepIndex >= 3 },
    ];

    const p0 = 'M 130 155 L 175 155';
    const p1 = 'M 285 138 L 365 65';
    const p2 = 'M 285 155 L 365 155';
    const p3 = 'M 285 172 L 365 245';
    const p3Back = 'M 365 245 L 285 172';

    return (
      <div className={`flex flex-col h-full justify-between gap-4 ${isPaused ? 'motion-paused' : ''}`}>
        <div className="flex items-center justify-between text-xs font-mono text-[#1445A8] dark:text-[#7FB0FF]">
          <span>LOOKUP: api.atlaslab.com (Type A)</span>
          <span>{stepIndex >= 3 ? 'RESOLVED: 203.0.113.42 · TTL 300s' : 'TRAVERSING HIERARCHY'}</span>
        </div>

        <div className="flex-1 flex items-center justify-center min-h-[290px]">
          <svg viewBox="0 0 580 310" className="w-full max-w-[580px] h-auto select-none">
            <line x1="130" y1="155" x2="175" y2="155" stroke="#1445A8" strokeWidth="2.2" strokeDasharray="5 5" className={`animate-dash-flow ${animClass}`} />
            <line x1="285" y1="138" x2="365" y2="65" stroke={stepIndex >= 1 ? '#1445A8' : '#1445A830'} strokeWidth="2.2" strokeDasharray="5 5" className={stepIndex >= 1 ? `animate-dash-flow ${animClass}` : ''} />
            <line x1="285" y1="155" x2="365" y2="155" stroke={stepIndex >= 2 ? '#1445A8' : '#1445A830'} strokeWidth="2.2" strokeDasharray="5 5" className={stepIndex >= 2 ? `animate-dash-flow ${animClass}` : ''} />
            <line x1="285" y1="172" x2="365" y2="245" stroke={stepIndex >= 3 ? '#0F766E' : '#1445A830'} strokeWidth="2.4" strokeDasharray="5 5" className={stepIndex >= 3 ? `animate-dash-flow ${animClass}` : ''} />

            <MovingPacket path={p0} color="#1445A8" durationSec={1.1} isPaused={isPaused} />
            {stepIndex === 1 && <MovingPacket path={p1} color="#1445A8" durationSec={1.2} isPaused={isPaused} />}
            {stepIndex === 2 && <MovingPacket path={p2} color="#1445A8" durationSec={1.2} isPaused={isPaused} />}
            {stepIndex >= 3 && (
              <>
                <MovingPacket path={p3} color="#0F766E" durationSec={1.25} isPaused={isPaused} />
                <MovingPacket path={p3Back} color="#0F766E" durationSec={1.25} beginSec={0.6} isPaused={isPaused} />
              </>
            )}

            {tiers.map((t, i) => (
              <g key={t.label} className="transition-opacity duration-300" opacity={t.active ? 1 : 0.35}>
                <rect
                  x={t.x - 62}
                  y={t.y - 26}
                  width={i >= 2 ? 152 : 124}
                  height="52"
                  rx="8"
                  fill={t.active ? '#F8FBFF' : '#F3F6FB'}
                  stroke="#1445A8"
                  strokeWidth={t.active ? 1.8 : 1.2}
                />
                <text x={t.x + (i >= 2 ? 14 : 0)} y={t.y - 4} textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="600" fill="#1445A8">
                  {t.label}
                </text>
                <text x={t.x + (i >= 2 ? 14 : 0)} y={t.y + 13} textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#475569">
                  {t.ip}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="text-xs font-mono text-[#1445A8] dark:text-[#7FB0FF] border-t border-[#1445A8]/15 pt-3 flex justify-between">
          <span>Order: Root (.) → .com TLD → atlaslab.com NS</span>
          <span>UDP Port 53</span>
        </div>
      </div>
    );
  }

  const clientToRouter = 'M 138 158 L 262 128';
  const routerToClient = 'M 262 128 L 138 158';
  const routerToDns = 'M 342 108 L 438 68';
  const dnsToRouter = 'M 438 68 L 342 108';
  const routerToServer = 'M 342 128 L 518 128';
  const serverToRouter = 'M 518 128 L 342 128';
  const dropHalfPath = 'M 342 128 L 430 128';

  return (
    <div className={`flex flex-col h-full justify-between gap-3 ${isPaused ? 'motion-paused' : ''}`}>
      {/* Blueprint Mode Switcher & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center p-0.5 bg-[#1445A8]/8 dark:bg-white/8 rounded-lg border border-[#1445A8]/20 dark:border-white/12">
          <button
            type="button"
            onClick={() => setViewMode('network')}
            className={`px-3 py-1 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'network'
                ? 'bg-[#1445A8] text-white'
                : 'text-[#1445A8] dark:text-[#93C5FD] hover:bg-[#1445A8]/10'
            }`}
          >
            Network
          </button>
          <button
            type="button"
            onClick={() => setViewMode('sequence')}
            className={`px-3 py-1 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'sequence'
                ? 'bg-[#1445A8] text-white'
                : 'text-[#1445A8] dark:text-[#93C5FD] hover:bg-[#1445A8]/10'
            }`}
          >
            Sequence
          </button>
        </div>

        {lesson.visualId === 'net-tcp' && (
          <button
            type="button"
            onClick={() => setSimulateDrop((v) => !v)}
            className={`px-3 py-1.5 text-xs font-mono rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              simulateDrop
                ? 'bg-[#D95D39] text-white border-[#D95D39]'
                : 'bg-white/85 dark:bg-[#23252C] text-[#1445A8] dark:text-[#93C5FD] border-[#1445A8]/30'
            }`}
          >
            Simulate Packet Drop: {simulateDrop ? 'ON' : 'OFF'}
          </button>
        )}
      </div>

      {/* Main Blueprint Stage with Live Moving Packets */}
      <div key={viewMode} className="animate-stage-in flex-1 flex items-center justify-center min-h-[210px]">
        {viewMode === 'network' ? (
          <svg
            viewBox="0 0 640 230"
            className="w-full max-w-[640px] h-auto select-none"
            role="img"
            aria-label="Blueprint isometric network topology"
          >
            <line
              x1="138"
              y1="158"
              x2="262"
              y2="128"
              stroke="#1445A8"
              strokeWidth="2"
              strokeDasharray="6 5"
              className={stepIndex >= 1 ? `animate-dash-flow ${animClass}` : ''}
            />
            {lesson.visualId === 'net-http' && (
              <line
                x1="342"
                y1="108"
                x2="438"
                y2="68"
                stroke={stepIndex === 1 ? '#1445A8' : '#1445A840'}
                strokeWidth={stepIndex === 1 ? 2.5 : 1.5}
                strokeDasharray="6 5"
                className={stepIndex === 1 ? `animate-dash-flow ${animClass}` : ''}
              />
            )}
            <line
              x1="342"
              y1="128"
              x2="518"
              y2="128"
              stroke={stepIndex >= 2 ? (simulateDrop && stepIndex >= 4 ? '#D95D39' : '#1445A8') : '#1445A835'}
              strokeWidth={stepIndex >= 2 ? 2.5 : 1.5}
              strokeDasharray="6 5"
              className={stepIndex >= 2 ? `animate-dash-flow ${animClass}` : ''}
            />

            {/* Animated packets synchronized with the current protocol step */}
            {stepIndex >= 1 && (
              <MovingPacket path={clientToRouter} color="#1445A8" durationSec={1.2} isPaused={isPaused} />
            )}
            {lesson.visualId === 'net-http' && stepIndex === 1 && (
              <>
                <MovingPacket path={routerToDns} color="#0284C7" durationSec={1.1} isPaused={isPaused} />
                <MovingPacket path={dnsToRouter} color="#0284C7" durationSec={1.1} beginSec={0.55} isPaused={isPaused} />
              </>
            )}
            {stepIndex >= 2 && !(lesson.visualId === 'net-tcp' && simulateDrop && stepIndex >= 4) && (
              <>
                <MovingPacket
                  path={routerToServer}
                  color={stepIndex >= 3 ? '#D97706' : '#059669'}
                  durationSec={1.25}
                  isPaused={isPaused}
                />
                <MovingPacket
                  path={serverToRouter}
                  color={stepIndex >= 4 ? '#7C3AED' : '#059669'}
                  durationSec={1.25}
                  beginSec={0.62}
                  isPaused={isPaused}
                />
                {stepIndex >= 4 && (
                  <MovingPacket path={routerToClient} color="#7C3AED" durationSec={1.25} beginSec={0.85} isPaused={isPaused} />
                )}
              </>
            )}
            {lesson.visualId === 'net-tcp' && simulateDrop && stepIndex >= 4 && (
              <>
                <MovingPacket path={dropHalfPath} color="#D95D39" durationSec={1.1} isPaused={isPaused} />
                <g transform="translate(430, 108)">
                  <rect x="-38" y="-12" width="76" height="20" rx="5" fill="#FEE2E2" stroke="#D95D39" strokeWidth="1.2" />
                  <text x="0" y="2" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#B91C1C">
                    × DROPPED
                  </text>
                </g>
                <MovingPacket path={routerToServer} color="#059669" durationSec={1.8} beginSec={0.8} isPaused={isPaused} />
              </>
            )}

            {/* Client Laptop */}
            <g transform="translate(88, 162)">
              <polygon points="-38,6 8,-14 44,6 -2,26" fill="#EFF5FF" stroke="#1445A8" strokeWidth="1.8" />
              <polygon points="-32,-2 6,-18 14,-50 -24,-34" fill="#FFFFFF" stroke="#1445A8" strokeWidth="1.8" />
              <text x="0" y="46" textAnchor="middle" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="600" fill="#1445A8">
                Client
              </text>
              <text x="0" y="60" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#475569">
                192.168.1.10
              </text>
            </g>

            {/* Isometric Router */}
            <g transform="translate(302, 122)">
              <polygon points="0,-20 38,0 0,20 -38,0" fill="#EFF5FF" stroke="#1445A8" strokeWidth="1.8" />
              <polygon points="-38,0 0,20 0,36 -38,16" fill="#DCE8FA" stroke="#1445A8" strokeWidth="1.8" />
              <polygon points="0,20 38,0 38,16 0,36" fill="#FFFFFF" stroke="#1445A8" strokeWidth="1.8" />
              <line x1="16" y1="-8" x2="16" y2="-38" stroke="#1445A8" strokeWidth="2" />
              <circle cx="16" cy="-40" r="3" fill="#1445A8" />
              <text x="0" y="54" textAnchor="middle" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="600" fill="#1445A8">
                Router
              </text>
              <text x="0" y="68" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#475569">
                192.168.1.1
              </text>
            </g>

            {/* DNS Resolver */}
            {lesson.visualId === 'net-http' && (
              <g transform="translate(465, 58)" className="transition-opacity duration-300" opacity={stepIndex >= 1 ? 1 : 0.45}>
                {stepIndex === 1 && (
                  <circle cx="0" cy="8" r="28" fill="none" stroke="#0284C7" strokeWidth="1.8" className="animate-node-pulse" />
                )}
                <polygon points="0,-16 30,0 0,16 -30,0" fill="#EFF5FF" stroke="#1445A8" strokeWidth="1.7" />
                <polygon points="-30,0 0,16 0,34 -30,18" fill="#C4DAFA" stroke="#1445A8" strokeWidth="1.7" />
                <polygon points="0,16 30,0 30,18 0,34" fill="#FFFFFF" stroke="#1445A8" strokeWidth="1.7" />
                <text x="0" y="-23" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="600" fill="#1445A8">
                  DNS 8.8.8.8
                </text>
              </g>
            )}

            {/* Web Server */}
            <g transform="translate(562, 128)" className="transition-opacity duration-300" opacity={stepIndex >= 2 ? 1 : 0.5}>
              {stepIndex >= 2 && (
                <circle cx="0" cy="18" r="34" fill="none" stroke="#1445A8" strokeWidth="1.8" className="animate-node-pulse" />
              )}
              <polygon points="0,-20 34,0 0,20 -34,0" fill="#EFF5FF" stroke="#1445A8" strokeWidth="1.8" />
              <polygon points="-34,0 0,20 0,58 -34,38" fill="#1445A8" stroke="#1445A8" strokeWidth="1.8" />
              <polygon points="0,20 34,0 34,38 0,58" fill="#FFFFFF" stroke="#1445A8" strokeWidth="1.8" />
              <text x="0" y="76" textAnchor="middle" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="600" fill="#1445A8">
                Web Server
              </text>
              <text x="0" y="90" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#475569">
                203.0.113.10
              </text>
            </g>
          </svg>
        ) : (
          <svg viewBox="0 0 600 220" className="w-full max-w-[600px] h-auto select-none font-mono">
            {[
              { label: 'Client', x: 110 },
              { label: 'DNS 8.8.8.8', x: 300 },
              { label: 'Server', x: 490 },
            ].map((col) => (
              <g key={col.label}>
                <rect x={col.x - 52} y="8" width="104" height="28" rx="6" fill="#EFF5FF" stroke="#1445A8" strokeWidth="1.5" />
                <text x={col.x} y="26" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1445A8">
                  {col.label}
                </text>
                <line x1={col.x} y1="36" x2={col.x} y2="210" stroke="#1445A855" strokeDasharray="4 4" />
              </g>
            ))}

            {packets.slice(0, 5).map((pkt, idx) => {
              const y = 62 + idx * 32;
              const fromClient = pkt.source === '192.168.1.10';
              const isDns = pkt.protocol === 'DNS';
              const x1 = fromClient ? 110 : isDns ? 300 : 490;
              const x2 = fromClient ? (isDns ? 300 : 490) : 110;
              const isActive = pkt.stepIndex <= stepIndex;
              const isCurrent = pkt.stepIndex === stepIndex;
              const seqPath = `M ${x1} ${y} L ${x2} ${y}`;
              return (
                <g key={pkt.no} className="transition-opacity duration-300" opacity={isActive ? 1 : 0.25}>
                  <line
                    x1={x1}
                    y1={y}
                    x2={x2}
                    y2={y}
                    stroke={pkt.dropped ? '#D95D39' : '#1445A8'}
                    strokeWidth={isCurrent ? 2.4 : 1.8}
                  />
                  <circle cx={x2} cy={y} r="3.5" fill={pkt.dropped ? '#D95D39' : '#1445A8'} />
                  {isCurrent && (
                    <MovingPacket
                      path={seqPath}
                      color={pkt.dropped ? '#D95D39' : '#1445A8'}
                      durationSec={1.2}
                      radius={4}
                      isPaused={isPaused}
                    />
                  )}
                  <text
                    x={(x1 + x2) / 2}
                    y={y - 6}
                    textAnchor="middle"
                    fontSize="9.5"
                    fill={pkt.dropped ? '#D95D39' : '#1445A8'}
                  >
                    #{pkt.no} {pkt.protocol}: {pkt.info.slice(0, 32)}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>

      {/* Live Packet Flow Capture Table */}
      <div className="bg-white/90 dark:bg-[#191B22] border border-[#1445A8]/20 dark:border-white/12 rounded-xl overflow-hidden">
        <div className="px-3 py-2 border-b border-[#1445A8]/12 dark:border-white/10 flex items-center justify-between text-[11px] font-mono text-[#1445A8] dark:text-[#93C5FD]">
          <span className="font-semibold">Packet Flow Capture</span>
          <span>Step {stepIndex + 1} active frames highlighted</span>
        </div>
        <div className="overflow-x-auto max-h-[152px] overflow-y-auto">
          <table className="w-full text-left font-mono text-[11px] tabular-nums">
            <thead className="bg-[#1445A8]/5 dark:bg-white/5 text-[#475569] dark:text-[#9CA3AF] sticky top-0">
              <tr>
                <th className="py-1.5 px-2.5">No.</th>
                <th className="py-1.5 px-2">Time</th>
                <th className="py-1.5 px-2">Source</th>
                <th className="py-1.5 px-2">Destination</th>
                <th className="py-1.5 px-2">Proto</th>
                <th className="py-1.5 px-2">Info</th>
                <th className="py-1.5 px-2.5 text-right">Size</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1445A8]/10 dark:divide-white/8">
              {packets.map((pkt) => {
                const isCurrent = pkt.stepIndex === stepIndex;
                const isPast = pkt.stepIndex <= stepIndex;
                return (
                  <tr
                    key={pkt.no}
                    className={`transition-all duration-300 ${
                      pkt.dropped && isPast
                        ? 'bg-[#D95D39]/12 text-[#B84423] dark:text-[#FCA5A5]'
                        : isCurrent
                        ? 'bg-[#1445A8]/12 dark:bg-[#3B82F6]/22 font-medium text-[#0F2F76] dark:text-[#DBEAFE]'
                        : isPast
                        ? 'text-[#1D1B18] dark:text-[#E2E8F0]'
                        : 'opacity-35 text-[#64748B]'
                    }`}
                  >
                    <td className="py-1.5 px-2.5">{pkt.no}</td>
                    <td className="py-1.5 px-2">{pkt.timeSec}</td>
                    <td className="py-1.5 px-2">{pkt.source}</td>
                    <td className="py-1.5 px-2">{pkt.destination}</td>
                    <td className="py-1.5 px-2 font-semibold">{pkt.protocol}</td>
                    <td className="py-1.5 px-2 truncate max-w-[210px]">{pkt.info}</td>
                    <td className="py-1.5 px-2.5 text-right">{pkt.sizeBytes}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

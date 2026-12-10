import React, { useMemo, useState } from 'react';
import {
  buildTlsPacketFlow,
  buildWebSocketComparison,
} from '../../engine/simulationsExtra';
import { Lesson } from '../../types/course';
import { MovingPacket } from './MotionPrimitives';

interface NetworkingExtraStageProps {
  lesson: Lesson;
  stepIndex: number;
  isPaused: boolean;
}

export const NetworkingExtraStage: React.FC<NetworkingExtraStageProps> = ({
  lesson,
  stepIndex,
  isPaused,
}) => {
  const [wsModeOverride, setWsModeOverride] = useState<'polling' | 'websocket' | null>(null);
  const [activeDevice, setActiveDevice] = useState<'laptop' | 'phone'>('laptop');

  const tlsPackets = useMemo(() => buildTlsPacketFlow(), []);
  const wsMode = wsModeOverride ?? (stepIndex >= 1 ? 'websocket' : 'polling');
  const wsData = useMemo(() => buildWebSocketComparison(wsMode), [wsMode]);

  if (lesson.visualId === 'net-tls') {
    const pClientHello = 'M 140 105 L 460 105';
    const pServerHello = 'M 460 135 L 140 135';
    const visiblePackets = tlsPackets.filter((p) => p.stepIndex <= stepIndex);
    const isTunnelActive = stepIndex >= 3;

    return (
      <div className={`flex flex-col h-full justify-between gap-3 ${isPaused ? 'motion-paused' : ''}`}>
        <div className="flex items-center justify-between text-xs font-mono text-[#1445A8] dark:text-[#7FB0FF]">
          <span>TLS 1.3 HANDSHAKE · PORT 443</span>
          <span>{isTunnelActive ? 'ENCRYPTED TUNNEL READY (1-RTT)' : 'NEGOTIATING SESSION KEYS'}</span>
        </div>

        <div className="flex items-center justify-center">
          <svg viewBox="0 0 600 185" className="w-full max-w-[600px] h-auto select-none">
            {/* Client -> Server */}
            <path
              d={pClientHello}
              fill="none"
              stroke={isTunnelActive ? '#0F766E' : '#1445A8'}
              strokeWidth={isTunnelActive ? 3 : 2.2}
              strokeDasharray="6 5"
              className="animate-dash-flow"
            />
            {stepIndex >= 1 && (
              <MovingPacket
                path={pClientHello}
                color={isTunnelActive ? '#0F766E' : '#1445A8'}
                durationSec={1.3}
                isPaused={isPaused}
              />
            )}

            {/* Server -> Client */}
            <path
              d={pServerHello}
              fill="none"
              stroke={stepIndex >= 2 ? (isTunnelActive ? '#0F766E' : '#5B46A8') : '#1445A825'}
              strokeWidth={isTunnelActive ? 3 : 2.2}
              strokeDasharray="6 5"
              className={stepIndex >= 2 ? 'animate-dash-flow' : ''}
            />
            {stepIndex >= 2 && (
              <MovingPacket
                path={pServerHello}
                color={isTunnelActive ? '#0F766E' : '#5B46A8'}
                durationSec={1.3}
                beginSec={0.5}
                isPaused={isPaused}
              />
            )}

            {/* Center Handshake Label */}
            <g transform="translate(200, 26)">
              <rect width="200" height="34" rx="8" fill={isTunnelActive ? '#ECFDF5' : '#EFF6FF'} stroke={isTunnelActive ? '#0F766E' : '#1445A8'} strokeWidth="1.4" />
              <text x="100" y="21" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill={isTunnelActive ? '#0F766E' : '#1445A8'}>
                {stepIndex === 0
                  ? 'TCP Connected (Plain)'
                  : stepIndex === 1
                  ? 'ClientHello + X25519 Key'
                  : stepIndex === 2
                  ? 'Cert Verified + Keys Derived'
                  : 'AES-256-GCM App Tunnel'}
              </text>
            </g>

            {/* Browser Node */}
            <rect x="26" y="80" width="114" height="74" rx="10" fill="#F8FBFF" stroke="#1445A8" strokeWidth="1.8" />
            <text x="83" y="112" textAnchor="middle" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1445A8">
              Browser
            </text>
            <text x="83" y="130" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#475569">
              CA Trust Store
            </text>

            {/* HTTPS Server Node */}
            <rect x="460" y="80" width="114" height="74" rx="10" fill="#F8FBFF" stroke="#1445A8" strokeWidth="1.8" />
            <text x="517" y="112" textAnchor="middle" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1445A8">
              HTTPS Server
            </text>
            <text x="517" y="130" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#475569">
              X.509 Cert
            </text>
          </svg>
        </div>

        {/* Live Packet Capture Table */}
        <div className="bg-white/90 dark:bg-[#191C24] border border-[#1445A8]/20 rounded-xl overflow-hidden text-[11px] font-mono">
          <div className="grid grid-cols-[34px_56px_54px_1fr_54px] px-2.5 py-1.5 bg-[#1445A8]/8 text-[#1445A8] dark:text-[#7FB0FF] font-semibold">
            <span>#</span>
            <span>Time</span>
            <span>Proto</span>
            <span>Info</span>
            <span className="text-right">Size</span>
          </div>
          <div className="divide-y divide-[#1445A8]/10 max-h-[135px] overflow-y-auto">
            {visiblePackets.map((pkt, i) => (
              <div
                key={pkt.no}
                className="animate-row-in grid grid-cols-[34px_56px_54px_1fr_54px] px-2.5 py-1.5 items-center"
                style={{ animationDelay: `${i * 45}ms` }}
              >
                <span className="opacity-65">{pkt.no}</span>
                <span className="opacity-75">{pkt.timeSec}</span>
                <span className="font-semibold text-[#1445A8] dark:text-[#7FB0FF]">{pkt.protocol}</span>
                <span className="truncate pr-2">{pkt.info}</span>
                <span className="text-right opacity-75">{pkt.sizeBytes}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (lesson.visualId === 'net-websocket') {
    return (
      <div className={`flex flex-col h-full justify-between gap-4 ${isPaused ? 'motion-paused' : ''}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setWsModeOverride('polling')}
              className={`px-3 py-1.5 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                wsMode === 'polling'
                  ? 'bg-[#D95D39] text-white border-[#D95D39]'
                  : 'bg-white/85 dark:bg-[#23252C] border-[#1D1B18]/15 dark:border-white/15'
              }`}
            >
              HTTP Polling
            </button>
            <button
              type="button"
              onClick={() => setWsModeOverride('websocket')}
              className={`px-3 py-1.5 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                wsMode === 'websocket'
                  ? 'bg-[#1445A8] text-white border-[#1445A8]'
                  : 'bg-white/85 dark:bg-[#23252C] border-[#1D1B18]/15 dark:border-white/15'
              }`}
            >
              WebSocket (Full-Duplex)
            </button>
          </div>
          <span className="text-xs font-mono text-[#1445A8] dark:text-[#7FB0FF]">
            {wsData.latencyLabel} · {wsData.totalHeaderBytes} B headers
          </span>
        </div>

        <div className="flex-1 flex flex-col justify-center gap-3">
          <svg viewBox="0 0 600 118" className="w-full max-w-[600px] mx-auto h-auto select-none">
            <rect x="24" y="28" width="110" height="60" rx="10" fill="#F8FBFF" stroke="#1445A8" strokeWidth="1.6" />
            <text x="79" y="62" textAnchor="middle" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1445A8">
              Chat Client
            </text>

            <rect x="466" y="28" width="110" height="60" rx="10" fill="#F8FBFF" stroke="#1445A8" strokeWidth="1.6" />
            <text x="521" y="62" textAnchor="middle" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1445A8">
              Live Server
            </text>

            {/* Full-duplex persistent lanes */}
            <path d="M 134 48 L 466 48" fill="none" stroke={wsMode === 'websocket' ? '#1445A8' : '#D95D39'} strokeWidth="2.4" strokeDasharray="6 5" className="animate-dash-flow" />
            <path d="M 466 70 L 134 70" fill="none" stroke={wsMode === 'websocket' ? '#0F766E' : '#D95D39'} strokeWidth="2.4" strokeDasharray="6 5" className="animate-dash-flow" />

            <MovingPacket path="M 134 48 L 466 48" color={wsMode === 'websocket' ? '#1445A8' : '#D95D39'} durationSec={wsMode === 'websocket' ? 1.0 : 1.9} isPaused={isPaused} />
            <MovingPacket path="M 466 70 L 134 70" color={wsMode === 'websocket' ? '#0F766E' : '#D95D39'} durationSec={wsMode === 'websocket' ? 1.0 : 1.9} beginSec={0.45} isPaused={isPaused} />
          </svg>

          <div className="space-y-1.5 font-mono text-xs">
            {wsData.frames.map((frame, i) => (
              <div
                key={`${wsMode}-${frame.id}`}
                className="animate-row-in flex items-center justify-between px-3 py-1.5 rounded-lg bg-white/90 dark:bg-[#1E2027] border border-[#1445A8]/15"
                style={{ animationDelay: `${i * 55}ms` }}
              >
                <span className="truncate">
                  <strong className={frame.direction === 'client-to-server' ? 'text-[#1445A8] dark:text-[#7FB0FF]' : 'text-[#0F766E] dark:text-[#5EEAD4]'}>
                    {frame.direction === 'client-to-server' ? 'C → S' : 'S → C'}
                  </strong>{' '}
                  {frame.label}
                </span>
                <span className="text-[11px] opacity-70 shrink-0 ml-2">+{frame.overheadBytes} B</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // NAT, Subnets & IP Routing
  const lanIp = activeDevice === 'laptop' ? '192.168.1.10:51422' : '192.168.1.14:53901';
  const natPort = activeDevice === 'laptop' ? '203.0.113.5:41022' : '203.0.113.5:41023';
  const pLan = activeDevice === 'laptop' ? 'M 140 65 L 252 108' : 'M 140 165 L 252 122';
  const pWan = 'M 366 115 L 474 115';

  return (
    <div className={`flex flex-col h-full justify-between gap-3 ${isPaused ? 'motion-paused' : ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveDevice('laptop')}
            className={`px-3 py-1.5 text-xs font-mono rounded-md border cursor-pointer ${
              activeDevice === 'laptop' ? 'bg-[#1445A8] text-white border-[#1445A8]' : 'bg-white/85 dark:bg-[#23252C] border-[#1D1B18]/15 dark:border-white/15'
            }`}
          >
            Laptop (192.168.1.10)
          </button>
          <button
            type="button"
            onClick={() => setActiveDevice('phone')}
            className={`px-3 py-1.5 text-xs font-mono rounded-md border cursor-pointer ${
              activeDevice === 'phone' ? 'bg-[#1445A8] text-white border-[#1445A8]' : 'bg-white/85 dark:bg-[#23252C] border-[#1D1B18]/15 dark:border-white/15'
            }`}
          >
            Phone (192.168.1.14)
          </button>
        </div>
        <span className="text-xs font-mono text-[#1445A8] dark:text-[#7FB0FF]">
          Public IP: 203.0.113.5
        </span>
      </div>

      <div className="flex-1 flex items-center justify-center min-h-[205px]">
        <svg viewBox="0 0 600 220" className="w-full max-w-[600px] h-auto select-none">
          {/* Private Subnet Dashed Box */}
          <rect x="14" y="18" width="144" height="186" rx="12" fill="#1445A808" stroke="#1445A8" strokeOpacity="0.3" strokeDasharray="5 4" />
          <text x="86" y="34" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#1445A8">
            Private LAN (192.168.1.0/24)
          </text>

          {/* Wires */}
          <path d={pLan} fill="none" stroke="#1445A8" strokeWidth="2.3" strokeDasharray="6 4" className="animate-dash-flow" />
          <path d={pWan} fill="none" stroke="#0F766E" strokeWidth="2.5" strokeDasharray="6 4" className="animate-dash-flow" />
          <MovingPacket path={pLan} color="#1445A8" durationSec={1.1} isPaused={isPaused} />
          <MovingPacket path={pWan} color="#0F766E" durationSec={1.1} beginSec={0.4} isPaused={isPaused} />

          {/* Devices */}
          <rect x="28" y="46" width="112" height="44" rx="8" fill={activeDevice === 'laptop' ? '#EFF6FF' : '#FCFBF8'} stroke="#1445A8" strokeWidth={activeDevice === 'laptop' ? 2 : 1.2} />
          <text x="84" y="65" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1445A8">Laptop</text>
          <text x="84" y="81" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#475569">.10 :51422</text>

          <rect x="28" y="142" width="112" height="44" rx="8" fill={activeDevice === 'phone' ? '#EFF6FF' : '#FCFBF8'} stroke="#1445A8" strokeWidth={activeDevice === 'phone' ? 2 : 1.2} />
          <text x="84" y="161" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#1445A8">Phone</text>
          <text x="84" y="177" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#475569">.14 :53901</text>

          {/* Home NAT Router */}
          <rect x="252" y="76" width="114" height="78" rx="10" fill="#1445A8" />
          <text x="309" y="106" textAnchor="middle" fontSize="11.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#FFFFFF">
            NAT Router
          </text>
          <text x="309" y="124" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#DBEAFE">
            Rewrites Src IP
          </text>
          <text x="309" y="140" textAnchor="middle" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="#93C5FD">
            203.0.113.5
          </text>

          {/* Internet Server */}
          <rect x="474" y="84" width="108" height="62" rx="10" fill="#F8FBFF" stroke="#0F766E" strokeWidth="1.8" />
          <text x="528" y="111" textAnchor="middle" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#0F766E">
            Web Server
          </text>
          <text x="528" y="128" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#475569">
            93.184.216.34
          </text>
        </svg>
      </div>

      {/* NAT Translation Table */}
      <div className="bg-white/90 dark:bg-[#191C24] border border-[#1445A8]/20 rounded-xl px-3 py-2 text-xs font-mono flex flex-wrap items-center justify-between gap-2">
        <span>
          NAT Entry: <strong>{lanIp}</strong> → <strong className="text-[#0F766E] dark:text-[#5EEAD4]">{natPort}</strong>
        </span>
        <span className="text-[11px] opacity-75">Saves billions of IPv4 addresses</span>
      </div>
    </div>
  );
};

import React from 'react';

interface MovingPacketProps {
  path: string;
  color: string;
  durationSec?: number;
  beginSec?: number;
  radius?: number;
  isPaused?: boolean;
  label?: string;
}

/**
 * Renders a crisp glowing packet dot gliding smoothly along an SVG path via native SMIL animateMotion.
 * Automatically stops cleanly when `isPaused` is true.
 */
export const MovingPacket: React.FC<MovingPacketProps> = ({
  path,
  color,
  durationSec = 1.6,
  beginSec = 0,
  radius = 5,
  isPaused = false,
}) => {
  if (isPaused) {
    return null;
  }

  // Convert positive stagger into a negative phase offset so packets begin
  // smoothly distributed along the path from frame 0 and never sit at (0, 0).
  const phaseOffset =
    beginSec > 0 ? -((durationSec - (beginSec % durationSec)) % durationSec) : beginSec;
  const beginAttr = `${phaseOffset.toFixed(3)}s`;

  return (
    <g>
      <circle r={radius * 1.9} fill={color} opacity="0.24" />
      <circle r={radius} fill={color} stroke="#FCFBF8" strokeWidth="1.5" />
      <animateMotion
        dur={`${durationSec}s`}
        begin={beginAttr}
        repeatCount="indefinite"
        path={path}
        keyPoints="0;1"
        keyTimes="0;1"
        calcMode="spline"
        keySplines="0.4 0 0.2 1"
      />
    </g>
  );
};

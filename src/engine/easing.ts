// Pure easing and interpolation helpers for smooth 60fps visual transitions

export function easeOutExpo(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped === 1 ? 1 : 1 - Math.pow(2, -10 * clamped);
}

export function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

export function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

export function interpolateRecord<T extends Record<string, number>>(
  from: T,
  to: T,
  progress: number
): T {
  const eased = easeOutCubic(progress);
  const out = {} as T;
  for (const key of Object.keys(to) as (keyof T)[]) {
    const startVal = typeof from[key] === 'number' ? from[key] : to[key];
    out[key] = lerp(startVal, to[key], eased) as T[keyof T];
  }
  return out;
}

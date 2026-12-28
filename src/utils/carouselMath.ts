export interface SlideTransform {
  translateXPercent: number;
  translateYPercent: number;
  scale: number;
  opacity: number;
  rotateYDeg: number;
  zIndex: number;
  blurPx: number;
  isVisible: boolean;
}

/**
 * Computes GPU-composited continuous scale-and-slide transform for a carousel slide
 * given its signed distance `offset = slideIndex - continuousPosition`.
 *
 * When moving to the next slide (offset goes 0 -> -1):
 * - Outgoing slide scales down smoothly as it drifts left and loses prominence.
 * - Incoming slide (offset goes +1 -> 0) enters smaller from right and scales up smoothly.
 * Reverses symmetrically when moving previous.
 */
export function computeSlideTransform(
  offset: number,
  options?: {
    spacingPercent?: number;
    minScale?: number;
    reducedMotion?: boolean;
  }
): SlideTransform {
  const spacing = options?.spacingPercent ?? 78;
  const minScale = options?.minScale ?? 0.78;
  const reducedMotion = options?.reducedMotion ?? false;
  const absOffset = Math.abs(offset);

  // Hide slides far off-screen to avoid unnecessary GPU work
  if (absOffset > 2.6) {
    return {
      translateXPercent: Math.sign(offset) * spacing * 2.6,
      translateYPercent: 0,
      scale: minScale * 0.9,
      opacity: 0,
      rotateYDeg: 0,
      zIndex: 1,
      blurPx: 0,
      isVisible: false,
    };
  }

  // Smooth ease factor for scale drop-off (cubic falloff feels organic and physical)
  const clamped = Math.min(absOffset, 1.5);
  const falloff = 1 - Math.pow(Math.min(absOffset / 1.15, 1), 1.35);
  const scale = reducedMotion
    ? 1
    : Number((minScale + (1 - minScale) * falloff).toFixed(4));

  // Progressive horizontal spacing compresses slightly beyond +/-1 so adjacent edges peek nicely
  const compressed =
    absOffset <= 1
      ? offset * spacing
      : Math.sign(offset) * (spacing + (absOffset - 1) * (spacing * 0.72));

  // Subtle vertical arc for floating physical feel
  const translateYPercent = reducedMotion
    ? 0
    : Number((Math.min(absOffset, 1.4) * 2.2).toFixed(3));

  // Opacity drops smoothly as slides leave center
  const opacity =
    absOffset <= 0.1
      ? 1
      : absOffset <= 1
        ? Number((1 - absOffset * 0.42).toFixed(4))
        : Number(Math.max(0, 0.58 - (absOffset - 1) * 0.55).toFixed(4));

  // Gentle 3D tilt facing inward toward the viewer
  const rotateYDeg = reducedMotion
    ? 0
    : Number(Math.max(-14, Math.min(14, -offset * 9)).toFixed(2));

  // Priority stacking keeps center hero slide above neighbors
  const zIndex = Math.max(1, Math.round(30 - clamped * 12));

  // Subtle softening only on outer receding edges
  const blurPx =
    reducedMotion || absOffset < 0.25
      ? 0
      : Number(Math.min(2.2, (absOffset - 0.25) * 1.4).toFixed(2));

  return {
    translateXPercent: Number(compressed.toFixed(3)),
    translateYPercent,
    scale,
    opacity,
    rotateYDeg,
    zIndex,
    blurPx,
    isVisible: opacity > 0.01,
  };
}

/**
 * Applies smooth rubber-band resistance when dragging past first or last slide.
 */
export function applyRubberBand(
  value: number,
  min: number,
  max: number,
  resistance = 0.28
): number {
  if (value < min) {
    return min - (min - value) * resistance;
  }
  if (value > max) {
    return max + (value - max) * resistance;
  }
  return value;
}

/**
 * Resolves the target slide index after a drag/swipe release using both position
 * and flick velocity so quick short swipes advance smoothly.
 */
export function resolveSwipeTarget(
  currentPosition: number,
  velocitySlidesPerSec: number,
  maxIndex: number,
  startIndex: number
): number {
  const clampedMax = Math.max(0, maxIndex);
  let target = Math.round(currentPosition);

  // Flick momentum override
  if (Math.abs(velocitySlidesPerSec) > 0.45) {
    if (velocitySlidesPerSec > 0) {
      target = Math.min(clampedMax, Math.floor(currentPosition) + 1);
      if (target === startIndex && currentPosition > startIndex + 0.04) {
        target = Math.min(clampedMax, startIndex + 1);
      }
    } else {
      target = Math.max(0, Math.ceil(currentPosition) - 1);
      if (target === startIndex && currentPosition < startIndex - 0.04) {
        target = Math.max(0, startIndex - 1);
      }
    }
  }

  return Math.max(0, Math.min(clampedMax, target));
}

/**
 * Advances a single damped spring step.
 */
export function stepSpring(
  position: number,
  velocity: number,
  target: number,
  dtSeconds: number,
  stiffness = 190,
  damping = 24
): { position: number; velocity: number; settled: boolean } {
  const dt = Math.min(dtSeconds, 0.032);
  const displacement = position - target;
  const springForce = -stiffness * displacement;
  const dampingForce = -damping * velocity;
  const accel = springForce + dampingForce;

  const nextVelocity = velocity + accel * dt;
  const nextPosition = position + nextVelocity * dt;

  const settled =
    Math.abs(nextPosition - target) < 0.0012 && Math.abs(nextVelocity) < 0.008;

  if (settled) {
    return { position: target, velocity: 0, settled: true };
  }
  return { position: nextPosition, velocity: nextVelocity, settled: false };
}

/**
 * Computes shortest circular delta only if wrap-around is desired; otherwise clamped.
 */
export function clampSlideIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return Math.max(0, Math.min(count - 1, index));
}

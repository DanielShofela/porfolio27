import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyRubberBand,
  clampSlideIndex,
  computeSlideTransform,
  resolveSwipeTarget,
  stepSpring,
} from './carouselMath';

test('computeSlideTransform makes active slide dominant and scales/dims side slides symmetrically', () => {
  const center = computeSlideTransform(0);
  const right = computeSlideTransform(1);
  const left = computeSlideTransform(-1);

  assert.equal(center.scale, 1);
  assert.equal(center.opacity, 1);
  assert.equal(center.translateXPercent, 0);
  assert.ok(center.zIndex > right.zIndex);

  assert.ok(right.scale < center.scale);
  assert.ok(right.translateXPercent > 0);
  assert.ok(right.opacity < 1 && right.opacity > 0.4);

  assert.equal(left.scale, right.scale);
  assert.equal(left.opacity, right.opacity);
  assert.equal(left.translateXPercent, -right.translateXPercent);
  assert.equal(left.rotateYDeg, -right.rotateYDeg);
});

test('computeSlideTransform interpolates smoothly mid-transition (scale down left, scale up right)', () => {
  const outgoing = computeSlideTransform(-0.5);
  const incoming = computeSlideTransform(0.5);

  assert.ok(outgoing.scale < 1 && outgoing.scale > 0.78);
  assert.ok(incoming.scale < 1 && incoming.scale > 0.78);
  assert.ok(outgoing.translateXPercent < 0);
  assert.ok(incoming.translateXPercent > 0);
  assert.equal(outgoing.scale, incoming.scale);
});

test('computeSlideTransform respects reduced motion', () => {
  const side = computeSlideTransform(1, { reducedMotion: true });
  assert.equal(side.scale, 1);
  assert.equal(side.rotateYDeg, 0);
  assert.equal(side.blurPx, 0);
  assert.equal(side.translateYPercent, 0);
});

test('applyRubberBand applies elastic resistance past edges', () => {
  assert.equal(applyRubberBand(1.5, 0, 3), 1.5);
  const pastLeft = applyRubberBand(-1, 0, 3, 0.25);
  assert.equal(pastLeft, -0.25);
  const pastRight = applyRubberBand(4, 0, 3, 0.25);
  assert.equal(pastRight, 3.25);
});

test('resolveSwipeTarget honors flick velocity and clamps bounds', () => {
  // Short fast swipe right -> advances to index 1
  assert.equal(resolveSwipeTarget(0.15, 1.2, 4, 0), 1);
  // Short fast swipe left -> goes back to index 1 from 2
  assert.equal(resolveSwipeTarget(1.85, -1.2, 4, 2), 1);
  // Slow drag past halfway advances
  assert.equal(resolveSwipeTarget(1.6, 0.05, 4, 1), 2);
  // Never goes below 0 or above max
  assert.equal(resolveSwipeTarget(-0.5, -2, 4, 0), 0);
  assert.equal(resolveSwipeTarget(4.5, 2, 4, 4), 4);
});

test('stepSpring converges smoothly toward target', () => {
  let pos = 0;
  let vel = 0;
  let settled = false;
  for (let i = 0; i < 120; i++) {
    const next = stepSpring(pos, vel, 1, 0.016);
    pos = next.position;
    vel = next.velocity;
    settled = next.settled;
    if (settled) break;
  }
  assert.equal(settled, true);
  assert.equal(pos, 1);
  assert.equal(vel, 0);
});

test('clampSlideIndex stays within valid bounds', () => {
  assert.equal(clampSlideIndex(-2, 5), 0);
  assert.equal(clampSlideIndex(9, 5), 4);
  assert.equal(clampSlideIndex(2, 5), 2);
  assert.equal(clampSlideIndex(2, 0), 0);
});

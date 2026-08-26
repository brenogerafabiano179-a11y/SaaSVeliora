/**
 * DIMENSION 04 — conceptual "physics" layer.
 *
 * Nothing here is a physically accurate simulation of general relativity.
 * It is a small set of deterministic functions used to drive shader
 * uniforms and vertex displacement so the whole experience reacts to a
 * single coherent "spacetime" model instead of ad-hoc per-scene noise.
 *
 * Each export is labelled with how grounded it is:
 *
 *   [REAL MATH]        — the mathematics itself is correct (4D rotation,
 *                         projection, interpolation) even though what it's
 *                         used to draw is an artistic choice.
 *   [APPROXIMATION]     — loosely inspired by a real GR concept (gravitational
 *                         time dilation, light bending near a mass) reduced
 *                         to a simple closed-form curve that "reads" right
 *                         visually, not a solution of Einstein's equations.
 *   [ARTISTIC LICENSE]  — has no physical basis; chosen because it looks and
 *                         feels like the concept it represents.
 */

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/**
 * curvature(x, y, z) — [APPROXIMATION]
 *
 * Real general relativity describes spacetime curvature with the Einstein
 * field equations (a tensor equation relating curvature to mass-energy).
 * Solving that is far outside the scope of a real-time shader.
 *
 * Instead we approximate the *qualitative* behaviour everyone associates
 * with gravity wells — curvature strength falls off with distance from a
 * mass, and diverges near the mass — using a simple inverse-square-ish
 * falloff, clamped so it stays finite (a real Schwarzschild metric
 * diverges at the event horizon; we don't want NaNs in a shader).
 *
 * `mass` is a unitless "how strong" dial, not kilograms.
 */
export function curvature(x: number, y: number, z: number, mass = 1): number {
  const distance = Math.sqrt(x * x + y * y + z * z);
  const softened = Math.max(distance, 0.15); // avoids the real metric's singularity
  return Math.min(mass / (softened * softened), 12);
}

/**
 * spaceTime(x, y, z, t) — [ARTISTIC LICENSE]
 *
 * There is no equation being solved here. This produces a smooth,
 * time-varying displacement field used to gently drift particles and
 * geometry so that "moving through t" visibly perturbs the space around
 * the camera, standing in for the idea that time is not a passive
 * backdrop but a dimension the observer is actually traversing.
 *
 * The specific frequencies were chosen by ear/eye, not derived.
 */
export function spaceTime(x: number, y: number, z: number, t: number): Vec3 {
  const freq = 0.18;
  const amp = 0.35;
  return {
    x: Math.sin(y * freq + t * 0.3) * amp,
    y: Math.cos(z * freq + t * 0.27) * amp,
    z: Math.sin(x * freq + t * 0.31) * amp,
  };
}

/**
 * lensFactor(distanceFromCenter, eventHorizonRadius) — [APPROXIMATION]
 *
 * Gravitational lensing really does bend light around a mass, and the
 * bending really does grow sharply as light passes closer to the photon
 * sphere. This function is shaped to reproduce that *qualitative* curve
 * (small deflection far away, a steep rise near the horizon, undefined
 * inside it) using a simple rational falloff — not a geodesic integrator.
 * It is what the black hole fragment shader samples to warp the star
 * field behind the accretion disk.
 */
export function lensFactor(distanceFromCenter: number, eventHorizonRadius: number): number {
  const r = Math.max(distanceFromCenter, eventHorizonRadius * 1.001);
  const x = eventHorizonRadius / r;
  return x * x * (3 - 2 * x); // smoothstep-shaped falloff, bounded [0,1]
}

/**
 * timeDilation(distanceFromCenter, eventHorizonRadius) — [APPROXIMATION]
 *
 * Loosely evokes gravitational time dilation (clocks near a mass run slow
 * relative to a distant observer). The real Schwarzschild expression is
 * sqrt(1 - rs/r); we use exactly that closed form since it is simple
 * enough to keep, clamped away from the singularity at r = rs.
 */
export function timeDilation(distanceFromCenter: number, eventHorizonRadius: number): number {
  const r = Math.max(distanceFromCenter, eventHorizonRadius * 1.01);
  return Math.sqrt(Math.max(1 - eventHorizonRadius / r, 0.001));
}

/**
 * lerp / clamp / smoothstep — [REAL MATH]
 * Standard interpolation helpers shared across the experience so every
 * scene eases the same way.
 */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.min(Math.max(v, min), max);
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * damp(current, target, lambda, dt) — [REAL MATH]
 * Frame-rate independent exponential smoothing ("critically damped" lerp).
 * Used everywhere instead of naive `lerp(a, b, 0.1)` so motion feels the
 * same at 30fps (low tier) and 120fps (high tier) alike.
 */
export function damp(current: number, target: number, lambda: number, dt: number): number {
  return lerp(current, target, 1 - Math.exp(-lambda * dt));
}

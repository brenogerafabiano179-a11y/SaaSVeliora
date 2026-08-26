import * as THREE from "three";

/**
 * [ARTISTIC LICENSE] Hand-authored curve used only to give the worldline
 * scene something legible to travel along. A real worldline is whatever
 * path an object actually takes through spacetime — there is nothing
 * physical about this particular sine combination beyond "reads clearly
 * as motion when scrubbed."
 */
export function pathAt(t: number): THREE.Vector3 {
  return new THREE.Vector3(
    Math.sin(t * 0.35) * 2.4,
    Math.sin(t * 0.6) * 0.6 + t * 0.04,
    Math.cos(t * 0.25) * 2.0 - 1
  );
}

export const WORLDLINE_MARKERS = [-10, -5, 0, 5, 10];

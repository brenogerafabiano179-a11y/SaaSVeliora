/**
 * 4D hypercube (tesseract) math — [REAL MATH].
 *
 * Unlike spacetime.ts, everything below is exact: a tesseract genuinely
 * has 16 vertices and 32 edges, 4D rotation matrices genuinely work this
 * way, and a perspective projection from 4D down to 3D genuinely produces
 * the "inner cube grows/shrinks and reconnects" effect real tesseract
 * visualizations show. The only creative liberty is *which* rotation
 * planes we animate and how we map the `w` control to the projection —
 * that mapping has no physical meaning, it's a UI decision.
 */

export type Vec4 = [number, number, number, number];

/** The 16 vertices of a tesseract: every combination of ±1 in 4 axes. */
export const TESSERACT_VERTICES: Vec4[] = (() => {
  const verts: Vec4[] = [];
  for (let i = 0; i < 16; i++) {
    verts.push([
      i & 1 ? 1 : -1,
      i & 2 ? 1 : -1,
      i & 4 ? 1 : -1,
      i & 8 ? 1 : -1,
    ]);
  }
  return verts;
})();

/** Edges connect any two vertices whose coordinates differ in exactly one axis (32 total). */
export const TESSERACT_EDGES: [number, number][] = (() => {
  const edges: [number, number][] = [];
  for (let i = 0; i < 16; i++) {
    for (let j = i + 1; j < 16; j++) {
      let diff = 0;
      for (let axis = 0; axis < 4; axis++) {
        if (TESSERACT_VERTICES[i][axis] !== TESSERACT_VERTICES[j][axis]) diff++;
      }
      if (diff === 1) edges.push([i, j]);
    }
  }
  return edges;
})();

/**
 * Rotates a 4D point in a given plane (pair of axes) by `angle` radians.
 * A rotation in 4D happens *around a plane*, not an axis — there is no
 * single "axis of rotation" the way there is in 3D. Rotating in the XW
 * plane, for instance, leaves Y and Z untouched.
 */
function rotatePlane(v: Vec4, a: number, b: number, angle: number): Vec4 {
  const out: Vec4 = [...v];
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const va = v[a];
  const vb = v[b];
  out[a] = va * cos - vb * sin;
  out[b] = va * sin + vb * cos;
  return out;
}

export interface TesseractRotation {
  xw: number;
  yw: number;
  zw: number;
  xy: number;
}

export function rotate4D(v: Vec4, r: TesseractRotation): Vec4 {
  let out = v;
  out = rotatePlane(out, 0, 3, r.xw); // X–W
  out = rotatePlane(out, 1, 3, r.yw); // Y–W
  out = rotatePlane(out, 2, 3, r.zw); // Z–W
  out = rotatePlane(out, 0, 1, r.xy); // X–Y (a purely spatial spin, for readability)
  return out;
}

/**
 * Perspective-projects a 4D point down to 3D, the direct generalisation of
 * how a 3D point is perspective-projected to a 2D screen: divide by
 * distance from an eye positioned back along the 4th axis.
 *
 * `wOffset` is the UI "W" control: it shifts the eye's position along W,
 * so vertices with w close to the eye balloon outward and vertices far
 * from it shrink toward the center — the classic tesseract "inner cube"
 * illusion, driven directly by user input instead of only by rotation.
 */
export function project4Dto3D(v: Vec4, wOffset: number, eyeDistance = 3): [number, number, number] {
  const w = v[3] + wOffset;
  const denom = eyeDistance - w;
  const scale = denom !== 0 ? eyeDistance / denom : eyeDistance;
  return [v[0] * scale, v[1] * scale, v[2] * scale];
}

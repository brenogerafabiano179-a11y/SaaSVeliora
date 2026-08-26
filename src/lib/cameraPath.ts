import { SCENES, sceneWeight } from "@/lib/scenes";

export interface CameraTarget {
  pos: [number, number, number];
  fov: number;
}

/** Hand-placed camera framing for each scene, blended by scene weight below. */
const CAMERA_TARGETS: Record<string, CameraTarget> = {
  intro: { pos: [0, 0, 6], fov: 42 },
  tesseract: { pos: [0, 0.2, 5.2], fov: 50 },
  worldline: { pos: [0, 1.1, 8.5], fov: 55 },
  block: { pos: [0, 2.4, 15], fov: 62 },
  approach: { pos: [0, 0.2, 9], fov: 50 },
  horizon: { pos: [0, 0, 3.4], fov: 68 },
  windows: { pos: [0, 0, 0.15], fov: 62 },
  end: { pos: [0, 0, 4.5], fov: 38 },
};

/** Weighted blend of every scene's camera target, keyed by continuous timeline progress. */
export function blendedCameraTarget(progress: number): CameraTarget {
  let x = 0, y = 0, z = 0, fov = 0, total = 0;
  for (const scene of SCENES) {
    const w = sceneWeight(progress, scene, 0.05);
    if (w <= 0) continue;
    const target = CAMERA_TARGETS[scene.id];
    x += target.pos[0] * w;
    y += target.pos[1] * w;
    z += target.pos[2] * w;
    fov += target.fov * w;
    total += w;
  }
  if (total === 0) return CAMERA_TARGETS.intro;
  return { pos: [x / total, y / total, z / total], fov: fov / total };
}

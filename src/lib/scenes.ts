/**
 * The whole experience is a single continuous timeline from progress 0→1.
 * Each scene owns a slice of that timeline; components cross-fade in and
 * out based on how close `progress` is to their [start, end] range so the
 * transitions read as one continuous universe rather than page changes.
 */
export interface SceneDef {
  id: string;
  label: string;
  start: number;
  end: number;
}

export const SCENES: SceneDef[] = [
  { id: "intro", label: "SPACE-TIME", start: 0.0, end: 0.08 },
  { id: "tesseract", label: "THE OBJECT", start: 0.08, end: 0.24 },
  { id: "worldline", label: "WORLDLINE", start: 0.24, end: 0.4 },
  { id: "block", label: "THE BLOCK", start: 0.4, end: 0.56 },
  { id: "approach", label: "THE EDGE OF WHAT WE KNOW", start: 0.56, end: 0.7 },
  { id: "horizon", label: "EVENT HORIZON", start: 0.7, end: 0.8 },
  { id: "windows", label: "LOOKING THROUGH TIME", start: 0.8, end: 0.92 },
  { id: "end", label: "DIMENSION 04", start: 0.92, end: 1.0 },
];

export const T_MIN = -10;
export const T_MAX = 10;

export function progressToT(progress: number): number {
  return T_MIN + progress * (T_MAX - T_MIN);
}

/** How much of `progress` currently lies inside a scene's range, 0..1, eased at the edges. */
export function sceneWeight(progress: number, scene: SceneDef, fade = 0.03): number {
  const { start, end } = scene;
  if (progress < start - fade || progress > end + fade) return 0;
  const fadeIn = Math.min(1, (progress - (start - fade)) / fade);
  const fadeOut = Math.min(1, ((end + fade) - progress) / fade);
  return Math.max(0, Math.min(fadeIn, fadeOut, 1));
}

export function activeSceneId(progress: number): string {
  for (const scene of SCENES) {
    if (progress >= scene.start && progress < scene.end) return scene.id;
  }
  return progress >= 1 ? SCENES[SCENES.length - 1].id : SCENES[0].id;
}

export type QualityTier = "low" | "medium" | "high";

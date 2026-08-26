"use client";

import { create } from "zustand";
import { progressToT, activeSceneId, type QualityTier } from "@/lib/scenes";

export interface ExperienceStateShape {
  /** Eased 0..1 position along the whole timeline, updated every frame. */
  progress: number;
  /** Raw target the input handlers write to; `progress` chases this. */
  targetProgress: number;
  t: number;
  sceneId: string;

  /** The 4th-dimension slider, independent of time navigation. -1..1 */
  w: number;

  /** Pinch-to-zoom dolly factor, consumed by the camera rig. */
  zoom: number;

  pointer: { x: number; y: number };

  timeFrozen: boolean;
  precisionMode: boolean;

  quality: QualityTier;
  qualityIsManual: boolean;

  hasEntered: boolean;
  muted: boolean;
  scrollToStart: (() => void) | null;

  setTargetProgress: (v: number) => void;
  tick: (progress: number) => void;
  setW: (v: number) => void;
  setZoom: (v: number) => void;
  setPointer: (x: number, y: number) => void;
  setTimeFrozen: (v: boolean) => void;
  setPrecisionMode: (v: boolean) => void;
  setQuality: (q: QualityTier, manual?: boolean) => void;
  enter: () => void;
  toggleMuted: () => void;
  setScrollToStart: (fn: (() => void) | null) => void;
}

export const useExperienceStore = create<ExperienceStateShape>((set) => ({
  progress: 0,
  targetProgress: 0,
  t: progressToT(0),
  sceneId: activeSceneId(0),

  w: 0,
  zoom: 1,

  pointer: { x: 0, y: 0 },

  timeFrozen: false,
  precisionMode: false,

  quality: "high",
  qualityIsManual: false,

  hasEntered: false,
  muted: true,
  scrollToStart: null,

  setTargetProgress: (v) => set({ targetProgress: Math.min(1, Math.max(0, v)) }),
  tick: (progress) =>
    set({
      progress,
      t: progressToT(progress),
      sceneId: activeSceneId(progress),
    }),
  setW: (v) => set({ w: Math.min(1, Math.max(-1, v)) }),
  setZoom: (v) => set({ zoom: Math.min(1.6, Math.max(0.6, v)) }),
  setPointer: (x, y) => set({ pointer: { x, y } }),
  setTimeFrozen: (v) => set({ timeFrozen: v }),
  setPrecisionMode: (v) => set({ precisionMode: v }),
  setQuality: (q, manual = true) => set({ quality: q, qualityIsManual: manual }),
  enter: () => set({ hasEntered: true }),
  toggleMuted: () => set((s) => ({ muted: !s.muted })),
  setScrollToStart: (fn) => set({ scrollToStart: fn }),
}));

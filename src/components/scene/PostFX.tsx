"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  Bloom,
  Vignette,
  ChromaticAberration,
  DepthOfField,
  Noise,
  EffectComposer,
} from "@react-three/postprocessing";
import { BlendFunction, type ChromaticAberrationEffect } from "postprocessing";
import * as THREE from "three";
import { useExperienceStore } from "@/store/experienceStore";
import { damp } from "@/lib/physics/spacetime";
import type { QualityTier } from "@/lib/scenes";

/** Very subtle cinematic grading, tiered so low-end devices skip the heavy passes. */
export function PostFX({ quality }: { quality: QualityTier }) {
  const caRef = useRef<ChromaticAberrationEffect | null>(null);
  const velocity = useRef(0);
  const lastProgress = useRef(0);

  useFrame((_, dt) => {
    const clampedDt = Math.min(Math.max(dt, 1 / 240), 0.1);
    const { progress, timeFrozen } = useExperienceStore.getState();
    const raw = timeFrozen ? 0 : Math.abs(progress - lastProgress.current) / clampedDt;
    lastProgress.current = progress;
    velocity.current = damp(velocity.current, Math.min(raw * 3, 1), 5, clampedDt);
    if (caRef.current) {
      const amt = 0.0006 + velocity.current * 0.0016;
      caRef.current.offset.set(amt, amt * 0.6);
    }
  });

  if (quality === "low") {
    return (
      <EffectComposer multisampling={0}>
        <Bloom luminanceThreshold={0.7} intensity={0.25} mipmapBlur radius={0.5} />
      </EffectComposer>
    );
  }

  return (
    <EffectComposer multisampling={quality === "high" ? 4 : 0}>
      <Bloom luminanceThreshold={0.55} intensity={0.4} mipmapBlur radius={0.7} />
      <ChromaticAberration ref={caRef} blendFunction={BlendFunction.NORMAL} offset={new THREE.Vector2(0.0006, 0.0004)} />
      {quality === "high" && (
        <DepthOfField focusDistance={0.015} focalLength={0.03} bokehScale={2.5} height={480} />
      )}
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.035} />
      <Vignette eskil={false} offset={0.25} darkness={0.85} />
    </EffectComposer>
  );
}

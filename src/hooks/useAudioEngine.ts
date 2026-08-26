"use client";

import { useEffect, useRef } from "react";
import { AudioEngine } from "@/lib/audio/AudioEngine";
import { useExperienceStore } from "@/store/experienceStore";
import { smoothstep } from "@/lib/physics/spacetime";

/**
 * Bridges the timeline to AudioEngine: starts on entry, tracks how close
 * `progress` is to the black hole / event horizon for intensity, and fires
 * the one-shot horizon transformation exactly once.
 */
export function useAudioEngine() {
  const engineRef = useRef<AudioEngine | null>(null);
  const crossedRef = useRef(false);
  const hasEntered = useExperienceStore((s) => s.hasEntered);
  const muted = useExperienceStore((s) => s.muted);

  useEffect(() => {
    if (!hasEntered) return;
    const engine = new AudioEngine();
    engine.start();
    engineRef.current = engine;
    return () => engine.destroy();
  }, [hasEntered]);

  useEffect(() => {
    engineRef.current?.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    if (!hasEntered) return;
    const unsub = useExperienceStore.subscribe((state) => {
      const engine = engineRef.current;
      if (!engine) return;
      const intensity = smoothstep(0.5, 0.78, state.progress);
      engine.setIntensity(intensity);
      if (state.progress >= 0.7 && !crossedRef.current) {
        crossedRef.current = true;
        engine.crossHorizon();
      }
    });
    return unsub;
  }, [hasEntered]);
}

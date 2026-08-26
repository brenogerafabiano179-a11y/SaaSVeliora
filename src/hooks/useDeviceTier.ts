"use client";

import { useEffect } from "react";
import { useExperienceStore } from "@/store/experienceStore";
import type { QualityTier } from "@/lib/scenes";

/**
 * One-shot heuristic device capability probe. It never overrides a tier the
 * user picked by hand (QualityMenu sets `qualityIsManual`). This is a coarse
 * signal, not a benchmark — good enough to keep low-end phones from choking
 * on the black hole shader without punishing desktops.
 */
export function useDeviceTier() {
  const setQuality = useExperienceStore((s) => s.setQuality);
  const qualityIsManual = useExperienceStore((s) => s.qualityIsManual);

  useEffect(() => {
    if (qualityIsManual) return;
    if (typeof window === "undefined") return;

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const coarsePointer = window.matchMedia?.("(pointer: coarse)").matches;
    const cores = navigator.hardwareConcurrency ?? 4;
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
    const smallScreen = window.innerWidth < 820;

    let tier: QualityTier = "high";

    if (reducedMotion) {
      tier = "low";
    } else {
      const score = cores + memory;
      if (score >= 12 && !(coarsePointer && smallScreen)) tier = "high";
      else if (score >= 6) tier = "medium";
      else tier = "low";

      if (coarsePointer && smallScreen && tier === "high") tier = "medium";
    }

    // Confirm WebGL2 is even available, and rule out a software rasterizer
    // (VMs, remote desktops, GPU-blocklisted browsers) — real GPU numbers
    // don't mean much if there's no real GPU behind them.
    try {
      const canvas = document.createElement("canvas");
      const gl = (canvas.getContext("webgl2") ?? canvas.getContext("webgl")) as WebGLRenderingContext | null;
      if (!gl) {
        tier = "low";
      } else {
        const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
        const renderer = debugInfo
          ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)).toLowerCase()
          : "";
        if (/swiftshader|llvmpipe|software|microsoft basic render/.test(renderer)) {
          tier = "low";
        }
      }
    } catch {
      tier = "low";
    }

    setQuality(tier, false);
  }, [qualityIsManual, setQuality]);
}

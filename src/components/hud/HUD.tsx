"use client";

import { useState } from "react";
import { useExperienceStore, type ExperienceStateShape } from "@/store/experienceStore";
import { LiveReadout } from "./LiveReadout";
import { WControl } from "./WControl";
import { QualityMenu } from "./QualityMenu";
import { SceneCaption } from "./SceneCaption";
import { GuideOverlay } from "./GuideOverlay";
import { SCENES, sceneWeight } from "@/lib/scenes";
import { blendedCameraTarget } from "@/lib/cameraPath";
import { curvature } from "@/lib/physics/spacetime";
import { HOLE_POSITION } from "@/lib/blackholeConfig";

const horizonScene = SCENES.find((s) => s.id === "horizon")!;
const tesseractScene = SCENES.find((s) => s.id === "tesseract")!;
const endScene = SCENES.find((s) => s.id === "end")!;

function curvatureAt(state: ExperienceStateShape) {
  const camPos = blendedCameraTarget(state.progress).pos;
  const distance = Math.abs(camPos[2] - HOLE_POSITION.z);
  return curvature(0, 0, distance, 7);
}

/**
 * The whole HUD is intentionally sparse: two live numbers, a curvature
 * reading, a mode label, and two small controls. It dims (not disappears)
 * crossing the event horizon, and fades out entirely at the very start
 * and very end of the timeline.
 */
export function HUD() {
  const hasEntered = useExperienceStore((s) => s.hasEntered);
  const horizonWeight = useExperienceStore((s) => sceneWeight(s.progress, horizonScene, 0.08));
  const endWeight = useExperienceStore((s) => sceneWeight(s.progress, endScene, 0.05));
  const tesseractWeight = useExperienceStore((s) => sceneWeight(s.progress, tesseractScene, 0.08));
  const timeFrozen = useExperienceStore((s) => s.timeFrozen);
  const precisionMode = useExperienceStore((s) => s.precisionMode);
  const [guideOpen, setGuideOpen] = useState(false);

  if (!hasEntered) return null;

  const hudOpacity = (1 - horizonWeight * 0.75) * (1 - endWeight);

  return (
    <>
    <div
      className="pointer-events-none fixed inset-0 z-20 select-none transition-opacity duration-700"
      style={{ opacity: hudOpacity }}
    >
      <SceneCaption />

      {/* top-left: temporal + dimensional readout */}
      <div className="absolute top-6 left-6 flex flex-col gap-1 font-mono text-[11px] tracking-[0.15em] text-white/70 sm:top-8 sm:left-8">
        <div className="flex items-baseline gap-2">
          <span className="text-white/35">T</span>
          <LiveReadout
            selector={(s) => s.t}
            format={(v) => `${v >= 0 ? "+" : "-"}${Math.abs(v).toFixed(3).padStart(6, "0")}`}
            className="tabular-nums"
          />
        </div>
        <div className="flex items-baseline gap-2 text-white/40">
          <span className="text-white/25">W</span>
          <LiveReadout
            selector={(s) => s.w}
            format={(v) => `${v >= 0 ? "+" : ""}${v.toFixed(3)}`}
            className="tabular-nums"
          />
        </div>
      </div>

      {/* top-right: curvature + observation mode */}
      <div className="absolute top-6 right-6 flex flex-col items-end gap-1 font-mono text-[10px] tracking-[0.15em] text-white/40 sm:top-8 sm:right-8">
        <span className="text-white/25 uppercase">Spacetime curvature</span>
        <LiveReadout selector={curvatureAt} format={(v) => v.toFixed(3)} className="tabular-nums text-white/65" />
        <span className="mt-2 text-white/25 uppercase">
          Observation mode — {timeFrozen ? "STATIC" : "TEMPORAL"}
        </span>
      </div>

      {/* center-top: transient state flags */}
      <div className="absolute top-20 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 sm:top-24">
        {timeFrozen && (
          <span className="font-mono text-[10px] tracking-[0.4em] text-white/70 uppercase">Time frozen</span>
        )}
        {precisionMode && !timeFrozen && (
          <span className="font-mono text-[9px] tracking-[0.4em] text-white/35 uppercase">Precision</span>
        )}
      </div>

      {/* bottom-left: quality + audio */}
      <div className="absolute bottom-6 left-6 flex items-center gap-4 sm:bottom-8 sm:left-8">
        <QualityMenu />
        <button
          type="button"
          onClick={() => setGuideOpen(true)}
          className="pointer-events-auto cursor-pointer font-mono text-[9px] tracking-[0.25em] text-white/35 uppercase transition-colors hover:text-white/80"
        >
          Guide
        </button>
      </div>

      {/* bottom-right: W control, near the tesseract scene */}
      <div className="absolute bottom-8 right-6 sm:right-8">
        <WControl visible={tesseractWeight > 0.08} />
      </div>
    </div>
    {guideOpen && <GuideOverlay onClose={() => setGuideOpen(false)} />}
    </>
  );
}

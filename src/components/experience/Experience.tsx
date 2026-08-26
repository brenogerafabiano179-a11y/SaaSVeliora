"use client";

import { Suspense, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import "@/lib/r3fExtend";
import { useExperienceStore } from "@/store/experienceStore";
import { useDeviceTier } from "@/hooks/useDeviceTier";
import { useTemporalNavigation } from "@/hooks/useTemporalNavigation";
import { usePointerInteraction } from "@/hooks/usePointerInteraction";
import { useAudioEngine } from "@/hooks/useAudioEngine";
import { CameraRig } from "@/components/scene/CameraRig";
import { StarField } from "@/components/scene/StarField";
import { PostFX } from "@/components/scene/PostFX";
import { Tesseract } from "@/components/tesseract/Tesseract";
import { Worldline } from "@/components/timeline/Worldline";
import { BlockUniverse } from "@/components/timeline/BlockUniverse";
import { TemporalWindows } from "@/components/timeline/TemporalWindows";
import { BlackHole } from "@/components/blackhole/BlackHole";
import { HorizonLines } from "@/components/spacetime/HorizonLines";
import { HUD } from "@/components/hud/HUD";
import { MobileHint } from "@/components/hud/MobileHint";
import { IntroGate } from "@/components/experience/IntroGate";
import { EndingOverlay } from "@/components/experience/EndingOverlay";

const SCROLL_LENGTH_VH = 900;

export function Experience() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const quality = useExperienceStore((s) => s.quality);

  useDeviceTier();
  useTemporalNavigation(wrapperRef, contentRef);
  usePointerInteraction(wrapperRef);
  useAudioEngine();

  const dpr = Math.min(
    quality === "high" ? 2 : quality === "medium" ? 1.5 : 1,
    typeof window !== "undefined" ? window.devicePixelRatio : 1
  );

  return (
    <div className="fixed inset-0 overflow-hidden bg-black">
      <div
        ref={wrapperRef}
        className="h-dvh w-dvw overflow-y-scroll overscroll-none"
        style={{ touchAction: "pan-y" }}
        tabIndex={-1}
      >
        <div ref={contentRef} style={{ height: `${SCROLL_LENGTH_VH}vh` }}>
          <div className="sticky top-0 h-dvh w-full overflow-hidden">
            <Canvas
              dpr={dpr}
              gl={{ antialias: quality !== "low", powerPreference: "high-performance", alpha: false }}
              camera={{ position: [0, 0, 6], fov: 42, near: 0.1, far: 200 }}
              onCreated={({ gl }) => gl.setClearColor("#000000", 1)}
            >
              <Suspense fallback={null}>
                <CameraRig />
                <StarField quality={quality} />
                <Tesseract quality={quality} />
                <Worldline />
                <BlockUniverse quality={quality} />
                <BlackHole quality={quality} />
                <HorizonLines quality={quality} />
                <TemporalWindows />
                <PostFX quality={quality} />
              </Suspense>
            </Canvas>
            <HUD />
            <MobileHint />
          </div>
        </div>
      </div>
      <IntroGate />
      <EndingOverlay />
    </div>
  );
}

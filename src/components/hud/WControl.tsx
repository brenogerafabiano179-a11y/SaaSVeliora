"use client";

import { useCallback, useRef } from "react";
import { useExperienceStore } from "@/store/experienceStore";
import { LiveReadout } from "./LiveReadout";

const TRACK_HEIGHT = 128;

/**
 * The W control: a small vertical fader mapped directly to the tesseract's
 * 4th-dimension offset. Works with mouse drag and touch alike.
 */
export function WControl({ visible }: { visible: boolean }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const setW = useExperienceStore((s) => s.setW);

  const applyFromClientY = useCallback(
    (clientY: number) => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const ratio = 1 - (clientY - rect.top) / rect.height;
      setW(ratio * 2 - 1);
    },
    [setW]
  );

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    applyFromClientY(e.clientY);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (e.buttons === 0 && e.pointerType === "mouse") return;
    if (e.pressure === 0 && e.pointerType !== "touch") return;
    applyFromClientY(e.clientY);
  };

  return (
    <div
      className="flex flex-col items-center gap-2 transition-opacity duration-700"
      style={{ opacity: visible ? 1 : 0, pointerEvents: visible ? "auto" : "none" }}
    >
      <span className="font-mono text-[9px] tracking-[0.3em] text-white/40">W</span>
      <div
        ref={trackRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        className="relative w-6 cursor-ns-resize touch-none rounded-full bg-white/10"
        style={{ height: TRACK_HEIGHT }}
      >
        <div className="absolute inset-x-0 top-1/2 h-px bg-white/25" />
        <WHandle />
      </div>
      <LiveReadout
        selector={(s) => s.w}
        format={(v) => `${v >= 0 ? "+" : ""}${v.toFixed(2)}`}
        className="font-mono text-[9px] tabular-nums text-white/50"
      />
    </div>
  );
}

function WHandle() {
  const w = useExperienceStore((s) => s.w);
  const top = ((1 - w) / 2) * TRACK_HEIGHT;
  return (
    <div
      className="absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.6)]"
      style={{ top }}
    />
  );
}

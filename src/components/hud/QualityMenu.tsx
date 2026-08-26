"use client";

import { useExperienceStore } from "@/store/experienceStore";
import type { QualityTier } from "@/lib/scenes";

const TIERS: { id: QualityTier; label: string }[] = [
  { id: "low", label: "L" },
  { id: "medium", label: "M" },
  { id: "high", label: "H" },
];

export function QualityMenu() {
  const quality = useExperienceStore((s) => s.quality);
  const setQuality = useExperienceStore((s) => s.setQuality);
  const muted = useExperienceStore((s) => s.muted);
  const toggleMuted = useExperienceStore((s) => s.toggleMuted);

  return (
    <div className="pointer-events-auto flex items-center gap-4 font-mono text-[9px] tracking-[0.25em] text-white/35">
      <button
        type="button"
        onClick={toggleMuted}
        className="transition-colors hover:text-white/80"
        aria-label={muted ? "Unmute ambient sound" : "Mute ambient sound"}
      >
        {muted ? "SOUND OFF" : "SOUND ON"}
      </button>
      <div className="flex items-center gap-1.5">
        {TIERS.map((tier) => (
          <button
            key={tier.id}
            type="button"
            onClick={() => setQuality(tier.id, true)}
            className={`h-4 w-4 rounded-full border transition-colors ${
              quality === tier.id
                ? "border-white/70 text-white"
                : "border-white/20 text-white/30 hover:border-white/40"
            }`}
          >
            {tier.label}
          </button>
        ))}
      </div>
    </div>
  );
}

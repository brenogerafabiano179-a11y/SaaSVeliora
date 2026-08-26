"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useExperienceStore } from "@/store/experienceStore";
import { sceneWeight, SCENES } from "@/lib/scenes";

const endScene = SCENES.find((s) => s.id === "end")!;

const LINES = [
  "You didn't travel through time.",
  "You traveled through a representation of it.",
  "Perhaps the fourth dimension isn't something we can see.",
  "Perhaps it's something we are already inside.",
];

/**
 * The final white-out. Fades in as the user scrolls into the last sliver
 * of the timeline; scrolling back out fades it away again — nothing here
 * is a one-way door, in keeping with the block-universe idea that no
 * point on the timeline is more "final" than another.
 */
export function EndingOverlay() {
  const weight = useExperienceStore((s) => sceneWeight(s.progress, endScene, 0.05));
  const scrollToStart = useExperienceStore((s) => s.scrollToStart);

  const textStage = Math.min(1, Math.max(0, (weight - 0.15) / 0.55));
  const lineIndex = Math.min(LINES.length - 1, Math.floor(textStage * (LINES.length + 0.001)));
  const showFinal = weight > 0.82;

  return (
    <div
      className="fixed inset-0 z-30"
      style={{ pointerEvents: weight > 0.85 ? "auto" : "none" }}
    >
      <motion.div
        className="absolute inset-0 bg-white"
        animate={{ opacity: weight * weight }}
        transition={{ duration: 0.4 }}
      />
      <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">
        <AnimatePresence mode="wait">
          {weight > 0.12 && !showFinal && (
            <motion.p
              key={lineIndex}
              className="max-w-md font-mono text-[11px] tracking-[0.3em] text-black/70 uppercase sm:text-sm"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: Math.min(1, (weight - 0.12) * 4), y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 1 }}
            >
              {LINES[lineIndex]}
            </motion.p>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showFinal && (
            <motion.div
              className="flex flex-col items-center gap-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.6 }}
            >
              <p className="font-mono text-lg tracking-[0.5em] text-black uppercase sm:text-2xl">
                Dimension 04
              </p>
              <button
                type="button"
                onClick={() => scrollToStart?.()}
                className="cursor-pointer font-mono text-[10px] tracking-[0.4em] text-black/50 uppercase transition-colors hover:text-black"
              >
                Explore again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

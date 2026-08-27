"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useExperienceStore } from "@/store/experienceStore";
import { SCENES } from "@/lib/scenes";
import { explanationFor, TAG_LABEL } from "@/lib/explanations";

const HIDDEN_SCENES = new Set(["intro", "end"]);

const TAG_COLOR: Record<string, string> = {
  math: "text-sky-300/80 border-sky-300/30",
  physics: "text-emerald-300/80 border-emerald-300/30",
  interpretation: "text-amber-300/80 border-amber-300/30",
  artistic: "text-fuchsia-300/70 border-fuchsia-300/30",
};

/**
 * The scene label always carried a one-line caption; it now also carries
 * the real explanation of what's on screen — a short line by default, and
 * a "Learn more" drawer with the full, correctly-hedged version (see
 * lib/explanations.ts). Closes automatically when the scene changes so it
 * never shows explanation text for a scene that's scrolled away.
 */
export function SceneCaption() {
  const sceneId = useExperienceStore((s) => s.sceneId);
  const scene = SCENES.find((s) => s.id === sceneId);
  const explanation = explanationFor(sceneId);
  const [open, setOpen] = useState(false);
  // Close the drawer whenever the scene changes, without an effect: adjust
  // state during render (the pattern react.dev recommends for "reset state
  // when a prop changes") instead of a useEffect + setState round trip.
  const [trackedSceneId, setTrackedSceneId] = useState(sceneId);
  if (sceneId !== trackedSceneId) {
    setTrackedSceneId(sceneId);
    setOpen(false);
  }

  if (!scene || HIDDEN_SCENES.has(scene.id)) return null;

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-[16%] flex flex-col items-center gap-2 px-6 text-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={scene.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 0.9, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 1.1, ease: "easeInOut" }}
            className="font-mono text-[10px] tracking-[0.5em] text-white uppercase sm:text-xs"
          >
            {scene.label}
          </motion.p>
        </AnimatePresence>

        {explanation && (
          <motion.p
            key={`${scene.id}-short`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.65 }}
            transition={{ duration: 1.6, delay: 0.4 }}
            className="max-w-sm font-mono text-[10px] leading-relaxed tracking-[0.03em] text-white/80 normal-case sm:text-[11px]"
          >
            {explanation.short}
          </motion.p>
        )}

        {explanation && (
          <motion.button
            type="button"
            onClick={() => setOpen((v) => !v)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            transition={{ duration: 1.6, delay: 0.7 }}
            className="pointer-events-auto mt-1 cursor-pointer font-mono text-[9px] tracking-[0.3em] text-white/50 uppercase underline decoration-white/20 underline-offset-4 transition-colors hover:text-white/90"
          >
            {open ? "Close" : "Learn more"}
          </motion.button>
        )}
      </div>

      <AnimatePresence>
        {open && explanation && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto fixed inset-x-0 bottom-0 z-30 max-h-[60vh] overflow-y-auto border-t border-white/10 bg-black/90 px-6 pt-6 pb-10 backdrop-blur-md sm:px-10"
          >
            <div className="mx-auto flex max-w-xl flex-col gap-4">
              <div className="flex items-center justify-between">
                <span
                  className={`rounded-full border px-2.5 py-1 font-mono text-[9px] tracking-[0.2em] uppercase ${TAG_COLOR[explanation.tag]}`}
                >
                  {TAG_LABEL[explanation.tag]}
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="cursor-pointer font-mono text-[10px] tracking-[0.2em] text-white/40 uppercase hover:text-white/80"
                >
                  Close
                </button>
              </div>
              {explanation.full.map((paragraph, i) => (
                <p
                  key={i}
                  className="font-mono text-[12px] leading-relaxed tracking-[0.01em] text-white/75 normal-case sm:text-[13px]"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

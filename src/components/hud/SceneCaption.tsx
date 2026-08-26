"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useExperienceStore } from "@/store/experienceStore";
import { SCENES } from "@/lib/scenes";

const DISCLAIMERS: Record<string, string> = {
  block:
    "A conceptual visualization — not proof that past and future literally coexist.",
  horizon: "An artistic visualization based on relativity, not a literal depiction.",
};

const HIDDEN_SCENES = new Set(["intro", "end"]);

export function SceneCaption() {
  const sceneId = useExperienceStore((s) => s.sceneId);
  const scene = SCENES.find((s) => s.id === sceneId);
  if (!scene || HIDDEN_SCENES.has(scene.id)) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[18%] flex flex-col items-center gap-3 text-center">
      <AnimatePresence mode="wait">
        <motion.p
          key={scene.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 0.85, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 1.1, ease: "easeInOut" }}
          className="font-mono text-[10px] tracking-[0.5em] text-white uppercase sm:text-xs"
        >
          {scene.label}
        </motion.p>
      </AnimatePresence>
      {DISCLAIMERS[scene.id] && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.4 }}
          transition={{ duration: 2, delay: 1 }}
          className="max-w-xs px-6 font-mono text-[9px] tracking-[0.15em] text-white/70 normal-case"
        >
          {DISCLAIMERS[scene.id]}
        </motion.p>
      )}
    </div>
  );
}

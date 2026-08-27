"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  GUIDE_INTRO,
  GUIDE_OUTRO,
  GLOSSARY,
  SCENE_EXPLANATIONS,
  TAG_LABEL,
} from "@/lib/explanations";
import { SCENES } from "@/lib/scenes";

const TAG_COLOR: Record<string, string> = {
  math: "text-sky-300/80 border-sky-300/30",
  physics: "text-emerald-300/80 border-emerald-300/30",
  interpretation: "text-amber-300/80 border-amber-300/30",
  artistic: "text-fuchsia-300/70 border-fuchsia-300/30",
};

/**
 * The whole teaching content of the experience in one place, reachable
 * any time via the GUIDE button — independent of where you are on the
 * timeline. This is the "read it all now" path for anyone who wants the
 * full, correctly-hedged explanation without scrolling through eight
 * scenes to assemble it themselves.
 */
export function GuideOverlay({ onClose }: { onClose: () => void }) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        className="fixed inset-0 z-50 overflow-y-auto bg-black/95 backdrop-blur-sm"
      >
        <div className="mx-auto flex max-w-2xl flex-col gap-14 px-6 py-20 sm:px-10">
          <div className="flex items-start justify-between">
            <p className="font-mono text-[11px] tracking-[0.5em] text-white uppercase">
              Dimension 04 — Guide
            </p>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer font-mono text-[10px] tracking-[0.3em] text-white/50 uppercase hover:text-white"
            >
              Close ✕
            </button>
          </div>

          <Section heading={GUIDE_INTRO.heading} body={GUIDE_INTRO.body} lead />

          <div className="flex flex-col gap-10">
            <p className="font-mono text-[10px] tracking-[0.4em] text-white/40 uppercase">
              Scene by scene
            </p>
            {SCENE_EXPLANATIONS.map((exp) => {
              const scene = SCENES.find((s) => s.id === exp.id);
              return (
                <div key={exp.id} className="flex flex-col gap-3 border-l border-white/10 pl-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-[11px] tracking-[0.3em] text-white uppercase">
                      {scene?.label ?? exp.id}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 font-mono text-[8px] tracking-[0.2em] uppercase ${TAG_COLOR[exp.tag]}`}
                    >
                      {TAG_LABEL[exp.tag]}
                    </span>
                  </div>
                  {exp.full.map((p, i) => (
                    <p key={i} className="font-mono text-[12px] leading-relaxed text-white/70 sm:text-[13px]">
                      {p}
                    </p>
                  ))}
                </div>
              );
            })}
          </div>

          <Section heading={GUIDE_OUTRO.heading} body={GUIDE_OUTRO.body} />

          <div className="flex flex-col gap-4">
            <p className="font-mono text-[10px] tracking-[0.4em] text-white/40 uppercase">Glossary</p>
            <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
              {GLOSSARY.map((g) => (
                <div key={g.term} className="flex flex-col gap-1">
                  <dt className="font-mono text-[11px] tracking-[0.15em] text-white/85 uppercase">{g.term}</dt>
                  <dd className="font-mono text-[11px] leading-relaxed text-white/55">{g.def}</dd>
                </div>
              ))}
            </dl>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer self-center font-mono text-[10px] tracking-[0.4em] text-white/40 uppercase transition-colors hover:text-white"
          >
            Close and return
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function Section({ heading, body, lead = false }: { heading: string; body: string[]; lead?: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      <p className={`font-mono tracking-[0.15em] text-white uppercase ${lead ? "text-sm" : "text-[11px] text-white/70"}`}>
        {heading}
      </p>
      {body.map((p, i) => (
        <p key={i} className="font-mono text-[12px] leading-relaxed text-white/70 sm:text-[13px]">
          {p}
        </p>
      ))}
    </div>
  );
}

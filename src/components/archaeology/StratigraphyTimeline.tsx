"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { PERIODS } from "@/lib/archaeology/content";

const BAND_COLORS = [
  "bg-[#7a6a52]", // iron — topsoil, dark loam
  "bg-[#9c8058]", // bronze
  "bg-[#b89968]", // neolithic
  "bg-[#c9ab78]", // mesolithic
  "bg-[#d8c193]", // paleolithic — deepest, palest sediment
];

/**
 * The signature interactive piece: a vertical stratigraphic profile, oldest
 * at the bottom, exactly like a real excavation section — teaching the Law
 * of Superposition and the periodization at the same time. Click a layer.
 */
export function StratigraphyTimeline() {
  const oldestLast = [...PERIODS].reverse(); // display order: newest (top) → oldest (bottom)
  const [selectedId, setSelectedId] = useState(oldestLast[0].id);
  const selected = PERIODS.find((p) => p.id === selectedId)!;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,280px)_1fr] lg:items-start">
      <div className="flex flex-col overflow-hidden rounded-sm border border-[#3a2f22]/15 shadow-sm">
        {oldestLast.map((period, i) => {
          const active = period.id === selectedId;
          return (
            <button
              key={period.id}
              type="button"
              onClick={() => setSelectedId(period.id)}
              className={`group relative flex flex-col gap-0.5 border-t border-[#3a2f22]/10 px-4 py-5 text-left transition-all first:border-t-0 ${BAND_COLORS[i]} ${
                active ? "py-8" : "hover:py-6"
              }`}
            >
              <span className="font-[family-name:var(--font-fraunces)] text-base tracking-wide text-[#2b241c]">{period.name}</span>
              <span className="font-mono text-[10px] tracking-[0.1em] text-[#2b241c]/60 uppercase">
                {period.range}
              </span>
              {active && (
                <motion.span
                  layoutId="strata-indicator"
                  className="absolute top-1/2 right-3 -translate-y-1/2 font-mono text-[10px] text-[#2b241c]/50"
                >
                  ▸
                </motion.span>
              )}
            </button>
          );
        })}
        <p className="border-t border-[#3a2f22]/10 bg-[#2b241c]/[0.03] px-4 py-3 font-mono text-[9px] leading-relaxed text-[#2b241c]/45">
          Bands are not to scale. The Paleolithic alone spans over 300× longer than every period after it combined — shown here as equal strata only so each is legible.
        </p>
      </div>

      <motion.div
        key={selected.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col gap-3 pt-1"
      >
        <div className="flex flex-wrap items-baseline gap-3">
          <h3 className="font-[family-name:var(--font-fraunces)] text-2xl text-[#2b241c] sm:text-3xl">{selected.name}</h3>
          <span className="font-mono text-[11px] tracking-[0.1em] text-[#8a5a3f] uppercase">
            {selected.range}
          </span>
        </div>
        <span className="font-mono text-[10px] tracking-[0.15em] text-[#2b241c]/40 uppercase">
          {selected.region}
        </span>
        <p className="max-w-2xl text-[15px] leading-relaxed text-[#2b241c]/80">{selected.summary}</p>
      </motion.div>
    </div>
  );
}

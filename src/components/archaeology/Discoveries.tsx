"use client";

import { DISCOVERIES } from "@/lib/archaeology/content";
import { Reveal } from "./Reveal";

export function Discoveries() {
  return (
    <div className="grid grid-cols-1 gap-px overflow-hidden rounded-sm bg-[#3a2f22]/10 sm:grid-cols-2">
      {DISCOVERIES.map((d, i) => (
        <Reveal key={d.id} delay={(i % 2) * 0.06} className="bg-[#f3ede2]">
          <div className="flex h-full flex-col gap-2 p-6">
            <h3 className="font-[family-name:var(--font-fraunces)] text-xl text-[#2b241c]">{d.name}</h3>
            <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px] tracking-[0.1em] text-[#8a5a3f] uppercase">
              <span>{d.place}</span>
              <span className="text-[#2b241c]/30">·</span>
              <span>{d.when}</span>
            </div>
            <p className="text-sm leading-relaxed text-[#2b241c]/75">{d.found}</p>
            <p className="text-sm leading-relaxed text-[#2b241c]/55 italic">{d.significance}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

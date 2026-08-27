"use client";

import { SUBFIELDS } from "@/lib/archaeology/content";
import { Reveal } from "./Reveal";

export function Subfields() {
  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
      {SUBFIELDS.map((s, i) => (
        <Reveal key={s.id} delay={(i % 3) * 0.05}>
          <h3 className="font-[family-name:var(--font-fraunces)] text-base text-[#2b241c]">{s.name}</h3>
          <p className="mt-1 text-sm leading-relaxed text-[#2b241c]/70">{s.description}</p>
        </Reveal>
      ))}
    </div>
  );
}

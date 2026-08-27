"use client";

import { TECHNOLOGIES } from "@/lib/archaeology/content";
import { Reveal } from "./Reveal";

export function Technology() {
  return (
    <div className="flex flex-col gap-8">
      {TECHNOLOGIES.map((t, i) => (
        <Reveal key={t.id} delay={i * 0.05}>
          <div className="grid grid-cols-1 gap-2 border-b border-[#3a2f22]/10 pb-8 last:border-b-0 sm:grid-cols-[220px_1fr] sm:gap-8">
            <h3 className="font-[family-name:var(--font-fraunces)] text-lg text-[#2b241c]">{t.name}</h3>
            <p className="text-sm leading-relaxed text-[#2b241c]/75">{t.description}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

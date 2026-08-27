"use client";

import { DATING_METHODS } from "@/lib/archaeology/content";
import { Reveal } from "./Reveal";

export function Methods() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      {DATING_METHODS.map((method, i) => (
        <Reveal key={method.id} delay={i * 0.05}>
          <div className="flex h-full flex-col gap-2 border-l-2 border-[#8a5a3f]/40 pl-5">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-[family-name:var(--font-fraunces)] text-lg text-[#2b241c]">{method.name}</h3>
            </div>
            <span className="font-mono text-[10px] tracking-[0.15em] text-[#8a5a3f] uppercase">
              Effective range: {method.range}
            </span>
            <p className="text-sm leading-relaxed text-[#2b241c]/75">{method.howItWorks}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

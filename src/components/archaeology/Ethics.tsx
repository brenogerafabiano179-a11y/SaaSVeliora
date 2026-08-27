"use client";

import { ETHICS } from "@/lib/archaeology/content";
import { Reveal } from "./Reveal";

export function Ethics() {
  return (
    <div className="flex flex-col gap-8">
      {ETHICS.map((e, i) => (
        <Reveal key={e.id} delay={i * 0.05}>
          <h3 className="font-[family-name:var(--font-fraunces)] text-lg text-[#2b241c]">{e.heading}</h3>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#2b241c]/75">{e.body}</p>
        </Reveal>
      ))}
    </div>
  );
}

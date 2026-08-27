"use client";

import { ARCH_GLOSSARY } from "@/lib/archaeology/content";
import { Reveal } from "./Reveal";

export function Glossary() {
  return (
    <dl className="grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-2">
      {ARCH_GLOSSARY.map((g, i) => (
        <Reveal key={g.term} delay={(i % 2) * 0.04}>
          <dt className="font-[family-name:var(--font-fraunces)] text-base text-[#2b241c]">{g.term}</dt>
          <dd className="mt-1 text-sm leading-relaxed text-[#2b241c]/70">{g.def}</dd>
        </Reveal>
      ))}
    </dl>
  );
}

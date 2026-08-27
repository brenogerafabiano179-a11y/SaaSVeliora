import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

export function Section({
  id,
  index,
  title,
  kicker,
  intro,
  children,
}: {
  id: string;
  index: string;
  title: string;
  kicker: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-[#3a2f22]/10 px-6 py-20">
      <div className="mx-auto max-w-5xl">
        <Reveal className="mb-12 flex flex-col gap-3">
          <span className="font-mono text-[10px] tracking-[0.35em] text-[#8a5a3f] uppercase">
            {index} — {kicker}
          </span>
          <h2 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#2b241c] sm:text-4xl">{title}</h2>
          {intro && <p className="max-w-2xl text-base leading-relaxed text-[#2b241c]/70">{intro}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}

"use client";

import { useEffect, useState } from "react";

const LINKS = [
  { href: "#intro", label: "What Is It" },
  { href: "#strata", label: "Periods" },
  { href: "#methods", label: "Dating" },
  { href: "#discoveries", label: "Discoveries" },
  { href: "#subfields", label: "Subfields" },
  { href: "#technology", label: "Technology" },
  { href: "#ethics", label: "Ethics" },
  { href: "#glossary", label: "Glossary" },
];

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
        scrolled ? "border-[#3a2f22]/10 bg-[#f3ede2]/90 backdrop-blur-sm" : "border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 overflow-x-auto px-6 py-4">
        <a href="#top" className="shrink-0 font-[family-name:var(--font-fraunces)] text-sm tracking-wide text-[#2b241c]">
          Archaeology
        </a>
        <div className="flex shrink-0 items-center gap-5">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="shrink-0 font-mono text-[10px] tracking-[0.12em] text-[#2b241c]/50 uppercase transition-colors hover:text-[#8a5a3f]"
            >
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}

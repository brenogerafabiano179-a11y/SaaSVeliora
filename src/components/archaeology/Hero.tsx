"use client";

import { motion } from "framer-motion";

export function Hero() {
  return (
    <header id="top" className="relative overflow-hidden px-6 pt-28 pb-20 sm:pt-36 sm:pb-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 39px, rgba(58,47,34,0.09) 40px), repeating-linear-gradient(90deg, transparent, transparent 39px, rgba(58,47,34,0.09) 40px)",
        }}
      />
      <div className="relative mx-auto flex max-w-3xl flex-col items-start gap-6">
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="font-mono text-[10px] tracking-[0.4em] text-[#8a5a3f] uppercase"
        >
          A field guide
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="font-[family-name:var(--font-fraunces)] text-[13vw] leading-[0.95] text-[#2b241c] italic sm:text-6xl"
        >
          Archaeology
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-xl text-lg leading-relaxed text-[#2b241c]/75"
        >
          The systematic study of the human past through its physical
          remains — not treasure hunting, and not the same discipline as
          paleontology or history, though it borrows tools from both.
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.55 }}
          transition={{ duration: 1, delay: 0.7 }}
          className="font-mono text-[11px] tracking-[0.05em] text-[#2b241c]"
        >
          Scroll to dig in ↓
        </motion.p>
      </div>
    </header>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useExperienceStore } from "@/store/experienceStore";

const LINES = [
  "Space has three visible dimensions.",
  "Time may be the fourth.",
  "Let's move through it.",
];

/**
 * The first thing the user sees: near-total black, two lines of text, and
 * nothing else. Any pointer movement/touch/key starts a short sequence
 * that gradually reveals what's behind it and then hands off to the real
 * experience.
 */
export function IntroGate() {
  const enter = useExperienceStore((s) => s.enter);
  const [started, setStarted] = useState(false);
  const [lineIndex, setLineIndex] = useState(-1);
  const [dismissed, setDismissed] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    if (!started) return;
    const scheduled: ReturnType<typeof setTimeout>[] = timers.current;
    const schedule = (fn: () => void, delay: number) => {
      scheduled.push(setTimeout(fn, delay));
    };
    LINES.forEach((_, i) => schedule(() => setLineIndex(i), 1400 + i * 2600));
    schedule(() => setDismissed(true), 1400 + LINES.length * 2600 + 1600);
    schedule(() => enter(), 1400 + LINES.length * 2600 + 2600);
    return () => scheduled.forEach(clearTimeout);
  }, [started, enter]);

  useEffect(() => {
    const begin = () => setStarted(true);
    window.addEventListener("pointermove", begin, { once: true });
    window.addEventListener("pointerdown", begin, { once: true });
    window.addEventListener("touchstart", begin, { once: true });
    window.addEventListener("keydown", begin, { once: true });
    window.addEventListener("wheel", begin, { once: true });
    return () => {
      window.removeEventListener("pointermove", begin);
      window.removeEventListener("pointerdown", begin);
      window.removeEventListener("touchstart", begin);
      window.removeEventListener("keydown", begin);
      window.removeEventListener("wheel", begin);
    };
  }, []);

  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-40 flex flex-col items-center justify-center bg-black"
      initial={{ opacity: 1 }}
      animate={{ opacity: dismissed ? 0 : started ? 0.55 : 1 }}
      transition={{ duration: dismissed ? 2.2 : 2, ease: "easeInOut" }}
    >
      <AnimatePresence mode="wait">
        {!started && (
          <motion.div
            key="gate"
            className="flex flex-col items-center gap-6 text-center"
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
          >
            <p className="font-mono text-[11px] tracking-[0.5em] text-white/90 uppercase sm:text-sm">
              You are inside space-time
            </p>
            <p className="text-[11px] tracking-[0.35em] text-white/40 uppercase">Move.</p>
          </motion.div>
        )}

        {started && lineIndex >= 0 && !dismissed && (
          <motion.p
            key={lineIndex}
            className="max-w-md px-6 text-center font-mono text-[11px] tracking-[0.35em] text-white/70 uppercase sm:text-sm"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
          >
            {LINES[lineIndex]}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

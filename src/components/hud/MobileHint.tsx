"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useExperienceStore } from "@/store/experienceStore";

/** A single line, shown briefly on touch devices right after entry, then gone for good. */
export function MobileHint() {
  const hasEntered = useExperienceStore((s) => s.hasEntered);
  const [visible, setVisible] = useState(false);
  // This component only ever renders client-side (it's mounted inside a
  // ssr:false dynamic import), so reading matchMedia in the initializer is safe.
  const [isTouch] = useState(() => window.matchMedia("(pointer: coarse)").matches);

  useEffect(() => {
    if (!hasEntered || !isTouch) return;
    const show = setTimeout(() => setVisible(true), 600);
    const hide = setTimeout(() => setVisible(false), 5200);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, [hasEntered, isTouch]);

  if (!isTouch) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="pointer-events-none fixed inset-x-0 bottom-16 z-20 flex justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
        >
          <p className="font-mono text-[9px] tracking-[0.3em] text-white/45 uppercase">
            swipe — move through time · drag — look around · pinch — zoom
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

"use client";

import { useEffect, type RefObject } from "react";
import Lenis from "lenis";
import { useExperienceStore } from "@/store/experienceStore";

const PRECISION_WHEEL_FACTOR = 0.08;
const ARROW_STEP_VH = 0.6;

/**
 * TEMPORAL NAVIGATION.
 *
 * Wires scroll/wheel/trackpad/arrow-keys/touch to the timeline `progress`
 * via Lenis, and layers three extra behaviours on top:
 *  - SPACE held  -> freeze the scroll entirely ("TIME FROZEN"), camera
 *    parallax (driven by pointer position, not scroll) keeps working.
 *  - SHIFT+wheel -> intercept before Lenis sees the event and apply a much
 *    smaller delta for fine-grained temporal positioning.
 *  - ArrowUp/ArrowDown -> nudge the scroll target by a fixed step.
 */
export function useTemporalNavigation(
  wrapperRef: RefObject<HTMLDivElement | null>,
  contentRef: RefObject<HTMLDivElement | null>
) {
  const tick = useExperienceStore((s) => s.tick);
  const setTimeFrozen = useExperienceStore((s) => s.setTimeFrozen);
  const setPrecisionMode = useExperienceStore((s) => s.setPrecisionMode);
  const setScrollToStart = useExperienceStore((s) => s.setScrollToStart);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const content = contentRef.current;
    if (!wrapper || !content) return;

    const lenis = new Lenis({
      wrapper,
      content,
      duration: 1.3,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.15,
      easing: (t: number) => 1 - Math.pow(1 - t, 3),
    });

    lenis.on("scroll", ({ progress }: { progress: number }) => {
      tick(progress);
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    setScrollToStart(() => lenis.scrollTo(0, { duration: 2.2 }));

    // SHIFT + wheel: fine temporal precision. Registered in the capture
    // phase on the wrapper itself so it runs before Lenis's own listener.
    const onWheel = (e: WheelEvent) => {
      if (!e.shiftKey) return;
      e.preventDefault();
      e.stopPropagation();
      const target = lenis.scroll + e.deltaY * PRECISION_WHEEL_FACTOR;
      lenis.scrollTo(target, { immediate: true });
    };
    wrapper.addEventListener("wheel", onWheel, { capture: true, passive: false });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        setTimeFrozen(true);
        lenis.stop();
        return;
      }
      if (e.key === "Shift") {
        setPrecisionMode(true);
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const dir = e.key === "ArrowDown" ? 1 : -1;
        const step = window.innerHeight * ARROW_STEP_VH * (e.shiftKey ? 0.15 : 1);
        lenis.scrollTo(lenis.scroll + dir * step, { duration: 0.6 });
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        setTimeFrozen(false);
        lenis.start();
      }
      if (e.key === "Shift") setPrecisionMode(false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    return () => {
      cancelAnimationFrame(rafId);
      wrapper.removeEventListener("wheel", onWheel, { capture: true } as EventListenerOptions);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      setScrollToStart(null);
      lenis.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wrapperRef, contentRef]);
}

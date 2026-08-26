"use client";

import { useEffect, type RefObject } from "react";
import { useExperienceStore } from "@/store/experienceStore";

/**
 * Feeds the camera parallax / microinteractions with a single normalized
 * pointer position (-1..1 on both axes), and handles the two mobile
 * gestures that don't map onto native scroll:
 *  - horizontal drag  -> same parallax signal as desktop mouse move
 *  - two-finger pinch -> dolly zoom
 */
export function usePointerInteraction(targetRef: RefObject<HTMLDivElement | null>) {
  const setPointer = useExperienceStore((s) => s.setPointer);
  const setZoom = useExperienceStore((s) => s.setZoom);

  useEffect(() => {
    const el = targetRef.current;
    if (!el) return;

    const onMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      setPointer(x, y);
    };

    let lastTouchX = 0;
    let lastTouchY = 0;
    let pinchStartDist = 0;
    let zoomAtPinchStart = 1;

    const dist = (a: Touch, b: Touch) =>
      Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        lastTouchX = e.touches[0].clientX;
        lastTouchY = e.touches[0].clientY;
      } else if (e.touches.length === 2) {
        pinchStartDist = dist(e.touches[0], e.touches[1]);
        zoomAtPinchStart = useExperienceStore.getState().zoom;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchStartDist > 0) {
        const d = dist(e.touches[0], e.touches[1]);
        const factor = d / pinchStartDist;
        setZoom(zoomAtPinchStart * factor);
        return;
      }
      if (e.touches.length === 1) {
        const touch = e.touches[0];
        const dx = touch.clientX - lastTouchX;
        const dy = touch.clientY - lastTouchY;
        lastTouchX = touch.clientX;
        lastTouchY = touch.clientY;
        const state = useExperienceStore.getState().pointer;
        const nx = Math.min(1, Math.max(-1, state.x + dx / window.innerWidth));
        const ny = Math.min(1, Math.max(-1, state.y + dy / window.innerHeight));
        setPointer(nx, ny);
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) pinchStartDist = 0;
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: true });
    el.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
    };
  }, [targetRef, setPointer, setZoom]);
}

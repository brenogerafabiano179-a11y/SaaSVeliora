"use client";

import { useEffect, useRef } from "react";
import { useExperienceStore, type ExperienceStateShape } from "@/store/experienceStore";

/**
 * Renders a single number that changes every scroll/pointer tick without
 * going through React's render cycle — it subscribes to the store
 * directly and writes textContent imperatively. HUD numbers update far
 * more often than anything else on screen; this keeps that hot path free
 * of React re-renders.
 */
export function LiveReadout({
  selector,
  format,
  className,
}: {
  selector: (s: ExperienceStateShape) => number;
  format: (v: number) => string;
  className?: string;
}) {
  const spanRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const write = () => {
      if (spanRef.current) spanRef.current.textContent = format(selector(useExperienceStore.getState()));
    };
    write();
    return useExperienceStore.subscribe(write);
  }, [selector, format]);

  return <span ref={spanRef} className={className} />;
}

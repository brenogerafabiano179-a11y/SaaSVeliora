"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useExperienceStore } from "@/store/experienceStore";
import type { QualityTier } from "@/lib/scenes";

const COUNTS: Record<QualityTier, number> = {
  low: 900,
  medium: 3200,
  high: 7000,
};

/** Ambient background star field. Instanced points, tiered by device quality. */
export function StarField({ quality }: { quality: QualityTier }) {
  const groupRef = useRef<THREE.Points>(null);
  const count = COUNTS[quality];

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 20 + Math.random() * 60;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = radius * Math.cos(phi);
    }
    return arr;
  }, [count]);

  useFrame((_, dt) => {
    const points = groupRef.current;
    if (!points) return;
    const { pointer, timeFrozen } = useExperienceStore.getState();
    if (!timeFrozen) {
      points.rotation.y += dt * 0.004;
      points.rotation.x += dt * 0.0009;
    }
    points.position.x = -pointer.x * 0.6;
    points.position.y = -pointer.y * 0.4;
  });

  return (
    <points ref={groupRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.055}
        sizeAttenuation
        color="#dfe6ff"
        transparent
        opacity={0.75}
        depthWrite={false}
      />
    </points>
  );
}

"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useExperienceStore } from "@/store/experienceStore";
import { sceneWeight, SCENES } from "@/lib/scenes";
import { damp } from "@/lib/physics/spacetime";
import type { QualityTier } from "@/lib/scenes";

const scene = SCENES.find((s) => s.id === "horizon")!;
const LINE_COUNTS: Record<QualityTier, number> = { low: 18, medium: 32, high: 48 };

/**
 * Crossing the event horizon: the environment stops reading as "a place"
 * and starts reading as "a direction" — a ring of temporal lines
 * surrounds the camera, standing in for spacetime becoming extremely
 * curved. This is an artistic visualization; it does not claim to show
 * what actually happens inside a real black hole.
 */
export function HorizonLines({ quality }: { quality: QualityTier }) {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.LineBasicMaterial>(null);
  const opacityRef = useRef(0);

  const count = LINE_COUNTS[quality];

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 2 * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = 2.4 + (i % 3) * 0.6;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      arr[i * 6] = x;
      arr[i * 6 + 1] = y;
      arr[i * 6 + 2] = -9;
      arr[i * 6 + 3] = x;
      arr[i * 6 + 4] = y;
      arr[i * 6 + 5] = 5;
    }
    return arr;
  }, [count]);

  useFrame((_, dt) => {
    const clampedDt = Math.min(Math.max(dt, 1 / 240), 0.1);
    const state = useExperienceStore.getState();
    const weight = sceneWeight(state.progress, scene, 0.1);
    opacityRef.current = damp(opacityRef.current, weight, 3, clampedDt);

    const group = groupRef.current;
    if (group) {
      group.visible = opacityRef.current > 0.003;
      if (!state.timeFrozen) group.rotation.z += clampedDt * 0.03;
    }
    if (matRef.current) matRef.current.opacity = opacityRef.current * 0.4;
  });

  return (
    <group ref={groupRef}>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          ref={matRef}
          color="#9fb6ff"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>
    </group>
  );
}

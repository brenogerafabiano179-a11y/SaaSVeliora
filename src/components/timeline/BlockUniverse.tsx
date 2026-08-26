"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useExperienceStore } from "@/store/experienceStore";
import { sceneWeight, SCENES, T_MIN, T_MAX } from "@/lib/scenes";
import { damp, lerp } from "@/lib/physics/spacetime";
import type { QualityTier } from "@/lib/scenes";

const scene = SCENES.find((s) => s.id === "block")!;

const CURVE_COUNTS: Record<QualityTier, number> = { low: 14, medium: 30, high: 54 };
const SAMPLES_PER_CURVE = 34;

// Deterministic PRNG so the "block" looks the same on every load/refresh.
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The star-lifecycle chain: several fixed states along one worldline, all shown at once. */
const STAR_LIFE = [
  { t: -9, size: 0.05, color: "#5f7bff", label: "a star is born" },
  { t: -4, size: 0.11, color: "#ffd27a", label: "main sequence" },
  { t: 1, size: 0.16, color: "#ffb361", label: "main sequence" },
  { t: 4.2, size: 0.4, color: "#ffffff", label: "supernova" },
  { t: 6, size: 0.09, color: "#8892a8", label: "remnant" },
  { t: 9, size: 0.06, color: "#565f75", label: "remnant" },
];

function starPath(t: number): THREE.Vector3 {
  return new THREE.Vector3(Math.sin(t * 0.2) * 1.6, 1.4, Math.cos(t * 0.2) * 1.6 - 1);
}

/**
 * THE BLOCK — pulls the camera back far enough to reveal that the
 * "present" explored so far was one thin slice of a much larger structure:
 * thousands of worldlines coexisting across the whole timeline at once.
 * This is a conceptual illustration of the block-universe / eternalism
 * idea from relativity, not a claim that past and future literally
 * coexist — the HUD says so explicitly while this scene is active.
 */
export function BlockUniverse({ quality }: { quality: QualityTier }) {
  const groupRef = useRef<THREE.Group>(null);
  const linesRef = useRef<THREE.LineSegments>(null);
  const lineMatRef = useRef<THREE.LineBasicMaterial>(null);
  const boxMatRef = useRef<THREE.LineBasicMaterial>(null);
  const starMatRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const starLineMatRef = useRef<THREE.LineBasicMaterial>(null);
  const opacityRef = useRef(0);
  const elapsed = useRef(0);

  const curveCount = CURVE_COUNTS[quality];

  const positions = useMemo(() => {
    const rnd = mulberry32(1337);
    const segmentCount = curveCount * (SAMPLES_PER_CURVE - 1);
    const arr = new Float32Array(segmentCount * 2 * 3);
    let cursor = 0;
    for (let c = 0; c < curveCount; c++) {
      const freqX = 0.15 + rnd() * 0.35;
      const freqY = 0.1 + rnd() * 0.3;
      const freqZ = 0.12 + rnd() * 0.3;
      const phaseX = rnd() * Math.PI * 2;
      const phaseY = rnd() * Math.PI * 2;
      const phaseZ = rnd() * Math.PI * 2;
      const ampX = 1.5 + rnd() * 3.5;
      const ampY = 1 + rnd() * 3;
      const ampZ = 1.5 + rnd() * 3.5;
      const offX = (rnd() - 0.5) * 6;
      const offY = (rnd() - 0.5) * 6;
      const offZ = (rnd() - 0.5) * 6;

      let prev: THREE.Vector3 | null = null;
      for (let s = 0; s < SAMPLES_PER_CURVE; s++) {
        const t = lerp(T_MIN, T_MAX, s / (SAMPLES_PER_CURVE - 1));
        const p = new THREE.Vector3(
          Math.sin(t * freqX + phaseX) * ampX + offX,
          Math.sin(t * freqY + phaseY) * ampY + offY,
          Math.cos(t * freqZ + phaseZ) * ampZ + offZ
        );
        if (prev) {
          arr[cursor++] = prev.x;
          arr[cursor++] = prev.y;
          arr[cursor++] = prev.z;
          arr[cursor++] = p.x;
          arr[cursor++] = p.y;
          arr[cursor++] = p.z;
        }
        prev = p;
      }
    }
    return arr;
  }, [curveCount]);

  const boxPositions = useMemo(() => {
    const geo = new THREE.BoxGeometry(11, 8, 11);
    const edges = new THREE.EdgesGeometry(geo);
    return edges.attributes.position.array as Float32Array;
  }, []);

  const starLinePositions = useMemo(() => {
    const arr = new Float32Array(STAR_LIFE.length * 3);
    STAR_LIFE.forEach((s, i) => {
      const p = starPath(s.t);
      arr[i * 3] = p.x;
      arr[i * 3 + 1] = p.y;
      arr[i * 3 + 2] = p.z;
    });
    return arr;
  }, []);

  useFrame((_, dt) => {
    const clampedDt = Math.min(Math.max(dt, 1 / 240), 0.1);
    elapsed.current += clampedDt;
    const state = useExperienceStore.getState();
    const weight = sceneWeight(state.progress, scene, 0.06);
    opacityRef.current = damp(opacityRef.current, weight, 3.5, clampedDt);

    const group = groupRef.current;
    if (group) {
      group.visible = opacityRef.current > 0.003;
      if (!state.timeFrozen) group.rotation.y = elapsed.current * 0.02;
    }
    if (!group || !group.visible) return;

    if (lineMatRef.current) lineMatRef.current.opacity = opacityRef.current * 0.22;
    if (boxMatRef.current) boxMatRef.current.opacity = opacityRef.current * 0.18;
    if (starLineMatRef.current) starLineMatRef.current.opacity = opacityRef.current * 0.5;
    starMatRefs.current.forEach((mat) => {
      if (mat) mat.opacity = opacityRef.current;
    });
  });

  return (
    <group ref={groupRef}>
      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          ref={lineMatRef}
          color="#7c93ff"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>

      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[boxPositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial ref={boxMatRef} color="#4a5578" transparent opacity={0} depthWrite={false} />
      </lineSegments>

      <threeLine>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starLinePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          ref={starLineMatRef}
          color="#ffcf8a"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </threeLine>

      {STAR_LIFE.map((star, i) => (
        <mesh key={star.t} position={starPath(star.t)}>
          <sphereGeometry args={[star.size, 20, 20]} />
          <meshBasicMaterial
            ref={(m) => {
              starMatRefs.current[i] = m;
            }}
            color={star.color}
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

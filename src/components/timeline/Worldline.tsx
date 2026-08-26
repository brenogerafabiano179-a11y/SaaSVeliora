"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { useExperienceStore } from "@/store/experienceStore";
import { sceneWeight, SCENES, T_MIN, T_MAX } from "@/lib/scenes";
import { damp, lerp, smoothstep, clamp } from "@/lib/physics/spacetime";
import { pathAt, WORLDLINE_MARKERS } from "./worldlinePath";

const scene = SCENES.find((s) => s.id === "worldline")!;
const SAMPLE_COUNT = 160;

/**
 * Teaches the "worldline" concept: a sphere moves through space as the
 * user moves through this scene's slice of the timeline. Scrub far enough
 * and every position it ever occupied becomes visible at once as a single
 * curve — the object's full worldline through spacetime.
 */
export function Worldline() {
  const groupRef = useRef<THREE.Group>(null);
  const sphereRef = useRef<THREE.Mesh>(null);
  const lineRef = useRef<THREE.Line | null>(null);
  const lineMatRef = useRef<THREE.LineBasicMaterial>(null);
  const opacityRef = useRef(0);
  const revealRef = useRef(0);

  const linePositions = useMemo(() => {
    const arr = new Float32Array(SAMPLE_COUNT * 3);
    for (let i = 0; i < SAMPLE_COUNT; i++) {
      const t = lerp(T_MIN, T_MAX, i / (SAMPLE_COUNT - 1));
      const p = pathAt(t);
      arr[i * 3] = p.x;
      arr[i * 3 + 1] = p.y;
      arr[i * 3 + 2] = p.z;
    }
    return arr;
  }, []);

  const markerPositions = useMemo(
    () => WORLDLINE_MARKERS.map((t) => ({ t, p: pathAt(t) })),
    []
  );
  const markerMatRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const markerLabelRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useFrame((_, dt) => {
    const clampedDt = Math.min(Math.max(dt, 1 / 240), 0.1);
    const state = useExperienceStore.getState();
    const weight = sceneWeight(state.progress, scene, 0.05);
    opacityRef.current = damp(opacityRef.current, weight, 4, clampedDt);

    const group = groupRef.current;
    if (group) group.visible = opacityRef.current > 0.003;
    if (!group || !group.visible) return;

    const local = clamp((state.progress - scene.start) / (scene.end - scene.start), 0, 1);
    const localT = lerp(T_MIN, T_MAX, local);

    // Past ~65% through the scene, the full worldline reveals itself.
    const revealTarget = smoothstep(0.62, 0.85, local);
    revealRef.current = damp(revealRef.current, revealTarget, 3, clampedDt);

    const target = pathAt(localT);
    if (sphereRef.current) {
      sphereRef.current.position.lerp(target, 1 - Math.exp(-6 * clampedDt));
      const mat = sphereRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = opacityRef.current;
    }

    if (lineRef.current) {
      const drawRange = Math.max(2, Math.floor(SAMPLE_COUNT * local));
      lineRef.current.geometry.setDrawRange(0, drawRange);
    }
    if (lineMatRef.current) {
      lineMatRef.current.opacity = opacityRef.current * (0.15 + revealRef.current * 0.55);
    }

    markerPositions.forEach(({ t }, i) => {
      const visible = t <= localT + 0.15;
      const alpha = opacityRef.current * revealRef.current * (visible ? 1 : 0);
      const mat = markerMatRefs.current[i];
      if (mat) mat.opacity = alpha;
      const label = markerLabelRefs.current[i];
      if (label) label.style.opacity = String(alpha);
    });
  });

  return (
    <group ref={groupRef}>
      <mesh ref={sphereRef}>
        <sphereGeometry args={[0.14, 24, 24]} />
        <meshBasicMaterial color="#eaf1ff" transparent opacity={0} />
      </mesh>

      <threeLine ref={lineRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          ref={lineMatRef}
          color="#6f8dff"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </threeLine>

      {markerPositions.map(({ t, p }, i) => (
        <group key={t} position={p}>
          <mesh>
            <sphereGeometry args={[0.05, 12, 12]} />
            <meshBasicMaterial
              ref={(m) => {
                markerMatRefs.current[i] = m;
              }}
              color="#9db6ff"
              transparent
              opacity={0}
              depthWrite={false}
            />
          </mesh>
          <Html center position={[0, 0.22, 0]} style={{ pointerEvents: "none" }}>
            <span
              ref={(el) => {
                markerLabelRefs.current[i] = el;
              }}
              className="whitespace-nowrap font-mono text-[10px] tracking-[0.2em] text-[#c9d6ff] opacity-0"
            >
              {`t = ${t >= 0 ? "+" : ""}${t}`}
            </span>
          </Html>
        </group>
      ))}
    </group>
  );
}

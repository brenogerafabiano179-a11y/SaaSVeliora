"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { useExperienceStore } from "@/store/experienceStore";
import { sceneWeight, SCENES } from "@/lib/scenes";
import { damp } from "@/lib/physics/spacetime";
import { temporalWindowVertex, temporalWindowFragment } from "@/lib/shaders/temporalWindow";

const scene = SCENES.find((s) => s.id === "windows")!;

const STATES = [
  { id: 0, label: "being built" },
  { id: 1, label: "complete" },
  { id: 2, label: "occupied" },
  { id: 3, label: "empty" },
  { id: 4, label: "abandoned" },
  { id: 5, label: "gone" },
];

const RADIUS = 4.6;

/**
 * LOOKING THROUGH TIME. A fixed camera sits at the center of a ring of
 * "windows," each showing the same room at a different point in its
 * history, all visible simultaneously — look around (mouse / drag) to
 * move between moments instead of scrolling through them.
 */
export function TemporalWindows() {
  const groupRef = useRef<THREE.Group>(null);
  const uniformsRef = useRef(
    STATES.map(() => ({
      uTime: { value: 0 },
      uStateId: { value: 0 },
      uOpacity: { value: 0 },
    }))
  );
  const opacityRef = useRef(0);
  const elapsed = useRef(0);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const windows = useMemo(
    () =>
      STATES.map((s, i) => {
        const angle = (i / STATES.length) * Math.PI * 2;
        const position: [number, number, number] = [
          Math.sin(angle) * RADIUS,
          Math.sin(i * 1.7) * 0.4,
          Math.cos(angle) * RADIUS,
        ];
        const rotationY = angle + Math.PI;
        return { ...s, position, rotationY };
      }),
    []
  );

  useFrame((_, dt) => {
    const clampedDt = Math.min(Math.max(dt, 1 / 240), 0.1);
    elapsed.current += clampedDt;
    const state = useExperienceStore.getState();
    const weight = sceneWeight(state.progress, scene, 0.06);
    opacityRef.current = damp(opacityRef.current, weight, 3, clampedDt);

    const group = groupRef.current;
    const visible = opacityRef.current > 0.003;
    if (group) group.visible = visible;

    // Html overlays ignore Object3D.visible, so their fade is driven here too.
    labelRefs.current.forEach((label) => {
      if (label) label.style.opacity = visible ? String(opacityRef.current) : "0";
    });

    if (!visible) return;

    uniformsRef.current.forEach((u) => {
      u.uTime.value = elapsed.current;
      u.uOpacity.value = opacityRef.current;
    });
  });

  return (
    <group ref={groupRef}>
      {windows.map((w, i) => (
        <group key={w.id} position={w.position} rotation={[0, w.rotationY, 0]}>
          <mesh>
            <planeGeometry args={[2.3, 1.5]} />
            <shaderMaterial
              vertexShader={temporalWindowVertex}
              fragmentShader={temporalWindowFragment}
              uniforms={{ ...uniformsRef.current[i], uStateId: { value: w.id } }}
              transparent
              side={THREE.DoubleSide}
            />
          </mesh>
          <lineSegments>
            <edgesGeometry args={[new THREE.PlaneGeometry(2.3, 1.5)]} />
            <lineBasicMaterial color="#8fa2d6" transparent opacity={0.35} />
          </lineSegments>
          <Html center position={[0, -0.95, 0]} style={{ pointerEvents: "none" }}>
            <span
              ref={(el) => {
                labelRefs.current[i] = el;
              }}
              className="whitespace-nowrap font-mono text-[9px] tracking-[0.25em] text-[#c9d6ff] uppercase opacity-0"
            >
              {w.label}
            </span>
          </Html>
        </group>
      ))}
    </group>
  );
}

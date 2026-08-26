"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useExperienceStore } from "@/store/experienceStore";
import { sceneWeight, SCENES } from "@/lib/scenes";
import { damp, lensFactor } from "@/lib/physics/spacetime";
import { accretionDiskVertex, accretionDiskFragment } from "@/lib/shaders/accretionDisk";
import { eventHorizonVertex, eventHorizonFragment } from "@/lib/shaders/eventHorizon";
import type { QualityTier } from "@/lib/scenes";
import { HOLE_POSITION, HORIZON_RADIUS, DISK_INNER, DISK_OUTER } from "@/lib/blackholeConfig";

const approachScene = SCENES.find((s) => s.id === "approach")!;
const horizonScene = SCENES.find((s) => s.id === "horizon")!;

const LENSED_STAR_COUNTS: Record<QualityTier, number> = { low: 220, medium: 480, high: 820 };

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

/**
 * The black hole: an event-horizon shell, a shader-driven accretion disk,
 * and a field of background stars whose positions are bent toward a ring
 * around the silhouette as an approximation of gravitational lensing.
 * See lib/physics/spacetime.ts for exactly which parts of this are real
 * math vs. artistic license.
 */
export function BlackHole({ quality }: { quality: QualityTier }) {
  const groupRef = useRef<THREE.Group>(null);
  const diskMatRef = useRef<THREE.ShaderMaterial>(null);
  const horizonMatRef = useRef<THREE.ShaderMaterial>(null);
  const starsMatRef = useRef<THREE.PointsMaterial>(null);
  const opacityRef = useRef(0);
  const elapsed = useRef(0);

  const starCount = LENSED_STAR_COUNTS[quality];

  const starPositions = useMemo(() => {
    const rnd = mulberry32(42);
    const arr = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      // All positions here are LOCAL to the black-hole group (hole sits at
      // local origin), so the group's own transform carries them along.
      const theta = rnd() * Math.PI * 2;
      const phi = Math.acos(2 * rnd() - 1);
      const radius = HORIZON_RADIUS * (1.1 + rnd() * 9);
      const original = new THREE.Vector3(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi) * 0.4
      );

      const distFromCenter = original.length();
      const bendAmount = lensFactor(distFromCenter, HORIZON_RADIUS);

      const dir2 = new THREE.Vector2(original.x, original.y);
      if (dir2.lengthSq() < 0.0001) dir2.set(1, 0);
      dir2.normalize();
      const ringRadius = HORIZON_RADIUS * 1.15;
      const ringPos = new THREE.Vector3(dir2.x * ringRadius, dir2.y * ringRadius, 0);

      const bent = original.clone().lerp(ringPos, bendAmount * 0.85);
      arr[i * 3] = bent.x;
      arr[i * 3 + 1] = bent.y;
      arr[i * 3 + 2] = bent.z;

      const brightness = 0.5 + bendAmount * 0.9;
      colors[i * 3] = 0.75 * brightness;
      colors[i * 3 + 1] = 0.83 * brightness;
      colors[i * 3 + 2] = 1.0 * brightness;
    }
    return { positions: arr, colors };
  }, [starCount]);

  const diskUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uInnerRadius: { value: DISK_INNER },
      uOuterRadius: { value: DISK_OUTER },
      uIntensity: { value: 0 },
    }),
    []
  );
  const horizonUniforms = useMemo(() => ({ uRimIntensity: { value: 0 } }), []);

  useFrame((_, dt) => {
    const clampedDt = Math.min(Math.max(dt, 1 / 240), 0.1);
    elapsed.current += clampedDt;
    const state = useExperienceStore.getState();
    const weight = Math.min(
      1,
      sceneWeight(state.progress, approachScene, 0.08) + sceneWeight(state.progress, horizonScene, 0.1)
    );
    opacityRef.current = damp(opacityRef.current, weight, 3, clampedDt);

    const group = groupRef.current;
    if (group) group.visible = opacityRef.current > 0.003;
    if (!group || !group.visible) return;

    if (diskMatRef.current) {
      diskUniforms.uTime.value = elapsed.current;
      diskUniforms.uIntensity.value = opacityRef.current;
    }
    if (horizonMatRef.current) {
      horizonUniforms.uRimIntensity.value = opacityRef.current * 1.4;
    }
    if (starsMatRef.current) {
      starsMatRef.current.opacity = opacityRef.current;
    }
    if (!state.timeFrozen) group.rotation.y += clampedDt * 0.015;
  });

  const diskGeometry = useMemo(() => new THREE.RingGeometry(DISK_INNER, DISK_OUTER, 128, 1), []);

  return (
    <group ref={groupRef} position={HOLE_POSITION}>
      <mesh geometry={diskGeometry} rotation={[Math.PI / 2.35, 0, 0]}>
        <shaderMaterial
          ref={diskMatRef}
          vertexShader={accretionDiskVertex}
          fragmentShader={accretionDiskFragment}
          uniforms={diskUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <mesh>
        <sphereGeometry args={[HORIZON_RADIUS, 48, 48]} />
        <shaderMaterial
          ref={horizonMatRef}
          vertexShader={eventHorizonVertex}
          fragmentShader={eventHorizonFragment}
          uniforms={horizonUniforms}
          transparent
        />
      </mesh>

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starPositions.positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[starPositions.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          ref={starsMatRef}
          vertexColors
          size={0.045}
          sizeAttenuation
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

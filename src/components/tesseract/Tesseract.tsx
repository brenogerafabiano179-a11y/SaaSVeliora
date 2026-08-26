"use client";

import { useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { Trail } from "@react-three/drei";
import {
  TESSERACT_VERTICES,
  TESSERACT_EDGES,
  rotate4D,
  project4Dto3D,
} from "@/lib/physics/tesseract";
import { useExperienceStore } from "@/store/experienceStore";
import { sceneWeight, SCENES } from "@/lib/scenes";
import { damp } from "@/lib/physics/spacetime";
import type { QualityTier } from "@/lib/scenes";

const scene = SCENES.find((s) => s.id === "tesseract")!;
const TRAIL_VERTICES = [0, 3, 5, 9, 10, 15];

/**
 * The 4D object: a tesseract projected into 3D. Two things drive its shape
 * — a slow continuous rotation through the XW/YW/ZW planes (so it never
 * looks like a static wireframe cube-in-cube) and the global `w` control,
 * which shifts the 4D "eye" and makes vertices swap which look nearer or
 * farther, the classic tesseract illusion, here tied directly to the user.
 * Drag with the mouse/finger to spin the projection manually.
 */
export function Tesseract({ quality }: { quality: QualityTier }) {
  const groupRef = useRef<THREE.Group>(null);
  const linesRef = useRef<THREE.LineSegments>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const opacityRef = useRef(0);

  const drag = useRef({ active: false, lastX: 0, lastY: 0, xy: 0, yw: 0 });
  const elapsed = useRef(0);

  const edgePositions = useMemo(
    () => new Float32Array(TESSERACT_EDGES.length * 2 * 3),
    []
  );
  const edgeColors = useMemo(
    () => new Float32Array(TESSERACT_EDGES.length * 2 * 3),
    []
  );
  const vertexPositions = useMemo(
    () => new Float32Array(TESSERACT_VERTICES.length * 3),
    []
  );
  const vertexColors = useMemo(
    () => new Float32Array(TESSERACT_VERTICES.length * 3),
    []
  );

  const trailPositions = useRef(
    TRAIL_VERTICES.map(() => new THREE.Vector3())
  );

  const showTrails = quality !== "low";

  useFrame((_, dt) => {
    const clampedDt = Math.min(Math.max(dt, 1 / 240), 0.1);
    elapsed.current += clampedDt;
    const state = useExperienceStore.getState();
    const weight = sceneWeight(state.progress, scene, 0.06);
    opacityRef.current = damp(opacityRef.current, weight, 4, clampedDt);

    const group = groupRef.current;
    if (group) {
      group.visible = opacityRef.current > 0.003;
      const s = 1.15 + opacityRef.current * 0.05;
      group.scale.setScalar(s);
    }
    if (!group || !group.visible) return;

    const rotation = {
      xw: elapsed.current * 0.15,
      yw: elapsed.current * 0.11 + drag.current.yw,
      zw: elapsed.current * 0.09,
      xy: drag.current.xy,
    };

    const projected: [number, number, number][] = TESSERACT_VERTICES.map((v) => {
      const rotated = rotate4D(v, rotation);
      return project4Dto3D(rotated, state.w, 3.2);
    });

    for (let i = 0; i < projected.length; i++) {
      const [x, y, z] = projected[i];
      vertexPositions[i * 3] = x;
      vertexPositions[i * 3 + 1] = y;
      vertexPositions[i * 3 + 2] = z;

      // Depth cue: vertices whose 4th coordinate sits closer to the "eye"
      // (after the w-control shift) read brighter — the only visual hint
      // that this is a shadow of something with one dimension more than
      // what's on screen.
      const rotatedW = rotate4D(TESSERACT_VERTICES[i], rotation)[3] + state.w;
      const brightness = THREE.MathUtils.clamp(0.35 + (rotatedW + 1) * 0.4, 0.15, 1);
      vertexColors[i * 3] = 0.65 * brightness;
      vertexColors[i * 3 + 1] = 0.78 * brightness;
      vertexColors[i * 3 + 2] = 1.0 * brightness;
    }

    TESSERACT_EDGES.forEach(([a, b], idx) => {
      const pa = projected[a];
      const pb = projected[b];
      edgePositions[idx * 6] = pa[0];
      edgePositions[idx * 6 + 1] = pa[1];
      edgePositions[idx * 6 + 2] = pa[2];
      edgePositions[idx * 6 + 3] = pb[0];
      edgePositions[idx * 6 + 4] = pb[1];
      edgePositions[idx * 6 + 5] = pb[2];

      edgeColors[idx * 6] = vertexColors[a * 3];
      edgeColors[idx * 6 + 1] = vertexColors[a * 3 + 1];
      edgeColors[idx * 6 + 2] = vertexColors[a * 3 + 2];
      edgeColors[idx * 6 + 3] = vertexColors[b * 3];
      edgeColors[idx * 6 + 4] = vertexColors[b * 3 + 1];
      edgeColors[idx * 6 + 5] = vertexColors[b * 3 + 2];
    });

    if (linesRef.current) {
      const geom = linesRef.current.geometry;
      (geom.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (geom.attributes.color as THREE.BufferAttribute).needsUpdate = true;
      const mat = linesRef.current.material as THREE.LineBasicMaterial;
      mat.opacity = opacityRef.current * 0.85;
    }
    if (pointsRef.current) {
      const geom = pointsRef.current.geometry;
      (geom.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (geom.attributes.color as THREE.BufferAttribute).needsUpdate = true;
      const mat = pointsRef.current.material as THREE.PointsMaterial;
      mat.opacity = opacityRef.current;
    }

    if (showTrails) {
      TRAIL_VERTICES.forEach((vertexIndex, i) => {
        const [x, y, z] = projected[vertexIndex];
        trailPositions.current[i].set(x, y, z);
      });
    }
  });

  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    drag.current.active = true;
    drag.current.lastX = e.clientX;
    drag.current.lastY = e.clientY;
    (e.target as Element).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current.active) return;
    const dx = e.clientX - drag.current.lastX;
    const dy = e.clientY - drag.current.lastY;
    drag.current.lastX = e.clientX;
    drag.current.lastY = e.clientY;
    drag.current.xy += dx * 0.005;
    drag.current.yw += dy * 0.005;
  };
  const onPointerUp = () => {
    drag.current.active = false;
  };

  return (
    <group
      ref={groupRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
    >
      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[edgePositions, 3]} />
          <bufferAttribute attach="attributes-color" args={[edgeColors, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>

      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[vertexPositions, 3]} />
          <bufferAttribute attach="attributes-color" args={[vertexColors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          vertexColors
          size={0.09}
          sizeAttenuation
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {showTrails &&
        TRAIL_VERTICES.map((vertexIndex, i) => (
          <Trail
            key={vertexIndex}
            width={0.6}
            length={4}
            color={new THREE.Color("#8fb4ff")}
            attenuation={(t) => t * t}
            decay={1}
          >
            <TrailAnchor target={trailPositions.current[i]} />
          </Trail>
        ))}

      {/* invisible hit-plane so drag-to-rotate works even between the sparse lines/points */}
      <mesh visible={false}>
        <sphereGeometry args={[2.2, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </group>
  );
}

/** Tiny helper mesh that copies a mutable Vector3 each frame, so <Trail> has a moving target. */
function TrailAnchor({ target }: { target: THREE.Vector3 }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(() => {
    ref.current?.position.copy(target);
  });
  return (
    <mesh ref={ref} visible={false}>
      <sphereGeometry args={[0.01, 4, 4]} />
    </mesh>
  );
}

"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useExperienceStore } from "@/store/experienceStore";
import { damp } from "@/lib/physics/spacetime";
import { blendedCameraTarget } from "@/lib/cameraPath";

/**
 * Cinematic camera: no OrbitControls. Position/FOV are driven by a
 * hand-authored per-scene target (cameraPath.ts) blended by the current
 * timeline progress, with mouse parallax, idle drift, pinch-zoom and a
 * shake that grows with scroll velocity layered on top — all critically
 * damped so nothing snaps.
 */
export function CameraRig() {
  const { camera } = useThree();
  const shake = useRef(new THREE.Vector3());
  const lastProgress = useRef(0);
  const velocity = useRef(0);
  const elapsed = useRef(0);

  useFrame((_, dt) => {
    const clampedDt = Math.min(Math.max(dt, 1 / 240), 0.1);
    elapsed.current += clampedDt;
    const state = useExperienceStore.getState();
    const { progress, pointer, zoom, timeFrozen } = state;

    const rawVelocity = timeFrozen ? 0 : Math.abs(progress - lastProgress.current) / clampedDt;
    lastProgress.current = progress;
    velocity.current = damp(velocity.current, Math.min(rawVelocity * 4, 1), 6, clampedDt);

    const target = blendedCameraTarget(progress);

    const parallaxX = pointer.x * 0.4;
    const parallaxY = -pointer.y * 0.25;

    const driftX = Math.sin(elapsed.current * 0.08) * 0.12;
    const driftY = Math.cos(elapsed.current * 0.11) * 0.08;

    const shakeAmp = velocity.current * 0.05;
    shake.current.set(
      (Math.sin(elapsed.current * 37.1) * shakeAmp),
      (Math.cos(elapsed.current * 29.3) * shakeAmp),
      0
    );

    const desiredX = target.pos[0] * zoom + parallaxX + driftX + shake.current.x;
    const desiredY = target.pos[1] * zoom + parallaxY + driftY + shake.current.y;
    const desiredZ = target.pos[2] * zoom;

    camera.position.x = damp(camera.position.x, desiredX, 3.2, clampedDt);
    camera.position.y = damp(camera.position.y, desiredY, 3.2, clampedDt);
    camera.position.z = damp(camera.position.z, desiredZ, 2.2, clampedDt);

    camera.lookAt(pointer.x * 0.3, -pointer.y * 0.2, desiredZ - 4);

    if (camera instanceof THREE.PerspectiveCamera) {
      const desiredFov = target.fov + velocity.current * 4;
      if (Math.abs(camera.fov - desiredFov) > 0.01) {
        camera.fov = damp(camera.fov, desiredFov, 2.5, clampedDt);
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
}

import * as THREE from "three";
import {
  computeCskBoltSceneLayout,
  createCskHeadGeometry,
  createCskHelicalThreadGeometry,
  createCskSocketRecessGeometry,
  type CskBoltSceneLayout,
} from "./cskBoltGeometry";

/**
 * Sectional anatomical geometry builders for the CSK Bolt cinematic exploded view.
 * Reuses conical countersunk head, recessed hex socket, and catalogue-pitch thread
 * builders directly from `cskBoltGeometry.ts`.
 */

export interface CskBoltExplodedGeometries {
  head: THREE.BufferGeometry;
  socketRecess: THREE.BufferGeometry;
  shankZone: THREE.BufferGeometry;
  threadCoreZone: THREE.BufferGeometry;
  helicalThread: THREE.BufferGeometry;
  tipZone: THREE.BufferGeometry;
  dispose: () => void;
}

export function createCskShankZoneGeometry(
  layout: CskBoltSceneLayout
): THREE.BufferGeometry {
  const {
    headBackZ,
    coneJoinRadius,
    filletStartZ,
    shankRadius,
    runoutStartZ,
    threadStartZ,
    minorRadius,
  } = layout;

  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0, threadStartZ),
    new THREE.Vector2(minorRadius, threadStartZ),
    new THREE.Vector2(shankRadius, runoutStartZ),
    new THREE.Vector2(shankRadius, filletStartZ),
  ];

  const filletSegments = 6;
  const filletSpanZ = headBackZ - filletStartZ;
  const filletRadialSpan = coneJoinRadius - shankRadius;

  for (let k = 1; k <= filletSegments; k++) {
    const angle = (k / filletSegments) * (Math.PI / 2);
    const r = shankRadius + (1 - Math.cos(angle)) * filletRadialSpan;
    const z = filletStartZ + Math.sin(angle) * filletSpanZ;
    profile.push(new THREE.Vector2(r, z));
  }

  profile.push(new THREE.Vector2(0, headBackZ));

  const lathe = new THREE.LatheGeometry(profile, 48);
  lathe.rotateX(Math.PI / 2);
  lathe.computeVertexNormals();
  lathe.computeBoundingSphere();
  return lathe;
}

export function createCskThreadCoreZoneGeometry(
  layout: CskBoltSceneLayout
): THREE.BufferGeometry {
  const { threadStartZ, threadEndZ, minorRadius } = layout;

  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0, threadEndZ),
    new THREE.Vector2(minorRadius, threadEndZ),
    new THREE.Vector2(minorRadius, threadStartZ),
    new THREE.Vector2(0, threadStartZ),
  ];

  const lathe = new THREE.LatheGeometry(profile, 48);
  lathe.rotateX(Math.PI / 2);
  lathe.computeVertexNormals();
  lathe.computeBoundingSphere();
  return lathe;
}

export function createCskTipZoneGeometry(
  layout: CskBoltSceneLayout
): THREE.BufferGeometry {
  const { threadEndZ, minorRadius, tipChamferEndZ, tipRadius } = layout;

  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0, tipChamferEndZ),
    new THREE.Vector2(tipRadius, tipChamferEndZ),
    new THREE.Vector2(minorRadius, threadEndZ),
    new THREE.Vector2(0, threadEndZ),
  ];

  const lathe = new THREE.LatheGeometry(profile, 48);
  lathe.rotateX(Math.PI / 2);
  lathe.computeVertexNormals();
  lathe.computeBoundingSphere();
  return lathe;
}

export function createCskBoltExplodedGeometries(
  layout: CskBoltSceneLayout = computeCskBoltSceneLayout()
): CskBoltExplodedGeometries {
  const head = createCskHeadGeometry(layout);
  const socketRecess = createCskSocketRecessGeometry(layout);
  const shankZone = createCskShankZoneGeometry(layout);
  const threadCoreZone = createCskThreadCoreZoneGeometry(layout);
  const helicalThread = createCskHelicalThreadGeometry(layout);
  const tipZone = createCskTipZoneGeometry(layout);

  return {
    head,
    socketRecess,
    shankZone,
    threadCoreZone,
    helicalThread,
    tipZone,
    dispose: () => {
      head.dispose();
      socketRecess.dispose();
      shankZone.dispose();
      threadCoreZone.dispose();
      helicalThread.dispose();
      tipZone.dispose();
    },
  };
}

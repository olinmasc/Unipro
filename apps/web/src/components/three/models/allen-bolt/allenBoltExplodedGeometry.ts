import * as THREE from "three";
import {
  computeAllenBoltSceneLayout,
  createAllenHeadGeometry,
  createAllenHelicalThreadGeometry,
  createAllenSocketRecessGeometry,
  type AllenBoltSceneLayout,
} from "./allenBoltGeometry";

/**
 * Sectional anatomical geometry builders for the Allen Bolt cinematic exploded view.
 * Reuses head, recessed hex socket, and illustrative helical thread builders directly
 * from `allenBoltGeometry.ts` and splits the body into cleanly capped solid zones
 * that meet flush with zero seam at explodeProgress = 0.
 */

export interface AllenBoltExplodedGeometries {
  head: THREE.BufferGeometry;
  socketRecess: THREE.BufferGeometry;
  shankZone: THREE.BufferGeometry;
  threadCoreZone: THREE.BufferGeometry;
  helicalThread: THREE.BufferGeometry;
  tipZone: THREE.BufferGeometry;
  dispose: () => void;
}

export function createAllenShankZoneGeometry(
  layout: AllenBoltSceneLayout
): THREE.BufferGeometry {
  const {
    headBackZ,
    underHeadFilletRadius,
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

  const filletSegments = 8;
  const filletSpanZ = headBackZ - filletStartZ;
  const filletRadialSpan = underHeadFilletRadius - shankRadius;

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

export function createAllenThreadCoreZoneGeometry(
  layout: AllenBoltSceneLayout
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

export function createAllenTipZoneGeometry(
  layout: AllenBoltSceneLayout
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

export function createAllenBoltExplodedGeometries(
  layout: AllenBoltSceneLayout = computeAllenBoltSceneLayout()
): AllenBoltExplodedGeometries {
  const head = createAllenHeadGeometry(layout);
  const socketRecess = createAllenSocketRecessGeometry(layout);
  const shankZone = createAllenShankZoneGeometry(layout);
  const threadCoreZone = createAllenThreadCoreZoneGeometry(layout);
  const helicalThread = createAllenHelicalThreadGeometry(layout);
  const tipZone = createAllenTipZoneGeometry(layout);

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

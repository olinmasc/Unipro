import * as THREE from "three";
import {
  computeHexBoltSceneLayout,
  createHelicalThreadGeometry,
  createHexHeadGeometry,
  type HexBoltSceneLayout,
} from "../../hexBoltGeometry";

/**
 * Sectional anatomical geometry builders for the Hex Bolt cinematic exploded view.
 *
 * Reuses `computeHexBoltSceneLayout`, `createHexHeadGeometry`, and
 * `createHelicalThreadGeometry` directly from `hexBoltGeometry.ts` (zero duplicated
 * dimensional math). Splits only the axisymmetric shank/core/tip into three solid,
 * cleanly capped zones that sit flush with zero seam when assembled (explodeProgress = 0).
 */

export interface HexBoltExplodedGeometries {
  head: THREE.BufferGeometry;
  shankZone: THREE.BufferGeometry;
  threadCoreZone: THREE.BufferGeometry;
  helicalThread: THREE.BufferGeometry;
  tipZone: THREE.BufferGeometry;
  dispose: () => void;
}

/**
 * Zone 2: Under-head washer pad, concave fillet transition, cylindrical unthreaded
 * shank, and thread runout taper (closed solid cap at threadStartZ).
 */
export function createHexShankZoneGeometry(
  layout: HexBoltSceneLayout
): THREE.BufferGeometry {
  const {
    headBackZ,
    washerFaceRadius,
    washerStepZ,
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
  const filletSpanZ = washerStepZ - filletStartZ;
  const filletRadialSpan = washerFaceRadius - shankRadius;

  for (let k = 1; k <= filletSegments; k++) {
    const angle = (k / filletSegments) * (Math.PI / 2);
    const r = shankRadius + (1 - Math.cos(angle)) * filletRadialSpan;
    const z = filletStartZ + Math.sin(angle) * filletSpanZ;
    profile.push(new THREE.Vector2(r, z));
  }

  profile.push(new THREE.Vector2(washerFaceRadius, headBackZ));
  profile.push(new THREE.Vector2(0, headBackZ));

  const lathe = new THREE.LatheGeometry(profile, 48);
  lathe.rotateX(Math.PI / 2);
  lathe.computeVertexNormals();
  lathe.computeBoundingSphere();
  return lathe;
}

/**
 * Zone 3 (core): Solid minor-diameter cylindrical core spanning the threaded zone
 * (closed caps at both threadEndZ and threadStartZ), paired with `createHelicalThreadGeometry`.
 */
export function createHexThreadCoreZoneGeometry(
  layout: HexBoltSceneLayout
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

/**
 * Zone 4: Solid chamfered lead-in tip spanning tipChamferEndZ to threadEndZ.
 */
export function createHexTipZoneGeometry(
  layout: HexBoltSceneLayout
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

export function createHexBoltExplodedGeometries(
  layout: HexBoltSceneLayout = computeHexBoltSceneLayout()
): HexBoltExplodedGeometries {
  const head = createHexHeadGeometry(layout);
  const shankZone = createHexShankZoneGeometry(layout);
  const threadCoreZone = createHexThreadCoreZoneGeometry(layout);
  const helicalThread = createHelicalThreadGeometry(layout);
  const tipZone = createHexTipZoneGeometry(layout);

  return {
    head,
    shankZone,
    threadCoreZone,
    helicalThread,
    tipZone,
    dispose: () => {
      head.dispose();
      shankZone.dispose();
      threadCoreZone.dispose();
      helicalThread.dispose();
      tipZone.dispose();
    },
  };
}

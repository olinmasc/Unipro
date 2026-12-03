import * as THREE from "three";
import {
  DEFAULT_HEX_BOLT_DIAMETER,
  getHexBoltDimensionByDiameter,
  type HexBoltDimensionRecord,
} from "@/data/hex-bolt-dimensions";

/**
 * Stage 4.2 Parametric Procedural Hex Bolt Geometry Builders
 *
 * Uses exact d, P, k, s proportions from Catalogue Table 1 (page 4 of ufpl catalogue.pdf)
 * while maintaining normalized scene framing and an explicitly illustrative length preview.
 * Not certified manufacturing CAD geometry.
 *
 * Coordinate convention:
 * - Bolt axis runs along Z, centered around Z = 0:
 *   +Z = Hexagonal bolt head face ("Front" view looks from +Z toward origin)
 *   -Z = Chamfered threaded tip ("Side" view from +X places Head left, Tip right)
 */

export interface HexBoltSceneLayout {
  acrossFlatsHalf: number;
  cornersRadius: number;
  topCircleRadius: number;
  headBackZ: number;
  headTopZ: number;
  topChamferAngleRad: number;
  washerFaceRadius: number;
  washerStepZ: number;
  filletStartZ: number;
  shankRadius: number;
  runoutStartZ: number;
  threadStartZ: number;
  threadEndZ: number;
  minorRadius: number;
  tipChamferEndZ: number;
  tipRadius: number;
  pitchScene: number;
  helicalTurns: number;
  pitchCrestZ1: number;
  pitchCrestZ2: number;
}

const SECTOR_ANGLE = Math.PI / 3;
const HALF_SECTOR = Math.PI / 6;

export const DEFAULT_LENGTH_PREVIEW_RATIO = 0.5;

/**
 * Converts a Catalogue Table 1 record (d, P, k, s in mm) plus an illustrative
 * length preview ratio [0..1] into centered scene coordinates, preserving
 * exact d : P : k : s ratios via a uniform mmToScene scale factor.
 */
export function computeHexBoltSceneLayout(
  spec: Pick<HexBoltDimensionRecord, "d" | "P" | "k" | "s"> = getHexBoltDimensionByDiameter(
    DEFAULT_HEX_BOLT_DIAMETER
  ),
  lengthPreviewRatio: number = DEFAULT_LENGTH_PREVIEW_RATIO
): HexBoltSceneLayout {
  const clampedRatio = Math.max(0, Math.min(1, lengthPreviewRatio));

  // Subtle visual diameter progression (0.72 at M3 to 0.86 at M16) while preserving framing
  const diameterProgress = Math.max(0, Math.min(1, (spec.d - 3) / (16 - 3)));
  const baseVisualShankDia = 0.72 + 0.14 * diameterProgress;

  // Illustrative under-head length multiplier (2.6d Compact -> 3.7d Standard -> 4.8d Extended)
  const bodyInDiameters = 2.6 + 2.2 * clampedRatio;
  const illustrativeBodyMm = spec.d * bodyInDiameters;
  const totalBoltMm = spec.k + illustrativeBodyMm;

  let mmToScene = baseVisualShankDia / spec.d;
  const maxFramedSpan = 3.68;
  if (totalBoltMm * mmToScene > maxFramedSpan) {
    mmToScene = maxFramedSpan / totalBoltMm;
  }

  // Exact proportional scene measurements from Catalogue Table 1 (d, P, k, s)
  const shankRadius = spec.d * 0.5 * mmToScene;
  const acrossFlatsHalf = spec.s * 0.5 * mmToScene;
  const cornersRadius = acrossFlatsHalf / Math.cos(HALF_SECTOR);
  const topCircleRadius = acrossFlatsHalf * 0.94;
  const headHeight = spec.k * mmToScene;
  const pitchScene = spec.P * mmToScene;
  const bodyLength = illustrativeBodyMm * mmToScene;

  // Center entire bolt axially around z = 0 for stable OrbitControls framing
  const totalSpan = headHeight + bodyLength;
  const headTopZ = totalSpan * 0.5;
  const headBackZ = headTopZ - headHeight;
  const tipChamferEndZ = -totalSpan * 0.5;

  const washerFaceRadius = Math.max(
    shankRadius * 1.12,
    acrossFlatsHalf * 0.935
  );
  const washerStepZ = headBackZ - Math.min(headHeight * 0.06, 0.028);
  const filletAxialSpan = Math.min(shankRadius * 0.28, bodyLength * 0.075);
  const filletStartZ = washerStepZ - filletAxialSpan;

  // Thread radial depth proportional to P
  const threadDepth = Math.min(shankRadius * 0.28, pitchScene * 0.56);
  const minorRadius = Math.max(shankRadius * 0.68, shankRadius - threadDepth);

  const tipChamferSpan = Math.min(pitchScene * 0.85, shankRadius * 0.24);
  const threadEndZ = tipChamferEndZ + tipChamferSpan;
  const tipRadius = Math.max(minorRadius * 0.78, minorRadius - tipChamferSpan);

  // Illustrative threaded proportion along body (never presented as thread length b)
  const availableShaft = Math.max(pitchScene * 5, filletStartZ - threadEndZ);
  const threadSpan = availableShaft * 0.68;
  const threadStartZ = threadEndZ + threadSpan;
  const runoutStartZ = Math.min(
    filletStartZ - 0.02,
    threadStartZ + Math.max(pitchScene * 0.9, 0.07)
  );

  const helicalTurns = Math.max(4, threadSpan / pitchScene);

  // Exact Z positions of two adjacent bottom thread crests (theta = 3*pi/2 -> turn = n + 0.75)
  const midTurnIndex = Math.max(1, Math.floor(helicalTurns * 0.45));
  const crestTurn1 = midTurnIndex + 0.75;
  const pitchCrestZ1 = threadStartZ - crestTurn1 * pitchScene;
  const pitchCrestZ2 = pitchCrestZ1 - pitchScene;

  return {
    acrossFlatsHalf,
    cornersRadius,
    topCircleRadius,
    headBackZ,
    headTopZ,
    topChamferAngleRad: (30 * Math.PI) / 180,
    washerFaceRadius,
    washerStepZ,
    filletStartZ,
    shankRadius,
    runoutStartZ,
    threadStartZ,
    threadEndZ,
    minorRadius,
    tipChamferEndZ,
    tipRadius,
    pitchScene,
    helicalTurns,
    pitchCrestZ1,
    pitchCrestZ2,
  };
}

function getHexRadiusAtAngle(theta: number, acrossFlatsHalf: number): {
  radius: number;
  sectorIndex: number;
} {
  const wrapped = ((theta % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const sectorIndex = Math.floor(wrapped / SECTOR_ANGLE) % 6;
  const localAngle = wrapped - sectorIndex * SECTOR_ANGLE - HALF_SECTOR;
  return {
    radius: acrossFlatsHalf / Math.cos(localAngle),
    sectorIndex,
  };
}

/**
 * Builds a chamfered hexagonal bolt head along +Z with:
 * - 6 optically flat wrenching faces (analytical face normals)
 * - Smooth 30-degree turned top chamfer bevel (hyperbolic scallop intersections)
 * - Flat circular top face and flat bottom head plane
 */
export function createHexHeadGeometry(
  layout: HexBoltSceneLayout = computeHexBoltSceneLayout()
): THREE.BufferGeometry {
  const {
    acrossFlatsHalf,
    cornersRadius,
    topCircleRadius,
    headBackZ,
    headTopZ,
    topChamferAngleRad,
  } = layout;

  const headHeight = headTopZ - headBackZ;
  const cotChamfer = 1 / Math.tan(topChamferAngleRad);
  const rawChamferBaseZ =
    headTopZ - (cornersRadius - topCircleRadius) / cotChamfer;
  const chamferBaseZ = Math.max(
    headBackZ + headHeight * 0.35,
    rawChamferBaseZ
  );

  const segmentsPerFace = 20;
  const angularSteps = 6 * segmentsPerFace;

  const zLevels: number[] = [headBackZ];
  const chamferRings = 12;
  for (let j = 0; j <= chamferRings; j++) {
    const t = j / chamferRings;
    zLevels.push(chamferBaseZ + t * (headTopZ - chamferBaseZ));
  }

  const sinChamfer = Math.sin(topChamferAngleRad);
  const cosChamfer = Math.cos(topChamferAngleRad);

  const positions: number[] = [];
  const normals: number[] = [];

  const pushVertex = (
    px: number,
    py: number,
    pz: number,
    nx: number,
    ny: number,
    nz: number
  ) => {
    positions.push(px, py, pz);
    normals.push(nx, ny, nz);
  };

  const getConeRadius = (z: number) =>
    topCircleRadius + Math.max(0, headTopZ - z) * cotChamfer;

  const sampleWallPoint = (theta: number, z: number) => {
    const { radius: hexR } = getHexRadiusAtAngle(theta, acrossFlatsHalf);
    const coneR = getConeRadius(z);
    const r = Math.min(hexR, coneR);
    return {
      x: r * Math.cos(theta),
      y: r * Math.sin(theta),
      z,
    };
  };

  for (let i = 0; i < angularSteps; i++) {
    const theta0 = (i / angularSteps) * Math.PI * 2;
    const theta1 = ((i + 1) / angularSteps) * Math.PI * 2;
    const thetaMid = 0.5 * (theta0 + theta1);
    const sectorIndex = Math.floor(i / segmentsPerFace) % 6;
    const faceNormalAngle = sectorIndex * SECTOR_ANGLE + HALF_SECTOR;
    const flatNx = Math.cos(faceNormalAngle);
    const flatNy = Math.sin(faceNormalAngle);

    for (let j = 0; j < zLevels.length - 1; j++) {
      const z0 = zLevels[j];
      const z1 = zLevels[j + 1];
      const zMid = 0.5 * (z0 + z1);

      const p00 = sampleWallPoint(theta0, z0);
      const p10 = sampleWallPoint(theta1, z0);
      const p11 = sampleWallPoint(theta1, z1);
      const p01 = sampleWallPoint(theta0, z1);

      const { radius: midHexR } = getHexRadiusAtAngle(
        thetaMid,
        acrossFlatsHalf
      );
      const midConeR = getConeRadius(zMid);
      const isChamferBevel = midConeR < midHexR - 1e-5;

      if (isChamferBevel) {
        const n0x = Math.cos(theta0) * sinChamfer;
        const n0y = Math.sin(theta0) * sinChamfer;
        const n1x = Math.cos(theta1) * sinChamfer;
        const n1y = Math.sin(theta1) * sinChamfer;

        pushVertex(p00.x, p00.y, p00.z, n0x, n0y, cosChamfer);
        pushVertex(p10.x, p10.y, p10.z, n1x, n1y, cosChamfer);
        pushVertex(p11.x, p11.y, p11.z, n1x, n1y, cosChamfer);

        pushVertex(p00.x, p00.y, p00.z, n0x, n0y, cosChamfer);
        pushVertex(p11.x, p11.y, p11.z, n1x, n1y, cosChamfer);
        pushVertex(p01.x, p01.y, p01.z, n0x, n0y, cosChamfer);
      } else {
        pushVertex(p00.x, p00.y, p00.z, flatNx, flatNy, 0);
        pushVertex(p10.x, p10.y, p10.z, flatNx, flatNy, 0);
        pushVertex(p11.x, p11.y, p11.z, flatNx, flatNy, 0);

        pushVertex(p00.x, p00.y, p00.z, flatNx, flatNy, 0);
        pushVertex(p11.x, p11.y, p11.z, flatNx, flatNy, 0);
        pushVertex(p01.x, p01.y, p01.z, flatNx, flatNy, 0);
      }
    }

    const top0 = sampleWallPoint(theta0, headTopZ);
    const top1 = sampleWallPoint(theta1, headTopZ);
    pushVertex(0, 0, headTopZ, 0, 0, 1);
    pushVertex(top0.x, top0.y, headTopZ, 0, 0, 1);
    pushVertex(top1.x, top1.y, headTopZ, 0, 0, 1);

    const bot0 = sampleWallPoint(theta0, headBackZ);
    const bot1 = sampleWallPoint(theta1, headBackZ);
    pushVertex(0, 0, headBackZ, 0, 0, -1);
    pushVertex(bot1.x, bot1.y, headBackZ, 0, 0, -1);
    pushVertex(bot0.x, bot0.y, headBackZ, 0, 0, -1);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geometry.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(normals, 3)
  );
  geometry.computeBoundingSphere();
  return geometry;
}

/**
 * Builds the axisymmetric bolt body along Z (from chamfered tip to under-head washer face).
 */
export function createShankAndCoreGeometry(
  layout: HexBoltSceneLayout = computeHexBoltSceneLayout()
): THREE.BufferGeometry {
  const {
    headBackZ,
    washerFaceRadius,
    washerStepZ,
    filletStartZ,
    shankRadius,
    runoutStartZ,
    threadStartZ,
    threadEndZ,
    minorRadius,
    tipChamferEndZ,
    tipRadius,
  } = layout;

  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0, tipChamferEndZ),
    new THREE.Vector2(tipRadius, tipChamferEndZ),
    new THREE.Vector2(minorRadius, threadEndZ),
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

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Builds a continuous single-start helical 60-degree trapezoidal thread mesh
 * whose axial pitch directly reflects the catalogue pitch P.
 */
export function createHelicalThreadGeometry(
  layout: HexBoltSceneLayout = computeHexBoltSceneLayout()
): THREE.BufferGeometry {
  const {
    threadStartZ,
    threadEndZ,
    minorRadius,
    shankRadius,
    pitchScene,
    helicalTurns,
  } = layout;

  const threadSpan = threadStartZ - threadEndZ;
  const maxDepth = shankRadius - minorRadius;
  const embedMargin = Math.min(0.008, minorRadius * 0.04);
  const rootRadius = minorRadius - embedMargin;

  const halfBase = pitchScene * 0.42;
  const halfCrest = pitchScene * 0.11;

  const stepsPerTurn = 32;
  const totalSteps = Math.max(72, Math.round(helicalTurns * stepsPerTurn));
  const fadeTurns = 0.65;

  const positions: number[] = [];

  const pushTri = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number]
  ) => {
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  };

  const sampleProfileRing = (
    stepIndex: number
  ): [
    [number, number, number],
    [number, number, number],
    [number, number, number],
    [number, number, number]
  ] => {
    const u = stepIndex / totalSteps;
    const turnProgress = u * helicalTurns;
    const theta = turnProgress * Math.PI * 2;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    const zCenter = threadStartZ - u * threadSpan;

    const fadeStart = smoothstep(0, fadeTurns, turnProgress);
    const fadeEnd = smoothstep(0, fadeTurns, helicalTurns - turnProgress);
    const taper = fadeStart * fadeEnd;

    const crestRadius = rootRadius + (maxDepth + embedMargin) * taper;
    const activeHalfBase = halfBase * (0.35 + 0.65 * taper);
    const activeHalfCrest = halfCrest * (0.35 + 0.65 * taper);

    return [
      [rootRadius * cosT, rootRadius * sinT, zCenter - activeHalfBase],
      [crestRadius * cosT, crestRadius * sinT, zCenter - activeHalfCrest],
      [crestRadius * cosT, crestRadius * sinT, zCenter + activeHalfCrest],
      [rootRadius * cosT, rootRadius * sinT, zCenter + activeHalfBase],
    ];
  };

  let prevRing = sampleProfileRing(0);

  for (let s = 1; s <= totalSteps; s++) {
    const nextRing = sampleProfileRing(s);

    for (let band = 0; band < 3; band++) {
      const p00 = prevRing[band];
      const p10 = nextRing[band];
      const p11 = nextRing[band + 1];
      const p01 = prevRing[band + 1];

      pushTri(p00, p10, p11);
      pushTri(p00, p11, p01);
    }

    prevRing = nextRing;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

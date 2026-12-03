import * as THREE from "three";
import {
  DEFAULT_CSK_BOLT_DIAMETER,
  getCskBoltDimensionByDiameter,
  type CskBoltDimensionRecord,
} from "@/data/csk-bolt-dimensions";

/**
 * Stage 6.2 Parametric Procedural CSK Bolt (Countersunk Socket Head Screw) Geometry Builders
 *
 * Uses exact d, P, dkMax, kMax, s, t proportions from Catalogue Page 5 Table 1
 * (ufpl catalogue.pdf) while maintaining normalized scene framing and an explicitly
 * illustrative length preview. Not certified manufacturing CAD geometry.
 *
 * Coordinate convention (matching shared ProductViewer camera presets):
 * - Bolt axis runs along Z, centered around Z = 0:
 *   +Z = Flat countersunk head top face with recessed internal hexagonal socket
 *   -Z = Chamfered threaded tip
 */

export interface CskBoltSceneLayout {
  headRadius: number;
  rimLandZ: number;
  headBackZ: number;
  headTopZ: number;
  socketFlatHalf: number;
  socketCornerR: number;
  socketEntryChamfer: number;
  socketRimZ: number;
  socketFloorZ: number;
  socketFloorCenterZ: number;
  coneJoinRadius: number;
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
const SQRT1_2 = Math.SQRT1_2;

export const DEFAULT_CSK_LENGTH_PREVIEW_RATIO = 0.5;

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
 * Converts a Catalogue Page 5 Table 1 record (d, P, dkMax, kMax, s, t in mm)
 * plus an illustrative length preview ratio [0..1] into centered scene
 * coordinates, preserving exact d : P : dkMax : kMax : s : t ratios via one
 * uniform mmToScene scale factor.
 */
export function computeCskBoltSceneLayout(
  spec: Pick<
    CskBoltDimensionRecord,
    "d" | "P" | "dkMax" | "kMax" | "s" | "t"
  > = getCskBoltDimensionByDiameter(DEFAULT_CSK_BOLT_DIAMETER),
  lengthPreviewRatio: number = DEFAULT_CSK_LENGTH_PREVIEW_RATIO
): CskBoltSceneLayout {
  const clampedRatio = Math.max(0, Math.min(1, lengthPreviewRatio));

  // Subtle visual diameter progression (0.66 at M3 to 0.78 at M16) preserving framing
  const diameterProgress = Math.max(0, Math.min(1, (spec.d - 3) / (16 - 3)));
  const baseVisualShankDia = 0.66 + 0.12 * diameterProgress;

  // Illustrative total-bolt length multiplier (3.2d Compact -> 4.3d Standard -> 5.4d Extended)
  const totalInDiameters = 3.2 + 2.2 * clampedRatio;
  const totalBoltMm = spec.d * totalInDiameters;

  let mmToScene = baseVisualShankDia / spec.d;
  const maxFramedSpan = 3.64;
  if (totalBoltMm * mmToScene > maxFramedSpan) {
    mmToScene = maxFramedSpan / totalBoltMm;
  }

  // Exact proportional scene measurements from Catalogue Page 5 Table 1
  const shankRadius = spec.d * 0.5 * mmToScene;
  const pitchScene = spec.P * mmToScene;
  const headRadius = spec.dkMax * 0.5 * mmToScene;
  const headHeight = spec.kMax * mmToScene;
  const rawSocketFlatHalf = spec.s * 0.5 * mmToScene;
  const rawSocketDepth = spec.t * mmToScene;
  const totalSpan = totalBoltMm * mmToScene;

  // Center entire bolt axially around z = 0 for stable OrbitControls framing
  const headTopZ = totalSpan * 0.5;
  const headBackZ = headTopZ - headHeight;
  const tipChamferEndZ = -totalSpan * 0.5;

  // Tiny crisp outer rim land at dkMax before the conical countersink taper
  const rimLandZ = headTopZ - Math.min(headHeight * 0.06, 0.016);

  // Recessed internal hexagonal socket geometry (safely bounded inside conical head)
  const maxSocketFlatHalf = headRadius * 0.72 * Math.cos(HALF_SECTOR);
  const socketFlatHalf = Math.min(rawSocketFlatHalf, maxSocketFlatHalf);
  const socketCornerR = socketFlatHalf / Math.cos(HALF_SECTOR);

  const socketDepth = Math.min(rawSocketDepth, headHeight * 0.72);
  const socketEntryChamfer = Math.min(
    socketFlatHalf * 0.14,
    socketDepth * 0.14,
    (headRadius - socketCornerR) * 0.3
  );
  const socketRimZ = headTopZ - socketEntryChamfer;
  const socketFloorZ = headTopZ - socketDepth;
  const socketConeDrop = Math.min(
    socketFlatHalf * 0.22,
    (socketFloorZ - headBackZ) * 0.35
  );
  const socketFloorCenterZ = socketFloorZ - socketConeDrop;

  // Conical under-head transition into cylindrical shank
  const coneJoinRadius = Math.max(shankRadius * 1.04, shankRadius);
  const filletAxialSpan = Math.min(
    shankRadius * 0.18,
    (headBackZ - tipChamferEndZ) * 0.06
  );
  const filletStartZ = headBackZ - filletAxialSpan;

  // Thread radial depth proportional to catalogue pitch P
  const threadDepth = Math.min(shankRadius * 0.28, pitchScene * 0.56);
  const minorRadius = Math.max(shankRadius * 0.68, shankRadius - threadDepth);

  const tipChamferSpan = Math.min(pitchScene * 0.85, shankRadius * 0.24);
  const threadEndZ = tipChamferEndZ + tipChamferSpan;
  const tipRadius = Math.max(minorRadius * 0.78, minorRadius - tipChamferSpan);

  // Illustrative threaded proportion along shank (never presented as thread length b)
  const availableShaft = Math.max(pitchScene * 5, filletStartZ - threadEndZ);
  const threadSpan = availableShaft * 0.72;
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
    headRadius,
    rimLandZ,
    headBackZ,
    headTopZ,
    socketFlatHalf,
    socketCornerR,
    socketEntryChamfer,
    socketRimZ,
    socketFloorZ,
    socketFloorCenterZ,
    coneJoinRadius,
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

/**
 * Builds the conical countersunk head outer shell, crisp outer rim land,
 * flat annular top face around the open hex socket, and 45-degree internal
 * socket entry bevel.
 */
export function createCskHeadGeometry(
  layout: CskBoltSceneLayout = computeCskBoltSceneLayout()
): THREE.BufferGeometry {
  const {
    headRadius,
    rimLandZ,
    headBackZ,
    headTopZ,
    coneJoinRadius,
    socketFlatHalf,
    socketEntryChamfer,
    socketRimZ,
  } = layout;

  const segmentsPerSector = 16;
  const angularSteps = 6 * segmentsPerSector;
  const mouthFlatHalf = socketFlatHalf + socketEntryChamfer;

  // Outward cone normal (points radially outward and toward -Z along the countersunk slope)
  const dr = headRadius - coneJoinRadius;
  const dz = rimLandZ - headBackZ;
  const slopeLen = Math.hypot(dr, dz) || 1;
  const coneRadialN = dz / slopeLen;
  const coneAxialN = -dr / slopeLen;

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];

  const pushVertex = (
    px: number,
    py: number,
    pz: number,
    nx: number,
    ny: number,
    nz: number,
    u: number,
    v: number
  ) => {
    positions.push(px, py, pz);
    normals.push(nx, ny, nz);
    uvs.push(u, v);
  };

  for (let i = 0; i < angularSteps; i++) {
    const u0 = i / angularSteps;
    const u1 = (i + 1) / angularSteps;
    const theta0 = u0 * Math.PI * 2;
    const theta1 = u1 * Math.PI * 2;
    const cos0 = Math.cos(theta0);
    const sin0 = Math.sin(theta0);
    const cos1 = Math.cos(theta1);
    const sin1 = Math.sin(theta1);

    const sectorIndex = Math.floor(i / segmentsPerSector) % 6;
    const faceNormalAngle = sectorIndex * SECTOR_ANGLE + HALF_SECTOR;
    const flatNx = Math.cos(faceNormalAngle);
    const flatNy = Math.sin(faceNormalAngle);

    // 1. Conical countersunk slope (from coneJoinRadius at headBackZ to headRadius at rimLandZ)
    const cn0x = cos0 * coneRadialN;
    const cn0y = sin0 * coneRadialN;
    const cn1x = cos1 * coneRadialN;
    const cn1y = sin1 * coneRadialN;

    pushVertex(
      coneJoinRadius * cos0,
      coneJoinRadius * sin0,
      headBackZ,
      cn0x,
      cn0y,
      coneAxialN,
      u0,
      0
    );
    pushVertex(
      coneJoinRadius * cos1,
      coneJoinRadius * sin1,
      headBackZ,
      cn1x,
      cn1y,
      coneAxialN,
      u1,
      0
    );
    pushVertex(
      headRadius * cos1,
      headRadius * sin1,
      rimLandZ,
      cn1x,
      cn1y,
      coneAxialN,
      u1,
      0.92
    );

    pushVertex(
      coneJoinRadius * cos0,
      coneJoinRadius * sin0,
      headBackZ,
      cn0x,
      cn0y,
      coneAxialN,
      u0,
      0
    );
    pushVertex(
      headRadius * cos1,
      headRadius * sin1,
      rimLandZ,
      cn1x,
      cn1y,
      coneAxialN,
      u1,
      0.92
    );
    pushVertex(
      headRadius * cos0,
      headRadius * sin0,
      rimLandZ,
      cn0x,
      cn0y,
      coneAxialN,
      u0,
      0.92
    );

    // 2. Crisp narrow outer rim land at dkMax
    pushVertex(
      headRadius * cos0,
      headRadius * sin0,
      rimLandZ,
      cos0,
      sin0,
      0,
      u0,
      0.92
    );
    pushVertex(
      headRadius * cos1,
      headRadius * sin1,
      rimLandZ,
      cos1,
      sin1,
      0,
      u1,
      0.92
    );
    pushVertex(
      headRadius * cos1,
      headRadius * sin1,
      headTopZ,
      cos1,
      sin1,
      0,
      u1,
      1
    );

    pushVertex(
      headRadius * cos0,
      headRadius * sin0,
      rimLandZ,
      cos0,
      sin0,
      0,
      u0,
      0.92
    );
    pushVertex(
      headRadius * cos1,
      headRadius * sin1,
      headTopZ,
      cos1,
      sin1,
      0,
      u1,
      1
    );
    pushVertex(
      headRadius * cos0,
      headRadius * sin0,
      headTopZ,
      cos0,
      sin0,
      0,
      u0,
      1
    );

    // 3. Flat annular top face around the open internal hex socket (normal +Z)
    const { radius: rMouth0 } = getHexRadiusAtAngle(theta0, mouthFlatHalf);
    const { radius: rMouth1 } = getHexRadiusAtAngle(theta1, mouthFlatHalf);

    const mx0 = rMouth0 * cos0;
    const my0 = rMouth0 * sin0;
    const mx1 = rMouth1 * cos1;
    const my1 = rMouth1 * sin1;
    const ox0 = headRadius * cos0;
    const oy0 = headRadius * sin0;
    const ox1 = headRadius * cos1;
    const oy1 = headRadius * sin1;

    pushVertex(mx0, my0, headTopZ, 0, 0, 1, 0.5 + mx0 * 0.5, 0.5 + my0 * 0.5);
    pushVertex(ox0, oy0, headTopZ, 0, 0, 1, 0.5 + ox0 * 0.5, 0.5 + oy0 * 0.5);
    pushVertex(ox1, oy1, headTopZ, 0, 0, 1, 0.5 + ox1 * 0.5, 0.5 + oy1 * 0.5);

    pushVertex(mx0, my0, headTopZ, 0, 0, 1, 0.5 + mx0 * 0.5, 0.5 + my0 * 0.5);
    pushVertex(ox1, oy1, headTopZ, 0, 0, 1, 0.5 + ox1 * 0.5, 0.5 + oy1 * 0.5);
    pushVertex(mx1, my1, headTopZ, 0, 0, 1, 0.5 + mx1 * 0.5, 0.5 + my1 * 0.5);

    // 4. Crisp 45-deg internal hex socket entry bevel
    const { radius: rRim0 } = getHexRadiusAtAngle(theta0, socketFlatHalf);
    const { radius: rRim1 } = getHexRadiusAtAngle(theta1, socketFlatHalf);

    const rx0 = rRim0 * cos0;
    const ry0 = rRim0 * sin0;
    const rx1 = rRim1 * cos1;
    const ry1 = rRim1 * sin1;

    const entryNx = -flatNx * SQRT1_2;
    const entryNy = -flatNy * SQRT1_2;
    const entryNz = SQRT1_2;

    pushVertex(rx0, ry0, socketRimZ, entryNx, entryNy, entryNz, u0, 0);
    pushVertex(mx0, my0, headTopZ, entryNx, entryNy, entryNz, u0, 1);
    pushVertex(mx1, my1, headTopZ, entryNx, entryNy, entryNz, u1, 1);

    pushVertex(rx0, ry0, socketRimZ, entryNx, entryNy, entryNz, u0, 0);
    pushVertex(mx1, my1, headTopZ, entryNx, entryNy, entryNz, u1, 1);
    pushVertex(rx1, ry1, socketRimZ, entryNx, entryNy, entryNz, u1, 0);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeBoundingSphere();
  return geometry;
}

/**
 * Builds the recessed internal hexagonal socket cavity (rendered with occluded recessSteel).
 */
export function createCskSocketRecessGeometry(
  layout: CskBoltSceneLayout = computeCskBoltSceneLayout()
): THREE.BufferGeometry {
  const { socketCornerR, socketRimZ, socketFloorZ, socketFloorCenterZ } = layout;

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];

  const pushVertex = (
    px: number,
    py: number,
    pz: number,
    nx: number,
    ny: number,
    nz: number,
    u: number,
    v: number
  ) => {
    positions.push(px, py, pz);
    normals.push(nx, ny, nz);
    uvs.push(u, v);
  };

  const center = new THREE.Vector3(0, 0, socketFloorCenterZ);
  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const edge1 = new THREE.Vector3();
  const edge2 = new THREE.Vector3();
  const faceNormal = new THREE.Vector3();

  for (let sector = 0; sector < 6; sector++) {
    const angle0 = sector * SECTOR_ANGLE;
    const angle1 = (sector + 1) * SECTOR_ANGLE;
    const x0 = socketCornerR * Math.cos(angle0);
    const y0 = socketCornerR * Math.sin(angle0);
    const x1 = socketCornerR * Math.cos(angle1);
    const y1 = socketCornerR * Math.sin(angle1);

    const faceAngle = sector * SECTOR_ANGLE + HALF_SECTOR;
    const nx = -Math.cos(faceAngle);
    const ny = -Math.sin(faceAngle);

    pushVertex(x0, y0, socketFloorZ, nx, ny, 0, 0, 0);
    pushVertex(x0, y0, socketRimZ, nx, ny, 0, 0, 1);
    pushVertex(x1, y1, socketRimZ, nx, ny, 0, 1, 1);

    pushVertex(x0, y0, socketFloorZ, nx, ny, 0, 0, 0);
    pushVertex(x1, y1, socketRimZ, nx, ny, 0, 1, 1);
    pushVertex(x1, y1, socketFloorZ, nx, ny, 0, 1, 0);

    vA.set(x0, y0, socketFloorZ);
    vB.set(x1, y1, socketFloorZ);
    edge1.subVectors(vA, center);
    edge2.subVectors(vB, center);
    faceNormal.crossVectors(edge1, edge2).normalize();

    pushVertex(
      center.x,
      center.y,
      center.z,
      faceNormal.x,
      faceNormal.y,
      faceNormal.z,
      0.5,
      0.5
    );
    pushVertex(
      x0,
      y0,
      socketFloorZ,
      faceNormal.x,
      faceNormal.y,
      faceNormal.z,
      0,
      1
    );
    pushVertex(
      x1,
      y1,
      socketFloorZ,
      faceNormal.x,
      faceNormal.y,
      faceNormal.z,
      1,
      1
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeBoundingSphere();
  return geometry;
}

/**
 * Builds the axisymmetric CSK Bolt shank, under-head transition,
 * thread minor core, and chamfered tip along Z.
 */
export function createCskShankAndCoreGeometry(
  layout: CskBoltSceneLayout = computeCskBoltSceneLayout()
): THREE.BufferGeometry {
  const {
    headBackZ,
    coneJoinRadius,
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

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Builds a continuous single-start helical 60-degree trapezoidal thread ridge
 * whose axial pitch directly reflects the Catalogue Page 5 Table 1 pitch P.
 */
export function createCskHelicalThreadGeometry(
  layout: CskBoltSceneLayout = computeCskBoltSceneLayout()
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

  for (let step = 1; step <= totalSteps; step++) {
    const nextRing = sampleProfileRing(step);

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

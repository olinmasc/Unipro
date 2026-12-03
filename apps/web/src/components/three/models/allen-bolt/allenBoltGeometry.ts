import * as THREE from "three";
import {
  DEFAULT_ALLEN_BOLT_DIAMETER,
  getAllenBoltDimensionByDiameter,
  type AllenBoltDimensionRecord,
} from "@/data/allen-bolt-dimensions";

/**
 * Stage 6.1 Parametric Procedural Allen Bolt (Socket Head Cap Screw) Geometry Builders
 *
 * Uses exact d, dkMax, kMax, s, t proportions from Catalogue Table 2
 * (page 4 of ufpl catalogue.pdf) while applying dimensionless normalized geometry
 * for fields omitted from that table (thread pitch, under-head length, chamfers,
 * under-head fillet, and threaded ratio). Not certified manufacturing CAD geometry.
 *
 * Coordinate convention (matching shared ProductViewer camera presets):
 * - Bolt axis runs along Z, centered around Z = 0:
 *   +Z = Cylindrical socket head top face with recessed internal hexagonal socket
 *   -Z = Chamfered threaded tip
 */

export interface AllenBoltSceneLayout {
  headRadius: number;
  topOuterRadius: number;
  outerChamferR: number;
  outerChamferZ: number;
  bottomChamfer: number;
  headBackZ: number;
  headTopZ: number;
  socketFlatHalf: number;
  socketCornerR: number;
  socketEntryChamfer: number;
  socketRimZ: number;
  socketFloorZ: number;
  socketFloorCenterZ: number;
  underHeadFilletRadius: number;
  filletStartZ: number;
  shankRadius: number;
  runoutStartZ: number;
  threadStartZ: number;
  threadEndZ: number;
  minorRadius: number;
  tipChamferEndZ: number;
  tipRadius: number;
  /** Purely illustrative dimensionless visual thread spacing (Table 2 omits Pitch P). */
  illustrativePitchScene: number;
  helicalTurns: number;
}

const SECTOR_ANGLE = Math.PI / 3;
const HALF_SECTOR = Math.PI / 6;
const SQRT1_2 = Math.SQRT1_2;

export const DEFAULT_ALLEN_LENGTH_PREVIEW_RATIO = 0.5;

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
 * Converts a Catalogue Table 2 record (d, dkMax, kMax, s, t in mm) plus an
 * illustrative dimensionless length preview ratio [0..1] into centered scene
 * coordinates, preserving exact d : dkMax : kMax : s : t ratios via one uniform
 * mmToScene scale factor.
 */
export function computeAllenBoltSceneLayout(
  spec: Pick<
    AllenBoltDimensionRecord,
    "d" | "dkMax" | "kMax" | "s" | "t"
  > = getAllenBoltDimensionByDiameter(DEFAULT_ALLEN_BOLT_DIAMETER),
  lengthPreviewRatio: number = DEFAULT_ALLEN_LENGTH_PREVIEW_RATIO
): AllenBoltSceneLayout {
  const clampedRatio = Math.max(0, Math.min(1, lengthPreviewRatio));

  // Subtle visual diameter progression (0.68 at M3 to 0.80 at M16) preserving framing
  const diameterProgress = Math.max(0, Math.min(1, (spec.d - 3) / (16 - 3)));
  const baseVisualShankDia = 0.68 + 0.12 * diameterProgress;

  // Illustrative under-head length multiplier (2.6d Compact -> 3.6d Standard -> 4.6d Extended)
  const bodyInDiameters = 2.6 + 2.0 * clampedRatio;
  const illustrativeBodyMm = spec.d * bodyInDiameters;
  const totalBoltMm = spec.kMax + illustrativeBodyMm;

  let mmToScene = baseVisualShankDia / spec.d;
  const maxFramedSpan = 3.64;
  if (totalBoltMm * mmToScene > maxFramedSpan) {
    mmToScene = maxFramedSpan / totalBoltMm;
  }

  // Exact proportional scene measurements from Catalogue Table 2 (d, dkMax, kMax, s, t)
  const shankRadius = spec.d * 0.5 * mmToScene;
  const headRadius = spec.dkMax * 0.5 * mmToScene;
  const headHeight = spec.kMax * mmToScene;
  const rawSocketFlatHalf = spec.s * 0.5 * mmToScene;
  const rawSocketDepth = spec.t * mmToScene;
  const bodyLength = illustrativeBodyMm * mmToScene;

  // Center entire bolt axially around z = 0 for stable OrbitControls framing
  const totalSpan = headHeight + bodyLength;
  const headTopZ = totalSpan * 0.5;
  const headBackZ = headTopZ - headHeight;
  const tipChamferEndZ = -totalSpan * 0.5;

  // Crisp cylindrical head top chamfer & subtle bottom edge break
  const outerChamferR = Math.min(headRadius * 0.11, headHeight * 0.12);
  const outerChamferZ = outerChamferR;
  const topOuterRadius = headRadius - outerChamferR;
  const bottomChamfer = Math.min(headRadius * 0.045, headHeight * 0.055);

  // Recessed internal hexagonal socket geometry (safely bounded inside top face & head depth)
  const maxSocketFlatHalf = topOuterRadius * 0.84 * Math.cos(HALF_SECTOR);
  const socketFlatHalf = Math.min(rawSocketFlatHalf, maxSocketFlatHalf);
  const socketCornerR = socketFlatHalf / Math.cos(HALF_SECTOR);

  const socketDepth = Math.min(rawSocketDepth, headHeight * 0.74);
  const socketEntryChamfer = Math.min(
    socketFlatHalf * 0.14,
    socketDepth * 0.14,
    (topOuterRadius - socketCornerR) * 0.35
  );
  const socketRimZ = headTopZ - socketEntryChamfer;
  const socketFloorZ = headTopZ - socketDepth;
  const socketConeDrop = Math.min(
    socketFlatHalf * 0.22,
    (socketFloorZ - headBackZ) * 0.35
  );
  const socketFloorCenterZ = socketFloorZ - socketConeDrop;

  // Under-head concave fillet transition (safely inside head base)
  const underHeadFilletRadius = Math.min(
    headRadius - bottomChamfer * 1.4,
    shankRadius * 1.18
  );
  const filletAxialSpan = Math.min(shankRadius * 0.24, bodyLength * 0.07);
  const filletStartZ = headBackZ - filletAxialSpan;

  // Purely illustrative normalized visual thread pitch (Table 2 omits Pitch P)
  const illustrativePitchScene = shankRadius * 0.34;
  const threadDepth = Math.min(
    shankRadius * 0.24,
    illustrativePitchScene * 0.52
  );
  const minorRadius = Math.max(shankRadius * 0.72, shankRadius - threadDepth);

  const tipChamferSpan = Math.min(
    illustrativePitchScene * 0.85,
    shankRadius * 0.22
  );
  const threadEndZ = tipChamferEndZ + tipChamferSpan;
  const tipRadius = Math.max(minorRadius * 0.78, minorRadius - tipChamferSpan);

  // Illustrative threaded proportion along body (never presented as thread length b)
  const availableShaft = Math.max(
    illustrativePitchScene * 5,
    filletStartZ - threadEndZ
  );
  const threadSpan = availableShaft * 0.64;
  const threadStartZ = threadEndZ + threadSpan;
  const runoutStartZ = Math.min(
    filletStartZ - 0.02,
    threadStartZ + Math.max(illustrativePitchScene * 0.9, 0.07)
  );

  const helicalTurns = Math.max(5, threadSpan / illustrativePitchScene);

  return {
    headRadius,
    topOuterRadius,
    outerChamferR,
    outerChamferZ,
    bottomChamfer,
    headBackZ,
    headTopZ,
    socketFlatHalf,
    socketCornerR,
    socketEntryChamfer,
    socketRimZ,
    socketFloorZ,
    socketFloorCenterZ,
    underHeadFilletRadius,
    filletStartZ,
    shankRadius,
    runoutStartZ,
    threadStartZ,
    threadEndZ,
    minorRadius,
    tipChamferEndZ,
    tipRadius,
    illustrativePitchScene,
    helicalTurns,
  };
}

/**
 * Builds the cylindrical socket cap head outer shell, top/bottom edge chamfers,
 * flat annular top face around the open hex socket, and crisp 45-degree internal
 * socket entry bevel (all watertight and analytically shaded for machinedSteel).
 */
export function createAllenHeadGeometry(
  layout: AllenBoltSceneLayout = computeAllenBoltSceneLayout()
): THREE.BufferGeometry {
  const {
    headRadius,
    topOuterRadius,
    outerChamferZ,
    bottomChamfer,
    headBackZ,
    headTopZ,
    socketFlatHalf,
    socketEntryChamfer,
    socketRimZ,
    shankRadius,
  } = layout;

  const segmentsPerSector = 16;
  const angularSteps = 6 * segmentsPerSector;
  const zBottomChamferTop = headBackZ + bottomChamfer;
  const zTopChamferBase = headTopZ - outerChamferZ;
  const bottomOuterRadius = headRadius - bottomChamfer;
  const bottomInnerRadius = Math.min(shankRadius * 0.95, bottomOuterRadius * 0.8);
  const mouthFlatHalf = socketFlatHalf + socketEntryChamfer;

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

    // 1. Flat under-head bottom ring (normal -Z)
    pushVertex(
      bottomOuterRadius * cos0,
      bottomOuterRadius * sin0,
      headBackZ,
      0,
      0,
      -1,
      u0,
      0
    );
    pushVertex(
      bottomInnerRadius * cos0,
      bottomInnerRadius * sin0,
      headBackZ,
      0,
      0,
      -1,
      u0,
      1
    );
    pushVertex(
      bottomInnerRadius * cos1,
      bottomInnerRadius * sin1,
      headBackZ,
      0,
      0,
      -1,
      u1,
      1
    );

    pushVertex(
      bottomOuterRadius * cos0,
      bottomOuterRadius * sin0,
      headBackZ,
      0,
      0,
      -1,
      u0,
      0
    );
    pushVertex(
      bottomInnerRadius * cos1,
      bottomInnerRadius * sin1,
      headBackZ,
      0,
      0,
      -1,
      u1,
      1
    );
    pushVertex(
      bottomOuterRadius * cos1,
      bottomOuterRadius * sin1,
      headBackZ,
      0,
      0,
      -1,
      u1,
      0
    );

    // 2. Subtle bottom edge 45-deg chamfer
    const bn0x = cos0 * SQRT1_2;
    const bn0y = sin0 * SQRT1_2;
    const bn1x = cos1 * SQRT1_2;
    const bn1y = sin1 * SQRT1_2;

    pushVertex(
      bottomOuterRadius * cos0,
      bottomOuterRadius * sin0,
      headBackZ,
      bn0x,
      bn0y,
      -SQRT1_2,
      u0,
      0
    );
    pushVertex(
      bottomOuterRadius * cos1,
      bottomOuterRadius * sin1,
      headBackZ,
      bn1x,
      bn1y,
      -SQRT1_2,
      u1,
      0
    );
    pushVertex(
      headRadius * cos1,
      headRadius * sin1,
      zBottomChamferTop,
      bn1x,
      bn1y,
      -SQRT1_2,
      u1,
      0.08
    );

    pushVertex(
      bottomOuterRadius * cos0,
      bottomOuterRadius * sin0,
      headBackZ,
      bn0x,
      bn0y,
      -SQRT1_2,
      u0,
      0
    );
    pushVertex(
      headRadius * cos1,
      headRadius * sin1,
      zBottomChamferTop,
      bn1x,
      bn1y,
      -SQRT1_2,
      u1,
      0.08
    );
    pushVertex(
      headRadius * cos0,
      headRadius * sin0,
      zBottomChamferTop,
      bn0x,
      bn0y,
      -SQRT1_2,
      u0,
      0.08
    );

    // 3. Smooth cylindrical outer head wall
    pushVertex(
      headRadius * cos0,
      headRadius * sin0,
      zBottomChamferTop,
      cos0,
      sin0,
      0,
      u0,
      0.08
    );
    pushVertex(
      headRadius * cos1,
      headRadius * sin1,
      zBottomChamferTop,
      cos1,
      sin1,
      0,
      u1,
      0.08
    );
    pushVertex(
      headRadius * cos1,
      headRadius * sin1,
      zTopChamferBase,
      cos1,
      sin1,
      0,
      u1,
      0.88
    );

    pushVertex(
      headRadius * cos0,
      headRadius * sin0,
      zBottomChamferTop,
      cos0,
      sin0,
      0,
      u0,
      0.08
    );
    pushVertex(
      headRadius * cos1,
      headRadius * sin1,
      zTopChamferBase,
      cos1,
      sin1,
      0,
      u1,
      0.88
    );
    pushVertex(
      headRadius * cos0,
      headRadius * sin0,
      zTopChamferBase,
      cos0,
      sin0,
      0,
      u0,
      0.88
    );

    // 4. Crisp 45-deg top outer bevel chamfer
    pushVertex(
      headRadius * cos0,
      headRadius * sin0,
      zTopChamferBase,
      bn0x,
      bn0y,
      SQRT1_2,
      u0,
      0.88
    );
    pushVertex(
      headRadius * cos1,
      headRadius * sin1,
      zTopChamferBase,
      bn1x,
      bn1y,
      SQRT1_2,
      u1,
      0.88
    );
    pushVertex(
      topOuterRadius * cos1,
      topOuterRadius * sin1,
      headTopZ,
      bn1x,
      bn1y,
      SQRT1_2,
      u1,
      1
    );

    pushVertex(
      headRadius * cos0,
      headRadius * sin0,
      zTopChamferBase,
      bn0x,
      bn0y,
      SQRT1_2,
      u0,
      0.88
    );
    pushVertex(
      topOuterRadius * cos1,
      topOuterRadius * sin1,
      headTopZ,
      bn1x,
      bn1y,
      SQRT1_2,
      u1,
      1
    );
    pushVertex(
      topOuterRadius * cos0,
      topOuterRadius * sin0,
      headTopZ,
      bn0x,
      bn0y,
      SQRT1_2,
      u0,
      1
    );

    // 5. Flat annular top face around the open internal hex socket (normal +Z)
    const { radius: rMouth0 } = getHexRadiusAtAngle(theta0, mouthFlatHalf);
    const { radius: rMouth1 } = getHexRadiusAtAngle(theta1, mouthFlatHalf);

    const mx0 = rMouth0 * cos0;
    const my0 = rMouth0 * sin0;
    const mx1 = rMouth1 * cos1;
    const my1 = rMouth1 * sin1;
    const ox0 = topOuterRadius * cos0;
    const oy0 = topOuterRadius * sin0;
    const ox1 = topOuterRadius * cos1;
    const oy1 = topOuterRadius * sin1;

    pushVertex(mx0, my0, headTopZ, 0, 0, 1, 0.5 + mx0 * 0.5, 0.5 + my0 * 0.5);
    pushVertex(ox0, oy0, headTopZ, 0, 0, 1, 0.5 + ox0 * 0.5, 0.5 + oy0 * 0.5);
    pushVertex(ox1, oy1, headTopZ, 0, 0, 1, 0.5 + ox1 * 0.5, 0.5 + oy1 * 0.5);

    pushVertex(mx0, my0, headTopZ, 0, 0, 1, 0.5 + mx0 * 0.5, 0.5 + my0 * 0.5);
    pushVertex(ox1, oy1, headTopZ, 0, 0, 1, 0.5 + ox1 * 0.5, 0.5 + oy1 * 0.5);
    pushVertex(mx1, my1, headTopZ, 0, 0, 1, 0.5 + mx1 * 0.5, 0.5 + my1 * 0.5);

    // 6. Crisp 45-deg internal hex socket entry bevel (faces inward & upward)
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
 * Builds the recessed internal hexagonal socket cavity:
 * - Six optically flat inward-facing hex walls spanning the socket engagement depth
 * - Shallow broached/drilled conical socket floor facing +Z
 * Rendered with the shared occluded recessSteel material so the internal hex drive
 * reads unmistakably as a deep recessed socket rather than a raised feature.
 */
export function createAllenSocketRecessGeometry(
  layout: AllenBoltSceneLayout = computeAllenBoltSceneLayout()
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

    // Flat wall inward normal pointing toward socket center axis
    const faceAngle = sector * SECTOR_ANGLE + HALF_SECTOR;
    const nx = -Math.cos(faceAngle);
    const ny = -Math.sin(faceAngle);

    // 1. Inward-facing flat hex socket wall (zFloor -> zSocketRim)
    pushVertex(x0, y0, socketFloorZ, nx, ny, 0, 0, 0);
    pushVertex(x0, y0, socketRimZ, nx, ny, 0, 0, 1);
    pushVertex(x1, y1, socketRimZ, nx, ny, 0, 1, 1);

    pushVertex(x0, y0, socketFloorZ, nx, ny, 0, 0, 0);
    pushVertex(x1, y1, socketRimZ, nx, ny, 0, 1, 1);
    pushVertex(x1, y1, socketFloorZ, nx, ny, 0, 1, 0);

    // 2. Recessed conical socket floor facet (facing +Z out of the socket)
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
 * Builds the axisymmetric Allen Bolt shank, concave under-head transition fillet,
 * thread minor core, and chamfered tip along Z.
 */
export function createAllenShankAndCoreGeometry(
  layout: AllenBoltSceneLayout = computeAllenBoltSceneLayout()
): THREE.BufferGeometry {
  const {
    headBackZ,
    underHeadFilletRadius,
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

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Builds an illustrative continuous single-start helical 60-degree trapezoidal
 * thread ridge mesh using normalized visual spacing (Table 2 omits Pitch P).
 */
export function createAllenHelicalThreadGeometry(
  layout: AllenBoltSceneLayout = computeAllenBoltSceneLayout()
): THREE.BufferGeometry {
  const {
    threadStartZ,
    threadEndZ,
    minorRadius,
    shankRadius,
    illustrativePitchScene,
    helicalTurns,
  } = layout;

  const threadSpan = threadStartZ - threadEndZ;
  const maxDepth = shankRadius - minorRadius;
  const embedMargin = Math.min(0.008, minorRadius * 0.04);
  const rootRadius = minorRadius - embedMargin;

  const halfBase = illustrativePitchScene * 0.42;
  const halfCrest = illustrativePitchScene * 0.11;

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

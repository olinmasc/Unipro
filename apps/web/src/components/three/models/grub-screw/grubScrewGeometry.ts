import * as THREE from "three";

/**
 * Illustrative Normalized Procedural Grub Screw (Headless Set Screw) Geometry Builders
 *
 * No dimensional table is printed for Grub Screws in ufpl catalogue.pdf.
 * All dimensions here are dimensionless normalized scene proportions strictly
 * for visual inspection of the headless threaded body, internal hex recess,
 * and illustrative chamfered seating end.
 */

export interface GrubScrewSceneLayout {
  majorRadius: number;
  minorRadius: number;
  topOuterRadius: number;
  topZ: number;
  topChamferZ: number;
  driveSplitZ: number;
  pointSplitZ: number;
  bottomZ: number;
  pointTipRadius: number;
  socketFlatHalf: number;
  socketCornerR: number;
  socketEntryChamfer: number;
  socketRimZ: number;
  socketFloorZ: number;
  socketFloorCenterZ: number;
  pitchScene: number;
}

const SECTOR_ANGLE = Math.PI / 3;
const HALF_SECTOR = Math.PI / 6;
const SQRT1_2 = Math.SQRT1_2;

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

export function computeGrubScrewSceneLayout(): GrubScrewSceneLayout {
  const majorRadius = 0.52;
  const pitchScene = 0.19;
  const threadDepth = 0.1;
  const minorRadius = majorRadius - threadDepth;

  const totalLength = 2.48;
  const topZ = totalLength * 0.5;
  const bottomZ = -totalLength * 0.5;

  const topChamfer = 0.085;
  const topChamferZ = topZ - topChamfer;
  const topOuterRadius = minorRadius - topChamfer * 0.55;

  const socketFlatHalf = 0.24;
  const socketCornerR = socketFlatHalf / Math.cos(HALF_SECTOR);
  const socketEntryChamfer = 0.036;
  const socketRimZ = topZ - socketEntryChamfer;
  const socketDepth = 0.54;
  const socketFloorZ = topZ - socketDepth;
  const socketFloorCenterZ = socketFloorZ - 0.06;

  // Clean sectional split planes separating Drive End, Threaded Body, and Point End
  const driveSplitZ = socketFloorCenterZ - 0.08;
  const pointSplitZ = bottomZ + 0.34;
  const pointTipRadius = minorRadius * 0.66;

  return {
    majorRadius,
    minorRadius,
    topOuterRadius,
    topZ,
    topChamferZ,
    driveSplitZ,
    pointSplitZ,
    bottomZ,
    pointTipRadius,
    socketFlatHalf,
    socketCornerR,
    socketEntryChamfer,
    socketRimZ,
    socketFloorZ,
    socketFloorCenterZ,
    pitchScene,
  };
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function createCylindricalHelicalThreadBand(
  zTop: number,
  zBottom: number,
  minorRadius: number,
  majorRadius: number,
  pitchScene: number
): THREE.BufferGeometry {
  const span = Math.max(0.1, zTop - zBottom);
  const turns = Math.max(1.8, span / pitchScene);
  const maxDepth = majorRadius - minorRadius;
  const embedMargin = 0.008;
  const rootRadius = minorRadius - embedMargin;
  const halfBase = pitchScene * 0.42;
  const halfCrest = pitchScene * 0.11;

  const stepsPerTurn = 32;
  const totalSteps = Math.max(48, Math.round(turns * stepsPerTurn));
  const fadeTurns = Math.min(0.45, turns * 0.22);
  const positions: number[] = [];

  const pushTri = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number]
  ) => {
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  };

  const sampleRing = (
    stepIndex: number
  ): [
    [number, number, number],
    [number, number, number],
    [number, number, number],
    [number, number, number]
  ] => {
    const u = stepIndex / totalSteps;
    const turnProgress = u * turns;
    const theta = turnProgress * Math.PI * 2;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    const zCenter = zTop - u * span;
    const taper =
      smoothstep(0, fadeTurns, turnProgress) *
      smoothstep(0, fadeTurns, turns - turnProgress);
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

  let prev = sampleRing(0);
  for (let s = 1; s <= totalSteps; s++) {
    const next = sampleRing(s);
    for (let band = 0; band < 3; band++) {
      pushTri(prev[band], next[band], next[band + 1]);
      pushTri(prev[band], next[band + 1], prev[band + 1]);
    }
    prev = next;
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

/**
 * Zone 1 outer shell: Headless cylindrical drive end (top chamfer, annular rim,
 * 45-deg internal hex entry bevel, outer minor core cylinder, closed bottom cap at driveSplitZ).
 */
export function createGrubDriveShellGeometry(
  layout: GrubScrewSceneLayout
): THREE.BufferGeometry {
  const {
    minorRadius,
    topOuterRadius,
    topZ,
    topChamferZ,
    driveSplitZ,
    socketFlatHalf,
    socketEntryChamfer,
    socketRimZ,
  } = layout;

  const segmentsPerSector = 16;
  const angularSteps = 6 * segmentsPerSector;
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

    // 1. Closed solid sectional bottom cap at driveSplitZ (normal -Z)
    pushVertex(0, 0, driveSplitZ, 0, 0, -1, 0.5, 0.5);
    pushVertex(minorRadius * cos1, minorRadius * sin1, driveSplitZ, 0, 0, -1, u1, 0);
    pushVertex(minorRadius * cos0, minorRadius * sin0, driveSplitZ, 0, 0, -1, u0, 0);

    // 2. Cylindrical core wall from driveSplitZ to topChamferZ
    pushVertex(minorRadius * cos0, minorRadius * sin0, driveSplitZ, cos0, sin0, 0, u0, 0);
    pushVertex(minorRadius * cos1, minorRadius * sin1, driveSplitZ, cos1, sin1, 0, u1, 0);
    pushVertex(minorRadius * cos1, minorRadius * sin1, topChamferZ, cos1, sin1, 0, u1, 0.85);

    pushVertex(minorRadius * cos0, minorRadius * sin0, driveSplitZ, cos0, sin0, 0, u0, 0);
    pushVertex(minorRadius * cos1, minorRadius * sin1, topChamferZ, cos1, sin1, 0, u1, 0.85);
    pushVertex(minorRadius * cos0, minorRadius * sin0, topChamferZ, cos0, sin0, 0, u0, 0.85);

    // 3. Top outer chamfer from minorRadius at topChamferZ to topOuterRadius at topZ
    const bn0x = cos0 * SQRT1_2;
    const bn0y = sin0 * SQRT1_2;
    const bn1x = cos1 * SQRT1_2;
    const bn1y = sin1 * SQRT1_2;

    pushVertex(minorRadius * cos0, minorRadius * sin0, topChamferZ, bn0x, bn0y, SQRT1_2, u0, 0.85);
    pushVertex(minorRadius * cos1, minorRadius * sin1, topChamferZ, bn1x, bn1y, SQRT1_2, u1, 0.85);
    pushVertex(topOuterRadius * cos1, topOuterRadius * sin1, topZ, bn1x, bn1y, SQRT1_2, u1, 1);

    pushVertex(minorRadius * cos0, minorRadius * sin0, topChamferZ, bn0x, bn0y, SQRT1_2, u0, 0.85);
    pushVertex(topOuterRadius * cos1, topOuterRadius * sin1, topZ, bn1x, bn1y, SQRT1_2, u1, 1);
    pushVertex(topOuterRadius * cos0, topOuterRadius * sin0, topZ, bn0x, bn0y, SQRT1_2, u0, 1);

    // 4. Flat annular top face surrounding open internal hex socket (normal +Z)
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

    pushVertex(mx0, my0, topZ, 0, 0, 1, 0.5 + mx0, 0.5 + my0);
    pushVertex(ox0, oy0, topZ, 0, 0, 1, 0.5 + ox0, 0.5 + oy0);
    pushVertex(ox1, oy1, topZ, 0, 0, 1, 0.5 + ox1, 0.5 + oy1);

    pushVertex(mx0, my0, topZ, 0, 0, 1, 0.5 + mx0, 0.5 + my0);
    pushVertex(ox1, oy1, topZ, 0, 0, 1, 0.5 + ox1, 0.5 + oy1);
    pushVertex(mx1, my1, topZ, 0, 0, 1, 0.5 + mx1, 0.5 + my1);

    // 5. Internal hex socket entry bevel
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
    pushVertex(mx0, my0, topZ, entryNx, entryNy, entryNz, u0, 1);
    pushVertex(mx1, my1, topZ, entryNx, entryNy, entryNz, u1, 1);

    pushVertex(rx0, ry0, socketRimZ, entryNx, entryNy, entryNz, u0, 0);
    pushVertex(mx1, my1, topZ, entryNx, entryNy, entryNz, u1, 1);
    pushVertex(rx1, ry1, socketRimZ, entryNx, entryNy, entryNz, u1, 0);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeBoundingSphere();
  return geometry;
}

export function createGrubSocketRecessGeometry(
  layout: GrubScrewSceneLayout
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

    pushVertex(center.x, center.y, center.z, faceNormal.x, faceNormal.y, faceNormal.z, 0.5, 0.5);
    pushVertex(x0, y0, socketFloorZ, faceNormal.x, faceNormal.y, faceNormal.z, 0, 1);
    pushVertex(x1, y1, socketFloorZ, faceNormal.x, faceNormal.y, faceNormal.z, 1, 1);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeBoundingSphere();
  return geometry;
}

export function createGrubScrewGeometries(
  layout: GrubScrewSceneLayout = computeGrubScrewSceneLayout()
) {
  const driveShell = createGrubDriveShellGeometry(layout);
  const socketRecess = createGrubSocketRecessGeometry(layout);
  const driveThread = createCylindricalHelicalThreadBand(
    layout.topChamferZ - 0.02,
    layout.driveSplitZ + 0.01,
    layout.minorRadius,
    layout.majorRadius,
    layout.pitchScene
  );

  // Zone 2: Central threaded cylindrical body
  const bodyCoreProfile: THREE.Vector2[] = [
    new THREE.Vector2(0, layout.pointSplitZ),
    new THREE.Vector2(layout.minorRadius, layout.pointSplitZ),
    new THREE.Vector2(layout.minorRadius, layout.driveSplitZ),
    new THREE.Vector2(0, layout.driveSplitZ),
  ];
  const bodyCore = new THREE.LatheGeometry(bodyCoreProfile, 48);
  bodyCore.rotateX(Math.PI / 2);
  bodyCore.computeVertexNormals();
  bodyCore.computeBoundingSphere();

  const bodyThread = createCylindricalHelicalThreadBand(
    layout.driveSplitZ - 0.01,
    layout.pointSplitZ + 0.01,
    layout.minorRadius,
    layout.majorRadius,
    layout.pitchScene
  );

  // Zone 3: Illustrative chamfered seating end point
  const pointProfile: THREE.Vector2[] = [
    new THREE.Vector2(0, layout.bottomZ),
    new THREE.Vector2(layout.pointTipRadius, layout.bottomZ),
    new THREE.Vector2(layout.minorRadius, layout.bottomZ + 0.16),
    new THREE.Vector2(layout.minorRadius, layout.pointSplitZ),
    new THREE.Vector2(0, layout.pointSplitZ),
  ];
  const pointCore = new THREE.LatheGeometry(pointProfile, 48);
  pointCore.rotateX(Math.PI / 2);
  pointCore.computeVertexNormals();
  pointCore.computeBoundingSphere();

  return {
    driveShell,
    socketRecess,
    driveThread,
    bodyCore,
    bodyThread,
    pointCore,
    dispose: () => {
      driveShell.dispose();
      socketRecess.dispose();
      driveThread.dispose();
      bodyCore.dispose();
      bodyThread.dispose();
      pointCore.dispose();
    },
  };
}

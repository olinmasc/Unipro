import * as THREE from "three";
import {
  DEFAULT_BUTTON_HEAD_DIAMETER,
  getButtonHeadDimensionByDiameter,
  type ButtonHeadDimensionRecord,
} from "@/data/button-head-dimensions";

/**
 * Parametric Procedural Button Head Screw Geometry Builders
 *
 * Uses exact d, P, dkMax, kMax, s, t proportions from Catalogue Page 5 Table 2
 * (M3–M12, M16; M14 omitted) to build a smooth low-profile domed button head
 * with a recessed internal hexagonal socket, shank, catalogue-pitch helical thread,
 * and chamfered tip. Not certified manufacturing CAD geometry.
 */

export interface ButtonHeadSceneLayout {
  headRadius: number;
  crownRadius: number;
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
  pitchScene: number;
  helicalTurns: number;
  pitchCrestZ1: number;
  pitchCrestZ2: number;
}

const SECTOR_ANGLE = Math.PI / 3;
const HALF_SECTOR = Math.PI / 6;
const SQRT1_2 = Math.SQRT1_2;

export const DEFAULT_BUTTON_HEAD_LENGTH_PREVIEW_RATIO = 0.5;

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

export function computeButtonHeadSceneLayout(
  spec: Pick<
    ButtonHeadDimensionRecord,
    "d" | "P" | "dkMax" | "kMax" | "s" | "t"
  > = getButtonHeadDimensionByDiameter(DEFAULT_BUTTON_HEAD_DIAMETER),
  lengthPreviewRatio: number = DEFAULT_BUTTON_HEAD_LENGTH_PREVIEW_RATIO
): ButtonHeadSceneLayout {
  const clampedRatio = Math.max(0, Math.min(1, lengthPreviewRatio));

  const diameterProgress = Math.max(0, Math.min(1, (spec.d - 3) / (16 - 3)));
  const baseVisualShankDia = 0.68 + 0.12 * diameterProgress;

  const bodyInDiameters = 2.6 + 2.1 * clampedRatio;
  const illustrativeBodyMm = spec.d * bodyInDiameters;
  const totalBoltMm = spec.kMax + illustrativeBodyMm;

  let mmToScene = baseVisualShankDia / spec.d;
  const maxFramedSpan = 3.62;
  if (totalBoltMm * mmToScene > maxFramedSpan) {
    mmToScene = maxFramedSpan / totalBoltMm;
  }

  const shankRadius = spec.d * 0.5 * mmToScene;
  const pitchScene = spec.P * mmToScene;
  const headRadius = spec.dkMax * 0.5 * mmToScene;
  const headHeight = spec.kMax * mmToScene;
  const rawSocketFlatHalf = spec.s * 0.5 * mmToScene;
  const rawSocketDepth = spec.t * mmToScene;
  const bodyLength = illustrativeBodyMm * mmToScene;

  const totalSpan = headHeight + bodyLength;
  const headTopZ = totalSpan * 0.5;
  const headBackZ = headTopZ - headHeight;
  const tipChamferEndZ = -totalSpan * 0.5;

  const maxSocketFlatHalf = headRadius * 0.68 * Math.cos(HALF_SECTOR);
  const socketFlatHalf = Math.min(rawSocketFlatHalf, maxSocketFlatHalf);
  const socketCornerR = socketFlatHalf / Math.cos(HALF_SECTOR);

  const socketDepth = Math.min(rawSocketDepth, headHeight * 0.74);
  const socketEntryChamfer = Math.min(
    socketFlatHalf * 0.14,
    socketDepth * 0.14
  );
  const mouthOuterCornerR =
    (socketFlatHalf + socketEntryChamfer) / Math.cos(HALF_SECTOR);
  // Flat circular crown surrounding the recessed hex mouth before the smooth dome curve begins
  const crownRadius = Math.min(
    headRadius * 0.72,
    Math.max(mouthOuterCornerR * 1.18, headRadius * 0.56)
  );

  const socketRimZ = headTopZ - socketEntryChamfer;
  const socketFloorZ = headTopZ - socketDepth;
  const socketConeDrop = Math.min(
    socketFlatHalf * 0.2,
    (socketFloorZ - headBackZ) * 0.35
  );
  const socketFloorCenterZ = socketFloorZ - socketConeDrop;

  const underHeadFilletRadius = Math.min(headRadius * 0.85, shankRadius * 1.18);
  const filletAxialSpan = Math.min(shankRadius * 0.24, bodyLength * 0.07);
  const filletStartZ = headBackZ - filletAxialSpan;

  const threadDepth = Math.min(shankRadius * 0.28, pitchScene * 0.56);
  const minorRadius = Math.max(shankRadius * 0.68, shankRadius - threadDepth);

  const tipChamferSpan = Math.min(pitchScene * 0.85, shankRadius * 0.24);
  const threadEndZ = tipChamferEndZ + tipChamferSpan;
  const tipRadius = Math.max(minorRadius * 0.78, minorRadius - tipChamferSpan);

  const availableShaft = Math.max(pitchScene * 5, filletStartZ - threadEndZ);
  const threadSpan = availableShaft * 0.72;
  const threadStartZ = threadEndZ + threadSpan;
  const runoutStartZ = Math.min(
    filletStartZ - 0.02,
    threadStartZ + Math.max(pitchScene * 0.9, 0.07)
  );

  const helicalTurns = Math.max(4, threadSpan / pitchScene);
  const midTurnIndex = Math.max(1, Math.floor(helicalTurns * 0.45));
  const crestTurn1 = midTurnIndex + 0.75;
  const pitchCrestZ1 = threadStartZ - crestTurn1 * pitchScene;
  const pitchCrestZ2 = pitchCrestZ1 - pitchScene;

  return {
    headRadius,
    crownRadius,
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
    pitchScene,
    helicalTurns,
    pitchCrestZ1,
    pitchCrestZ2,
  };
}

/**
 * Builds the smooth low-profile domed button head outer shell, flat bearing base,
 * flat top crown annulus around the hex socket mouth, and 45-degree entry bevel.
 */
export function createButtonHeadGeometry(
  layout: ButtonHeadSceneLayout = computeButtonHeadSceneLayout()
): THREE.BufferGeometry {
  const {
    headRadius,
    crownRadius,
    headBackZ,
    headTopZ,
    socketFlatHalf,
    socketEntryChamfer,
    socketRimZ,
    shankRadius,
  } = layout;

  const segmentsPerSector = 16;
  const angularSteps = 6 * segmentsPerSector;
  const domeRings = 14;
  const headHeight = headTopZ - headBackZ;
  const mouthFlatHalf = socketFlatHalf + socketEntryChamfer;
  const bottomInnerRadius = Math.min(shankRadius * 0.95, headRadius * 0.8);

  // Sample smooth quarter-ellipse dome curve from (headRadius, headBackZ) to (crownRadius, headTopZ)
  const radialSpan = Math.max(0.01, headRadius - crownRadius);
  const domeProfile: Array<{ r: number; z: number; nr: number; nz: number }> =
    [];

  for (let j = 0; j <= domeRings; j++) {
    const phi = (j / domeRings) * (Math.PI / 2); // 0 at outer rim -> pi/2 at crown
    const r = crownRadius + radialSpan * Math.cos(phi);
    const z = headBackZ + headHeight * Math.sin(phi);
    // Tangent along increasing phi: dr = -radialSpan*sin(phi), dz = headHeight*cos(phi)
    // Outward normal perpendicular to tangent: (dz, -dr) = (headHeight*cos(phi), radialSpan*sin(phi))
    const rawNr = headHeight * Math.cos(phi);
    const rawNz = radialSpan * Math.sin(phi);
    const len = Math.hypot(rawNr, rawNz) || 1;
    domeProfile.push({ r, z, nr: rawNr / len, nz: rawNz / len });
  }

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

    // 1. Flat under-head bearing surface (normal -Z)
    pushVertex(headRadius * cos0, headRadius * sin0, headBackZ, 0, 0, -1, u0, 0);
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

    pushVertex(headRadius * cos0, headRadius * sin0, headBackZ, 0, 0, -1, u0, 0);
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
    pushVertex(headRadius * cos1, headRadius * sin1, headBackZ, 0, 0, -1, u1, 0);

    // 2. Smooth rounded elliptical button dome
    for (let j = 0; j < domeRings; j++) {
      const a = domeProfile[j];
      const b = domeProfile[j + 1];
      const v0 = j / domeRings;
      const v1 = (j + 1) / domeRings;

      pushVertex(
        a.r * cos0,
        a.r * sin0,
        a.z,
        a.nr * cos0,
        a.nr * sin0,
        a.nz,
        u0,
        v0
      );
      pushVertex(
        a.r * cos1,
        a.r * sin1,
        a.z,
        a.nr * cos1,
        a.nr * sin1,
        a.nz,
        u1,
        v0
      );
      pushVertex(
        b.r * cos1,
        b.r * sin1,
        b.z,
        b.nr * cos1,
        b.nr * sin1,
        b.nz,
        u1,
        v1
      );

      pushVertex(
        a.r * cos0,
        a.r * sin0,
        a.z,
        a.nr * cos0,
        a.nr * sin0,
        a.nz,
        u0,
        v0
      );
      pushVertex(
        b.r * cos1,
        b.r * sin1,
        b.z,
        b.nr * cos1,
        b.nr * sin1,
        b.nz,
        u1,
        v1
      );
      pushVertex(
        b.r * cos0,
        b.r * sin0,
        b.z,
        b.nr * cos0,
        b.nr * sin0,
        b.nz,
        u0,
        v1
      );
    }

    // 3. Flat annular top crown around recessed internal hex socket (normal +Z)
    const { radius: rMouth0 } = getHexRadiusAtAngle(theta0, mouthFlatHalf);
    const { radius: rMouth1 } = getHexRadiusAtAngle(theta1, mouthFlatHalf);
    const mx0 = rMouth0 * cos0;
    const my0 = rMouth0 * sin0;
    const mx1 = rMouth1 * cos1;
    const my1 = rMouth1 * sin1;
    const cx0 = crownRadius * cos0;
    const cy0 = crownRadius * sin0;
    const cx1 = crownRadius * cos1;
    const cy1 = crownRadius * sin1;

    pushVertex(mx0, my0, headTopZ, 0, 0, 1, 0.5 + mx0 * 0.5, 0.5 + my0 * 0.5);
    pushVertex(cx0, cy0, headTopZ, 0, 0, 1, 0.5 + cx0 * 0.5, 0.5 + cy0 * 0.5);
    pushVertex(cx1, cy1, headTopZ, 0, 0, 1, 0.5 + cx1 * 0.5, 0.5 + cy1 * 0.5);

    pushVertex(mx0, my0, headTopZ, 0, 0, 1, 0.5 + mx0 * 0.5, 0.5 + my0 * 0.5);
    pushVertex(cx1, cy1, headTopZ, 0, 0, 1, 0.5 + cx1 * 0.5, 0.5 + cy1 * 0.5);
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

export function createButtonHeadSocketRecessGeometry(
  layout: ButtonHeadSceneLayout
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

export function createButtonHeadShankZoneGeometry(
  layout: ButtonHeadSceneLayout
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

export function createButtonHeadThreadCoreZoneGeometry(
  layout: ButtonHeadSceneLayout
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

export function createButtonHeadTipZoneGeometry(
  layout: ButtonHeadSceneLayout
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

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function createButtonHeadHelicalThreadGeometry(
  layout: ButtonHeadSceneLayout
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
    const taper =
      smoothstep(0, fadeTurns, turnProgress) *
      smoothstep(0, fadeTurns, helicalTurns - turnProgress);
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
      pushTri(prevRing[band], nextRing[band], nextRing[band + 1]);
      pushTri(prevRing[band], nextRing[band + 1], prevRing[band + 1]);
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

import * as THREE from "three";
import {
  DEFAULT_HEX_NUT_DIAMETER,
  getHexNutDimensionByDiameter,
  type HexNutDimensionRecord,
} from "@/data/hex-nut-dimensions";

/**
 * Parametric Procedural Hex Nut Geometry Builders (Double-Chamfered Body +
 * Split Axial Cross-Section Halves + True 60-deg Internal Helical Bore Thread).
 *
 * Driven by Catalogue Page 5 Table 3 proportions (d, P, s, m, eMin).
 * Splits strictly along the x = 0 plane during cinematic inspection to expose
 * the single-piece nut's internal threaded bore without inventing detachable parts.
 */

export interface HexNutSceneLayout {
  acrossFlatsHalf: number;
  cornersRadius: number;
  topCircleRadius: number;
  halfHeight: number;
  boreMajorRadius: number;
  boreMinorRadius: number;
  boreChamferRadius: number;
  boreChamferDepth: number;
  pitchScene: number;
  helicalTurns: number;
}

const SECTOR_ANGLE = Math.PI / 3;
const HALF_SECTOR = Math.PI / 6;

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

export function computeHexNutSceneLayout(
  spec: Pick<
    HexNutDimensionRecord,
    "d" | "P" | "s" | "m" | "eMin"
  > = getHexNutDimensionByDiameter(DEFAULT_HEX_NUT_DIAMETER)
): HexNutSceneLayout {
  // Target outer corner diameter ~2.1–2.45 scene units for balanced studio framing
  const diameterProgress = Math.max(0, Math.min(1, (spec.d - 3) / (16 - 3)));
  const targetOuterCornersDia = 2.08 + 0.34 * diameterProgress;
  const nominalCornersMm = spec.s / Math.cos(HALF_SECTOR);
  const mmToScene = targetOuterCornersDia / nominalCornersMm;

  const acrossFlatsHalf = spec.s * 0.5 * mmToScene;
  const cornersRadius = acrossFlatsHalf / Math.cos(HALF_SECTOR);
  const topCircleRadius = acrossFlatsHalf * 0.945;
  const halfHeight = spec.m * 0.5 * mmToScene;
  const boreMajorRadius = spec.d * 0.5 * mmToScene;
  const pitchScene = spec.P * mmToScene;

  const threadDepth = Math.min(boreMajorRadius * 0.24, pitchScene * 0.52);
  const boreMinorRadius = Math.max(
    boreMajorRadius * 0.68,
    boreMajorRadius - threadDepth
  );
  const boreChamferDepth = Math.min(halfHeight * 0.16, pitchScene * 0.65);
  const boreChamferRadius = Math.min(
    topCircleRadius * 0.88,
    boreMajorRadius + boreChamferDepth * 0.72
  );

  const threadableSpan = Math.max(
    pitchScene * 2.5,
    2 * (halfHeight - boreChamferDepth)
  );
  const helicalTurns = Math.max(2.5, threadableSpan / pitchScene);

  return {
    acrossFlatsHalf,
    cornersRadius,
    topCircleRadius,
    halfHeight,
    boreMajorRadius,
    boreMinorRadius,
    boreChamferRadius,
    boreChamferDepth,
    pitchScene,
    helicalTurns,
  };
}

/**
 * Builds either the +X front half (side = 1) or -X rear half (side = -1) of a
 * double-chamfered hexagonal nut body with solid flat cross-section caps at x = 0.
 * When both halves sit at x = 0, they merge seamlessly into one solid Hex Nut.
 */
function createHexNutHalfShell(
  layout: HexNutSceneLayout,
  side: 1 | -1
): THREE.BufferGeometry {
  const {
    acrossFlatsHalf,
    cornersRadius,
    topCircleRadius,
    halfHeight,
    boreMajorRadius,
    boreChamferRadius,
    boreChamferDepth,
  } = layout;

  const chamferAngle = (30 * Math.PI) / 180;
  const cotChamfer = 1 / Math.tan(chamferAngle);
  const sinChamfer = Math.sin(chamferAngle);
  const cosChamfer = Math.cos(chamferAngle);

  const chamferDrop = Math.min(
    halfHeight * 0.55,
    (cornersRadius - topCircleRadius) / cotChamfer
  );
  const zTopChamferBase = halfHeight - chamferDrop;
  const zBotChamferBase = -halfHeight + chamferDrop;

  // Build symmetric Z levels from -halfHeight to +halfHeight
  const chamferRings = 6;
  const zLevels: number[] = [];
  for (let j = 0; j <= chamferRings; j++) {
    zLevels.push(-halfHeight + (j / chamferRings) * chamferDrop);
  }
  for (let j = 1; j <= chamferRings; j++) {
    zLevels.push(zTopChamferBase + (j / chamferRings) * chamferDrop);
  }

  const getOuterRadius = (theta: number, z: number) => {
    const { radius: hexR } = getHexRadiusAtAngle(theta, acrossFlatsHalf);
    let coneR = Infinity;
    if (z > zTopChamferBase) {
      coneR = topCircleRadius + (halfHeight - z) * cotChamfer;
    } else if (z < zBotChamferBase) {
      coneR = topCircleRadius + (z + halfHeight) * cotChamfer;
    }
    return {
      r: Math.min(hexR, coneR),
      isTopBevel: z > zTopChamferBase && coneR < hexR - 1e-5,
      isBotBevel: z < zBotChamferBase && coneR < hexR - 1e-5,
    };
  };

  // Angle range: side = +1 covers [-pi/2 .. +pi/2], side = -1 covers [+pi/2 .. 3*pi/2]
  // Notice sector boundaries sit at 0, 60, 120, 180, 240, 300 deg; ±90 deg bisects the
  // horizontal top & bottom flats cleanly so x = 0 is an exact flat cross-section plane!
  const thetaStart = side === 1 ? -Math.PI / 2 : Math.PI / 2;
  const halfSteps = 60; // Divisible cleanly by 30-degree half-sectors (10 steps per 30 deg)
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

  const zBoreTop = halfHeight - boreChamferDepth;
  const zBoreBot = -halfHeight + boreChamferDepth;

  for (let i = 0; i < halfSteps; i++) {
    const theta0 = thetaStart + (i / halfSteps) * Math.PI;
    const theta1 = thetaStart + ((i + 1) / halfSteps) * Math.PI;
    const thetaMid = 0.5 * (theta0 + theta1);
    const { sectorIndex } = getHexRadiusAtAngle(thetaMid, acrossFlatsHalf);
    const faceAngle = sectorIndex * SECTOR_ANGLE + HALF_SECTOR;
    const flatNx = Math.cos(faceAngle);
    const flatNy = Math.sin(faceAngle);

    const cos0 = Math.cos(theta0);
    const sin0 = Math.sin(theta0);
    const cos1 = Math.cos(theta1);
    const sin1 = Math.sin(theta1);

    // 1. Outer hex flats + top & bottom 30-deg turned scallop chamfers
    for (let j = 0; j < zLevels.length - 1; j++) {
      const z0 = zLevels[j];
      const z1 = zLevels[j + 1];
      const zMid = 0.5 * (z0 + z1);

      const s00 = getOuterRadius(theta0, z0);
      const s10 = getOuterRadius(theta1, z0);
      const s11 = getOuterRadius(theta1, z1);
      const s01 = getOuterRadius(theta0, z1);
      const sMid = getOuterRadius(thetaMid, zMid);

      const p00 = [s00.r * cos0, s00.r * sin0, z0] as const;
      const p10 = [s10.r * cos1, s10.r * sin1, z0] as const;
      const p11 = [s11.r * cos1, s11.r * sin1, z1] as const;
      const p01 = [s01.r * cos0, s01.r * sin0, z1] as const;

      if (sMid.isTopBevel || sMid.isBotBevel) {
        const nz = sMid.isTopBevel ? cosChamfer : -cosChamfer;
        const n0x = cos0 * sinChamfer;
        const n0y = sin0 * sinChamfer;
        const n1x = cos1 * sinChamfer;
        const n1y = sin1 * sinChamfer;

        pushVertex(p00[0], p00[1], p00[2], n0x, n0y, nz);
        pushVertex(p10[0], p10[1], p10[2], n1x, n1y, nz);
        pushVertex(p11[0], p11[1], p11[2], n1x, n1y, nz);

        pushVertex(p00[0], p00[1], p00[2], n0x, n0y, nz);
        pushVertex(p11[0], p11[1], p11[2], n1x, n1y, nz);
        pushVertex(p01[0], p01[1], p01[2], n0x, n0y, nz);
      } else {
        pushVertex(p00[0], p00[1], p00[2], flatNx, flatNy, 0);
        pushVertex(p10[0], p10[1], p10[2], flatNx, flatNy, 0);
        pushVertex(p11[0], p11[1], p11[2], flatNx, flatNy, 0);

        pushVertex(p00[0], p00[1], p00[2], flatNx, flatNy, 0);
        pushVertex(p11[0], p11[1], p11[2], flatNx, flatNy, 0);
        pushVertex(p01[0], p01[1], p01[2], flatNx, flatNy, 0);
      }
    }

    // 2. Top & bottom flat annular faces (boreChamferRadius .. topCircleRadius)
    const rTop0 = getOuterRadius(theta0, halfHeight).r;
    const rTop1 = getOuterRadius(theta1, halfHeight).r;

    pushVertex(boreChamferRadius * cos0, boreChamferRadius * sin0, halfHeight, 0, 0, 1);
    pushVertex(rTop0 * cos0, rTop0 * sin0, halfHeight, 0, 0, 1);
    pushVertex(rTop1 * cos1, rTop1 * sin1, halfHeight, 0, 0, 1);

    pushVertex(boreChamferRadius * cos0, boreChamferRadius * sin0, halfHeight, 0, 0, 1);
    pushVertex(rTop1 * cos1, rTop1 * sin1, halfHeight, 0, 0, 1);
    pushVertex(boreChamferRadius * cos1, boreChamferRadius * sin1, halfHeight, 0, 0, 1);

    pushVertex(rTop0 * cos0, rTop0 * sin0, -halfHeight, 0, 0, -1);
    pushVertex(boreChamferRadius * cos0, boreChamferRadius * sin0, -halfHeight, 0, 0, -1);
    pushVertex(boreChamferRadius * cos1, boreChamferRadius * sin1, -halfHeight, 0, 0, -1);

    pushVertex(rTop0 * cos0, rTop0 * sin0, -halfHeight, 0, 0, -1);
    pushVertex(boreChamferRadius * cos1, boreChamferRadius * sin1, -halfHeight, 0, 0, -1);
    pushVertex(rTop1 * cos1, rTop1 * sin1, -halfHeight, 0, 0, -1);

    // 3. Top & bottom bore entry chamfers (inward-facing)
    const sq = Math.SQRT1_2;
    pushVertex(boreMajorRadius * cos0, boreMajorRadius * sin0, zBoreTop, -cos0 * sq, -sin0 * sq, sq);
    pushVertex(boreChamferRadius * cos0, boreChamferRadius * sin0, halfHeight, -cos0 * sq, -sin0 * sq, sq);
    pushVertex(boreChamferRadius * cos1, boreChamferRadius * sin1, halfHeight, -cos1 * sq, -sin1 * sq, sq);

    pushVertex(boreMajorRadius * cos0, boreMajorRadius * sin0, zBoreTop, -cos0 * sq, -sin0 * sq, sq);
    pushVertex(boreChamferRadius * cos1, boreChamferRadius * sin1, halfHeight, -cos1 * sq, -sin1 * sq, sq);
    pushVertex(boreMajorRadius * cos1, boreMajorRadius * sin1, zBoreTop, -cos1 * sq, -sin1 * sq, sq);

    pushVertex(boreChamferRadius * cos0, boreChamferRadius * sin0, -halfHeight, -cos0 * sq, -sin0 * sq, -sq);
    pushVertex(boreMajorRadius * cos0, boreMajorRadius * sin0, zBoreBot, -cos0 * sq, -sin0 * sq, -sq);
    pushVertex(boreMajorRadius * cos1, boreMajorRadius * sin1, zBoreBot, -cos1 * sq, -sin1 * sq, -sq);

    pushVertex(boreChamferRadius * cos0, boreChamferRadius * sin0, -halfHeight, -cos0 * sq, -sin0 * sq, -sq);
    pushVertex(boreMajorRadius * cos1, boreMajorRadius * sin1, zBoreBot, -cos1 * sq, -sin1 * sq, -sq);
    pushVertex(boreChamferRadius * cos1, boreChamferRadius * sin1, -halfHeight, -cos1 * sq, -sin1 * sq, -sq);

    // 4. Inner cylindrical bore wall (major thread root diameter, inward normal)
    pushVertex(boreMajorRadius * cos0, boreMajorRadius * sin0, zBoreBot, -cos0, -sin0, 0);
    pushVertex(boreMajorRadius * cos0, boreMajorRadius * sin0, zBoreTop, -cos0, -sin0, 0);
    pushVertex(boreMajorRadius * cos1, boreMajorRadius * sin1, zBoreTop, -cos1, -sin1, 0);

    pushVertex(boreMajorRadius * cos0, boreMajorRadius * sin0, zBoreBot, -cos0, -sin0, 0);
    pushVertex(boreMajorRadius * cos1, boreMajorRadius * sin1, zBoreTop, -cos1, -sin1, 0);
    pushVertex(boreMajorRadius * cos1, boreMajorRadius * sin1, zBoreBot, -cos1, -sin1, 0);
  }

  // 5. Solid flat cross-section cut caps on x = 0 plane (normal = -side along X)
  // Upper cut wall (y in [+boreMajorRadius .. +acrossFlatsHalf]) & lower cut wall (-y)
  const capNx = -side;
  const pushQuadOnCutPlane = (
    yInner: number,
    yOuter: number,
    z0: number,
    z1: number
  ) => {
    const a: [number, number, number] = [0, yInner, z0];
    const b: [number, number, number] = [0, yOuter, z0];
    const c: [number, number, number] = [0, yOuter, z1];
    const d: [number, number, number] = [0, yInner, z1];
    // Ensure cross product points in capNx = -side direction
    const signY = yOuter > yInner ? 1 : -1;
    // (b - a) = signY * y_hat, (c - a) = z_hat -> y_hat x z_hat = +x_hat
    const flip = signY * capNx < 0;
    if (!flip) {
      pushVertex(a[0], a[1], a[2], capNx, 0, 0);
      pushVertex(b[0], b[1], b[2], capNx, 0, 0);
      pushVertex(c[0], c[1], c[2], capNx, 0, 0);

      pushVertex(a[0], a[1], a[2], capNx, 0, 0);
      pushVertex(c[0], c[1], c[2], capNx, 0, 0);
      pushVertex(d[0], d[1], d[2], capNx, 0, 0);
    } else {
      pushVertex(a[0], a[1], a[2], capNx, 0, 0);
      pushVertex(c[0], c[1], c[2], capNx, 0, 0);
      pushVertex(b[0], b[1], b[2], capNx, 0, 0);

      pushVertex(a[0], a[1], a[2], capNx, 0, 0);
      pushVertex(d[0], d[1], d[2], capNx, 0, 0);
      pushVertex(c[0], c[1], c[2], capNx, 0, 0);
    }
  };

  for (const ySign of [1, -1] as const) {
    const thetaEdge = ySign === 1 ? Math.PI / 2 : -Math.PI / 2;
    const outerAtTop = getOuterRadius(thetaEdge, halfHeight).r;
    const outerAtMid = acrossFlatsHalf;
    // Main mid-section rectangle
    pushQuadOnCutPlane(
      ySign * boreMajorRadius,
      ySign * outerAtMid,
      zBoreBot,
      zBoreTop
    );
    // Top & bottom chamfer bands
    pushQuadOnCutPlane(
      ySign * boreChamferRadius,
      ySign * outerAtTop,
      zBoreTop,
      halfHeight
    );
    pushQuadOnCutPlane(
      ySign * boreChamferRadius,
      ySign * outerAtTop,
      -halfHeight,
      zBoreBot
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.computeBoundingSphere();
  return geometry;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Builds an authentic inward-pointing 60-degree single-start helical internal bore
 * thread scaled by Catalogue Page 5 Table 3 pitch P.
 */
export function createHexNutInternalThreadGeometry(
  layout: HexNutSceneLayout
): THREE.BufferGeometry {
  const {
    halfHeight,
    boreChamferDepth,
    boreMajorRadius,
    boreMinorRadius,
    pitchScene,
    helicalTurns,
  } = layout;

  const zStart = halfHeight - boreChamferDepth * 1.1;
  const zEnd = -halfHeight + boreChamferDepth * 1.1;
  const threadSpan = zStart - zEnd;
  const maxDepth = boreMajorRadius - boreMinorRadius;
  const embedMargin = Math.min(0.01, boreMajorRadius * 0.03);
  const rootRadius = boreMajorRadius + embedMargin;

  const halfBase = pitchScene * 0.42;
  const halfCrest = pitchScene * 0.11;

  const stepsPerTurn = 36;
  const totalSteps = Math.max(72, Math.round(helicalTurns * stepsPerTurn));
  const fadeTurns = Math.min(0.55, helicalTurns * 0.2);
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
    const turnProgress = u * helicalTurns;
    const theta = turnProgress * Math.PI * 2;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    const zCenter = zStart - u * threadSpan;
    const taper =
      smoothstep(0, fadeTurns, turnProgress) *
      smoothstep(0, fadeTurns, helicalTurns - turnProgress);
    const crestRadius = rootRadius - (maxDepth + embedMargin) * taper;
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
      // Reverse winding vs external thread so faces point INWARD toward the bore axis
      pushTri(prev[band], next[band + 1], next[band]);
      pushTri(prev[band], prev[band + 1], next[band + 1]);
    }
    prev = next;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export function createHexNutGeometries(
  layout: HexNutSceneLayout = computeHexNutSceneLayout()
) {
  const frontHalf = createHexNutHalfShell(layout, 1);
  const rearHalf = createHexNutHalfShell(layout, -1);
  const internalThread = createHexNutInternalThreadGeometry(layout);

  return {
    frontHalf,
    rearHalf,
    internalThread,
    dispose: () => {
      frontHalf.dispose();
      rearHalf.dispose();
      internalThread.dispose();
    },
  };
}

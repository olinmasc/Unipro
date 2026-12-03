import * as THREE from "three";

/**
 * Illustrative Normalized Procedural Threaded Stud Geometry Builders
 *
 * Catalogue Page 4 explicitly lists "Full / Half Thread Studs" without
 * printed dimensional tables. Supports both "half-thread" (double-end threaded
 * stud with smooth central shank) and "full-thread" (continuous threaded rod)
 * variants strictly as illustrative normalized geometry.
 */

export type StudVariant = "half-thread" | "full-thread";

export interface StudSceneLayout {
  majorRadius: number;
  minorRadius: number;
  tipRadius: number;
  halfSpan: number;
  endChamferSpan: number;
  splitZ: number;
  pitchScene: number;
}

export function computeStudSceneLayout(
  lengthPreviewRatio: number = 0.5
): StudSceneLayout {
  const clamped = Math.max(0, Math.min(1, lengthPreviewRatio));
  const majorRadius = 0.42;
  const pitchScene = 0.165;
  const minorRadius = 0.33;
  const endChamferSpan = 0.095;
  const tipRadius = minorRadius - 0.075;
  const totalSpan = 2.65 + clamped * 0.95;
  const halfSpan = totalSpan * 0.5;
  const splitZ = halfSpan * 0.36;

  return {
    majorRadius,
    minorRadius,
    tipRadius,
    halfSpan,
    endChamferSpan,
    splitZ,
    pitchScene,
  };
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function createHelicalBand(
  zStart: number,
  zEnd: number,
  minorRadius: number,
  majorRadius: number,
  pitchScene: number
): THREE.BufferGeometry {
  const span = Math.max(0.1, zStart - zEnd);
  const turns = Math.max(2, span / pitchScene);
  const maxDepth = majorRadius - minorRadius;
  const embedMargin = 0.008;
  const rootRadius = minorRadius - embedMargin;
  const halfBase = pitchScene * 0.42;
  const halfCrest = pitchScene * 0.11;

  const stepsPerTurn = 32;
  const totalSteps = Math.max(48, Math.round(turns * stepsPerTurn));
  const fadeTurns = Math.min(0.48, turns * 0.2);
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
    const zCenter = zStart - u * span;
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
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export function createStudGeometries(
  layout: StudSceneLayout,
  variant: StudVariant = "half-thread"
) {
  const { majorRadius, minorRadius, tipRadius, halfSpan, endChamferSpan, splitZ, pitchScene } =
    layout;

  // Zone 1 (+Z threaded end with chamfered tip)
  const endACoreProfile: THREE.Vector2[] = [
    new THREE.Vector2(0, splitZ),
    new THREE.Vector2(minorRadius, splitZ),
    new THREE.Vector2(minorRadius, halfSpan - endChamferSpan),
    new THREE.Vector2(tipRadius, halfSpan),
    new THREE.Vector2(0, halfSpan),
  ];
  const endACore = new THREE.LatheGeometry(endACoreProfile, 48);
  endACore.rotateX(Math.PI / 2);
  endACore.computeVertexNormals();
  endACore.computeBoundingSphere();

  const endAThread = createHelicalBand(
    halfSpan - endChamferSpan,
    splitZ + 0.02,
    minorRadius,
    majorRadius,
    pitchScene
  );

  // Zone 2 (Central body — smooth cylindrical shank for half-thread, continuous thread core for full-thread)
  const centerProfile: THREE.Vector2[] =
    variant === "half-thread"
      ? [
          new THREE.Vector2(0, -splitZ),
          new THREE.Vector2(minorRadius, -splitZ),
          new THREE.Vector2(majorRadius, -splitZ + 0.09),
          new THREE.Vector2(majorRadius, splitZ - 0.09),
          new THREE.Vector2(minorRadius, splitZ),
          new THREE.Vector2(0, splitZ),
        ]
      : [
          new THREE.Vector2(0, -splitZ),
          new THREE.Vector2(minorRadius, -splitZ),
          new THREE.Vector2(minorRadius, splitZ),
          new THREE.Vector2(0, splitZ),
        ];

  const centerCore = new THREE.LatheGeometry(centerProfile, 48);
  centerCore.rotateX(Math.PI / 2);
  centerCore.computeVertexNormals();
  centerCore.computeBoundingSphere();

  const centerThread =
    variant === "full-thread"
      ? createHelicalBand(
          splitZ - 0.01,
          -splitZ + 0.01,
          minorRadius,
          majorRadius,
          pitchScene
        )
      : null;

  // Zone 3 (-Z opposing threaded end with chamfered tip)
  const endBCoreProfile: THREE.Vector2[] = [
    new THREE.Vector2(0, -halfSpan),
    new THREE.Vector2(tipRadius, -halfSpan),
    new THREE.Vector2(minorRadius, -halfSpan + endChamferSpan),
    new THREE.Vector2(minorRadius, -splitZ),
    new THREE.Vector2(0, -splitZ),
  ];
  const endBCore = new THREE.LatheGeometry(endBCoreProfile, 48);
  endBCore.rotateX(Math.PI / 2);
  endBCore.computeVertexNormals();
  endBCore.computeBoundingSphere();

  const endBThread = createHelicalBand(
    -splitZ - 0.02,
    -halfSpan + endChamferSpan,
    minorRadius,
    majorRadius,
    pitchScene
  );

  return {
    endACore,
    endAThread,
    centerCore,
    centerThread,
    endBCore,
    endBThread,
    dispose: () => {
      endACore.dispose();
      endAThread.dispose();
      centerCore.dispose();
      centerThread?.dispose();
      endBCore.dispose();
      endBThread.dispose();
    },
  };
}

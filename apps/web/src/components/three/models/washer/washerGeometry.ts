import * as THREE from "three";

/**
 * Illustrative Normalized Procedural Washer Geometry Builders
 *
 * Catalogue Page 4 explicitly lists both Plain Washers and Spring Washers,
 * with no printed dimensional tables. Both distinct washer forms are built
 * accurately:
 * 1. Plain Flat Washer — annular load-distribution ring with chamfered rims.
 * 2. Helical Split Spring Washer — genuine 3D swept rectangular helix with
 *    a visible open split gap and opposing raised lock ends.
 */

export function createPlainWasherGeometry(): THREE.BufferGeometry {
  const outerR = 1.16;
  const innerR = 0.56;
  const halfT = 0.095;
  const ch = 0.022;

  const profile: THREE.Vector2[] = [
    new THREE.Vector2(innerR, -halfT + ch),
    new THREE.Vector2(innerR + ch, -halfT),
    new THREE.Vector2(outerR - ch, -halfT),
    new THREE.Vector2(outerR, -halfT + ch),
    new THREE.Vector2(outerR, halfT - ch),
    new THREE.Vector2(outerR - ch, halfT),
    new THREE.Vector2(innerR + ch, halfT),
    new THREE.Vector2(innerR, halfT - ch),
    new THREE.Vector2(innerR, -halfT + ch),
  ];

  const lathe = new THREE.LatheGeometry(profile, 64);
  lathe.rotateX(Math.PI / 2);
  lathe.computeVertexNormals();
  lathe.computeBoundingSphere();
  return lathe;
}

/**
 * Builds an authentic 3D helical split spring lock washer with rectangular
 * machined cross-section, ~22-degree open split gap, axial spring lift, and
 * flat angled end-caps at both cut faces.
 */
export function createSpringWasherGeometry(): THREE.BufferGeometry {
  const innerR = 0.56;
  const outerR = 0.96;
  const halfT = 0.12;
  const axialLift = 0.28; // Total helical deflection across the 338-degree arc
  const splitGapRad = (22 * Math.PI) / 180;
  const arcSpan = Math.PI * 2 - splitGapRad;
  // Position split gap near +X / +Y (theta ~ 0.22*pi) so it faces the 3/4 camera clearly
  const gapCenterTheta = 0.22 * Math.PI;
  const thetaStart = gapCenterTheta + splitGapRad * 0.5;
  const steps = 72;

  const positions: number[] = [];
  const normals: number[] = [];

  const pushTriWithNormal = (
    a: THREE.Vector3,
    b: THREE.Vector3,
    c: THREE.Vector3,
    n: THREE.Vector3
  ) => {
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    normals.push(n.x, n.y, n.z, n.x, n.y, n.z, n.x, n.y, n.z);
  };

  const pushQuad = (
    a: THREE.Vector3,
    b: THREE.Vector3,
    c: THREE.Vector3,
    d: THREE.Vector3,
    n: THREE.Vector3
  ) => {
    pushTriWithNormal(a, b, c, n);
    pushTriWithNormal(a, c, d, n);
  };

  // Sample ring corners at parameter u in [0..1]:
  // 0: inner-bottom, 1: outer-bottom, 2: outer-top, 3: inner-top
  const sampleRing = (u: number) => {
    const theta = thetaStart + u * arcSpan;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    const zCenter = (u - 0.5) * axialLift;

    return {
      cosT,
      sinT,
      ib: new THREE.Vector3(innerR * cosT, innerR * sinT, zCenter - halfT),
      ob: new THREE.Vector3(outerR * cosT, outerR * sinT, zCenter - halfT),
      ot: new THREE.Vector3(outerR * cosT, outerR * sinT, zCenter + halfT),
      it: new THREE.Vector3(innerR * cosT, innerR * sinT, zCenter + halfT),
    };
  };

  // Helical slope tilt for accurate top/bottom normals
  const meanR = 0.5 * (innerR + outerR);
  const slopeAngle = Math.atan2(axialLift, arcSpan * meanR);
  const cosSlope = Math.cos(slopeAngle);
  const sinSlope = Math.sin(slopeAngle);

  let prev = sampleRing(0);
  const startRing = prev;

  for (let i = 1; i <= steps; i++) {
    const next = sampleRing(i / steps);
    const midCos = 0.5 * (prev.cosT + next.cosT);
    const midSin = 0.5 * (prev.sinT + next.sinT);
    const radialOut = new THREE.Vector3(midCos, midSin, 0).normalize();
    const radialIn = radialOut.clone().negate();
    const tangent = new THREE.Vector3(-midSin, midCos, 0).normalize();

    const topN = new THREE.Vector3(
      -tangent.x * sinSlope,
      -tangent.y * sinSlope,
      cosSlope
    ).normalize();
    const botN = topN.clone().negate();

    // Outer face
    pushQuad(prev.ob, next.ob, next.ot, prev.ot, radialOut);
    // Inner bore face
    pushQuad(prev.it, next.it, next.ib, prev.ib, radialIn);
    // Top helical face
    pushQuad(prev.ot, next.ot, next.it, prev.it, topN);
    // Bottom helical face
    pushQuad(prev.ib, next.ib, next.ob, prev.ob, botN);

    prev = next;
  }

  const endRing = prev;

  // Start split cut end-cap (normal points -tangent at u = 0)
  const startNormal = new THREE.Vector3(
    startRing.sinT,
    -startRing.cosT,
    0
  ).normalize();
  pushQuad(startRing.ib, startRing.ob, startRing.ot, startRing.it, startNormal);

  // End split cut end-cap (normal points +tangent at u = 1)
  const endNormal = new THREE.Vector3(
    -endRing.sinT,
    endRing.cosT,
    0
  ).normalize();
  pushQuad(endRing.ob, endRing.ib, endRing.it, endRing.ot, endNormal);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.computeBoundingSphere();
  return geometry;
}

export function createWasherGeometries() {
  const plainWasher = createPlainWasherGeometry();
  const springWasher = createSpringWasherGeometry();
  return {
    plainWasher,
    springWasher,
    dispose: () => {
      plainWasher.dispose();
      springWasher.dispose();
    },
  };
}

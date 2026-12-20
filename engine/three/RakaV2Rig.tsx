import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createPortal } from '@react-three/fiber';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { ActorAccessoryId, ActorBeatState } from '../schema/timeline.schema';
import { HandProp } from './Props';

const RAKA_V2_SCALE = 1.22;

interface TorsoSection {
  y: number;
  rx: number;
  rz: number;
  zOffset?: number;
  power?: number;
}

interface EyeJoint {
  group: THREE.Group;
  pupilGroup: THREE.Group;
  sclera: THREE.Mesh;
  eyelid: THREE.Mesh;
  lowerEyelid: THREE.Mesh;
  happyArc: THREE.Mesh;
  sparkleStar: THREE.Group;
  voidEye: THREE.Group;
  catchLights: THREE.Mesh[];
  brow: THREE.Mesh;
  side: -1 | 1;
}

interface ArmJoints {
  shoulder: THREE.Group;
  elbow: THREE.Group;
  wrist: THREE.Group;
  fingers: THREE.Group;
  propSocket: THREE.Group;
}

interface LegJoints {
  hip: THREE.Group;
  knee: THREE.Group;
  ankle: THREE.Group;
}

interface RakaRigInstance {
  root: THREE.Group;
  pelvis: THREE.Group;
  spine: THREE.Group;
  neck: THREE.Group;
  head: THREE.Group;
  leftArm: ArmJoints;
  rightArm: ArmJoints;
  leftLeg: LegJoints;
  rightLeg: LegJoints;
  eyes: EyeJoint[];
  blushes: THREE.Mesh[];
  blushHatches: THREE.Group;
  mouth: THREE.Group;
  mouthShapes: {
    neutralSmile: THREE.Mesh;
    happyMouth: THREE.Group;
    panicMouth: THREE.Group;
    wavyMouth: THREE.Group;
    resignedMouth: THREE.Mesh;
    smirkMouth: THREE.Mesh;
    gritTeethMouth: THREE.Group;
    jawDropMouth: THREE.Group;
    poutMouth: THREE.Mesh;
  };
  slingBagGroup: THREE.Group;
  barberCapeGroup: THREE.Group;
  defaultHairGroup: THREE.Group;
  cepakHairGroup: THREE.Group;
  watchGroup: THREE.Group;
  sweatDrops: THREE.Mesh[];
  darkGloomGroup: THREE.Group;
  angerVeinGroup: THREE.Group;
  sparkleAuraGroup: THREE.Group;
  dispose: () => void;
}

function createBlock(
  w: number,
  h: number,
  d: number,
  radius: number,
  material: THREE.Material,
  segments = 3,
): THREE.Mesh {
  const geo = new RoundedBoxGeometry(w, h, d, segments, radius);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createLathe(
  points: [number, number][],
  material: THREE.Material,
  segments = 40,
): THREE.Mesh {
  const ordered =
    points[points.length - 1][1] < points[0][1] ? [...points].reverse() : points;
  const curve = new THREE.SplineCurve(ordered.map((p) => new THREE.Vector2(p[0], p[1])));
  const pts = curve.getPoints(60).map((v) => new THREE.Vector2(Math.max(v.x, 0.0008), v.y));
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(pts, segments), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function loftSuperellipse(
  sections: TorsoSection[],
  material: THREE.Material,
  radialSegments = 48,
): THREE.Mesh {
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < sections.length; i++) {
    const { y, rx, rz, zOffset = 0, power = 2.8 } = sections[i];
    const exp = 2 / power;
    for (let j = 0; j < radialSegments; j++) {
      const theta = (j / radialSegments) * Math.PI * 2;
      const c = Math.cos(theta);
      const s = Math.sin(theta);
      const x = Math.sign(c) * Math.pow(Math.abs(c), exp) * rx;
      const z = zOffset + Math.sign(s) * Math.pow(Math.abs(s), exp) * rz;
      positions.push(x, y, z);
    }
  }

  for (let i = 0; i < sections.length - 1; i++) {
    const rowA = i * radialSegments;
    const rowB = (i + 1) * radialSegments;
    for (let j = 0; j < radialSegments; j++) {
      const jNext = (j + 1) % radialSegments;
      const a = rowA + j;
      const b = rowA + jNext;
      const c = rowB + jNext;
      const d = rowB + j;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function sampleTorsoSurface(
  sections: TorsoSection[],
  y: number,
  theta: number,
  outwardOffset = 0,
): THREE.Vector3 {
  let lo = sections[0];
  let hi = sections[sections.length - 1];
  for (let i = 0; i < sections.length - 1; i++) {
    if (y >= sections[i].y && y <= sections[i + 1].y) {
      lo = sections[i];
      hi = sections[i + 1];
      break;
    }
  }
  const span = Math.max(hi.y - lo.y, 1e-5);
  const t = THREE.MathUtils.clamp((y - lo.y) / span, 0, 1);
  const rx = THREE.MathUtils.lerp(lo.rx, hi.rx, t);
  const rz = THREE.MathUtils.lerp(lo.rz, hi.rz, t);
  const zOffset = THREE.MathUtils.lerp(lo.zOffset ?? 0, hi.zOffset ?? 0, t);
  const power = THREE.MathUtils.lerp(lo.power ?? 2.8, hi.power ?? 2.8, t);
  const exp = 2 / power;

  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const x = Math.sign(c) * Math.pow(Math.abs(c), exp) * rx;
  const z = zOffset + Math.sign(s) * Math.pow(Math.abs(s), exp) * rz;
  const n = new THREE.Vector3(
    x / Math.max(rx * rx, 1e-4),
    0,
    (z - zOffset) / Math.max(rz * rz, 1e-4),
  ).normalize();
  return new THREE.Vector3(x + n.x * outwardOffset, y, z + n.z * outwardOffset);
}

function createTorsoPatch(
  sections: TorsoSection[],
  yStart: number,
  yEnd: number,
  thetaStart: number,
  thetaEnd: number,
  thickness: number,
  material: THREE.Material,
  ySteps = 14,
  tSteps = 10,
): THREE.Mesh {
  const positions: number[] = [];
  const indices: number[] = [];
  const stride = tSteps + 1;

  [thickness, -0.004].forEach((offset) => {
    for (let i = 0; i <= ySteps; i++) {
      const y = THREE.MathUtils.lerp(yStart, yEnd, i / ySteps);
      for (let j = 0; j <= tSteps; j++) {
        const theta = THREE.MathUtils.lerp(thetaStart, thetaEnd, j / tSteps);
        const p = sampleTorsoSurface(sections, y, theta, offset);
        positions.push(p.x, p.y, p.z);
      }
    }
  });

  const backBase = (ySteps + 1) * stride;
  for (let i = 0; i < ySteps; i++) {
    for (let j = 0; j < tSteps; j++) {
      const a = i * stride + j;
      const b = a + 1;
      const c = a + stride + 1;
      const d = a + stride;
      indices.push(a, d, b);
      indices.push(b, d, c);

      const a2 = backBase + a;
      const b2 = backBase + b;
      const c2 = backBase + c;
      const d2 = backBase + d;
      indices.push(a2, b2, d2);
      indices.push(b2, c2, d2);
    }
  }

  for (let j = 0; j < tSteps; j++) {
    const bF = j;
    const bB = backBase + j;
    indices.push(bF, bF + 1, bB);
    indices.push(bF + 1, bB + 1, bB);

    const tF = ySteps * stride + j;
    const tB = backBase + tF;
    indices.push(tF, tB, tF + 1);
    indices.push(tF + 1, tB, tB + 1);
  }

  for (let i = 0; i < ySteps; i++) {
    const lF = i * stride;
    const lB = backBase + lF;
    indices.push(lF, lB, lF + stride);
    indices.push(lF + stride, lB, lB + stride);

    const rF = i * stride + tSteps;
    const rB = backBase + rF;
    indices.push(rF, rF + stride, rB);
    indices.push(rF + stride, rB + stride, rB);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createStrapMesh(
  curve: THREE.CatmullRomCurve3,
  halfW: number,
  halfT: number,
  segments: number,
  material: THREE.Material,
): THREE.Mesh {
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < segments; i++) {
    const u = i / segments;
    const p = curve.getPointAt(u);
    const tangent = curve.getTangentAt(u).normalize();
    const outDir = new THREE.Vector3(p.x, Math.max(0, p.y - 0.22) * 1.4, p.z).normalize();
    const sideVec = new THREE.Vector3().crossVectors(tangent, outDir).normalize();
    const normal = new THREE.Vector3().crossVectors(sideVec, tangent).normalize();

    const corners = [
      p.clone().addScaledVector(sideVec, halfW).addScaledVector(normal, halfT),
      p.clone().addScaledVector(sideVec, -halfW).addScaledVector(normal, halfT),
      p.clone().addScaledVector(sideVec, -halfW).addScaledVector(normal, -halfT),
      p.clone().addScaledVector(sideVec, halfW).addScaledVector(normal, -halfT),
    ];

    for (let k = 0; k < 4; k++) {
      const cA = corners[k];
      const cB = corners[(k + 1) % 4];
      positions.push(cA.x, cA.y, cA.z);
      positions.push(cB.x, cB.y, cB.z);
    }
  }

  for (let i = 0; i < segments; i++) {
    const iNext = (i + 1) % segments;
    for (let k = 0; k < 4; k++) {
      const a = i * 8 + k * 2;
      const b = a + 1;
      const aNext = iNext * 8 + k * 2;
      const bNext = aNext + 1;
      indices.push(a, aNext, b);
      indices.push(b, aNext, bNext);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function buildRakaCharacter(): RakaRigInstance {
  const root = new THREE.Group();
  root.scale.setScalar(RAKA_V2_SCALE);

  const materials = {
    skin: new THREE.MeshPhysicalMaterial({
      color: 0xffd7ba,
      roughness: 0.48,
      metalness: 0.0,
      sheen: 0.25,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color(0xff9b7a),
    }),
    nose: new THREE.MeshPhysicalMaterial({ color: 0xf4b692, roughness: 0.5, metalness: 0.0 }),
    blush: new THREE.MeshStandardMaterial({ color: 0xfb8b8b, roughness: 0.65 }),
    hair: new THREE.MeshStandardMaterial({ color: 0x1e1d24, roughness: 0.52 }),
    shirt: new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.7 }),
    shirtDS: new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      roughness: 0.7,
      side: THREE.DoubleSide,
    }),
    shirtAccent: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.68 }),
    tee: new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.75 }),
    pants: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 }),
    cuff: new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.8 }),
    shoes: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }),
    shoeSole: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 }),
    shoeDark: new THREE.MeshStandardMaterial({ color: 0x14161c, roughness: 0.5 }),
    lanyard: new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 }),
    metal: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.75 }),
    bagMat: new THREE.MeshStandardMaterial({ color: 0x1f3a5f, roughness: 0.62 }),
    bagTrim: new THREE.MeshStandardMaterial({ color: 0x8b6b4a, roughness: 0.7 }),
    eye: new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.12 }),
    white: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    mouth: new THREE.MeshStandardMaterial({ color: 0x4a1d1d, roughness: 0.45 }),
    tongue: new THREE.MeshStandardMaterial({ color: 0xf47280, roughness: 0.5 }),
    sweat: new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      roughness: 0.15,
      metalness: 0.05,
    }),
    gloomOverlay: new THREE.MeshBasicMaterial({
      color: 0x161428,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    }),
    gloomLine: new THREE.MeshBasicMaterial({
      color: 0x121024,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    }),
    blushHatch: new THREE.MeshBasicMaterial({
      color: 0xd94b45,
      transparent: true,
      opacity: 0.58,
    }),
    angerVein: new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.35,
    }),
    sparkleGold: new THREE.MeshBasicMaterial({ color: 0xfef08a }),
    teethDivider: new THREE.MeshBasicMaterial({ color: 0x4a1d1d }),
  };

  // Pelvis
  const pelvis = new THREE.Group();
  pelvis.position.y = 0.42;
  root.add(pelvis);

  const pelvisMesh = createBlock(0.35, 0.115, 0.21, 0.052, materials.pants, 4);
  pelvisMesh.position.y = -0.005;
  pelvis.add(pelvisMesh);

  // Spine & Torso
  const spine = new THREE.Group();
  spine.position.y = 0.02;
  pelvis.add(spine);

  const torsoSections: TorsoSection[] = [
    { y: -0.015, rx: 0.002, rz: 0.002, zOffset: 0.0, power: 2.8 },
    { y: -0.012, rx: 0.185, rz: 0.112, zOffset: 0.0, power: 2.8 },
    { y: 0.005, rx: 0.215, rz: 0.13, zOffset: 0.0, power: 2.9 },
    { y: 0.1, rx: 0.205, rz: 0.124, zOffset: 0.002, power: 2.9 },
    { y: 0.22, rx: 0.226, rz: 0.136, zOffset: 0.007, power: 3.0 },
    { y: 0.295, rx: 0.232, rz: 0.138, zOffset: 0.008, power: 3.0 },
    { y: 0.34, rx: 0.205, rz: 0.122, zOffset: 0.005, power: 2.6 },
    { y: 0.37, rx: 0.125, rz: 0.092, zOffset: 0.002, power: 2.3 },
    { y: 0.382, rx: 0.088, rz: 0.08, zOffset: 0.0, power: 2.1 },
    { y: 0.386, rx: 0.002, rz: 0.002, zOffset: 0.0, power: 2.0 },
  ];

  spine.add(loftSuperellipse(torsoSections, materials.shirt, 48));

  // Outfit Details
  const teePanel = createTorsoPatch(
    torsoSections,
    0.005,
    0.372,
    Math.PI / 2 - 0.24,
    Math.PI / 2 + 0.24,
    0.004,
    materials.tee,
    14,
    8,
  );
  teePanel.castShadow = false;
  spine.add(teePanel);

  const teeCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.088, 0.011, 12, 36),
    materials.tee,
  );
  teeCollar.position.set(0, 0.366, 0.004);
  teeCollar.rotation.x = Math.PI / 2 + 0.16;
  teeCollar.castShadow = true;
  spine.add(teeCollar);

  spine.add(
    createTorsoPatch(
      torsoSections,
      0.004,
      0.352,
      Math.PI / 2 - 0.5,
      Math.PI / 2 - 0.21,
      0.01,
      materials.shirt,
      14,
      6,
    ),
  );
  spine.add(
    createTorsoPatch(
      torsoSections,
      0.004,
      0.352,
      Math.PI / 2 + 0.21,
      Math.PI / 2 + 0.5,
      0.01,
      materials.shirt,
      14,
      6,
    ),
  );

  const collarGeo = new THREE.TorusGeometry(0.106, 0.017, 12, 36, Math.PI * 1.42);
  collarGeo.rotateZ(Math.PI * 0.79);
  const collarBack = new THREE.Mesh(collarGeo, materials.shirtAccent);
  collarBack.position.set(0, 0.365, -0.004);
  collarBack.rotation.x = Math.PI / 2 + 0.15;
  collarBack.castShadow = true;
  spine.add(collarBack);

  [-1, 1].forEach((side) => {
    const lapelPos = sampleTorsoSurface(torsoSections, 0.322, Math.PI / 2 - side * 0.42, 0.013);
    const lapel = createBlock(0.072, 0.095, 0.016, 0.007, materials.shirtAccent, 3);
    lapel.position.copy(lapelPos);
    lapel.rotation.set(-0.32, side * 0.28, side * 0.3);
    spine.add(lapel);

    spine.add(
      createTorsoPatch(
        torsoSections,
        0.145,
        0.22,
        Math.PI / 2 - side * 0.58 - 0.13,
        Math.PI / 2 - side * 0.58 + 0.13,
        0.013,
        materials.shirtAccent,
        4,
        4,
      ),
    );
  });

  // Sling Bag (toggleable via slingBagGroup.visible)
  const slingBagGroup = new THREE.Group();
  spine.add(slingBagGroup);

  // Barber Cape (kain penutup cukur 3D dengan kerah tisu putih & garis klasik — toggleable via barber_cape!)
  const barberCapeGroup = new THREE.Group();
  const capeMat = new THREE.MeshStandardMaterial({
    color: 0x1b2b44,
    roughness: 0.78,
    side: THREE.DoubleSide,
  });
  const capeNeckStrip = new THREE.Mesh(
    new THREE.TorusGeometry(0.125, 0.024, 12, 32),
    materials.shoes,
  );
  capeNeckStrip.rotation.x = Math.PI / 2 + 0.08;
  capeNeckStrip.position.set(0, 0.376, 0.008);
  capeNeckStrip.castShadow = true;
  barberCapeGroup.add(capeNeckStrip);

  const capeDrape = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.34, 0.44, 28, 1, true),
    capeMat,
  );
  capeDrape.position.set(0, 0.165, 0.048);
  capeDrape.rotation.x = -0.12;
  capeDrape.scale.set(1.06, 1, 0.9);
  capeDrape.castShadow = true;
  capeDrape.receiveShadow = true;
  barberCapeGroup.add(capeDrape);

  // Crisp subtle vertical barber pinstripe bands flush on front of cape
  [-0.1, 0, 0.1].forEach((sx) => {
    const stripe = createBlock(0.011, 0.34, 0.008, 0.003, materials.shoes, 1);
    stripe.position.set(sx, 0.135, 0.258 - Math.abs(sx) * 0.28);
    stripe.rotation.x = -0.34;
    barberCapeGroup.add(stripe);
  });
  barberCapeGroup.visible = false;
  spine.add(barberCapeGroup);

  const strapWaypoints = [
    new THREE.Vector3(0.152, 0.376, 0.008),
    sampleTorsoSurface(torsoSections, 0.315, 0.88, 0.022),
    sampleTorsoSurface(torsoSections, 0.24, 1.32, 0.026),
    sampleTorsoSurface(torsoSections, 0.155, 1.85, 0.026),
    sampleTorsoSurface(torsoSections, 0.08, 2.45, 0.022),
    sampleTorsoSurface(torsoSections, 0.045, Math.PI, 0.020),
    sampleTorsoSurface(torsoSections, 0.065, 3.82, 0.022),
    sampleTorsoSurface(torsoSections, 0.165, 4.48, 0.022),
    sampleTorsoSurface(torsoSections, 0.265, 5.15, 0.022),
    sampleTorsoSurface(torsoSections, 0.325, 5.58, 0.022),
  ];
  const strapCurve = new THREE.CatmullRomCurve3(strapWaypoints, true, 'catmullrom', 0.35);
  slingBagGroup.add(createStrapMesh(strapCurve, 0.02, 0.0045, 72, materials.lanyard));

  const uBuckle = 0.22;
  const bucklePos = strapCurve.getPointAt(uBuckle);
  const buckleTan = strapCurve.getTangentAt(uBuckle).normalize();
  const buckleOut = new THREE.Vector3(
    bucklePos.x,
    Math.max(0, bucklePos.y - 0.22) * 1.4,
    bucklePos.z,
  ).normalize();
  const buckleSide = new THREE.Vector3().crossVectors(buckleTan, buckleOut).normalize();
  const buckleNorm = new THREE.Vector3().crossVectors(buckleSide, buckleTan).normalize();
  const buckle = createBlock(0.048, 0.028, 0.015, 0.005, materials.metal, 2);
  buckle.position.copy(bucklePos).addScaledVector(buckleNorm, 0.003);
  buckle.quaternion.setFromRotationMatrix(
    new THREE.Matrix4().makeBasis(buckleSide, buckleTan, buckleNorm),
  );
  slingBagGroup.add(buckle);

  const bagAnchor = sampleTorsoSurface(torsoSections, 0.095, 4.18, 0.048);
  const bag = new THREE.Group();
  bag.position.copy(bagAnchor);
  bag.rotation.set(0.05, 0.28, 0.16);
  slingBagGroup.add(bag);

  bag.add(createBlock(0.25, 0.16, 0.095, 0.042, materials.bagMat, 4));
  const flap = createBlock(0.254, 0.082, 0.028, 0.013, materials.bagMat, 3);
  flap.position.set(0, 0.048, -0.045);
  flap.rotation.x = 0.08;
  bag.add(flap);

  const trim = createBlock(0.22, 0.014, 0.008, 0.004, materials.bagTrim, 2);
  trim.position.set(0, 0.008, -0.06);
  bag.add(trim);

  const snap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.013, 0.013, 0.01, 16),
    materials.metal,
  );
  snap.rotation.x = Math.PI / 2;
  snap.position.set(0, 0.012, -0.064);
  bag.add(snap);

  const bagPocket = createBlock(0.105, 0.062, 0.024, 0.011, materials.bagTrim, 3);
  bagPocket.position.set(0.056, -0.042, -0.054);
  bag.add(bagPocket);

  // Neck & Head
  const neck = new THREE.Group();
  neck.position.y = 0.375;
  spine.add(neck);

  neck.add(
    createLathe(
      [
        [0.001, -0.025],
        [0.095, -0.02],
        [0.082, 0.015],
        [0.077, 0.045],
        [0.078, 0.07],
        [0.001, 0.075],
      ],
      materials.skin,
      32,
    ),
  );

  const head = new THREE.Group();
  head.position.y = 0.055;
  neck.add(head);

  const headMesh = createBlock(0.6, 0.54, 0.54, 0.1, materials.skin, 4);
  headMesh.position.y = 0.27;
  head.add(headMesh);

  [-1, 1].forEach((side) => {
    const ear = createBlock(0.065, 0.115, 0.08, 0.025, materials.skin);
    ear.position.set(side * 0.305, 0.235, 0.0);
    head.add(ear);
  });

  const defaultHairGroup = new THREE.Group();
  head.add(defaultHairGroup);

  const hairCap = createBlock(0.64, 0.15, 0.575, 0.06, materials.hair, 5);
  hairCap.position.set(0, 0.5, -0.01);
  defaultHairGroup.add(hairCap);

  const hairBack = createBlock(0.635, 0.36, 0.28, 0.08, materials.hair, 5);
  hairBack.position.set(0, 0.35, -0.16);
  defaultHairGroup.add(hairBack);

  [-1, 1].forEach((side) => {
    const sideburn = createBlock(0.045, 0.17, 0.21, 0.02, materials.hair, 3);
    sideburn.position.set(side * 0.305, 0.375, 0.05);
    defaultHairGroup.add(sideburn);
  });

  const hairline = createBlock(0.5, 0.045, 0.07, 0.02, materials.hair, 3);
  hairline.position.set(0, 0.445, 0.245);
  defaultHairGroup.add(hairline);

  const ridges = [
    { x: -0.2, y: 0.565, len: 0.34, r: 0.052, sweep: -0.1, lift: -0.1 },
    { x: -0.1, y: 0.595, len: 0.4, r: 0.058, sweep: -0.06, lift: -0.16 },
    { x: 0.0, y: 0.615, len: 0.44, r: 0.062, sweep: 0.0, lift: -0.2 },
    { x: 0.1, y: 0.6, len: 0.4, r: 0.058, sweep: 0.07, lift: -0.17 },
    { x: 0.2, y: 0.57, len: 0.34, r: 0.052, sweep: 0.12, lift: -0.11 },
  ];
  ridges.forEach((rg) => {
    const holder = new THREE.Group();
    holder.position.set(rg.x, rg.y, 0.03);
    holder.rotation.set(rg.lift, rg.sweep, 0, 'YXZ');
    const strand = new THREE.Mesh(
      new THREE.CapsuleGeometry(rg.r, rg.len, 8, 18),
      materials.hair,
    );
    strand.castShadow = true;
    strand.receiveShadow = true;
    strand.rotation.x = Math.PI / 2;
    strand.scale.set(1.0, 1.0, 0.78);
    holder.add(strand);
    defaultHairGroup.add(holder);
  });

  const quiff = createBlock(0.34, 0.1, 0.18, 0.05, materials.hair, 4);
  quiff.position.set(0.02, 0.625, 0.17);
  quiff.rotation.set(-0.28, 0.08, -0.05);
  defaultHairGroup.add(quiff);

  // Alternate 3D Hair: Ultra-Short Flat "Cepak ABRI" Buzz Cut (matches Poster 04!)
  const cepakHairGroup = new THREE.Group();
  const stubbleMat = new THREE.MeshStandardMaterial({
    color: 0x3b3e47,
    roughness: 0.85,
  });
  const cepakTop = createBlock(0.56, 0.062, 0.50, 0.024, materials.hair, 4);
  cepakTop.position.set(0, 0.535, -0.005);
  cepakHairGroup.add(cepakTop);
  const cepakBack = createBlock(0.575, 0.22, 0.18, 0.04, stubbleMat, 3);
  cepakBack.position.set(0, 0.42, -0.2);
  cepakHairGroup.add(cepakBack);
  [-1, 1].forEach((side) => {
    const fadeSide = createBlock(0.026, 0.11, 0.26, 0.01, stubbleMat, 2);
    fadeSide.position.set(side * 0.296, 0.465, -0.02);
    cepakHairGroup.add(fadeSide);
  });
  cepakHairGroup.visible = false;
  head.add(cepakHairGroup);

  const blushes: THREE.Mesh[] = [];
  const blushHatches = new THREE.Group();
  [-1, 1].forEach((side) => {
    const blush = createBlock(0.085, 0.04, 0.016, 0.015, materials.blush, 2);
    blush.castShadow = false;
    blush.position.set(side * 0.185, 0.165, 0.264);
    head.add(blush);
    blushes.push(blush);

    for (let k = -1; k <= 1; k++) {
      const hatch = createBlock(0.008, 0.026, 0.008, 0.003, materials.blushHatch, 1);
      hatch.castShadow = false;
      hatch.position.set(side * 0.185 + k * 0.022, 0.165, 0.273);
      hatch.rotation.z = -0.35;
      blushHatches.add(hatch);
    }
  });
  blushHatches.visible = false;
  head.add(blushHatches);

  const nose = createBlock(0.044, 0.03, 0.03, 0.014, materials.nose, 2);
  nose.position.set(0, 0.195, 0.278);
  head.add(nose);

  // Sweat drops on right temple
  const sweatDrops: THREE.Mesh[] = [
    new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), materials.sweat),
    new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), materials.sweat),
  ];
  sweatDrops[0].scale.set(0.85, 1.35, 0.65);
  sweatDrops[0].position.set(-0.24, 0.36, 0.265);
  sweatDrops[0].visible = false;
  sweatDrops[1].scale.set(0.85, 1.35, 0.65);
  sweatDrops[1].position.set(-0.275, 0.31, 0.255);
  sweatDrops[1].visible = false;
  head.add(sweatDrops[0], sweatDrops[1]);

  // 3D Comic FX: Dark Gloom soft vertical gradient forehead shadow + tapered anime gloom lines
  const gloomCanvas = document.createElement('canvas');
  gloomCanvas.width = 256;
  gloomCanvas.height = 128;
  const gCtx = gloomCanvas.getContext('2d');
  if (gCtx) {
    const grad = gCtx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, 'rgba(20, 18, 42, 0.72)');
    grad.addColorStop(0.55, 'rgba(20, 18, 42, 0.36)');
    grad.addColorStop(1, 'rgba(20, 18, 42, 0)');
    gCtx.fillStyle = grad;
    gCtx.fillRect(0, 0, 256, 128);

    const xs = [26, 60, 96, 128, 162, 198, 230];
    xs.forEach((lx, idx) => {
      const hLen = 78 + ((idx * 19) % 4) * 12;
      const lineGrad = gCtx.createLinearGradient(0, 0, 0, hLen);
      lineGrad.addColorStop(0, 'rgba(14, 12, 32, 0.85)');
      lineGrad.addColorStop(0.7, 'rgba(14, 12, 32, 0.45)');
      lineGrad.addColorStop(1, 'rgba(14, 12, 32, 0)');
      gCtx.fillStyle = lineGrad;
      gCtx.fillRect(lx - 2.5, 0, 5, hLen);
    });
  }
  const gloomTex = new THREE.CanvasTexture(gloomCanvas);
  gloomTex.colorSpace = THREE.SRGBColorSpace;
  const gloomMat = new THREE.MeshBasicMaterial({
    map: gloomTex,
    transparent: true,
    depthWrite: false,
  });

  const darkGloomGroup = new THREE.Group();
  const gloomBand = new THREE.Mesh(new THREE.PlaneGeometry(0.49, 0.165), gloomMat);
  gloomBand.position.set(0, 0.362, 0.2735);
  darkGloomGroup.add(gloomBand);
  darkGloomGroup.visible = false;
  head.add(darkGloomGroup);

  // 3D Comic FX: Clean subtle anime 4-corner anger cross-vein on temple
  const angerVeinGroup = new THREE.Group();
  angerVeinGroup.position.set(0.205, 0.368, 0.276);
  [
    [0.015, 0.015, Math.PI],
    [-0.015, 0.015, Math.PI * 1.5],
    [-0.015, -0.015, 0],
    [0.015, -0.015, Math.PI * 0.5],
  ].forEach(([vx, vy, vr]) => {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.012, 0.0038, 6, 12, Math.PI * 0.5),
      materials.angerVein,
    );
    arc.position.set(vx, vy, 0);
    arc.rotation.z = vr;
    angerVeinGroup.add(arc);
  });
  angerVeinGroup.visible = false;
  head.add(angerVeinGroup);

  // 3D Comic FX: Subtle sparkle aura stars for optimistic/hope beats
  const buildDiamondStar = (size: number): THREE.Group => {
    const g = new THREE.Group();
    const vBar = createBlock(size * 0.26, size, 0.008, size * 0.1, materials.sparkleGold, 1);
    const hBar = createBlock(size, size * 0.26, 0.008, size * 0.1, materials.sparkleGold, 1);
    const core = new THREE.Mesh(new THREE.SphereGeometry(size * 0.2, 8, 8), materials.white);
    vBar.castShadow = false;
    hBar.castShadow = false;
    g.add(vBar, hBar, core);
    return g;
  };
  const sparkleAuraGroup = new THREE.Group();
  [
    [-0.31, 0.34, 0.21, 0.068],
    [0.315, 0.30, 0.21, 0.056],
    [0.255, 0.43, 0.22, 0.044],
  ].forEach(([sx, sy, sz, sSize]) => {
    const st = buildDiamondStar(sSize);
    st.position.set(sx, sy, sz);
    sparkleAuraGroup.add(st);
  });
  sparkleAuraGroup.visible = false;
  head.add(sparkleAuraGroup);

  // Eyes
  const eyes: EyeJoint[] = [];
  ([-1, 1] as const).forEach((side) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.13, 0.24, 0.271);

    const sclera = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.056, 0.014, 28),
      materials.white,
    );
    sclera.rotation.x = Math.PI / 2;
    sclera.scale.set(0.98, 1, 1.06);
    sclera.castShadow = false;
    sclera.receiveShadow = false;
    sclera.position.z = -0.002;
    sclera.visible = false;
    eyeGroup.add(sclera);

    const pupilGroup = new THREE.Group();
    eyeGroup.add(pupilGroup);

    const pupil = createBlock(0.086, 0.104, 0.022, 0.036, materials.eye, 2);
    pupil.castShadow = false;
    pupilGroup.add(pupil);

    const catchLightMain = new THREE.Mesh(
      new THREE.SphereGeometry(0.017, 10, 10),
      materials.white,
    );
    catchLightMain.scale.set(1, 1, 0.5);
    catchLightMain.position.set(-0.02, 0.026, 0.011);
    pupilGroup.add(catchLightMain);

    const catchLightSub = new THREE.Mesh(
      new THREE.SphereGeometry(0.0085, 8, 8),
      materials.white,
    );
    catchLightSub.scale.set(1, 1, 0.5);
    catchLightSub.position.set(0.02, -0.022, 0.011);
    pupilGroup.add(catchLightSub);

    const sparkleStar = buildDiamondStar(0.044);
    sparkleStar.position.set(-0.016, 0.02, 0.013);
    sparkleStar.visible = false;
    pupilGroup.add(sparkleStar);

    // Clean happy upward arc (^ ^) for happy_arc / joyful beats
    const happyArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.042, 0.012, 10, 20, Math.PI * 0.84),
      materials.eye,
    );
    happyArc.rotation.z = Math.PI * 0.08;
    happyArc.position.set(0, -0.016, 0.008);
    happyArc.visible = false;
    eyeGroup.add(happyArc);

    // Blank void / soul-left-body ring eye
    const voidEye = new THREE.Group();
    const voidRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.045, 0.0065, 8, 24),
      materials.eye,
    );
    voidRing.position.z = 0.009;
    const voidInner = new THREE.Mesh(
      new THREE.TorusGeometry(0.018, 0.0045, 6, 16),
      materials.eye,
    );
    voidInner.position.z = 0.01;
    voidEye.add(voidRing, voidInner);
    voidEye.visible = false;
    eyeGroup.add(voidEye);

    const eyelid = createBlock(0.105, 0.062, 0.028, 0.014, materials.skin, 2);
    eyelid.castShadow = false;
    eyelid.position.set(0, 0.032, 0.006);
    eyelid.visible = false;
    eyeGroup.add(eyelid);

    const lowerEyelid = createBlock(0.105, 0.046, 0.028, 0.012, materials.skin, 2);
    lowerEyelid.castShadow = false;
    lowerEyelid.position.set(0, -0.042, 0.006);
    lowerEyelid.visible = false;
    eyeGroup.add(lowerEyelid);

    const brow = createBlock(0.095, 0.024, 0.024, 0.01, materials.hair, 2);
    brow.castShadow = false;
    brow.position.set(0, 0.088, 0.008);
    eyeGroup.add(brow);

    head.add(eyeGroup);
    eyes.push({
      group: eyeGroup,
      pupilGroup,
      sclera,
      eyelid,
      lowerEyelid,
      happyArc,
      sparkleStar,
      voidEye,
      catchLights: [catchLightMain, catchLightSub],
      brow,
      side,
    });
  });

  // Mouths
  const mouth = new THREE.Group();
  mouth.position.set(0, 0.128, 0.271);
  head.add(mouth);

  const neutralSmile = new THREE.Mesh(
    new THREE.TorusGeometry(0.04, 0.011, 8, 16, Math.PI * 0.72),
    materials.mouth,
  );
  neutralSmile.rotation.z = Math.PI * 1.14;
  neutralSmile.position.y = 0.02;
  mouth.add(neutralSmile);

  const happyMouth = new THREE.Group();
  const smileShape = new THREE.Shape();
  smileShape.moveTo(-0.062, 0.022);
  smileShape.quadraticCurveTo(0, 0.012, 0.062, 0.022);
  smileShape.quadraticCurveTo(0.056, -0.042, 0, -0.042);
  smileShape.quadraticCurveTo(-0.056, -0.042, -0.062, 0.022);
  const happyCavity = new THREE.Mesh(
    new THREE.ExtrudeGeometry(smileShape, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.003,
      bevelSegments: 2,
    }),
    materials.mouth,
  );
  happyCavity.position.z = -0.006;
  happyMouth.add(happyCavity);

  const happyTeeth = createBlock(0.078, 0.013, 0.012, 0.004, materials.white, 2);
  happyTeeth.castShadow = false;
  happyTeeth.position.set(0, 0.008, 0.005);
  happyMouth.add(happyTeeth);

  const happyTongue = createBlock(0.054, 0.02, 0.014, 0.009, materials.tongue, 2);
  happyTongue.castShadow = false;
  happyTongue.position.set(0, -0.021, 0.005);
  happyMouth.add(happyTongue);
  happyMouth.position.y = 0.006;
  happyMouth.visible = false;
  mouth.add(happyMouth);

  const panicMouth = new THREE.Group();
  const panicCavity = createBlock(0.066, 0.088, 0.02, 0.028, materials.mouth, 2);
  panicCavity.castShadow = false;
  panicMouth.add(panicCavity);
  const panicTongue = createBlock(0.036, 0.024, 0.018, 0.01, materials.tongue, 2);
  panicTongue.castShadow = false;
  panicTongue.position.set(0, -0.025, 0.005);
  panicMouth.add(panicTongue);
  panicMouth.visible = false;
  mouth.add(panicMouth);

  const resignedMouth = createBlock(0.092, 0.018, 0.016, 0.008, materials.mouth, 2);
  resignedMouth.castShadow = false;
  resignedMouth.rotation.z = -0.06;
  resignedMouth.visible = false;
  mouth.add(resignedMouth);

  // Closed wavy grimace for wavy_panic (tense/clenched without gaping open hole)
  const wavyMouth = new THREE.Group();
  const wavySegs: [number, number, number][] = [
    [-0.036, -0.004, 0.22],
    [-0.012, 0.004, -0.25],
    [0.012, -0.004, 0.25],
    [0.036, 0.004, -0.22],
  ];
  wavySegs.forEach(([wx, wy, wz]) => {
    const seg = createBlock(0.028, 0.015, 0.016, 0.007, materials.mouth, 2);
    seg.castShadow = false;
    seg.position.set(wx, wy, 0);
    seg.rotation.z = wz;
    wavyMouth.add(seg);
  });
  wavyMouth.visible = false;
  mouth.add(wavyMouth);

  // v5.0 Asymmetric confident smirk
  const smirkMouth = new THREE.Mesh(
    new THREE.TorusGeometry(0.044, 0.0105, 8, 16, Math.PI * 0.62),
    materials.mouth,
  );
  smirkMouth.rotation.z = Math.PI * 1.32;
  smirkMouth.position.set(0.012, 0.022, 0);
  smirkMouth.visible = false;
  mouth.add(smirkMouth);

  // v5.0 Gritted teeth grimace (comedy cringe / holding back panic)
  const gritTeethMouth = new THREE.Group();
  const gritRim = createBlock(0.122, 0.046, 0.016, 0.014, materials.mouth, 2);
  gritRim.castShadow = false;
  const gritWhite = createBlock(0.108, 0.032, 0.018, 0.01, materials.white, 2);
  gritWhite.castShadow = false;
  gritWhite.position.z = 0.002;
  gritTeethMouth.add(gritRim, gritWhite);
  [-0.026, 0, 0.026].forEach((tx) => {
    const div = createBlock(0.006, 0.034, 0.02, 0.002, materials.teethDivider, 1);
    div.castShadow = false;
    div.position.set(tx, 0, 0.003);
    gritTeethMouth.add(div);
  });
  const gritMid = createBlock(0.104, 0.005, 0.02, 0.002, materials.teethDivider, 1);
  gritMid.castShadow = false;
  gritMid.position.z = 0.003;
  gritTeethMouth.add(gritMid);
  gritTeethMouth.visible = false;
  mouth.add(gritTeethMouth);

  // v5.0 Deep comedic jaw-drop
  const jawDropMouth = new THREE.Group();
  const jawCavity = createBlock(0.084, 0.122, 0.022, 0.034, materials.mouth, 2);
  jawCavity.castShadow = false;
  jawCavity.position.y = -0.015;
  const jawTeethTop = createBlock(0.06, 0.013, 0.014, 0.004, materials.white, 2);
  jawTeethTop.castShadow = false;
  jawTeethTop.position.set(0, 0.032, 0.006);
  const jawTongue = createBlock(0.044, 0.026, 0.016, 0.01, materials.tongue, 2);
  jawTongue.castShadow = false;
  jawTongue.position.set(0, -0.052, 0.006);
  jawDropMouth.add(jawCavity, jawTeethTop, jawTongue);
  jawDropMouth.visible = false;
  mouth.add(jawDropMouth);

  // v5.0 Pout / downturned grumpy arc
  const poutMouth = new THREE.Mesh(
    new THREE.TorusGeometry(0.034, 0.0105, 8, 16, Math.PI * 0.72),
    materials.mouth,
  );
  poutMouth.rotation.z = Math.PI * 0.14;
  poutMouth.position.set(0, -0.018, 0);
  poutMouth.visible = false;
  mouth.add(poutMouth);

  // Arms
  const buildArm = (side: -1 | 1): ArmJoints => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.236, 0.305, 0.005);
    shoulder.rotation.z = side * 0.14;
    shoulder.rotation.x = 0.04;
    spine.add(shoulder);

    shoulder.add(
      createLathe(
        [
          [0.001, 0.048],
          [0.056, 0.04],
          [0.076, 0.015],
          [0.081, -0.04],
          [0.083, -0.105],
          [0.076, -0.125],
        ],
        materials.shirtDS,
        40,
      ),
    );

    const cuff = new THREE.Mesh(
      new THREE.TorusGeometry(0.079, 0.009, 12, 40),
      materials.shirtAccent,
    );
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.124;
    cuff.castShadow = true;
    shoulder.add(cuff);

    shoulder.add(
      createLathe(
        [
          [0.001, -0.05],
          [0.049, -0.075],
          [0.047, -0.13],
          [0.045, -0.175],
          [0.001, -0.215],
        ],
        materials.skin,
        32,
      ),
    );

    const elbowCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 24, 18),
      materials.skin,
    );
    elbowCap.position.y = -0.175;
    elbowCap.castShadow = true;
    elbowCap.receiveShadow = true;
    shoulder.add(elbowCap);

    const elbow = new THREE.Group();
    elbow.position.y = -0.175;
    elbow.rotation.x = -0.18;
    shoulder.add(elbow);

    elbow.add(
      createLathe(
        [
          [0.001, 0.03],
          [0.044, 0.0],
          [0.046, -0.045],
          [0.041, -0.105],
          [0.035, -0.145],
          [0.001, -0.155],
        ],
        materials.skin,
        32,
      ),
    );

    const wrist = new THREE.Group();
    wrist.position.y = -0.145;
    elbow.add(wrist);

    const wristCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.034, 20, 16),
      materials.skin,
    );
    wristCap.castShadow = true;
    wrist.add(wristCap);

    const handGroup = new THREE.Group();
    handGroup.rotation.y = side * -0.22;
    handGroup.rotation.z = side * -0.06;
    handGroup.rotation.x = -0.06;
    wrist.add(handGroup);

    const palm = createBlock(0.046, 0.062, 0.068, 0.02, materials.skin, 4);
    palm.position.set(0, -0.032, 0.002);
    handGroup.add(palm);

    const thumb = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.015, 0.024, 10, 16),
      materials.skin,
    );
    thumb.castShadow = true;
    thumb.position.set(side * -0.014, -0.025, 0.034);
    thumb.rotation.set(0.48, side * -0.18, side * 0.22);
    handGroup.add(thumb);

    const fingers = new THREE.Group();
    fingers.position.y = -0.056;
    handGroup.add(fingers);

    const fingerMitten = createBlock(0.042, 0.042, 0.06, 0.018, materials.skin, 4);
    fingerMitten.position.set(side * -0.004, -0.018, 0.003);
    fingerMitten.rotation.z = side * -0.18;
    fingers.add(fingerMitten);

    const propSocket = new THREE.Group();
    propSocket.position.set(side * -0.02, -0.04, 0.042);
    propSocket.scale.setScalar(1 / RAKA_V2_SCALE);
    handGroup.add(propSocket);

    return { shoulder, elbow, wrist, fingers, propSocket };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Wristwatch on left wrist (toggleable)
  const watchGroup = new THREE.Group();
  watchGroup.position.y = 0.022;
  const watchBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.043, 0.043, 0.022, 18),
    materials.shoeDark,
  );
  const watchFace = createBlock(0.036, 0.032, 0.012, 0.004, materials.metal, 2);
  watchFace.position.set(0, 0, 0.041);
  watchGroup.add(watchBand, watchFace);
  leftArm.wrist.add(watchGroup);

  // Legs
  const buildLeg = (side: -1 | 1): LegJoints => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.102, -0.02, 0);
    hip.rotation.y = side * 0.07;
    pelvis.add(hip);

    hip.add(
      createLathe(
        [
          [0.001, 0.048],
          [0.088, 0.025],
          [0.087, -0.045],
          [0.082, -0.115],
          [0.078, -0.165],
          [0.001, -0.215],
        ],
        materials.pants,
        40,
      ),
    );

    const kneeCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.078, 24, 18),
      materials.pants,
    );
    kneeCap.position.y = -0.165;
    kneeCap.castShadow = true;
    kneeCap.receiveShadow = true;
    hip.add(kneeCap);

    const knee = new THREE.Group();
    knee.position.y = -0.165;
    hip.add(knee);

    knee.add(
      createLathe(
        [
          [0.001, 0.04],
          [0.078, 0.0],
          [0.075, -0.055],
          [0.071, -0.11],
          [0.068, -0.132],
          [0.001, -0.136],
        ],
        materials.pants,
        40,
      ),
    );

    const pantCuff = new THREE.Mesh(
      new THREE.TorusGeometry(0.071, 0.014, 14, 40),
      materials.cuff,
    );
    pantCuff.rotation.x = Math.PI / 2;
    pantCuff.position.y = -0.128;
    pantCuff.castShadow = true;
    knee.add(pantCuff);

    const sock = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.052, 0.042, 24),
      materials.cuff,
    );
    sock.position.y = -0.145;
    sock.castShadow = true;
    knee.add(sock);

    const ankle = new THREE.Group();
    ankle.position.y = -0.15;
    knee.add(ankle);

    const shoeSole = createBlock(0.146, 0.034, 0.238, 0.014, materials.shoeSole, 4);
    shoeSole.position.set(0, -0.068, 0.036);
    ankle.add(shoeSole);

    const shoeUpper = createBlock(0.136, 0.076, 0.22, 0.036, materials.shoes, 5);
    shoeUpper.position.set(0, -0.02, 0.034);
    ankle.add(shoeUpper);

    const shoeCollar = createBlock(0.126, 0.048, 0.115, 0.024, materials.shoes, 4);
    shoeCollar.position.set(0, 0.002, -0.012);
    ankle.add(shoeCollar);

    const tongue = createBlock(0.076, 0.04, 0.062, 0.014, materials.shoeDark, 3);
    tongue.position.set(0, 0.016, 0.046);
    tongue.rotation.x = -0.45;
    ankle.add(tongue);

    [
      { y: 0.018, z: 0.062 },
      { y: 0.01, z: 0.084 },
    ].forEach(({ y, z }) => {
      const laceBar = createBlock(0.08, 0.011, 0.015, 0.005, materials.shoeDark, 2);
      laceBar.position.set(0, y, z);
      ankle.add(laceBar);
    });

    return { hip, knee, ankle };
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  const ownedGeometries = new Set<THREE.BufferGeometry>();
  const collectOwnedGeometries = (node: THREE.Object3D) => {
    if (node === leftArm.propSocket || node === rightArm.propSocket) return;
    if (node instanceof THREE.Mesh && node.geometry) {
      ownedGeometries.add(node.geometry);
    }
    for (const child of node.children) {
      collectOwnedGeometries(child);
    }
  };
  collectOwnedGeometries(root);

  const dispose = () => {
    ownedGeometries.forEach((geo) => geo.dispose());
    gloomTex.dispose();
    gloomMat.dispose();
    capeMat.dispose();
    stubbleMat.dispose();
    Object.values(materials).forEach((m) => m.dispose());
  };

  return {
    root,
    pelvis,
    spine,
    neck,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    eyes,
    blushes,
    blushHatches,
    mouth,
    mouthShapes: {
      neutralSmile,
      happyMouth,
      panicMouth,
      wavyMouth,
      resignedMouth,
      smirkMouth,
      gritTeethMouth,
      jawDropMouth,
      poutMouth,
    },
    slingBagGroup,
    barberCapeGroup,
    defaultHairGroup,
    cepakHairGroup,
    watchGroup,
    sweatDrops,
    darkGloomGroup,
    angerVeinGroup,
    sparkleAuraGroup,
    dispose,
  };
}

export interface RakaV2RigProps {
  position: [number, number, number];
  rotationY: number;
  state: ActorBeatState;
  activeAcc: Set<ActorAccessoryId>;
  frame: number;
  fps: number;
  mouthOpenness: number;
  actorSeed: number;
  shadowTex: THREE.CanvasTexture;
  bodyY: number;
  bodyLeanX: number;
  bodyLeanZ: number;
  headFinalRot: [number, number, number];
  leftArmRot: [number, number, number];
  leftElbowRot: [number, number, number];
  rightArmRot: [number, number, number];
  rightElbowRot: [number, number, number];
  leftLegRot: [number, number, number];
  rightLegRot: [number, number, number];
  jitterX: number;
  jitterZ: number;
  shoulderTensionLift?: number;
  microGlanceX?: number;
  eyeTrackX?: number;
  eyeTrackY?: number;
  isFourthWallStare?: boolean;
  slowBlinkAmount?: number;
  leftPropScale?: number;
  rightPropScale?: number;
  breathPhase?: number;
  isTenseState?: boolean;
  framesIntoBeat?: number;
  faceChanged?: boolean;
  squashY?: number;
  headScaleBoost?: number;
}

export const RakaV2Rig: React.FC<RakaV2RigProps> = ({
  position,
  rotationY,
  state,
  activeAcc,
  frame,
  fps,
  mouthOpenness,
  actorSeed,
  shadowTex,
  bodyY,
  bodyLeanX,
  bodyLeanZ,
  headFinalRot,
  leftArmRot,
  leftElbowRot,
  rightArmRot,
  rightElbowRot,
  leftLegRot,
  rightLegRot,
  jitterX,
  jitterZ,
  shoulderTensionLift = 0,
  microGlanceX = 0,
  eyeTrackX = 0,
  eyeTrackY = 0,
  isFourthWallStare = false,
  slowBlinkAmount = 0,
  leftPropScale = 1,
  rightPropScale = 1,
  breathPhase = 0,
  isTenseState = false,
  framesIntoBeat = 0,
  faceChanged = false,
  squashY = 1,
  headScaleBoost = 1,
}) => {
  const rig = useMemo(() => buildRakaCharacter(), []);

  useEffect(() => {
    return () => {
      rig.dispose();
    };
  }, [rig]);

  // Apply pose, accessories, face state, lip-sync, breathing, and deterministic blink
  const t = frame / fps;
  const beatTimeSec = framesIntoBeat / fps;
  const hasBarberCape = activeAcc.has('barber_cape');
  const isCepak = state.hairStyle === 'cepak';
  rig.defaultHairGroup.visible = !isCepak;
  rig.cepakHairGroup.visible = isCepak;
  rig.barberCapeGroup.visible = hasBarberCape;
  rig.slingBagGroup.visible = activeAcc.has('sling_bag') && !hasBarberCape;
  rig.watchGroup.visible = activeAcc.has('wristwatch');

  // Spine, Pelvis & Natural Chest/Shoulder Breathing (keeps feet planted while upper body breathes!)
  const isGlanceUpCeiling = state.face.eyes === 'deadpan_glance_up';
  const glanceUpRaw = isGlanceUpCeiling
    ? Math.max(0, Math.min(1, (beatTimeSec - 0.35) / 0.85))
    : 0;
  const glanceUpT = glanceUpRaw * glanceUpRaw * (3 - 2 * glanceUpRaw);

  rig.pelvis.position.y = 0.42 + bodyY;
  rig.spine.rotation.set(bodyLeanX, 0, bodyLeanZ);
  const invSquashXZ = 1 / Math.sqrt(Math.max(0.88, squashY));
  rig.spine.scale.set(
    (1 + breathPhase * 0.008) * invSquashXZ,
    (1 + breathPhase * 0.006) * squashY,
    (1 + breathPhase * 0.012) * invSquashXZ,
  );
  rig.head.rotation.set(
    headFinalRot[0] - 0.08 * glanceUpT,
    headFinalRot[1] + 0.09 * glanceUpT,
    headFinalRot[2],
  );
  rig.head.scale.setScalar(headScaleBoost);

  const shoulderY = 0.305 + shoulderTensionLift + breathPhase * 0.004;
  rig.leftArm.shoulder.position.y = shoulderY;
  rig.rightArm.shoulder.position.y = shoulderY;

  // Arms (preserve Raka's natural outward A-pose sign convention)
  rig.leftArm.shoulder.rotation.set(leftArmRot[0], leftArmRot[1], -Math.abs(leftArmRot[2]));
  rig.leftArm.elbow.rotation.set(
    leftElbowRot[0] === 0 ? -0.18 : leftElbowRot[0],
    leftElbowRot[1],
    leftElbowRot[2],
  );
  rig.rightArm.shoulder.rotation.set(rightArmRot[0], rightArmRot[1], Math.abs(rightArmRot[2]));
  rig.rightArm.elbow.rotation.set(
    rightElbowRot[0] === 0 ? -0.18 : rightElbowRot[0],
    rightElbowRot[1],
    rightElbowRot[2],
  );

  // Legs (with natural knee flexion when sitting/riding)
  const leftKneeBend = leftLegRot[0] < -0.2 ? Math.min(1.42, -leftLegRot[0] * 0.98) : 0;
  const rightKneeBend = rightLegRot[0] < -0.2 ? Math.min(1.42, -rightLegRot[0] * 0.98) : 0;
  rig.leftLeg.hip.rotation.set(leftLegRot[0], 0.07 * -1 + leftLegRot[1], leftLegRot[2]);
  rig.leftLeg.knee.rotation.set(leftKneeBend, 0, 0);
  rig.rightLeg.hip.rotation.set(rightLegRot[0], 0.07 + rightLegRot[1], rightLegRot[2]);
  rig.rightLeg.knee.rotation.set(rightKneeBend, 0, 0);

  // Face expression mapping (v5.0 Semi-Anime 3D Comedy + Snappy Micro-Overshoot)
  const { eyes, brows, mouth, fx } = state.face;
  const isPanicEyes = eyes === 'panic_wide' || eyes === 'shocked_dots';
  const isDeadpan = eyes === 'deadpan' || eyes === 'deadpan_glance_up' || eyes === 'squint_sus';
  const isSquintSharp = eyes === 'squint_sharp' || eyes === 'squint_sus';
  const isHappyArc = eyes === 'happy_arc' || eyes === 'awkward_smile';
  const isSparkleHope = eyes === 'sparkle_hope';
  const isBlankVoid = eyes === 'blank_void';
  const isHappy = isHappyArc || isSparkleHope || mouth === 'awkward_grin' || mouth === 'smirk_pede';

  // Crisp 0.20s expression pop-overshoot when transitioning to a new face expression
  const exprPop =
    faceChanged && framesIntoBeat <= 6
      ? 1 + Math.sin((framesIntoBeat / 6) * Math.PI) * 0.13
      : 1;

  let baseEyeScaleY = 1;
  if (isPanicEyes) baseEyeScaleY = eyes === 'shocked_dots' ? 0.24 : 0.54;
  else if (isSparkleHope) baseEyeScaleY = 1.08;
  else if (isHappy) baseEyeScaleY = 0.94;

  // Natural blink every ~2.35s (or ~1.85s nervous blink during tense states),
  // overridden by deliberate slow blink during fourth_wall_stare or sigh_heavy;
  // strictly disabled when autoBlink=false or blank_void spiral eyes are active.
  const suppressBlink = state.face.autoBlink === false || isBlankVoid;
  const isDeliberateSlowBlink =
    !suppressBlink && (isFourthWallStare || state.acting === 'sigh_heavy');
  const blinkPeriod = isTenseState ? 1.85 : 2.4;
  const blinkCycle = (t + actorSeed * 1.13) % blinkPeriod;
  const allowBlink =
    !suppressBlink &&
    !isDeliberateSlowBlink &&
    !isHappyArc &&
    !(eyes === 'panic_wide' && beatTimeSec < 0.42);
  const autoBlinkAmount = allowBlink && blinkCycle > blinkPeriod - 0.13 ? 1 : 0;
  const effectiveBlink = suppressBlink
    ? 0
    : isDeliberateSlowBlink
      ? slowBlinkAmount
      : autoBlinkAmount;
  const isBlinking = effectiveBlink > 0.72;
  const targetEyeScaleY = baseEyeScaleY * (1 - 0.92 * effectiveBlink);

  rig.eyes.forEach(
    ({ pupilGroup, sclera, eyelid, lowerEyelid, happyArc, sparkleStar, voidEye, catchLights, brow, side }) => {
      const showHappyArc = isHappyArc && !isBlinking;
      const showVoid = isBlankVoid && !isBlinking;

      sclera.visible = (isPanicEyes || showVoid) && !isBlinking;
      pupilGroup.visible = !showHappyArc && !showVoid;
      happyArc.visible = showHappyArc;
      happyArc.scale.set(exprPop, exprPop, 1);
      voidEye.visible = showVoid;
      voidEye.scale.setScalar(exprPop);

      eyelid.visible = !showHappyArc && !showVoid && (isDeadpan || isSquintSharp || effectiveBlink > 0.15);
      eyelid.position.y =
        (isSquintSharp ? 0.036 : 0.032) + 0.014 * glanceUpT - effectiveBlink * 0.028;

      lowerEyelid.visible = !showHappyArc && !showVoid && !isBlinking && isSquintSharp;
      lowerEyelid.position.y = eyes === 'squint_sharp' ? -0.046 : -0.05;

      const pupilScaleX =
        eyes === 'shocked_dots'
          ? 0.24
          : eyes === 'panic_wide'
            ? 0.54
            : eyes === 'pleading' || isSparkleHope
              ? 1.12
              : 1;
      const panicJitterX =
        isPanicEyes && !isBlinking ? Math.sin(frame * 2.3 + side * 1.7) * 0.006 : 0;
      const panicJitterY =
        isPanicEyes && !isBlinking ? Math.cos(frame * 2.7 + side * 1.1) * 0.004 : 0;

      pupilGroup.scale.set(pupilScaleX * exprPop, targetEyeScaleY * exprPop, 1);
      catchLights.forEach((cl, ci) => {
        cl.visible = eyes !== 'shocked_dots' && !showVoid;
        const clBoost = isSparkleHope || eyes === 'pleading' ? (ci === 0 ? 1.25 : 1.35) : 1;
        cl.scale.set(clBoost, clBoost, 0.5);
      });

      sparkleStar.visible = isSparkleHope && !isBlinking;
      if (sparkleStar.visible) {
        const twinkle = 0.85 + Math.sin(t * 9.5 + side) * 0.22;
        sparkleStar.scale.setScalar(twinkle * exprPop);
        sparkleStar.rotation.z = Math.sin(t * 4.0) * 0.18;
      }

      const hasCameraEyeTrack = Math.abs(eyeTrackX) > 0.01 || Math.abs(eyeTrackY) > 0.01;
      pupilGroup.position.x =
        panicJitterX +
        (isGlanceUpCeiling
          ? 0.024 * glanceUpT
          : eyes === 'side_eye_left'
            ? -0.024
            : eyes === 'side_eye_right'
              ? 0.024
              : hasCameraEyeTrack
                ? eyeTrackX * 0.022
                : microGlanceX * 0.02);
      pupilGroup.position.y =
        panicJitterY +
        (isGlanceUpCeiling
          ? 0.022 * glanceUpT
          : isHappy
            ? 0.006
            : hasCameraEyeTrack
              ? eyeTrackY * 0.014
              : 0);

      // Brow expression (with asymmetric skeptic_left / skeptic_right & smug_arch!)
      const browPopY = (exprPop - 1) * 0.04;
      if (brows === 'skeptic_left') {
        if (side === -1) {
          brow.position.y = 0.118 + browPopY;
          brow.rotation.z = -0.16;
        } else {
          brow.position.y = 0.074;
          brow.rotation.z = 0.1;
        }
      } else if (brows === 'skeptic_right') {
        if (side === 1) {
          brow.position.y = 0.118 + browPopY;
          brow.rotation.z = 0.16;
        } else {
          brow.position.y = 0.074;
          brow.rotation.z = -0.1;
        }
      } else if (brows === 'smug_arch') {
        brow.position.y = (side === 1 ? 0.11 : 0.098) + browPopY;
        brow.rotation.z = side * -0.12;
      } else if (brows === 'worried' || isPanicEyes) {
        brow.position.y = 0.108 + browPopY;
        brow.rotation.z = side * -0.26;
      } else if (brows === 'angry') {
        brow.position.y = 0.082 - browPopY * 0.5;
        brow.rotation.z = side * 0.28;
      } else if (brows === 'raised') {
        brow.position.y = 0.116 + browPopY;
        brow.rotation.z = 0;
      } else if (brows === 'flat' || isDeadpan || isBlankVoid) {
        brow.position.y = 0.078;
        brow.rotation.z = 0;
      } else {
        brow.position.y = 0.088;
        brow.rotation.z = 0;
      }
    },
  );

  // Blush, Gloom, Anger Vein, Sparkle Aura & Sweat Pop FX
  const isBlush = fx === 'blush_embarrassed' || isHappy;
  rig.blushes.forEach((b) => {
    b.position.y = isHappy ? 0.173 : 0.165;
    const bs = fx === 'blush_embarrassed' ? 1.38 : isBlush ? 1.2 : 1;
    b.scale.set(bs, bs, 1);
  });
  rig.blushHatches.visible = fx === 'blush_embarrassed';

  const showSweat = fx === 'sweat_drop' || fx === 'sweat_flood';
  const sweatPopScale =
    framesIntoBeat < 6
      ? 0.4 + Math.sin((framesIntoBeat / 5) * Math.PI * 0.72) * 0.75
      : 1;
  rig.sweatDrops[0].visible = showSweat;
  rig.sweatDrops[1].visible = fx === 'sweat_flood';
  if (showSweat) {
    rig.sweatDrops[0].position.y = 0.36 - ((t * 0.42) % 0.045);
    rig.sweatDrops[0].scale.set(0.85 * sweatPopScale, 1.35 * sweatPopScale, 0.65 * sweatPopScale);
    rig.sweatDrops[1].position.y = 0.31 - (((t + 0.3) * 0.42) % 0.038);
    rig.sweatDrops[1].scale.set(0.85 * sweatPopScale, 1.35 * sweatPopScale, 0.65 * sweatPopScale);
  }

  rig.darkGloomGroup.visible = fx === 'dark_gloom';
  if (rig.darkGloomGroup.visible) {
    rig.darkGloomGroup.position.y = (isCepak ? 0.055 : 0) - ((t * 0.025) % 0.015);
  }

  rig.angerVeinGroup.visible = fx === 'anger_vein';
  if (rig.angerVeinGroup.visible) {
    const pulse = 1 + Math.max(0, Math.sin(t * 11)) * 0.22;
    rig.angerVeinGroup.scale.setScalar(pulse);
  }

  rig.sparkleAuraGroup.visible = fx === 'sparkle_aura' || isSparkleHope;
  if (rig.sparkleAuraGroup.visible) {
    rig.sparkleAuraGroup.children.forEach((child, idx) => {
      const s = 0.8 + Math.sin(t * 7.5 + idx * 2.1) * 0.26;
      child.scale.setScalar(s);
      child.rotation.z = Math.sin(t * 3.2 + idx) * 0.25;
    });
  }

  // Mouth + Emotion-Aware Lip-Sync (v5.0)
  const {
    neutralSmile,
    happyMouth,
    panicMouth,
    wavyMouth,
    resignedMouth,
    smirkMouth,
    gritTeethMouth,
    jawDropMouth,
    poutMouth,
  } = rig.mouthShapes;
  neutralSmile.visible = false;
  happyMouth.visible = false;
  panicMouth.visible = false;
  wavyMouth.visible = false;
  resignedMouth.visible = false;
  smirkMouth.visible = false;
  gritTeethMouth.visible = false;
  jawDropMouth.visible = false;
  poutMouth.visible = false;
  rig.mouth.scale.set(1, 1, 1);

  const isSeriousInnerActing =
    state.acting === 'focus_monitor' ||
    state.acting === 'sigh_heavy' ||
    state.acting === 'head_shake_doubt' ||
    state.acting === 'listen_side_wall' ||
    state.acting === 'realization_turn_door' ||
    state.acting === 'frozen_tension' ||
    state.acting === 'facepalm_slump';

  if (mouth === 'auto_lipsync' && mouthOpenness > 0.08) {
    if (isPanicEyes || brows === 'worried' || eyes === 'pleading') {
      panicMouth.visible = true;
      rig.mouth.scale.set(0.86 + mouthOpenness * 0.28, 0.56 + mouthOpenness * 0.68, 1);
    } else if (isDeadpan || isBlankVoid || state.acting === 'mumble_self_talk') {
      panicMouth.visible = true;
      rig.mouth.scale.set(0.76, 0.28 + mouthOpenness * 0.4, 1);
    } else if (brows === 'angry' || brows === 'skeptic_left' || brows === 'skeptic_right') {
      panicMouth.visible = true;
      rig.mouth.scale.set(0.95 + mouthOpenness * 0.16, 0.42 + mouthOpenness * 0.52, 1);
    } else {
      happyMouth.visible = true;
      rig.mouth.scale.set(0.9 + mouthOpenness * 0.22, 0.46 + mouthOpenness * 0.86, 1);
    }
  } else if (mouth === 'smirk_pede') {
    smirkMouth.visible = true;
    rig.mouth.scale.setScalar(exprPop);
  } else if (mouth === 'grit_teeth') {
    gritTeethMouth.visible = true;
    const gritBuzz = isTenseState ? Math.sin(frame * 2.5) * 0.03 : 0;
    rig.mouth.scale.set(exprPop + gritBuzz, exprPop, 1);
  } else if (mouth === 'jaw_drop') {
    jawDropMouth.visible = true;
    rig.mouth.scale.set(exprPop, exprPop * 1.06, 1);
  } else if (mouth === 'pout') {
    poutMouth.visible = true;
    rig.mouth.scale.setScalar(exprPop);
  } else if (mouth === 'flat_line') {
    resignedMouth.visible = true;
  } else if (mouth === 'closed_neutral') {
    if (
      isDeadpan ||
      isBlankVoid ||
      isSeriousInnerActing ||
      brows === 'worried' ||
      brows === 'angry' ||
      brows === 'flat'
    ) {
      resignedMouth.visible = true;
    } else if (brows === 'smug_arch') {
      smirkMouth.visible = true;
    } else {
      neutralSmile.visible = true;
    }
  } else if (mouth === 'wavy_panic') {
    wavyMouth.visible = true;
    rig.mouth.scale.setScalar(exprPop);
  } else if (mouth === 'awkward_grin') {
    happyMouth.visible = true;
    rig.mouth.scale.setScalar(exprPop);
  } else if (mouth === 'open_gasp') {
    panicMouth.visible = true;
    rig.mouth.scale.setScalar(exprPop);
  } else if (isPanicEyes) {
    wavyMouth.visible = true;
  } else if (isDeadpan || isBlankVoid) {
    resignedMouth.visible = true;
  } else if (mouth === 'auto_lipsync' && (isSparkleHope || isHappyArc) && brows !== 'worried' && brows !== 'angry') {
    happyMouth.visible = true;
    rig.mouth.scale.set(0.95 * exprPop, 0.78 * exprPop, 1);
  } else {
    neutralSmile.visible = true;
  }

  return (
    <group position={[position[0] + jitterX, position[1], position[2] + jitterZ]} rotation={[0, rotationY, 0]}>
      {/* Ground Contact Shadow */}
      <mesh position={[0, 0.004, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.92, 0.72]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>

      <primitive object={rig.root} />

      {createPortal(
        <HandProp
          prop={state.leftProp ?? 'none'}
          frame={frame}
          fps={fps}
          hand="left"
          propScale={leftPropScale}
        />,
        rig.leftArm.propSocket,
      )}
      {createPortal(
        <HandProp
          prop={state.prop}
          frame={frame}
          fps={fps}
          hand="right"
          phoneGlowFace={state.phoneGlowFace}
          propScale={rightPropScale}
        />,
        rig.rightArm.propSocket,
      )}
    </group>
  );
};

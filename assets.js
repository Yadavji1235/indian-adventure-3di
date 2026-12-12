import * as THREE from 'three';

export function makeRoadTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#25282e';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  ctx.fillStyle = '#f5c518';
  ctx.fillRect(124, 0, 8, 256);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(8, 0, 5, 256);
  ctx.fillRect(243, 0, 5, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 45);
  return tex;
}

export function makeRunwayTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2c3038';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(10, 0, 6, 256);
  ctx.fillRect(240, 0, 6, 256);
  for (let y = 12; y < 256; y += 44) {
    ctx.fillRect(122, y, 12, 24);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 8);
  return tex;
}

export function makeGrassTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3c6b2d';
  ctx.fillRect(0, 0, 256, 256);
  const shades = ['#345f26', '#467a35', '#2e5421', '#53893e'];
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = shades[i % shades.length];
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(42, 42);
  return tex;
}

export function makeWaterTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#0e5f80');
  grad.addColorStop(0.5, '#13789e');
  grad.addColorStop(1, '#0b516e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(160, 232, 255, 0.18)' : 'rgba(6, 42, 64, 0.2)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 20 + Math.random() * 22, 2 + Math.random() * 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 2);
  return tex;
}

export function makeWaterNormalTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgb(128,128,255)';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) {
    for (let x = 0; x < 128; x += 4) {
      const nx = Math.round(128 + Math.sin(x * 0.25 + y * 0.15) * 32);
      const ny = Math.round(128 + Math.cos(y * 0.25 - x * 0.1) * 32);
      ctx.fillStyle = `rgb(${nx},${ny},255)`;
      ctx.fillRect(x, y, 4, 4);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(24, 4);
  return tex;
}

export function makeAsphaltBumpTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 1600; i++) {
    const v = 96 + Math.floor(Math.random() * 64);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 48);
  return tex;
}

export function makeGlowTexture(inner = 'rgba(255,220,140,0.55)', outer = 'rgba(255,220,140,0)') {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function makeAOTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 10, 64, 64, 62);
  g.addColorStop(0, 'rgba(0,0,0,0.48)');
  g.addColorStop(0.6, 'rgba(0,0,0,0.22)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function makeProceduralEnvTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#2e6ec4');
  g.addColorStop(0.45, '#9ed2ff');
  g.addColorStop(0.52, '#ffe0b2');
  g.addColorStop(0.6, '#5c6b54');
  g.addColorStop(1, '#262b30');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = 'rgba(255,250,220,0.65)';
  ctx.beginPath();
  ctx.arc(190, 42, 16, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeBuildingTexture(baseColor, windowColor = '#bfe2ff') {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 128, 256);
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.fillRect(0, 224, 128, 32);
  for (let y = 14; y < 220; y += 26) {
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(0, y + 17, 128, 3);
    for (let x = 14; x < 114; x += 26) {
      ctx.fillStyle = 'rgba(20,28,40,0.45)';
      ctx.fillRect(x - 1, y - 1, 18, 17);
      ctx.fillStyle = windowColor;
      ctx.fillRect(x, y, 16, 15);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(x + 1, y + 1, 6, 13);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

const GEO = {
  pelvis: new THREE.CapsuleGeometry(0.15, 0.14, 4, 10),
  torso: new THREE.CapsuleGeometry(0.18, 0.28, 6, 12),
  neck: new THREE.CylinderGeometry(0.06, 0.075, 0.12, 8),
  head: new THREE.SphereGeometry(0.135, 14, 14),
  hairShort: new THREE.SphereGeometry(0.144, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
  hairSpiky: new THREE.ConeGeometry(0.145, 0.16, 7),
  hairBun: new THREE.SphereGeometry(0.068, 8, 8),
  hairLong: new THREE.BoxGeometry(0.27, 0.22, 0.16),
  eye: new THREE.SphereGeometry(0.018, 6, 6),
  nose: new THREE.BoxGeometry(0.03, 0.045, 0.04),
  pack: new THREE.BoxGeometry(0.26, 0.32, 0.14),
  upperArm: new THREE.CapsuleGeometry(0.055, 0.18, 4, 8),
  forearm: new THREE.CapsuleGeometry(0.045, 0.17, 4, 8),
  hand: new THREE.SphereGeometry(0.048, 8, 8),
  thigh: new THREE.CapsuleGeometry(0.075, 0.24, 4, 8),
  shin: new THREE.CapsuleGeometry(0.058, 0.24, 4, 8),
  shoe: new THREE.BoxGeometry(0.11, 0.09, 0.22),
  shadowDisc: new THREE.CircleGeometry(0.36, 16)
};

export const OUTFIT_PRESETS = [
  { name: 'Saffron Kurta', shirt: 0xe86a17, pants: 0x1e2b40 },
  { name: 'Royal Jacket', shirt: 0x2185d0, pants: 0x19202e },
  { name: 'Forest Ranger', shirt: 0x21ba45, pants: 0x3b3528 },
  { name: 'Crimson Racer', shirt: 0xd63031, pants: 0x15171c },
  { name: 'Golden Sherwani', shirt: 0xd4af37, pants: 0x3a1c1a }
];
export const SHOE_COLORS = [0x161618, 0xf0f2f5, 0x8d5524, 0xc0392b];
export const PACK_COLORS = [0x4b3621, 0x4b3621, 0x3c5a3e, 0x00acc1];

export function createPlayerCharacter(shirtColor = 0xe86a17, isPlayer = true) {
  const root = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc68652, roughness: 0.65, metalness: 0.02 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.58, metalness: 0.05 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e2b40, roughness: 0.78 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x161618, roughness: 0.85 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x181310, roughness: 0.9 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3 });
  const packMat = new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.85 });

  const contactShadow = new THREE.Mesh(
    GEO.shadowDisc,
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.32, depthWrite: false })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.04;
  root.add(contactShadow);

  const hips = new THREE.Group();
  hips.position.y = 0.88;
  root.add(hips);

  const pelvisMesh = new THREE.Mesh(GEO.pelvis, pantsMat);
  pelvisMesh.rotation.z = Math.PI / 2;
  pelvisMesh.castShadow = true;
  hips.add(pelvisMesh);

  const spine = new THREE.Group();
  spine.position.y = 0.08;
  hips.add(spine);

  const chestMesh = new THREE.Mesh(GEO.torso, shirtMat);
  chestMesh.position.y = 0.24;
  chestMesh.scale.set(1.12, 1.0, 0.78);
  chestMesh.castShadow = true;
  chestMesh.receiveShadow = true;
  spine.add(chestMesh);

  let backpack = null;
  if (isPlayer) {
    backpack = new THREE.Mesh(GEO.pack, packMat);
    backpack.position.set(0, 0.25, -0.17);
    backpack.castShadow = true;
    spine.add(backpack);
  }

  const neck = new THREE.Group();
  neck.position.y = 0.48;
  spine.add(neck);
  const neckMesh = new THREE.Mesh(GEO.neck, skinMat);
  neckMesh.position.y = 0.05;
  neck.add(neckMesh);

  const head = new THREE.Group();
  head.position.y = 0.16;
  neck.add(head);
  const headMesh = new THREE.Mesh(GEO.head, skinMat);
  headMesh.scale.set(0.92, 1.06, 0.96);
  headMesh.castShadow = true;
  head.add(headMesh);

  const hairShort = new THREE.Mesh(GEO.hairShort, hairMat);
  hairShort.position.set(0, 0.03, -0.01);
  const hairSpiky = new THREE.Mesh(GEO.hairSpiky, hairMat);
  hairSpiky.position.set(0, 0.13, -0.01);
  hairSpiky.visible = false;
  const hairBun = new THREE.Mesh(GEO.hairBun, hairMat);
  hairBun.position.set(0, 0.12, -0.12);
  hairBun.visible = false;
  const hairLong = new THREE.Mesh(GEO.hairLong, hairMat);
  hairLong.position.set(0, -0.02, -0.08);
  hairLong.visible = false;
  head.add(hairShort, hairSpiky, hairBun, hairLong);

  const nose = new THREE.Mesh(GEO.nose, skinMat);
  nose.position.set(0, -0.01, 0.13);
  head.add(nose);

  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xf8f9fa, roughness: 0.25 });
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0x7a3b2e, roughness: 0.7 });
  const scleraL = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), scleraMat);
  scleraL.position.set(-0.048, 0.025, 0.110);
  const scleraR = scleraL.clone();
  scleraR.position.x = 0.048;
  const eyeL = new THREE.Mesh(GEO.eye, eyeMat);
  eyeL.position.set(-0.048, 0.025, 0.117);
  const eyeR = new THREE.Mesh(GEO.eye, eyeMat);
  eyeR.position.set(0.048, 0.025, 0.117);
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.011, 0.014), hairMat);
  browL.position.set(-0.048, 0.056, 0.118);
  browL.rotation.z = 0.08;
  const browR = browL.clone();
  browR.position.x = 0.048;
  browR.rotation.z = -0.08;
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.014), mouthMat);
  mouth.position.set(0, -0.052, 0.122);
  head.add(scleraL, scleraR, eyeL, eyeR, browL, browR, mouth);

  const buildArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.25, 0.42, 0);
    spine.add(shoulder);
    const upper = new THREE.Mesh(GEO.upperArm, shirtMat);
    upper.position.y = -0.14;
    upper.castShadow = true;
    shoulder.add(upper);
    const elbow = new THREE.Group();
    elbow.position.y = -0.28;
    shoulder.add(elbow);
    const fore = new THREE.Mesh(GEO.forearm, skinMat);
    fore.position.y = -0.13;
    fore.castShadow = true;
    elbow.add(fore);
    const hand = new THREE.Mesh(GEO.hand, skinMat);
    hand.position.y = -0.27;
    elbow.add(hand);
    return { shoulder, elbow };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  const buildLeg = (side) => {
    const hipJoint = new THREE.Group();
    hipJoint.position.set(side * 0.11, -0.02, 0);
    hips.add(hipJoint);
    const thigh = new THREE.Mesh(GEO.thigh, pantsMat);
    thigh.position.y = -0.20;
    thigh.castShadow = true;
    hipJoint.add(thigh);
    const knee = new THREE.Group();
    knee.position.y = -0.41;
    hipJoint.add(knee);
    const shin = new THREE.Mesh(GEO.shin, pantsMat);
    shin.position.y = -0.20;
    shin.castShadow = true;
    knee.add(shin);
    const ankle = new THREE.Group();
    ankle.position.y = -0.41;
    knee.add(ankle);
    const shoe = new THREE.Mesh(GEO.shoe, shoeMat);
    shoe.position.set(0, -0.03, 0.05);
    shoe.castShadow = true;
    ankle.add(shoe);
    return { hipJoint, knee, ankle };
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  const applyCustomization = (c = {}) => {
    const o = OUTFIT_PRESETS[c.outfit ?? 0] || OUTFIT_PRESETS[0];
    shirtMat.color.setHex(o.shirt);
    pantsMat.color.setHex(o.pants);
    shoeMat.color.setHex(SHOE_COLORS[c.shoeColor ?? 0] ?? SHOE_COLORS[0]);
    const hs = c.hairStyle ?? 0;
    hairShort.visible = true;
    hairSpiky.visible = hs === 1;
    hairBun.visible = hs === 2;
    hairLong.visible = hs === 3;
    if (backpack) {
      const bp = c.backpack ?? 1;
      backpack.visible = bp > 0;
      packMat.color.setHex(PACK_COLORS[bp] ?? PACK_COLORS[1]);
    }
  };

  root.userData.rig = {
    hips, spine, head, contactShadow,
    leftShoulder: leftArm.shoulder, leftElbow: leftArm.elbow,
    rightShoulder: rightArm.shoulder, rightElbow: rightArm.elbow,
    leftLeg: leftLeg.hipJoint, leftKnee: leftLeg.knee, leftAnkle: leftLeg.ankle,
    rightLeg: rightLeg.hipJoint, rightKnee: rightLeg.knee, rightAnkle: rightLeg.ankle,
    shirtMat, pantsMat, shoeMat, packMat, backpack,
    applyCustomization
  };
  return root;
}

function buildWheel(radius = 0.38, width = 0.28, wheelStyle = 0) {
  const steerPivot = new THREE.Group();
  const spinGroup = new THREE.Group();
  steerPivot.add(spinGroup);

  const tireMat = new THREE.MeshStandardMaterial({ color: 0x151517, roughness: 0.88 });
  const rimColors = [0xcfd5de, 0xf1c40f, 0x4b535e];
  const rimMat = new THREE.MeshStandardMaterial({
    color: rimColors[wheelStyle] || 0xcfd5de,
    roughness: wheelStyle === 2 ? 0.5 : 0.24,
    metalness: 0.85
  });

  const tireW = wheelStyle === 2 ? width * 1.18 : width;
  const tireGeo = new THREE.CylinderGeometry(radius, radius, tireW, 16);
  tireGeo.rotateZ(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, tireMat);
  tire.castShadow = true;
  spinGroup.add(tire);

  const rimGeo = new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, tireW + 0.02, wheelStyle === 1 ? 6 : 10);
  rimGeo.rotateZ(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, rimMat);
  spinGroup.add(rim);

  return { steerPivot, spinGroup, rimMat };
}

export function createCarMesh(color = 0xd63031, wheelStyle = 0) {
  const group = new THREE.Group();
  const chassisGroup = new THREE.Group();
  group.add(chassisGroup);

  const bodyMat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.18, metalness: 0.58, clearcoat: 1.0, clearcoatRoughness: 0.12, reflectivity: 0.9 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e2229, roughness: 0.7 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1d2e40, roughness: 0.08, metalness: 0.85, transparent: true, opacity: 0.72 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.8 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xfff0b3, emissiveIntensity: 0.9 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0x990000, emissive: 0xff1744, emissiveIntensity: 0.45 });

  const lower = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.58, 4.25), bodyMat);
  lower.position.y = 0.60;
  lower.castShadow = true;
  lower.receiveShadow = true;
  chassisGroup.add(lower);

  const bumperF = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.22, 0.2), trimMat);
  bumperF.position.set(0, 0.42, 2.12);
  const bumperR = bumperF.clone();
  bumperR.position.z = -2.12;
  chassisGroup.add(bumperF, bumperR);

  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.28, 0.45), trimMat);
  dash.position.set(0, 0.96, 0.75);
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 12), trimMat);
  steerWheel.position.set(-0.42, 1.08, 0.52);
  steerWheel.rotation.x = 0.35;
  const seatL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.5), seatMat);
  seatL.position.set(-0.45, 1.02, -0.05);
  const seatR = seatL.clone();
  seatR.position.x = 0.45;
  chassisGroup.add(dash, steerWheel, seatL, seatR);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.58, 2.15), glassMat);
  cabin.position.set(0, 1.18, -0.15);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.08, 1.85), bodyMat);
  roof.position.set(0, 1.49, -0.18);
  roof.castShadow = true;
  chassisGroup.add(cabin, roof);

  const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const headBeams = [];
  for (const sx of [-0.68, 0.68]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), headMat);
    hl.position.set(sx, 0.68, 2.13);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.08), tailMat);
    tl.position.set(sx, 0.70, -2.13);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.4, 7.5, 10, 1, true), beamMat);
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(sx, 0.56, 5.9);
    chassisGroup.add(hl, tl, beam);
    headBeams.push(beam);
  }

  const wheels = [], steerWheels = [], rimMats = [];
  for (const [x, y, z, isFront] of [[-1.02, 0.38, 1.35, true], [1.02, 0.38, 1.35, true], [-1.02, 0.38, -1.35, false], [1.02, 0.38, -1.35, false]]) {
    const w = buildWheel(0.38, 0.28, wheelStyle);
    w.steerPivot.position.set(x, y, z);
    group.add(w.steerPivot);
    wheels.push(w.spinGroup);
    rimMats.push(w.rimMat);
    if (isFront) steerWheels.push(w.steerPivot);
  }

  group.userData = { chassisGroup, wheels, steerWheels, tailMat, beamMat, headBeams, paintMat: bodyMat, rimMats, wheelRadius: 0.38 };
  return group;
}

export function createSportsCarMesh(color = 0x00a8ff, wheelStyle = 1) {
  const group = new THREE.Group();
  const chassisGroup = new THREE.Group();
  group.add(chassisGroup);

  const bodyMat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.12, metalness: 0.74, clearcoat: 1.0, clearcoatRoughness: 0.08, reflectivity: 1.0 });
  const carbonMat = new THREE.MeshStandardMaterial({ color: 0x181b20, roughness: 0.45, metalness: 0.4 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x101c28, roughness: 0.06, metalness: 0.9, transparent: true, opacity: 0.78 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xe6f7ff, emissive: 0xb3e5fc, emissiveIntensity: 1.1 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0x990000, emissive: 0xff1744, emissiveIntensity: 0.5 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.46, 4.45), bodyMat);
  body.position.y = 0.50;
  body.castShadow = true;
  const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.1, 0.35), carbonMat);
  splitter.position.set(0, 0.28, 2.15);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.44, 1.95), glassMat);
  cabin.position.set(0, 0.92, -0.2);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.07, 1.5), bodyMat);
  roof.position.set(0, 1.16, -0.25);
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 0.32), carbonMat);
  spoiler.position.set(0, 1.05, -2.05);
  const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 0.12), carbonMat);
  strutL.position.set(-0.58, 0.88, -2.05);
  const strutR = strutL.clone();
  strutR.position.x = 0.58;
  chassisGroup.add(body, splitter, cabin, roof, spoiler, strutL, strutR);

  const beamMat = new THREE.MeshBasicMaterial({ color: 0xe6f7ff, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  for (const sx of [-0.72, 0.72]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.08), headMat);
    hl.position.set(sx, 0.54, 2.24);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.08), tailMat);
    tl.position.set(sx, 0.56, -2.24);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.4, 8.0, 10, 1, true), beamMat);
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(sx, 0.48, 6.2);
    chassisGroup.add(hl, tl, beam);
  }

  const wheels = [], steerWheels = [], rimMats = [];
  for (const [x, y, z, isFront] of [[-1.04, 0.36, 1.42, true], [1.04, 0.36, 1.42, true], [-1.04, 0.36, -1.42, false], [1.04, 0.36, -1.42, false]]) {
    const w = buildWheel(0.36, 0.30, wheelStyle);
    w.steerPivot.position.set(x, y, z);
    group.add(w.steerPivot);
    wheels.push(w.spinGroup);
    rimMats.push(w.rimMat);
    if (isFront) steerWheels.push(w.steerPivot);
  }

  group.userData = { chassisGroup, wheels, steerWheels, tailMat, beamMat, paintMat: bodyMat, rimMats, wheelRadius: 0.36 };
  return group;
}

export function createPoliceCarMesh() {
  const car = createCarMesh(0xf5f7fa, 0);
  const blueStripe = new THREE.Mesh(new THREE.BoxGeometry(2.01, 0.18, 2.6), new THREE.MeshStandardMaterial({ color: 0x1565c0 }));
  blueStripe.position.set(0, 0.64, 0);
  const barRed = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.22), new THREE.MeshBasicMaterial({ color: 0xff1744 }));
  barRed.position.set(-0.28, 1.58, -0.18);
  const barBlue = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.22), new THREE.MeshBasicMaterial({ color: 0x2979ff }));
  barBlue.position.set(0.28, 1.58, -0.18);
  car.userData.chassisGroup.add(blueStripe, barRed, barBlue);
  car.userData.sirenLights = { barRed, barBlue };
  return car;
}

export function createAutoRickshawMesh(color = 0x2e8b57, wheelStyle = 0) {
  const group = new THREE.Group();
  const chassisGroup = new THREE.Group();
  group.add(chassisGroup);

  const bodyMat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.24, metalness: 0.38, clearcoat: 0.85, clearcoatRoughness: 0.16 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xf5c518, roughness: 0.4 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x1f242b, roughness: 0.8 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xaad4ff, transparent: true, opacity: 0.45 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xfff0b3, emissiveIntensity: 0.9 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0x990000, emissive: 0xff1744, emissiveIntensity: 0.45 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.56, 2.4), bodyMat);
  base.position.set(0, 0.56, -0.05);
  base.castShadow = true;
  const frontNose = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.72, 0.7), bodyMat);
  frontNose.position.set(0, 0.68, 1.0);
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.16, 2.42), yellowMat);
  topTrim.position.set(0, 0.88, -0.05);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.85, 2.1), canopyMat);
  canopy.position.set(0, 1.38, -0.18);
  canopy.castShadow = true;
  const wind = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.52, 0.08), glassMat);
  wind.position.set(0, 1.25, 0.92);

  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), headMat);
  hl.position.set(0, 0.72, 1.36);
  const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.06), tailMat);
  tlL.position.set(-0.48, 0.62, -1.26);
  const tlR = tlL.clone();
  tlR.position.x = 0.48;
  chassisGroup.add(base, frontNose, topTrim, canopy, wind, hl, tlL, tlR);

  const wheels = [], steerWheels = [], rimMats = [];
  for (const [x, z, isFront] of [[0, 1.05, true], [-0.74, -0.82, false], [0.74, -0.82, false]]) {
    const w = buildWheel(0.30, 0.20, wheelStyle);
    w.steerPivot.position.set(x, 0.30, z);
    group.add(w.steerPivot);
    wheels.push(w.spinGroup);
    rimMats.push(w.rimMat);
    if (isFront) steerWheels.push(w.steerPivot);
  }

  group.userData = { chassisGroup, wheels, steerWheels, tailMat, paintMat: bodyMat, rimMats, wheelRadius: 0.30 };
  return group;
}

export function createTractorMesh(color = 0xc0392b, wheelStyle = 2) {
  const group = new THREE.Group();
  const chassisGroup = new THREE.Group();
  group.add(chassisGroup);

  const bodyMat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, metalness: 0.4, clearcoat: 0.75, clearcoatRoughness: 0.2 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x22262c, roughness: 0.7 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xfff0b3, emissiveIntensity: 0.9 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0x990000, emissive: 0xff1744, emissiveIntensity: 0.45 });

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 1.9), bodyMat);
  hood.position.set(0, 1.02, 0.65);
  hood.castShadow = true;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.15, 1.15), darkMat);
  cab.position.set(0, 1.45, -0.75);
  cab.castShadow = true;
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 8), darkMat);
  exhaust.position.set(0.42, 1.65, 0.95);
  const hlL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), headMat);
  hlL.position.set(-0.38, 1.0, 1.62);
  const hlR = hlL.clone();
  hlR.position.x = 0.38;
  const tl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.08), tailMat);
  tl.position.set(0, 1.0, -1.35);
  chassisGroup.add(hood, cab, exhaust, hlL, hlR, tl);

  const wheels = [], steerWheels = [], rimMats = [];
  for (const [x, y, z, r, isFront] of [[-0.78, 0.38, 1.25, 0.38, true], [0.78, 0.38, 1.25, 0.38, true], [-0.95, 0.68, -0.85, 0.68, false], [0.95, 0.68, -0.85, 0.68, false]]) {
    const w = buildWheel(r, isFront ? 0.24 : 0.42, wheelStyle);
    w.steerPivot.position.set(x, y, z);
    group.add(w.steerPivot);
    wheels.push(w.spinGroup);
    rimMats.push(w.rimMat);
    if (isFront) steerWheels.push(w.steerPivot);
  }

  group.userData = { chassisGroup, wheels, steerWheels, tailMat, paintMat: bodyMat, rimMats, wheelRadius: 0.52 };
  return group;
}

export function createBikeMesh(color = 0x22272e, wheelStyle = 0) {
  const group = new THREE.Group();
  const chassisGroup = new THREE.Group();
  group.add(chassisGroup);

  const frameMat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.2, metalness: 0.68, clearcoat: 1.0, clearcoatRoughness: 0.1 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd0d6de, roughness: 0.2, metalness: 0.9 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x221a16, roughness: 0.85 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xfff0b3, emissiveIntensity: 0.95 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0x990000, emissive: 0xff1744, emissiveIntensity: 0.45 });

  const engine = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.40, 0.55), chromeMat);
  engine.position.set(0, 0.50, 0);
  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.28, 0.72), frameMat);
  tank.position.set(0, 0.86, 0.18);
  tank.castShadow = true;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.75), seatMat);
  seat.position.set(0, 0.80, -0.35);
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.05, 8), chromeMat);
  exhaust.rotation.x = Math.PI / 2;
  exhaust.position.set(0.24, 0.38, -0.35);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.08), tailMat);
  tail.position.set(0, 0.78, -0.82);
  chassisGroup.add(engine, tank, seat, exhaust, tail);

  const forkPivot = new THREE.Group();
  forkPivot.position.set(0, 0.38, 0.76);
  chassisGroup.add(forkPivot);
  const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.82, 8), chromeMat);
  fork.position.set(0, 0.38, -0.05);
  fork.rotation.x = -0.2;
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.06, 0.08), chromeMat);
  bar.position.set(0, 0.76, -0.14);
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), headMat);
  hl.position.set(0, 0.65, 0.05);
  forkPivot.add(fork, bar, hl);

  const frontW = buildWheel(0.36, 0.16, wheelStyle);
  frontW.steerPivot.position.set(0, 0.36, 0.78);
  const rearW = buildWheel(0.36, 0.18, wheelStyle);
  rearW.steerPivot.position.set(0, 0.36, -0.78);
  group.add(frontW.steerPivot, rearW.steerPivot);

  group.userData = {
    chassisGroup,
    wheels: [frontW.spinGroup, rearW.spinGroup],
    steerWheels: [frontW.steerPivot, forkPivot],
    tailMat,
    paintMat: frameMat,
    rimMats: [frontW.rimMat, rearW.rimMat],
    wheelRadius: 0.36
  };
  return group;
}

export function createBusMesh(color = 0x1e824c, wheelStyle = 0) {
  const group = new THREE.Group();
  const chassisGroup = new THREE.Group();
  group.add(chassisGroup);

  const bodyMat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.26, metalness: 0.32, clearcoat: 0.85, clearcoatRoughness: 0.18 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1c2c3d, roughness: 0.1, metalness: 0.8, transparent: true, opacity: 0.75 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xfff0b3, emissiveIntensity: 0.9 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0x990000, emissive: 0xff1744, emissiveIntensity: 0.45 });

  const lower = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.15, 7.8), bodyMat);
  lower.position.y = 1.05;
  lower.castShadow = true;
  lower.receiveShadow = true;
  const glass = new THREE.Mesh(new THREE.BoxGeometry(2.38, 1.05, 7.5), glassMat);
  glass.position.y = 2.15;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.22, 7.75), new THREE.MeshStandardMaterial({ color: 0xecf0f1, roughness: 0.5 }));
  roof.position.y = 2.78;
  roof.castShadow = true;
  chassisGroup.add(lower, glass, roof);

  for (const sx of [-0.85, 0.85]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.1), headMat);
    hl.position.set(sx, 0.8, 3.92);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.1), tailMat);
    tl.position.set(sx, 0.85, -3.92);
    chassisGroup.add(hl, tl);
  }

  const wheels = [], steerWheels = [], rimMats = [];
  for (const [x, z, isFront] of [[-1.22, 2.5, true], [1.22, 2.5, true], [-1.22, -2.5, false], [1.22, -2.5, false]]) {
    const w = buildWheel(0.48, 0.34, wheelStyle);
    w.steerPivot.position.set(x, 0.48, z);
    group.add(w.steerPivot);
    wheels.push(w.spinGroup);
    rimMats.push(w.rimMat);
    if (isFront) steerWheels.push(w.steerPivot);
  }

  group.userData = { chassisGroup, wheels, steerWheels, tailMat, paintMat: bodyMat, rimMats, wheelRadius: 0.48 };
  return group;
}

export function createTruckMesh(color = 0xe67e22, wheelStyle = 0) {
  const group = new THREE.Group();
  const chassisGroup = new THREE.Group();
  group.add(chassisGroup);

  const cabMat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.24, metalness: 0.42, clearcoat: 0.85, clearcoatRoughness: 0.16 });
  const cargoMat = new THREE.MeshStandardMaterial({ color: 0x2c3e50, roughness: 0.65 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1c2c3d, roughness: 0.1, metalness: 0.8 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xfff0b3, emissiveIntensity: 0.9 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0x990000, emissive: 0xff1744, emissiveIntensity: 0.45 });

  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.85, 2.2), cabMat);
  cab.position.set(0, 1.45, 2.0);
  cab.castShadow = true;
  const wind = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.75, 0.1), glassMat);
  wind.position.set(0, 1.85, 3.08);
  const cargo = new THREE.Mesh(new THREE.BoxGeometry(2.42, 2.25, 4.4), cargoMat);
  cargo.position.set(0, 1.72, -1.35);
  cargo.castShadow = true;
  cargo.receiveShadow = true;
  chassisGroup.add(cab, wind, cargo);

  for (const sx of [-0.82, 0.82]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.1), headMat);
    hl.position.set(sx, 0.82, 3.12);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.1), tailMat);
    tl.position.set(sx, 0.82, -3.56);
    chassisGroup.add(hl, tl);
  }

  const wheels = [], steerWheels = [], rimMats = [];
  for (const [x, z, isFront] of [
    [-1.2, 2.1, true], [1.2, 2.1, true],
    [-1.2, -0.9, false], [1.2, -0.9, false],
    [-1.2, -2.5, false], [1.2, -2.5, false]
  ]) {
    const w = buildWheel(0.48, 0.34, wheelStyle);
    w.steerPivot.position.set(x, 0.48, z);
    group.add(w.steerPivot);
    wheels.push(w.spinGroup);
    rimMats.push(w.rimMat);
    if (isFront) steerWheels.push(w.steerPivot);
  }

  group.userData = { chassisGroup, wheels, steerWheels, tailMat, paintMat: cabMat, rimMats, wheelRadius: 0.48 };
  return group;
}

export function createCowMesh() {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.9 });
  const spotMat = new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.68, 1.35), whiteMat);
  body.position.y = 0.72;
  body.castShadow = true;
  const spot = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.38, 0.45), spotMat);
  spot.position.set(0, 0.78, -0.1);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.40, 0.46), whiteMat);
  head.position.set(0, 0.92, 0.82);
  const hornMat = new THREE.MeshStandardMaterial({ color: 0xd9cbb8 });
  const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.2, 6), hornMat);
  hornL.position.set(-0.18, 1.15, 0.82);
  hornL.rotation.z = 0.4;
  const hornR = hornL.clone();
  hornR.position.x = 0.18;
  hornR.rotation.z = -0.4;
  g.add(body, spot, head, hornL, hornR);

  const legs = [];
  for (const [lx, lz] of [[-0.24, 0.48], [0.24, 0.48], [-0.24, -0.48], [0.24, -0.48]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.14), whiteMat);
    leg.position.set(lx, 0.25, lz);
    g.add(leg);
    legs.push(leg);
  }
  g.userData = { legs };
  return g;
}

export function createDogMesh() {
  const g = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: 0xc2854c, roughness: 0.88 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.30, 0.68), furMat);
  body.position.y = 0.36;
  body.castShadow = true;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.26), furMat);
  head.position.set(0, 0.50, 0.40);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.24), furMat);
  tail.position.set(0, 0.46, -0.42);
  tail.rotation.x = 0.5;
  g.add(body, head, tail);

  const legs = [];
  for (const [lx, lz] of [[-0.11, 0.24], [0.11, 0.24], [-0.11, -0.24], [0.11, -0.24]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.08), furMat);
    leg.position.set(lx, 0.13, lz);
    g.add(leg);
    legs.push(leg);
  }
  g.userData = { legs };
  return g;
}

export function createBirdMesh() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x2c3e50, roughness: 0.7 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.10, 0.32), mat);
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.16), mat);
  wingL.position.set(-0.22, 0.02, 0);
  const wingR = wingL.clone();
  wingR.position.x = 0.22;
  g.add(body, wingL, wingR);
  g.userData = { wingL, wingR };
  return g;
}

export function createHelicopterMesh(color = 0x1565c0) {
  const group = new THREE.Group();
  const chassisGroup = new THREE.Group();
  group.add(chassisGroup);

  const bodyMat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.18, metalness: 0.6, clearcoat: 1.0, clearcoatRoughness: 0.12 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1b3044, roughness: 0.08, metalness: 0.88, transparent: true, opacity: 0.72 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1f242c, roughness: 0.6, metalness: 0.5 });

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.5, 3.6), bodyMat);
  cabin.position.set(0, 1.25, 0.2);
  cabin.castShadow = true;
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.15, 1.2), glassMat);
  nose.position.set(0, 1.2, 2.1);
  const tailBoom = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 3.8), bodyMat);
  tailBoom.position.set(0, 1.35, -3.2);
  tailBoom.castShadow = true;
  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.2, 0.7), bodyMat);
  tailFin.position.set(0, 1.85, -4.9);
  chassisGroup.add(cabin, nose, tailBoom, tailFin);

  // Landing skids
  for (const sx of [-0.95, 0.95]) {
    const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.2, 8), darkMat);
    skid.rotation.x = Math.PI / 2;
    skid.position.set(sx, 0.12, 0.2);
    const strut1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.6, 0.08), darkMat);
    strut1.position.set(sx * 0.85, 0.38, 1.0);
    const strut2 = strut1.clone();
    strut2.position.z = -0.8;
    chassisGroup.add(skid, strut1, strut2);
  }

  // Main Rotor
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 2.2, 0.1);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.35, 8), darkMat);
  const blade1 = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.05, 0.32), darkMat);
  const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 7.2), darkMat);
  const rotorBlurMat = new THREE.MeshBasicMaterial({ color: 0x263238, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false });
  const rotorBlur = new THREE.Mesh(new THREE.CircleGeometry(3.6, 20), rotorBlurMat);
  rotorBlur.rotation.x = -Math.PI / 2;
  rotorBlur.position.y = 0.02;
  mainRotor.add(hub, blade1, blade2, rotorBlur);
  chassisGroup.add(mainRotor);

  // Tail Rotor
  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.24, 1.9, -4.9);
  const tBlade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.2, 0.16), darkMat);
  tailRotor.add(tBlade);
  chassisGroup.add(tailRotor);

  group.userData = { chassisGroup, mainRotor, tailRotor, rotorBlurMat, paintMat: bodyMat };
  return group;
}

export function createBoatMesh(color = 0xe65100) {
  const group = new THREE.Group();
  const chassisGroup = new THREE.Group();
  group.add(chassisGroup);

  const hullMat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.18, metalness: 0.4, clearcoat: 1.0, clearcoatRoughness: 0.1 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.35 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x162a3a, roughness: 0.08, transparent: true, opacity: 0.72 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e2229, roughness: 0.6 });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.75, 4.8), hullMat);
  hull.position.set(0, 0.35, 0);
  hull.castShadow = true;
  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.6, 4), hullMat);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.position.set(0, 0.38, 3.0);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.18, 4.2), whiteMat);
  deck.position.set(0, 0.75, -0.1);
  const wind = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.45, 0.12), glassMat);
  wind.position.set(0, 1.05, 0.9);
  wind.rotation.x = -0.35;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.4, 0.6), darkMat);
  seat.position.set(0, 0.95, -0.5);
  chassisGroup.add(hull, bow, deck, wind, seat);

  const prop = new THREE.Group();
  prop.position.set(0, 0.25, -2.55);
  const pBlade = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.06), darkMat);
  prop.add(pBlade);
  chassisGroup.add(prop);

  const wakeMat = new THREE.MeshBasicMaterial({ color: 0xe0f7fa, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false });
  const wakeMesh = new THREE.Mesh(new THREE.ConeGeometry(1.6, 5.2, 4, 1, true), wakeMat);
  wakeMesh.rotation.x = Math.PI / 2;
  wakeMesh.position.set(0, 0.08, -4.8);
  group.add(wakeMesh);
  group.userData = { chassisGroup, prop, wakeMesh, wakeMat, paintMat: hullMat };
  return group;
}

export function createTrainSetMesh() {
  const group = new THREE.Group();
  const locoMat = new THREE.MeshStandardMaterial({ color: 0x164a9e, roughness: 0.38, metalness: 0.35 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xffb300, roughness: 0.4 });
  const coachMat = new THREE.MeshStandardMaterial({ color: 0x1e5ea8, roughness: 0.42 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xb0bec5, roughness: 0.6 });
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc });

  // Locomotive
  const loco = new THREE.Mesh(new THREE.BoxGeometry(16, 3.6, 3.3), locoMat);
  loco.position.set(0, 1.9, 0);
  loco.castShadow = true;
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(16.1, 0.4, 3.35), stripeMat);
  stripe.position.set(0, 1.6, 0);
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), headMat);
  hl.position.set(8.05, 2.2, 0);
  group.add(loco, stripe, hl);

  // 2 Passenger Coaches
  for (let i = 1; i <= 2; i++) {
    const cx = -i * 18.5;
    const coach = new THREE.Mesh(new THREE.BoxGeometry(16.5, 3.5, 3.2), coachMat);
    coach.position.set(cx, 1.85, 0);
    coach.castShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.25, 3.2), roofMat);
    roof.position.set(cx, 3.7, 0);
    group.add(coach, roof);
  }
  return group;
}

export function createMetroTrainMesh() {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0xeceff1, roughness: 0.18, metalness: 0.52, clearcoat: 0.9, clearcoatRoughness: 0.14 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0x00acc1, roughness: 0.35 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x16293b, roughness: 0.1, metalness: 0.85 });
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc });

  for (let i = -1; i <= 1; i++) {
    const cz = i * 15.5;
    const car = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.1, 14.5), bodyMat);
    car.position.set(0, 1.7, cz);
    car.castShadow = true;
    const band = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.42, 14.55), accentMat);
    band.position.set(0, 1.15, cz);
    const win = new THREE.Mesh(new THREE.BoxGeometry(3.24, 1.0, 12.6), glassMat);
    win.position.set(0, 2.05, cz);
    group.add(car, band, win);
  }
  const hl = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.3, 0.2), headMat);
  hl.position.set(0, 1.3, 22.8);
  group.add(hl);
  return group;
}

export function createCargoShipMesh() {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x8e2420, roughness: 0.65 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x37474f, roughness: 0.7 });
  const bridgeMat = new THREE.MeshStandardMaterial({ color: 0xf5f7fa, roughness: 0.4 });
  const cColors = [0x1565c0, 0x2e7d32, 0xe65100, 0xf9a825];

  const hull = new THREE.Mesh(new THREE.BoxGeometry(11, 4.2, 36), hullMat);
  hull.position.y = 1.6;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.4, 34), deckMat);
  deck.position.y = 3.8;
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(8.5, 6.5, 6), bridgeMat);
  bridge.position.set(0, 7.2, -11);
  group.add(hull, deck, bridge);

  for (let i = 0; i < 6; i++) {
    const cont = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.6, 7), new THREE.MeshStandardMaterial({ color: cColors[i % 4] }));
    cont.position.set((i % 2 === 0 ? -2.2 : 2.2), 5.3, 9 - Math.floor(i / 2) * 8);
    group.add(cont);
  }
  return group;
}

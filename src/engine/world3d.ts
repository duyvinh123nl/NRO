import * as THREE from 'three';
import {
  FloatingDamage,
  GameState,
  MinimapSnapshot,
  MobHudProjection,
  RaceId,
} from '../types';
import { RACES } from '../data/gameData';
import { SoundEngine } from './sound';

function createToonGradient(): THREE.DataTexture {
  const data = new Uint8Array([
    85, 85, 85, 255,
    155, 155, 155, 255,
    225, 225, 225, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

interface CharacterRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  auraGroup: THREE.Group;
  auraMat: THREE.MeshBasicMaterial;
  guardMesh: THREE.Mesh;
  hairMeshes: THREE.Mesh[];
  tail?: THREE.Object3D;
  spriteMesh?: THREE.Mesh;
  spriteMat?: THREE.MeshBasicMaterial;
  spriteTextures?: THREE.Texture[];
}

const DIR8_NAMES = [
  'front',
  'front_left',
  'left',
  'back_left',
  'back',
  'back_right',
  'right',
  'front_right',
] as const;

let earthTexturesCache: THREE.Texture[] | null = null;
function getEarth8DirTextures(): THREE.Texture[] {
  if (earthTexturesCache) return earthTexturesCache;
  const loader = new THREE.TextureLoader();
  earthTexturesCache = DIR8_NAMES.map((name) => {
    const tex = loader.load(`/assets/sprites/earth/${name}.png`);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  });
  return earthTexturesCache;
}

function buildSprite8DirCharacter(raceId: RaceId): CharacterRig {
  const race = RACES[raceId];
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.95, 22),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.34, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.03;
  root.add(shadowDisc);

  const textures = getEarth8DirTextures();
  const spriteMat = new THREE.MeshBasicMaterial({
    map: textures[0],
    transparent: true,
    alphaTest: 0.25,
    side: THREE.DoubleSide,
  });
  const spriteMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.95, 3.52), spriteMat);
  spriteMesh.position.y = 1.76;
  bodyGroup.add(spriteMesh);

  // Fiery Anime Ki Aura 3D behind/around the 8-dir sprite
  const auraGroup = new THREE.Group();
  const auraMat = new THREE.MeshBasicMaterial({
    color: race.auraColor,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const cone1 = new THREE.Mesh(new THREE.ConeGeometry(1.5, 4.1, 10, 1, true), auraMat);
  cone1.position.y = 2.05;
  const cone2 = new THREE.Mesh(
    new THREE.ConeGeometry(1.98, 4.8, 8, 1, true),
    new THREE.MeshBasicMaterial({ color: race.auraColor, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
  );
  cone2.position.y = 2.25;
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.85, 5), auraMat);
    spike.position.set(Math.cos(ang) * 0.95, 1.1, Math.sin(ang) * 0.95);
    spike.rotation.z = -Math.cos(ang) * 0.24;
    spike.rotation.x = Math.sin(ang) * 0.24;
    auraGroup.add(spike);
  }
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.25, 1.88, 24),
    new THREE.MeshBasicMaterial({ color: race.auraColor, transparent: true, opacity: 0.58, side: THREE.DoubleSide, depthWrite: false })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.08;
  auraGroup.add(cone1, cone2, ring);
  auraGroup.visible = false;
  root.add(auraGroup);

  const guardMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.82, 18, 14),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.24, depthWrite: false })
  );
  guardMesh.position.y = 1.7;
  guardMesh.visible = false;
  root.add(guardMesh);

  const dummy = new THREE.Group();
  return {
    root,
    bodyGroup,
    leftArm: dummy,
    rightArm: dummy,
    leftLeg: dummy,
    rightLeg: dummy,
    auraGroup,
    auraMat,
    guardMesh,
    hairMeshes: [],
    spriteMesh,
    spriteMat,
    spriteTextures: textures,
  };
}

function updateSprite8DirFacing(rig: CharacterRig, charYaw: number, camPos: THREE.Vector3, rootPos: THREE.Vector3) {
  if (!rig.spriteMesh || !rig.spriteMat || !rig.spriteTextures) return;
  // Angle from character towards camera in XZ plane
  const toCamAngle = Math.atan2(camPos.x - rootPos.x, camPos.z - rootPos.z);
  // Relative angle: 0 = camera sees character's front, PI = back
  let rel = toCamAngle - charYaw;
  while (rel < 0) rel += Math.PI * 2;
  while (rel >= Math.PI * 2) rel -= Math.PI * 2;
  const idx = Math.round(rel / (Math.PI / 4)) % 8;
  const tex = rig.spriteTextures[idx];
  if (rig.spriteMat.map !== tex) {
    rig.spriteMat.map = tex;
    rig.spriteMat.needsUpdate = true;
  }
  // Billboard the sprite plane to face camera horizontally
  rig.spriteMesh.rotation.y = toCamAngle;
}

const OUTLINE_MAT = new THREE.MeshBasicMaterial({ color: 0x0b0f19, side: THREE.BackSide });

function addOutline(mesh: THREE.Mesh, thickness = 1.075): THREE.Mesh {
  const hull = new THREE.Mesh(mesh.geometry, OUTLINE_MAT);
  hull.scale.setScalar(thickness);
  mesh.add(hull);
  return mesh;
}

function createAnimeFaceTexture(raceId: RaceId, isDisciple: boolean): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 256;
  const ctx = cv.getContext('2d')!;

  // Base skin
  const skin = isDisciple ? '#f6c39b' : raceId === 'frieza' ? '#f8fafc' : raceId === 'namek' ? '#4ade80' : '#f4c29b';
  ctx.fillStyle = skin;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle shading band under chin/forehead
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  ctx.fillRect(0, 200, 256, 56);

  const cx = 128;
  const eyeY = 126;

  // Frieza facial stripes
  if (!isDisciple && raceId === 'frieza') {
    ctx.strokeStyle = '#7e22ce';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - 34, eyeY + 14);
    ctx.lineTo(cx - 40, eyeY + 52);
    ctx.moveTo(cx + 34, eyeY + 14);
    ctx.lineTo(cx + 40, eyeY + 52);
    ctx.stroke();

    // Purple lips
    ctx.fillStyle = '#a855f7';
    ctx.beginPath();
    ctx.ellipse(cx, 182, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Krillin 6 incense dots
  if (isDisciple) {
    ctx.fillStyle = '#78350f';
    for (let r = 0; r < 2; r++) {
      for (let c = -1; c <= 1; c++) {
        ctx.beginPath();
        ctx.arc(cx + c * 22, 62 + r * 20, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Anime eyes (white sclera + sharp outline + iris)
  const iris = !isDisciple && raceId === 'frieza' ? '#dc2626' : !isDisciple && raceId === 'namek' ? '#14532d' : '#0f172a';
  const drawEye = (ox: number, dir: number) => {
    ctx.save();
    ctx.translate(cx + ox, eyeY);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-24, -6 * dir);
    ctx.lineTo(24, -12 * dir);
    ctx.lineTo(20, 12);
    ctx.lineTo(-20, 12);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#0f172a';
    ctx.stroke();

    // Iris + highlight
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.ellipse(dir * -3, 1, 9, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(dir * -5, -3, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Sharp eyebrow
    ctx.strokeStyle = !isDisciple && raceId === 'frieza' ? '#7e22ce' : '#0f172a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-26, -15 - dir * 5);
    ctx.lineTo(26, -15 + dir * 6);
    ctx.stroke();
    ctx.restore();
  };
  drawEye(-42, 1);
  drawEye(42, -1);

  // Nose shadow
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, 144);
  ctx.lineTo(cx - 5, 160);
  ctx.lineTo(cx + 4, 160);
  ctx.stroke();

  // Confident smirk
  if (isDisciple || raceId !== 'frieza') {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 20, 182);
    ctx.quadraticCurveTo(cx, 192, cx + 22, 178);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildStylizedCharacter(
  toonMap: THREE.DataTexture,
  raceId: RaceId,
  isDisciple = false
): CharacterRig {
  if (!isDisciple && raceId === 'earth') {
    return buildSprite8DirCharacter(raceId);
  }
  const race = RACES[raceId];
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const skinColor = isDisciple ? 0xf6c39b : raceId === 'frieza' ? 0xf8fafc : raceId === 'namek' ? 0x4ade80 : 0xf4c29b;
  const suitColor = isDisciple ? 0xf97316 : race.bodyColor;
  const accentColor = isDisciple ? 0x1e3a8a : race.accentColor;

  const skinMat = new THREE.MeshToonMaterial({ color: skinColor, gradientMap: toonMap });
  const suitMat = new THREE.MeshToonMaterial({ color: suitColor, gradientMap: toonMap });
  const accentMat = new THREE.MeshToonMaterial({ color: accentColor, gradientMap: toonMap });
  const hairMat = new THREE.MeshToonMaterial({ color: isDisciple ? 0x111111 : race.hairColor, gradientMap: toonMap });
  const bootMat = new THREE.MeshToonMaterial({ color: !isDisciple && raceId === 'frieza' ? 0xf8fafc : 0x1e293b, gradientMap: toonMap });
  const whiteMat = new THREE.MeshToonMaterial({ color: 0xf8fafc, gradientMap: toonMap });

  // Ground contact shadow disc
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.88, 20),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.03;
  root.add(shadowDisc);

  // Tapered muscular chest & waist
  const chest = addOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.44, 0.78, 10), suitMat), 1.07);
  chest.position.y = 1.84;
  chest.scale.set(1.08, 1, 0.7);
  chest.castShadow = true;
  bodyGroup.add(chest);

  const abdomen = addOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.4, 0.46, 10), suitMat), 1.07);
  abdomen.position.y = 1.28;
  abdomen.scale.set(1.05, 1, 0.72);
  abdomen.castShadow = true;
  bodyGroup.add(abdomen);

  // Chest detail / bio-gem / undershirt
  if (!isDisciple && raceId === 'frieza') {
    const gem = addOutline(new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), accentMat), 1.08);
    gem.position.set(0, 1.88, 0.28);
    gem.scale.set(1.15, 0.85, 0.45);
    bodyGroup.add(gem);
  } else if (isDisciple || raceId === 'saiyan' || raceId === 'earth') {
    const vNeck = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.56, 4), accentMat);
    vNeck.position.set(0, 1.98, 0.34);
    vNeck.rotation.x = Math.PI;
    bodyGroup.add(vNeck);
    // Emblem circle on chest
    const emblem = new THREE.Mesh(new THREE.CircleGeometry(0.14, 12), whiteMat);
    emblem.position.set(-0.22, 1.86, 0.41);
    bodyGroup.add(emblem);
  }

  // Belt / Sash + hanging tails
  const belt = addOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.22, 12), accentMat), 1.07);
  belt.position.y = 1.1;
  belt.scale.set(1.08, 1, 0.76);
  bodyGroup.add(belt);
  if (isDisciple || raceId !== 'frieza') {
    for (const side of [-1, 1]) {
      const sash = addOutline(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.08), accentMat), 1.08);
      sash.position.set(side * 0.14, 0.84, 0.34);
      sash.rotation.z = side * -0.18;
      bodyGroup.add(sash);
    }
  }

  // Race-specific shoulders & cape
  if (!isDisciple && (raceId === 'frieza' || raceId === 'saiyan')) {
    const padColor = raceId === 'frieza' ? accentMat : whiteMat;
    const padL = addOutline(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.22, 0.62), padColor), 1.08);
    padL.position.set(-0.66, 2.16, 0);
    padL.rotation.z = 0.24;
    const padR = padL.clone();
    padR.position.x = 0.66;
    padR.rotation.z = -0.24;
    bodyGroup.add(padL, padR);
  } else if (!isDisciple && raceId === 'namek') {
    const padL = addOutline(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.26, 0.68), whiteMat), 1.07);
    padL.position.set(-0.64, 2.18, 0);
    padL.rotation.z = 0.28;
    const padR = padL.clone();
    padR.position.x = 0.64;
    padR.rotation.z = -0.28;
    const cape = addOutline(new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.55, 0.12), whiteMat), 1.04);
    cape.position.set(0, 1.48, -0.36);
    cape.rotation.x = 0.14;
    bodyGroup.add(padL, padR, cape);
  }

  // Neck + Sculpted Head with anime face texture
  const neck = addOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.22, 8), skinMat), 1.08);
  neck.position.y = 2.3;
  bodyGroup.add(neck);

  const head = addOutline(new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), skinMat), 1.06);
  head.position.y = 2.66;
  head.castShadow = true;
  bodyGroup.add(head);

  // Curved face decal plate so anime eyes/smirk are razor-sharp
  const faceMat = new THREE.MeshBasicMaterial({ map: createAnimeFaceTexture(raceId, isDisciple), transparent: false });
  const facePlate = new THREE.Mesh(
    new THREE.SphereGeometry(0.468, 18, 14, -Math.PI * 0.36, Math.PI * 0.72, Math.PI * 0.22, Math.PI * 0.56),
    faceMat
  );
  facePlate.position.y = 2.66;
  facePlate.rotation.y = Math.PI * 0.5;
  bodyGroup.add(facePlate);

  // Race head details
  const hairMeshes: THREE.Mesh[] = [];
  if (!isDisciple && raceId === 'frieza') {
    const dome = addOutline(new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 12), accentMat), 1.06);
    dome.position.set(0, 2.94, -0.04);
    dome.scale.set(1.0, 0.62, 1.12);
    bodyGroup.add(dome);
    hairMeshes.push(dome);
    // Ear cups
    for (const side of [-1, 1]) {
      const ear = addOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 10), accentMat), 1.08);
      ear.rotation.z = Math.PI / 2;
      ear.position.set(side * 0.46, 2.65, -0.02);
      bodyGroup.add(ear);
    }
  } else if (!isDisciple && raceId === 'saiyan') {
    const spikeGeo = new THREE.ConeGeometry(0.24, 0.82, 6);
    const configs: [number, number, number, number, number, number][] = [
      [0, 3.2, -0.04, 0, -0.15, 1.1],
      [-0.28, 3.04, -0.12, 0.55, -0.25, 1.0],
      [0.28, 3.04, -0.12, -0.55, -0.25, 1.0],
      [-0.4, 2.86, 0.04, 1.05, 0.1, 0.92],
      [0.4, 2.86, 0.04, -1.05, 0.1, 0.92],
      [0, 2.96, -0.36, 0, -0.95, 1.08],
      [-0.18, 3.02, 0.34, 0.3, 0.85, 0.58],
      [0.18, 3.02, 0.34, -0.3, 0.85, 0.58],
    ];
    for (const [x, y, z, rz, rx, sc] of configs) {
      const sp = addOutline(new THREE.Mesh(spikeGeo, hairMat), 1.07);
      sp.position.set(x, y, z);
      sp.rotation.set(rx, 0, rz);
      sp.scale.setScalar(sc);
      sp.castShadow = true;
      bodyGroup.add(sp);
      hairMeshes.push(sp);
    }
  } else if (!isDisciple && raceId === 'namek') {
    const antGeo = new THREE.CylinderGeometry(0.028, 0.048, 0.52, 6);
    for (const side of [-1, 1]) {
      const ant = addOutline(new THREE.Mesh(antGeo, skinMat), 1.12);
      ant.position.set(side * 0.22, 3.06, 0.28);
      ant.rotation.set(0.68, 0, -side * 0.28);
      bodyGroup.add(ant);
    }
    const turban = addOutline(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.14, 10, 18), whiteMat), 1.05);
    turban.position.set(0, 2.96, -0.02);
    turban.rotation.x = Math.PI / 2 - 0.15;
    bodyGroup.add(turban);
  } else if (!isDisciple && raceId === 'earth') {
    const cap = addOutline(
      new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat),
      1.05
    );
    cap.position.y = 2.72;
    bodyGroup.add(cap);
    hairMeshes.push(cap);
    const front = addOutline(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.52, 5), hairMat), 1.08);
    front.position.set(0, 3.04, 0.22);
    front.rotation.x = 0.5;
    bodyGroup.add(front);
  }

  // Arms with shoulder deltoids + wristbands + fists
  const makeArm = (side: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.66, 2.08, 0);
    const shoulder = addOutline(new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), skinMat), 1.08);
    const upper = addOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.135, 0.82, 8), skinMat), 1.08);
    upper.position.y = -0.4;
    upper.castShadow = true;
    const band = addOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.16, 8), accentMat), 1.08);
    band.position.y = -0.68;
    const fist = addOutline(new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), accentMat), 1.08);
    fist.position.y = -0.88;
    pivot.add(shoulder, upper, band, fist);
    bodyGroup.add(pivot);
    return pivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Legs with detailed Dragon Ball boots
  const makeLeg = (side: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.26, 1.04, 0);
    const leg = addOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.78, 9), suitMat), 1.07);
    leg.position.y = -0.39;
    leg.castShadow = true;
    const cuff = addOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.17, 0.14, 9), accentMat), 1.08);
    cuff.position.y = -0.7;
    const boot = addOutline(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.24, 0.5), bootMat), 1.07);
    boot.position.set(0, -0.86, 0.1);
    pivot.add(leg, cuff, boot);
    bodyGroup.add(pivot);
    return pivot;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  // Curved segmented tail (Frieza / Saiyan)
  let tail: THREE.Object3D | undefined;
  if (!isDisciple && race.hasTail) {
    tail = new THREE.Group();
    tail.position.set(0, 1.08, -0.26);
    const segMat = new THREE.MeshToonMaterial({
      color: raceId === 'frieza' ? 0xe9d5ff : 0x78350f,
      gradientMap: toonMap,
    });
    const t1 = addOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.125, 0.75, 8), segMat), 1.1);
    t1.rotation.x = Math.PI * 0.44;
    t1.position.set(0, -0.06, -0.36);
    const t2 = addOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 0.72, 8), segMat), 1.1);
    t2.rotation.x = -Math.PI * 0.18;
    t2.position.set(0, 0.18, -0.82);
    const t3 = addOutline(new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.48, 8), accentMat), 1.1);
    t3.rotation.x = -Math.PI * 0.46;
    t3.position.set(0, 0.52, -1.04);
    tail.add(t1, t2, t3);
    bodyGroup.add(tail);
  }

  // Fiery Anime Ki Aura 3D
  const auraGroup = new THREE.Group();
  const auraMat = new THREE.MeshBasicMaterial({
    color: race.auraColor,
    transparent: true,
    opacity: 0.36,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const cone1 = new THREE.Mesh(new THREE.ConeGeometry(1.48, 4.1, 10, 1, true), auraMat);
  cone1.position.y = 2.05;
  const cone2 = new THREE.Mesh(
    new THREE.ConeGeometry(1.98, 4.8, 8, 1, true),
    new THREE.MeshBasicMaterial({
      color: race.auraColor,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  cone2.position.y = 2.25;
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.9, 5), auraMat);
    spike.position.set(Math.cos(ang) * 0.95, 1.1, Math.sin(ang) * 0.95);
    spike.rotation.z = -Math.cos(ang) * 0.25;
    spike.rotation.x = Math.sin(ang) * 0.25;
    auraGroup.add(spike);
  }
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.25, 1.9, 24),
    new THREE.MeshBasicMaterial({
      color: race.auraColor,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.08;
  auraGroup.add(cone1, cone2, ring);
  auraGroup.visible = false;
  root.add(auraGroup);

  // Guard Shield
  const guardMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.75, 18, 14),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
    })
  );
  guardMesh.position.y = 1.65;
  guardMesh.visible = false;
  root.add(guardMesh);

  if (isDisciple) root.scale.setScalar(0.84);
  return { root, bodyGroup, leftArm, rightArm, leftLeg, rightLeg, auraGroup, auraMat, guardMesh, hairMeshes, tail };
}

interface MobEntity {
  id: string;
  name: string;
  mesh: THREE.Group;
  hp: number;
  maxHp: number;
  x: number;
  z: number;
  homeX: number;
  homeZ: number;
  speed: number;
  isBoss: boolean;
  respawnTimer: number;
  hitFlash: number;
  bodyMat: THREE.MeshToonMaterial;
  attackCd: number;
}

interface Projectile {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  dmg: number;
  fromDisciple?: boolean;
  radius: number;
  color: string;
}

interface DragonBallMesh {
  star: number;
  group: THREE.Group;
}

export class World3D {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private toonMap: THREE.DataTexture;

  private playerRig: CharacterRig;
  private discipleRig: CharacterRig;
  private playerX = 0;
  private playerY = 0;
  private playerZ = 18;
  private playerYaw = Math.PI; // facing dragon cave at -Z
  private playerVelY = 0;

  private discipleX = -2.6;
  private discipleY = 0;
  private discipleZ = 19.2;

  private camYaw = Math.PI;
  private camPitch = 0.38;
  private camDistance = 13.5;
  private draggingCam = false;
  private lastMouseX = 0;
  private lastMouseY = 0;
  private screenShake = 0;

  private keys = new Set<string>();
  private attackCd = 0;
  private comboStep = 0;
  private dashTimer = 0;
  private dashDir = new THREE.Vector3();
  private animTime = 0;

  private mobs: MobEntity[] = [];
  private projectiles: Projectile[] = [];
  private ballMeshes: DragonBallMesh[] = [];
  private torchLights: THREE.PointLight[] = [];
  private envGroup = new THREE.Group();
  private dirLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private currentTheme = 'hang-rong';
  private targetedMobId: string | null = null;
  private autoFarmAttackCd = 0;
  private discipleAttackCd = 0;

  private floatingDamages: (FloatingDamage & { wx: number; wy: number; wz: number })[] = [];
  private nextDmgId = 1;
  private lastFrameTime = performance.now();
  private fpsAccum = 0;
  private fpsFrames = 0;
  private currentFps = 60;
  private chargeSfxTimer = 0;
  private autoSaveTimer = 0;

  private state: GameState;
  private sound: SoundEngine;
  private onHudSync: (mobs: MobHudProjection[], damages: FloatingDamage[], minimap: MinimapSnapshot) => void;
  private onNotify: (msg: string, channel?: 'Hệ thống' | 'Thế giới') => void;
  private onStateChange: () => void;
  private rafId = 0;
  private running = true;

  constructor(
    canvas: HTMLCanvasElement,
    state: GameState,
    sound: SoundEngine,
    callbacks: {
      onHudSync: (mobs: MobHudProjection[], damages: FloatingDamage[], minimap: MinimapSnapshot) => void;
      onNotify: (msg: string, channel?: 'Hệ thống' | 'Thế giới') => void;
      onStateChange: () => void;
    }
  ) {
    this.state = state;
    this.sound = sound;
    this.onHudSync = callbacks.onHudSync;
    this.onNotify = callbacks.onNotify;
    this.onStateChange = callbacks.onStateChange;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.5, 420);
    this.toonMap = createToonGradient();

    this.setupLights();
    this.scene.add(this.envGroup);
    this.buildEnvironment('hang-rong');

    this.playerRig = buildStylizedCharacter(this.toonMap, this.state.race, false);
    this.playerRig.root.position.set(this.playerX, this.playerY, this.playerZ);
    this.scene.add(this.playerRig.root);

    this.discipleRig = buildStylizedCharacter(this.toonMap, 'earth', true);
    this.discipleRig.root.position.set(this.discipleX, this.discipleY, this.discipleZ);
    this.scene.add(this.discipleRig.root);

    this.spawnMobs();
    this.syncDragonBalls();
    this.bindEvents(canvas);
    this.applyGraphicsSettings();
    this.loop();
  }

  private setupLights() {
    this.hemiLight = new THREE.HemisphereLight(0xcceeff, 0x3b6e3c, 0.85);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xfff4d6, 1.35);
    this.dirLight.position.set(36, 56, 32);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.dirLight.shadow.camera.left = -55;
    this.dirLight.shadow.camera.right = 55;
    this.dirLight.shadow.camera.top = 55;
    this.dirLight.shadow.camera.bottom = -55;
    this.dirLight.shadow.camera.near = 5;
    this.dirLight.shadow.camera.far = 160;
    this.scene.add(this.dirLight);
  }

  public setTheme(theme: 'hang-rong' | 'kame' | 'namek' | 'desert' | 'mountain') {
    if (this.currentTheme === theme) return;
    this.currentTheme = theme;
    this.buildEnvironment(theme);
    this.playerX = 0;
    this.playerY = 0;
    this.playerZ = 18;
    this.discipleX = -2.6;
    this.discipleZ = 19.2;
    this.syncDragonBalls();
  }

  private clearGroup(g: THREE.Group) {
    while (g.children.length > 0) {
      g.remove(g.children[0]);
    }
    this.torchLights = [];
  }

  private buildEnvironment(theme: string) {
    this.clearGroup(this.envGroup);

    const palettes: Record<string, { sky: number; fog: number; ground: number; road: number; cliff: number; leaf: number }> = {
      'hang-rong': { sky: 0x3c7fb1, fog: 0x456f8a, ground: 0x3f7a38, road: 0x8d6342, cliff: 0x7c5338, leaf: 0x228b3b },
      kame: { sky: 0x38bdf8, fog: 0x7dd3fc, ground: 0xe6c88a, road: 0xf4dfa6, cliff: 0x0284c7, leaf: 0x16a34a },
      namek: { sky: 0x2d9b83, fog: 0x34a88f, ground: 0x2ea06e, road: 0x227762, cliff: 0x3b7d8c, leaf: 0x1e6b9e },
      desert: { sky: 0xf59e0b, fog: 0xd97706, ground: 0xc28a4f, road: 0xa1622a, cliff: 0x9a3412, leaf: 0x65a30d },
      mountain: { sky: 0x60a5fa, fog: 0x64748b, ground: 0x4d7c4f, road: 0x6b7280, cliff: 0x475569, leaf: 0x15803d },
    };
    const p = palettes[theme] || palettes['hang-rong'];

    this.scene.background = new THREE.Color(p.sky);
    this.scene.fog = new THREE.FogExp2(p.fog, 0.0082);

    // Main ground plane
    const ground = new THREE.Mesh(
      new THREE.CylinderGeometry(125, 130, 4, 48),
      new THREE.MeshToonMaterial({ color: p.ground, gradientMap: this.toonMap })
    );
    ground.position.y = -2;
    ground.receiveShadow = true;
    this.envGroup.add(ground);

    // Dirt road leading to Hang Rồng
    const road = new THREE.Mesh(
      new THREE.BoxGeometry(10.5, 0.08, 46),
      new THREE.MeshToonMaterial({ color: p.road, gradientMap: this.toonMap })
    );
    road.position.set(0, 0.02, 16);
    road.receiveShadow = true;
    this.envGroup.add(road);

    // Sculpted cliffside backdrop
    const cliffMat = new THREE.MeshToonMaterial({ color: p.cliff, gradientMap: this.toonMap });
    for (let i = -3; i <= 3; i++) {
      const h = 15 + Math.abs(Math.sin(i * 1.4)) * 7;
      const cliff = new THREE.Mesh(new THREE.BoxGeometry(18, h, 14), cliffMat);
      cliff.position.set(i * 15, h / 2 - 1, -18 - Math.abs(i) * 1.2);
      cliff.receiveShadow = true;
      cliff.castShadow = true;
      this.envGroup.add(cliff);
    }

    // ICONIC 3D DRAGON-HEAD CAVE ENTRANCE (Hang Rồng)
    const cave = new THREE.Group();
    cave.position.set(0, 0, -10.5);

    const rockDarkMat = new THREE.MeshToonMaterial({ color: 0x3f3c42, gradientMap: this.toonMap });
    const rockMidMat = new THREE.MeshToonMaterial({ color: 0x5c5761, gradientMap: this.toonMap });
    const lavaMat = new THREE.MeshBasicMaterial({ color: 0xff5a1f });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffa500 });
    const hornMat = new THREE.MeshToonMaterial({ color: 0x292524, gradientMap: this.toonMap });

    // Outer mound
    const moundL = new THREE.Mesh(new THREE.DodecahedronGeometry(6.8, 1), rockDarkMat);
    moundL.position.set(-7.5, 4.2, 0.5);
    moundL.scale.set(1.2, 0.9, 0.8);
    moundL.castShadow = true;
    const moundR = moundL.clone();
    moundR.position.x = 7.5;
    cave.add(moundL, moundR);

    // Dragon skull arch
    const skull = new THREE.Mesh(new THREE.BoxGeometry(11.5, 6.2, 7.2), rockMidMat);
    skull.position.set(0, 7.2, 1.2);
    skull.castShadow = true;
    cave.add(skull);

    // Snout
    const snout = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.8, 4.6), rockMidMat);
    snout.position.set(0, 5.4, 4.8);
    snout.rotation.x = 0.14;
    snout.castShadow = true;
    cave.add(snout);

    // Dark cave archway mouth
    const portal = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 5.1, 3.8),
      new THREE.MeshBasicMaterial({ color: 0x09070b })
    );
    portal.position.set(0, 2.55, 2.8);
    cave.add(portal);

    // Glowing dragon eyes
    const dEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 8), eyeMat);
    dEyeL.position.set(-2.9, 7.1, 4.85);
    dEyeL.scale.set(1.3, 0.65, 0.5);
    const dEyeR = dEyeL.clone();
    dEyeR.position.x = 2.9;
    cave.add(dEyeL, dEyeR);

    // Horns
    const hGeo = new THREE.ConeGeometry(0.95, 5.4, 7);
    const hornL = new THREE.Mesh(hGeo, hornMat);
    hornL.position.set(-4.8, 11.4, -0.2);
    hornL.rotation.set(-0.35, 0, 0.58);
    const hornR = hornL.clone();
    hornR.position.x = 4.8;
    hornR.rotation.z = -0.58;
    cave.add(hornL, hornR);

    // Fangs
    const fangMat = new THREE.MeshToonMaterial({ color: 0xe7e5e4, gradientMap: this.toonMap });
    for (const fx of [-2.4, -1.5, 1.5, 2.4]) {
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.7, 6), fangMat);
      fang.position.set(fx, 4.2, 5.8);
      fang.rotation.x = Math.PI;
      cave.add(fang);
    }

    // Lava cracks
    for (const [lx, ly, lz, rot] of [
      [-6.8, 6.2, 3.8, 0.5],
      [6.4, 5.8, 3.9, -0.45],
      [-5.2, 3.4, 4.2, 0.3],
      [5.4, 3.0, 4.1, -0.35],
    ]) {
      const crack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.2, 0.2), lavaMat);
      crack.position.set(lx, ly, lz);
      crack.rotation.z = rot;
      cave.add(crack);
    }

    // Twin flaming torches beside doorway
    for (const tx of [-3.3, 3.3]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 2.8, 6), hornMat);
      pole.position.set(tx, 1.6, 5.3);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.15, 7), new THREE.MeshBasicMaterial({ color: 0xff9f1c }));
      flame.position.set(tx, 3.25, 5.3);
      const light = new THREE.PointLight(0xff8c2b, 2.8, 16);
      light.position.set(tx, 3.6, 6.1);
      this.torchLights.push(light);
      cave.add(pole, flame, light);
    }
    this.envGroup.add(cave);

    // Giant prehistoric tusks & bones on road edges
    const boneMat = new THREE.MeshToonMaterial({ color: 0xe2e8f0, gradientMap: this.toonMap });
    for (const side of [-1, 1]) {
      const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.42, 4.6, 8), boneMat);
      tusk.position.set(side * 4.4, 1.85, 22.5);
      tusk.rotation.set(-0.22, 0, -side * 0.26);
      tusk.castShadow = true;
      this.envGroup.add(tusk);
    }
    const bonePositions: [number, number, number][] = [
      [-6.5, 18.5, 0.6],
      [-5.6, 17.6, -0.4],
      [6.2, 25.0, 0.9],
      [-4.2, 28.4, 0.2],
    ];
    for (const [bx, bz, ry] of bonePositions) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.9, 6), boneMat);
      b.position.set(bx, 0.16, bz);
      b.rotation.set(Math.PI / 2, ry, 0);
      this.envGroup.add(b);
    }

    // Lush layered 3D pine/stylized trees
    const trunkMat = new THREE.MeshToonMaterial({ color: 0x6b4226, gradientMap: this.toonMap });
    const leafMat = new THREE.MeshToonMaterial({ color: p.leaf, gradientMap: this.toonMap });
    const leafTopMat = new THREE.MeshToonMaterial({
      color: new THREE.Color(p.leaf).offsetHSL(0.02, 0.05, 0.09),
      gradientMap: this.toonMap,
    });
    const addTree = (x: number, z: number, scale = 1) => {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.5, 2.4, 7), trunkMat);
      trunk.position.y = 1.2;
      trunk.castShadow = true;
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.5, 3.3, 8), leafMat);
      c1.position.y = 3.2;
      c1.castShadow = true;
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.9, 2.8, 8), leafTopMat);
      c2.position.y = 4.9;
      c2.castShadow = true;
      tree.add(trunk, c1, c2);
      tree.position.set(x, 0, z);
      tree.scale.setScalar(scale);
      this.envGroup.add(tree);
    };

    const treeCoords: [number, number, number][] = [
      [-14, 2, 1.1], [-18, 9, 1.25], [-13, 16, 1.0], [-22, 18, 1.3], [-16, 26, 1.15],
      [14, 2, 1.2], [19, 8, 1.05], [15, 16, 1.3], [22, 22, 1.15], [14, 29, 1.0],
      [-28, 28, 1.4], [28, 28, 1.35], [-26, 4, 1.2], [28, 6, 1.25],
      [-10, 38, 1.2], [11, 37, 1.1], [-22, 40, 1.3], [24, 42, 1.2],
      [-36, 16, 1.35], [38, 14, 1.4], [-34, 38, 1.2], [35, 34, 1.15],
    ];
    for (const [x, z, s] of treeCoords) addTree(x, z, s);

    // Colorful mushrooms
    const capMat = new THREE.MeshToonMaterial({ color: 0xe11d48, gradientMap: this.toonMap });
    const stemMat = new THREE.MeshToonMaterial({ color: 0xfef3c7, gradientMap: this.toonMap });
    for (const [mx, mz] of [[-9.5, 4.5], [-8.8, 5.2], [9.2, 6.4], [-10.2, 13.5], [10.4, 20.1]]) {
      const m = new THREE.Group();
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.45, 6), stemMat);
      st.position.y = 0.22;
      const cp = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.35, 8), capMat);
      cp.position.y = 0.55;
      m.add(st, cp);
      m.position.set(mx, 0, mz);
      this.envGroup.add(m);
    }

    // Distant floating cloud / mountain ring for open-world depth
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 });
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const cloud = new THREE.Group();
      const puff1 = new THREE.Mesh(new THREE.SphereGeometry(4.2, 8, 6), cloudMat);
      const puff2 = new THREE.Mesh(new THREE.SphereGeometry(3.1, 8, 6), cloudMat);
      puff2.position.set(3.5, -0.6, 0);
      const puff3 = puff2.clone();
      puff3.position.set(-3.3, -0.8, 0.4);
      cloud.add(puff1, puff2, puff3);
      cloud.position.set(Math.cos(ang) * 78, 34 + (i % 3) * 6, Math.sin(ang) * 78);
      this.envGroup.add(cloud);
    }
  }

  private spawnMobs() {
    const defs = [
      { id: 'mob_1', name: 'Khủng long con', x: -8.5, z: 11, maxHp: 650, color: 0x22c55e, isBoss: false },
      { id: 'mob_2', name: 'Người máy hải tặc', x: 9.2, z: 10.5, maxHp: 900, color: 0x64748b, isBoss: false },
      { id: 'mob_3', name: 'Saibaman Xanh', x: -11, z: 24, maxHp: 780, color: 0x84cc16, isBoss: false },
      { id: 'mob_4', name: 'Chiến binh Ruy Băng Đỏ', x: 11.5, z: 25, maxHp: 950, color: 0xef4444, isBoss: false },
      { id: 'boss_1', name: 'BOSS · Rồng Đá Cổ Đại', x: 0, z: 2.5, maxHp: 4200, color: 0x9333ea, isBoss: true },
    ];
    for (const d of defs) {
      const g = new THREE.Group();
      const bodyMat = new THREE.MeshToonMaterial({ color: d.color, gradientMap: this.toonMap });
      const s = d.isBoss ? 1.85 : 1.05;
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.1 * s, 1.3 * s, 0.9 * s), bodyMat);
      body.position.y = 1.05 * s;
      body.castShadow = true;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.48 * s, 12, 10), bodyMat);
      head.position.set(0, 1.95 * s, 0.1 * s);
      head.castShadow = true;
      const eyeMat = new THREE.MeshBasicMaterial({ color: d.isBoss ? 0xfacc15 : 0xff2222 });
      const eL = new THREE.Mesh(new THREE.BoxGeometry(0.14 * s, 0.1 * s, 0.08 * s), eyeMat);
      eL.position.set(-0.18 * s, 2.0 * s, 0.52 * s);
      const eR = eL.clone();
      eR.position.x = 0.18 * s;
      g.add(body, head, eL, eR);
      if (d.isBoss) {
        const crown = new THREE.Mesh(
          new THREE.ConeGeometry(0.65, 1.5, 6),
          new THREE.MeshBasicMaterial({ color: 0xf59e0b })
        );
        crown.position.set(0, 4.9, 0);
        g.add(crown);
      }
      g.position.set(d.x, 0, d.z);
      this.scene.add(g);
      this.mobs.push({
        id: d.id,
        name: d.name,
        mesh: g,
        hp: d.maxHp,
        maxHp: d.maxHp,
        x: d.x,
        z: d.z,
        homeX: d.x,
        homeZ: d.z,
        speed: d.isBoss ? 2.2 : 3.1,
        isBoss: d.isBoss,
        respawnTimer: 0,
        hitFlash: 0,
        bodyMat,
        attackCd: 1.5,
      });
    }
  }

  public syncDragonBalls() {
    for (const bm of this.ballMeshes) this.scene.remove(bm.group);
    this.ballMeshes = [];

    for (const ball of this.state.dragonBalls) {
      if (ball.collected) continue;
      if (Math.hypot(ball.x, ball.z) > 45) continue; // balls inside current loaded zone
      const group = new THREE.Group();
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 18, 16),
        new THREE.MeshToonMaterial({
          color: 0xff8800,
          emissive: 0xcc4400,
          emissiveIntensity: 0.55,
          gradientMap: this.toonMap,
        })
      );
      sphere.position.y = 0.9;
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.35, 12, 10, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xfbbf24,
          transparent: true,
          opacity: 0.24,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      beam.position.y = 6.2;
      group.add(sphere, beam);
      group.position.set(ball.x, 0, ball.z);
      this.scene.add(group);
      this.ballMeshes.push({ star: ball.star, group });
    }
  }

  public rebuildPlayerRace(raceId: RaceId) {
    this.state.race = raceId;
    this.scene.remove(this.playerRig.root);
    this.playerRig = buildStylizedCharacter(this.toonMap, raceId, false);
    this.playerRig.root.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerRig.root.rotation.y = this.playerYaw;
    this.scene.add(this.playerRig.root);
    this.applyTransformVisuals();
  }

  public applyTransformVisuals() {
    const race = RACES[this.state.race];
    const color = this.state.transformed || this.state.fused ? race.transformAuraColor : race.auraColor;
    this.playerRig.auraMat.color.setHex(color);
    if (this.state.race === 'saiyan') {
      for (const h of this.playerRig.hairMeshes) {
        (h.material as THREE.MeshToonMaterial).color.setHex(
          this.state.transformed || this.state.fused ? 0xfacc15 : race.hairColor
        );
      }
    }
    this.playerRig.root.scale.setScalar(this.state.fused ? 1.12 : this.state.transformed ? 1.07 : 1.0);
  }

  public applyGraphicsSettings() {
    const preset = this.state.settings.graphicsPreset;
    if (preset === 'ultralight') {
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = false;
      this.torchLights.forEach((l) => (l.visible = false));
    } else if (preset === 'light') {
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = false;
      this.torchLights.forEach((l) => (l.visible = this.state.settings.lighting));
    } else {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      this.torchLights.forEach((l) => (l.visible = this.state.settings.lighting));
    }
    this.camDistance = 13.5 / Math.max(0.6, Math.min(1.8, this.state.settings.worldZoom));
  }

  public rescueUnstuck() {
    this.playerX = 0;
    this.playerY = 0;
    this.playerZ = 20;
    this.playerVelY = 0;
    this.state.flying = false;
    this.state.hp = this.state.maxHp;
    this.state.ki = this.state.maxKi;
    this.sound.pickup();
    this.onNotify('Cứu kẹt thành công! Đã hồi sinh tại cửa Hang Rồng (không mất vật phẩm).', 'Hệ thống');
    this.onStateChange();
  }

  public triggerSkill(slotIndex: number) {
    if (slotIndex === 0) this.castProjectile('Đạn Ki', '#38bdf8', 14, 1.0, 0.42);
    else if (slotIndex === 1) this.castProjectile('Death Beam', '#d946ef', 32, 2.35, 0.34, 48);
    else if (slotIndex === 2) this.meleeAttack(1.85);
    else if (slotIndex === 3) {
      const pot = this.state.bag.find((b) => b.id === 'hp_pot');
      if (pot && pot.count > 0) {
        pot.count--;
        const heal = Math.round(this.state.maxHp * 0.5);
        this.state.hp = Math.min(this.state.maxHp, this.state.hp + heal);
        this.spawnDamage(this.playerX, this.playerY + 3.2, this.playerZ, `+${heal}`, '#4ade80', false);
        this.sound.pickup();
        this.onStateChange();
      }
    } else if (slotIndex === 4) {
      const senzu = this.state.bag.find((b) => b.id === 'senzu');
      if (senzu && senzu.count > 0) {
        senzu.count--;
        this.state.hp = this.state.maxHp;
        this.state.ki = this.state.maxKi;
        this.spawnDamage(this.playerX, this.playerY + 3.2, this.playerZ, 'HỒI ĐẦY!', '#fde047', true);
        this.sound.pickup();
        this.onStateChange();
      }
    } else if (slotIndex === 5) {
      this.toggleFly();
    } else if (slotIndex === 6) {
      this.toggleTransform();
    } else if (slotIndex === 7) {
      this.castProjectile('Kamehameha', '#0ea5e9', 48, 3.2, 0.85, 34);
    } else if (slotIndex === 8) {
      this.castProjectile('Kienzan', '#facc15', 38, 2.7, 0.72, 32);
    }
  }

  public toggleFly() {
    this.state.flying = !this.state.flying;
    if (this.state.flying && this.playerY < 1.2) this.playerY = 2.6;
    this.sound.dash();
    this.onNotify(this.state.flying ? 'Đã bật Bay bằng Ki 3D (Space lên, Ctrl xuống).' : 'Đã hạ cánh.');
    this.onStateChange();
  }

  public toggleTransform() {
    this.state.transformed = !this.state.transformed;
    this.applyTransformVisuals();
    if (this.state.transformed) {
      this.sound.transform();
      if (this.state.settings.cameraEffects) this.screenShake = 0.45;
      this.onNotify('Bùng nổ 100% sức mạnh! Hào quang 3D kích hoạt (+65% sát thương).');
      const q = this.state.quests.find((x) => x.id === 'q_side_auto');
      if (q && !q.done) { q.progress = 1; q.done = true; }
    } else {
      this.onNotify('Đã thu hồi hào quang biến hình.');
    }
    this.onStateChange();
  }

  public triggerDash() {
    if (this.dashTimer > 0) return;
    this.dashTimer = 0.22;
    this.dashDir.set(Math.sin(this.playerYaw), 0, Math.cos(this.playerYaw));
    this.sound.dash();
    this.spawnDamage(this.playerX, this.playerY + 2.4, this.playerZ, 'LƯỚT!', '#e2e8f0', false);
  }

  private getNearestMob(maxDist: number): MobEntity | null {
    let best: MobEntity | null = null;
    let bestD = maxDist;
    for (const m of this.mobs) {
      if (m.hp <= 0) continue;
      const d = Math.hypot(m.x - this.playerX, m.z - this.playerZ);
      if (d < bestD) { bestD = d; best = m; }
    }
    return best;
  }

  private castProjectile(name: string, color: string, kiCost: number, mult: number, radius: number, speed = 30) {
    if (this.state.ki < kiCost) {
      this.onNotify('Không đủ Ki! Giữ R để gồng Ki.');
      return;
    }
    this.state.ki = Math.max(0, this.state.ki - kiCost);

    const target = this.state.settings.autoAim ? this.getNearestMob(32) : null;
    let dx = Math.sin(this.playerYaw);
    let dz = Math.cos(this.playerYaw);
    if (target) {
      const len = Math.hypot(target.x - this.playerX, target.z - this.playerZ) || 1;
      dx = (target.x - this.playerX) / len;
      dz = (target.z - this.playerZ) / len;
      this.playerYaw = Math.atan2(dx, dz);
      this.targetedMobId = target.id;
    }

    const geo = name === 'Kienzan'
      ? new THREE.CylinderGeometry(radius * 1.4, radius * 1.4, 0.14, 16)
      : new THREE.SphereGeometry(radius, 12, 10);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color }));
    mesh.position.set(this.playerX + dx * 1.2, this.playerY + 1.85, this.playerZ + dz * 1.2);
    this.scene.add(mesh);

    const baseDmg = (this.state.stats.kiPow * 0.45 + this.state.stats.str * 0.25) * mult;
    const finalDmg = Math.round(baseDmg * (this.state.transformed ? 1.65 : 1) * (this.state.fused ? 1.35 : 1));
    this.projectiles.push({
      mesh,
      vx: dx * speed,
      vy: 0,
      vz: dz * speed,
      life: 1.8,
      dmg: finalDmg,
      radius: radius + 0.9,
      color,
    });
    this.sound.kiBlast();
    this.onStateChange();
  }

  public meleeAttack(mult = 1.0) {
    if (this.attackCd > 0) return;
    this.attackCd = 0.28;
    this.comboStep = (this.comboStep + 1) % 3;
    this.sound.melee();

    const target = this.getNearestMob(6.8);
    if (target) {
      const dx = target.x - this.playerX;
      const dz = target.z - this.playerZ;
      this.playerYaw = Math.atan2(dx, dz);
      this.targetedMobId = target.id;
      const isFinisher = this.comboStep === 0;
      const isCrit = isFinisher || Math.random() < 0.18;
      const dmg = Math.round(
        (this.state.stats.str * 0.8 + 85) * mult * (isFinisher ? 1.45 : 1) * (this.state.transformed ? 1.65 : 1)
      );
      this.damageMob(target, dmg, isCrit, '#fde047');
    } else {
      this.spawnDamage(this.playerX, this.playerY + 2.8, this.playerZ, `COMBO ${this.comboStep + 1}`, '#94a3b8', false);
    }
  }

  private damageMob(mob: MobEntity, dmg: number, isCrit: boolean, color: string) {
    mob.hp = Math.max(0, mob.hp - dmg);
    mob.hitFlash = 0.18;
    if (isCrit && this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 0.22);
    this.spawnDamage(mob.x, mob.isBoss ? 4.4 : 2.6, mob.z, isCrit ? `${dmg}!` : `${dmg}`, isCrit ? '#fb923c' : color, isCrit);

    if (mob.hp <= 0) {
      mob.mesh.visible = false;
      mob.respawnTimer = mob.isBoss ? 14 : 6;
      const zeniGain = mob.isBoss ? 120000 : 12000;
      const powerGain = mob.isBoss ? 35000 : 4200;
      this.state.zeni += zeniGain;
      this.state.power += powerGain;
      this.state.scouterPower += mob.isBoss ? 120 : 18;
      if (mob.isBoss) {
        this.state.discipleShardsHeld += 5;
        this.onNotify(`Hạ ${mob.name}! Nhận +${zeniGain.toLocaleString('vi-VN')} Zeni, +${powerGain.toLocaleString('vi-VN')} Sức mạnh & +5 Mảnh đệ tử!`, 'Thế giới');
        const qBoss = this.state.quests.find((q) => q.id === 'q_daily_contract');
        if (qBoss && !qBoss.done) { qBoss.progress = 1; qBoss.done = true; }
      } else {
        const q = this.state.quests.find((x) => x.id === 'q_hangrong');
        if (q && !q.done) {
          q.progress = Math.min(q.target, q.progress + 1);
          if (q.progress >= q.target) {
            q.done = true;
            this.onNotify(`Hoàn thành nhiệm vụ: ${q.title}!`, 'Hệ thống');
          }
        }
      }
      this.onStateChange();
    }
  }

  private spawnDamage(wx: number, wy: number, wz: number, text: string, color: string, isCrit: boolean) {
    this.floatingDamages.push({
      id: this.nextDmgId++,
      text,
      color,
      life: 0.95,
      isCrit,
      wx: wx + (Math.random() - 0.5) * 0.8,
      wy,
      wz: wz + (Math.random() - 0.5) * 0.8,
      x: 0,
      y: 0,
    });
  }

  private bindEvents(canvas: HTMLCanvasElement) {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);

    canvas.addEventListener('mousedown', (e) => {
      if (e.button === 2 || e.button === 1) {
        this.draggingCam = true;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
      } else if (e.button === 0 && !this.state.activePanel) {
        this.meleeAttack();
      }
    });
    window.addEventListener('mouseup', () => { this.draggingCam = false; });
    window.addEventListener('mousemove', (e) => {
      if (!this.draggingCam) return;
      const dx = e.clientX - this.lastMouseX;
      const dy = e.clientY - this.lastMouseY;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      this.camYaw -= dx * 0.0065;
      this.camPitch = Math.max(0.12, Math.min(1.08, this.camPitch + dy * 0.0055));
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('wheel', (e) => {
      this.camDistance = Math.max(6.5, Math.min(28, this.camDistance + e.deltaY * 0.012));
    }, { passive: true });
  }

  private handleResize = () => {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const code = e.code;
    this.keys.add(code);

    if (code === 'ShiftLeft' || code === 'ShiftRight') this.triggerDash();
    if (code === 'KeyE') this.meleeAttack();
    if (code === 'KeyF') this.toggleFly();
    if (code === 'Digit1') this.triggerSkill(0);
    if (code === 'Digit2') this.triggerSkill(1);
    if (code === 'Digit3') this.triggerSkill(2);
    if (code === 'Digit4') this.triggerSkill(3);
    if (code === 'Digit5') this.triggerSkill(4);
    if (code === 'Digit6') this.triggerSkill(5);
    if (code === 'Digit7') this.triggerSkill(6);
    if (code === 'Digit8') this.triggerSkill(7);
    if (code === 'Digit9') this.triggerSkill(8);
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private loop = () => {
    if (!this.running) return;
    this.rafId = requestAnimationFrame(this.loop);

    const now = performance.now();
    const dt = Math.min(0.05, (now - this.lastFrameTime) / 1000);
    this.lastFrameTime = now;
    this.animTime += dt;

    // FPS tracking
    this.fpsAccum += dt;
    this.fpsFrames++;
    if (this.fpsAccum >= 0.4) {
      this.currentFps = Math.round(this.fpsFrames / this.fpsAccum);
      this.fpsAccum = 0;
      this.fpsFrames = 0;
    }

    this.updatePlayer(dt);
    this.updateDisciple(dt);
    this.updateMobs(dt);
    this.updateProjectiles(dt);
    this.updateDragonBalls(dt);
    this.updateCamera(dt);

    // Torch flicker
    for (let i = 0; i < this.torchLights.length; i++) {
      this.torchLights[i].intensity = 2.6 + Math.sin(this.animTime * 9 + i * 2.1) * 0.45;
    }

    this.renderer.render(this.scene, this.camera);
    this.pushHudProjections(dt);
  };

  private updatePlayer(dt: number) {
    if (this.attackCd > 0) this.attackCd -= dt;
    if (this.autoFarmAttackCd > 0) this.autoFarmAttackCd -= dt;

    const guarding = this.keys.has('KeyQ') && !this.state.activePanel;
    const charging = this.keys.has('KeyR') && !this.state.activePanel;
    this.state.guarding = guarding;
    this.state.charging = charging;

    if (charging) {
      this.state.ki = Math.min(this.state.maxKi, this.state.ki + 85 * dt);
      this.chargeSfxTimer -= dt;
      if (this.chargeSfxTimer <= 0) {
        this.sound.chargeTick();
        this.chargeSfxTimer = 0.22;
      }
    } else if (this.state.ki < this.state.maxKi) {
      this.state.ki = Math.min(this.state.maxKi, this.state.ki + 8 * dt);
    }

    let moveX = 0;
    let moveZ = 0;
    if (!this.state.activePanel && !charging) {
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveZ += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveZ -= 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveX -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveX += 1;
    }

    // Auto Farm AI
    if (this.state.autoFarm && moveX === 0 && moveZ === 0 && !charging) {
      const target = this.getNearestMob(this.state.autoFarmRadius);
      if (target) {
        const dx = target.x - this.playerX;
        const dz = target.z - this.playerZ;
        const d = Math.hypot(dx, dz);
        if (d > 4.2) {
          this.playerYaw = Math.atan2(dx, dz);
          this.playerX += (dx / d) * 10.5 * dt;
          this.playerZ += (dz / d) * 10.5 * dt;
        } else if (this.autoFarmAttackCd <= 0) {
          if (this.state.ki >= 24 && Math.random() < 0.45) this.castProjectile('Đạn Ki', '#38bdf8', 14, 1.15, 0.45);
          else this.meleeAttack();
          this.autoFarmAttackCd = 0.55;
        }
      }
    }

    const moving = moveX !== 0 || moveZ !== 0;
    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      this.playerX += this.dashDir.x * 28 * dt;
      this.playerZ += this.dashDir.z * 28 * dt;
    } else if (moving) {
      const fwdX = Math.sin(this.camYaw);
      const fwdZ = Math.cos(this.camYaw);
      const rightX = -Math.cos(this.camYaw);
      const rightZ = Math.sin(this.camYaw);
      const dirX = fwdX * moveZ + rightX * moveX;
      const dirZ = fwdZ * moveZ + rightZ * moveX;
      const len = Math.hypot(dirX, dirZ) || 1;
      const speed = this.state.flying ? 16.5 : 10.5;
      this.playerX += (dirX / len) * speed * dt;
      this.playerZ += (dirZ / len) * speed * dt;
      this.playerYaw = Math.atan2(dirX / len, dirZ / len);
    }

    // Bounds
    this.playerX = Math.max(-52, Math.min(52, this.playerX));
    this.playerZ = Math.max(-6, Math.min(52, this.playerZ));

    // Vertical flight / gravity
    if (this.state.flying) {
      if (this.keys.has('Space')) this.playerY += 11 * dt;
      if (this.keys.has('ControlLeft') || this.keys.has('KeyC')) this.playerY -= 11 * dt;
      this.playerY = Math.max(0.6, Math.min(26, this.playerY));
    } else {
      if (this.keys.has('Space') && this.playerY <= 0.01 && !this.state.activePanel) {
        this.playerVelY = 9.5;
      }
      if (this.playerY > 0 || this.playerVelY > 0) {
        this.playerVelY -= 24 * dt;
        this.playerY = Math.max(0, this.playerY + this.playerVelY * dt);
        if (this.playerY === 0) this.playerVelY = 0;
      }
    }

    // Apply transform & animation
    this.playerRig.root.position.set(this.playerX, this.playerY, this.playerZ);
    if (this.playerRig.spriteMesh) {
      // 8-direction billboard sprite mode (Earth / Teen Gohan)
      this.playerRig.root.rotation.y = 0;
      const bob = moving && !this.state.flying ? Math.abs(Math.sin(this.animTime * 11)) * 0.16 : Math.sin(this.animTime * 2.5) * 0.04;
      this.playerRig.bodyGroup.position.y = bob + (this.attackCd > 0.08 ? 0.08 : 0);
      this.playerRig.bodyGroup.rotation.x = 0;
      updateSprite8DirFacing(this.playerRig, this.playerYaw, this.camera.position, this.playerRig.root.position);
    } else {
      this.playerRig.root.rotation.y = this.playerYaw;
      this.playerRig.bodyGroup.position.y = 0;
      this.playerRig.bodyGroup.rotation.x = this.state.flying && moving ? 0.35 : 0;
      const swing = moving && !this.state.flying ? Math.sin(this.animTime * 11) * 0.65 : Math.sin(this.animTime * 2.5) * 0.06;
      this.playerRig.leftArm.rotation.x = this.attackCd > 0.08 ? -1.4 : guarding ? -1.1 : -swing;
      this.playerRig.rightArm.rotation.x = this.attackCd > 0.08 ? -1.75 : guarding ? -1.1 : swing;
      this.playerRig.leftLeg.rotation.x = this.state.flying ? 0.25 : swing;
      this.playerRig.rightLeg.rotation.x = this.state.flying ? -0.15 : -swing;
      if (this.playerRig.tail) {
        this.playerRig.tail.rotation.y = Math.sin(this.animTime * 4) * 0.22;
      }
    }

    this.playerRig.guardMesh.visible = guarding;
    const showAura = charging || this.state.transformed || this.state.fused;
    this.playerRig.auraGroup.visible = showAura;
    if (showAura) {
      const pulse = 1 + Math.sin(this.animTime * 18) * 0.08;
      this.playerRig.auraGroup.scale.set(pulse, pulse, pulse);
      this.playerRig.auraGroup.rotation.y += dt * 4.5;
    }

    this.autoSaveTimer += dt;
    if (this.autoSaveTimer > 0.5) {
      this.autoSaveTimer = 0;
      this.onStateChange();
    }
  }

  private updateDisciple(dt: number) {
    if (this.discipleAttackCd > 0) this.discipleAttackCd -= dt;
    const mode = this.state.discipleMode;
    this.discipleRig.root.visible = !this.state.fused && mode !== 'home';
    if (!this.discipleRig.root.visible) return;

    let goalX = this.playerX - Math.cos(this.playerYaw) * 2.8;
    let goalZ = this.playerZ + Math.sin(this.playerYaw) * 2.8;

    const target = mode === 'attack' ? this.getNearestMob(18) : mode === 'protect' ? this.getNearestMob(8) : null;
    if (target) {
      const dx = target.x - this.discipleX;
      const dz = target.z - this.discipleZ;
      const d = Math.hypot(dx, dz);
      if (d > 7.5) {
        goalX = target.x - (dx / d) * 6.5;
        goalZ = target.z - (dz / d) * 6.5;
      } else {
        goalX = this.discipleX;
        goalZ = this.discipleZ;
      }
      if (d < 13 && this.discipleAttackCd <= 0) {
        this.discipleAttackCd = 2.6;
        const len = Math.max(0.1, d);
        const disk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.65, 0.65, 0.1, 14),
          new THREE.MeshBasicMaterial({ color: 0xfacc15 })
        );
        disk.position.set(this.discipleX, 1.4, this.discipleZ);
        this.scene.add(disk);
        this.projectiles.push({
          mesh: disk,
          vx: (dx / len) * 22,
          vy: 0,
          vz: (dz / len) * 22,
          life: 1.4,
          dmg: 140,
          fromDisciple: true,
          radius: 1.2,
          color: '#facc15',
        });
      }
    }

    const vx = goalX - this.discipleX;
    const vz = goalZ - this.discipleZ;
    const dist = Math.hypot(vx, vz);
    if (dist > 0.35) {
      this.discipleX += (vx / dist) * Math.min(dist, 9.5 * dt);
      this.discipleZ += (vz / dist) * Math.min(dist, 9.5 * dt);
      this.discipleRig.root.rotation.y = Math.atan2(vx, vz);
    }
    this.discipleY += (this.playerY - this.discipleY) * 6 * dt;
    this.discipleRig.root.position.set(this.discipleX, this.discipleY, this.discipleZ);
  }

  private updateMobs(dt: number) {
    for (const m of this.mobs) {
      if (m.hp <= 0) {
        m.respawnTimer -= dt;
        if (m.respawnTimer <= 0) {
          m.hp = m.maxHp;
          m.x = m.homeX;
          m.z = m.homeZ;
          m.mesh.visible = true;
          m.mesh.position.set(m.x, 0, m.z);
        }
        continue;
      }
      if (m.hitFlash > 0) {
        m.hitFlash -= dt;
        m.bodyMat.emissive.setHex(m.hitFlash > 0 ? 0xffffff : 0x000000);
        m.bodyMat.emissiveIntensity = m.hitFlash > 0 ? 0.55 : 0;
      }
      const dx = this.playerX - m.x;
      const dz = this.playerZ - m.z;
      const d = Math.hypot(dx, dz);
      if (d < 10.5 && d > 2.2) {
        m.x += (dx / d) * m.speed * dt;
        m.z += (dz / d) * m.speed * dt;
        m.mesh.rotation.y = Math.atan2(dx, dz);
      } else {
        m.x += Math.sin(this.animTime + m.homeX) * 0.45 * dt;
      }
      m.mesh.position.set(m.x, Math.sin(this.animTime * 2 + m.homeZ) * 0.08, m.z);

      m.attackCd -= dt;
      if (d < 2.6 && m.attackCd <= 0 && !this.state.flying) {
        m.attackCd = m.isBoss ? 1.8 : 2.3;
        const raw = m.isBoss ? 48 : 18;
        const dmg = this.state.guarding ? Math.round(raw * 0.25) : raw;
        this.state.hp = Math.max(10, this.state.hp - dmg);
        this.spawnDamage(this.playerX, this.playerY + 2.8, this.playerZ, this.state.guarding ? `ĐỠ -${dmg}` : `-${dmg}`, this.state.guarding ? '#38bdf8' : '#f87171', false);
      }
    }
  }

  private updateProjectiles(dt: number) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.y += dt * 16;

      let hit = false;
      for (const m of this.mobs) {
        if (m.hp <= 0) continue;
        if (Math.hypot(m.x - p.mesh.position.x, m.z - p.mesh.position.z) < p.radius + (m.isBoss ? 1.4 : 0.7)) {
          this.damageMob(m, p.dmg, !p.fromDisciple && Math.random() < 0.22, p.color);
          hit = true;
          break;
        }
      }
      if (hit || p.life <= 0) {
        this.scene.remove(p.mesh);
        this.projectiles.splice(i, 1);
      }
    }
  }

  private updateDragonBalls(dt: number) {
    for (let i = this.ballMeshes.length - 1; i >= 0; i--) {
      const bm = this.ballMeshes[i];
      bm.group.children[0].position.y = 0.95 + Math.sin(this.animTime * 3 + bm.star) * 0.22;
      const d = Math.hypot(bm.group.position.x - this.playerX, bm.group.position.z - this.playerZ);
      if (d < 2.2) {
        const b = this.state.dragonBalls.find((x) => x.star === bm.star);
        if (b) {
          b.collected = true;
          this.sound.pickup();
          this.onNotify(`Đã nhặt Ngọc Rồng Sao Đen ${b.star} sao (${b.name})!`, 'Thế giới');
          const q = this.state.quests.find((x) => x.id === 'q_db');
          if (q && !q.done) { q.progress = 1; q.done = true; }
          this.scene.remove(bm.group);
          this.ballMeshes.splice(i, 1);
          this.onStateChange();
        }
      }
    }
  }

  private updateCamera(dt: number) {
    let shakeX = 0;
    let shakeY = 0;
    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt * 1.8);
      shakeX = (Math.random() - 0.5) * this.screenShake;
      shakeY = (Math.random() - 0.5) * this.screenShake;
    }
    const targetX = this.playerX - Math.sin(this.camYaw) * Math.cos(this.camPitch) * this.camDistance;
    const targetY = this.playerY + 2.4 + Math.sin(this.camPitch) * this.camDistance;
    const targetZ = this.playerZ - Math.cos(this.camYaw) * Math.cos(this.camPitch) * this.camDistance;

    this.camera.position.lerp(new THREE.Vector3(targetX + shakeX, Math.max(2.2, targetY + shakeY), targetZ), 0.14);
    this.camera.lookAt(this.playerX, this.playerY + 2.1, this.playerZ);
  }

  private project(wx: number, wy: number, wz: number): { x: number; y: number; visible: boolean } {
    const v = new THREE.Vector3(wx, wy, wz).project(this.camera);
    return {
      x: (v.x * 0.5 + 0.5) * window.innerWidth,
      y: (-v.y * 0.5 + 0.5) * window.innerHeight,
      visible: v.z < 1 && v.x >= -1.2 && v.x <= 1.2 && v.y >= -1.2 && v.y <= 1.2,
    };
  }

  private pushHudProjections(dt: number) {
    const mobsHud: MobHudProjection[] = this.mobs
      .filter((m) => m.hp > 0)
      .map((m) => {
        const p = this.project(m.x, m.isBoss ? 5.6 : 3.0, m.z);
        return {
          id: m.id,
          name: m.name,
          hp: m.hp,
          maxHp: m.maxHp,
          x: p.x,
          y: p.y,
          visible: p.visible,
          isBoss: m.isBoss,
          targeted: m.id === this.targetedMobId,
        };
      });

    for (let i = this.floatingDamages.length - 1; i >= 0; i--) {
      const fd = this.floatingDamages[i];
      fd.life -= dt;
      fd.wy += dt * 1.9;
      const p = this.project(fd.wx, fd.wy, fd.wz);
      fd.x = p.x;
      fd.y = p.y;
      if (fd.life <= 0) this.floatingDamages.splice(i, 1);
    }

    const minimap: MinimapSnapshot = {
      playerX: this.playerX,
      playerZ: this.playerZ,
      playerYaw: this.playerYaw,
      mobs: this.mobs.filter((m) => m.hp > 0).map((m) => ({ x: m.x, z: m.z, isBoss: m.isBoss })),
      balls: this.state.dragonBalls.filter((b) => !b.collected && Math.hypot(b.x, b.z) <= 45).map((b) => ({ x: b.x, z: b.z, star: b.star })),
      disciple: this.discipleRig.root.visible ? { x: this.discipleX, z: this.discipleZ } : null,
      caveX: 0,
      caveZ: -10.5,
      fps: this.currentFps,
    };

    this.onHudSync(mobsHud, this.floatingDamages, minimap);
  }

  public dispose() {
    this.running = false;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.renderer.dispose();
  }
}

/** Rotatable 3D character preview rendered inside the Inventory (I) & Disciple tabs */
export class CharacterPreview3D {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
  private rig: CharacterRig;
  private raf = 0;
  private yaw = 0.25;
  private dragging = false;
  private lastX = 0;
  private alive = true;

  constructor(canvas: HTMLCanvasElement, raceId: RaceId, isDisciple = false) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.renderer.setSize(canvas.width || 220, canvas.height || 260, false);
    this.camera.aspect = (canvas.width || 220) / (canvas.height || 260);
    this.camera.position.set(0, 2.0, 5.8);
    this.camera.lookAt(0, 1.55, 0);
    this.camera.updateProjectionMatrix();

    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.1));
    const dl = new THREE.DirectionalLight(0xfff1c1, 1.2);
    dl.position.set(3, 5, 4);
    this.scene.add(dl);

    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.35, 0.28, 12),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.3 })
    );
    pedestal.position.y = -0.14;
    this.scene.add(pedestal);

    this.rig = buildStylizedCharacter(createToonGradient(), raceId, isDisciple);
    this.scene.add(this.rig.root);

    canvas.addEventListener('mousedown', (e) => {
      this.dragging = true;
      this.lastX = e.clientX;
    });
    window.addEventListener('mouseup', () => { this.dragging = false; });
    window.addEventListener('mousemove', (e) => {
      if (!this.dragging) return;
      this.yaw += (e.clientX - this.lastX) * 0.015;
      this.lastX = e.clientX;
    });

    const tick = () => {
      if (!this.alive) return;
      this.raf = requestAnimationFrame(tick);
      if (!this.dragging) this.yaw += 0.012;
      if (this.rig.spriteMesh) {
        this.rig.root.rotation.y = 0;
        updateSprite8DirFacing(this.rig, this.yaw, this.camera.position, this.rig.root.position);
      } else {
        this.rig.root.rotation.y = this.yaw;
      }
      this.renderer.render(this.scene, this.camera);
    };
    tick();
  }

  public dispose() {
    this.alive = false;
    cancelAnimationFrame(this.raf);
    this.renderer.dispose();
  }
}

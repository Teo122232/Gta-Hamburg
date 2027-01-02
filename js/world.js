import * as THREE from 'three';
import { seededRandom } from './materials.js';
import { createFerry, createContainerShip } from './vehicles.js';
import { createAppenFireStation } from './firestation-appen.js';

function add(scene, geometry, material, x, y, z, cast = true) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

function makeLandmarkLabel(scene, text, x, z) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(12,24,31,.84)';
  ctx.fillRect(0, 0, 512, 96);
  ctx.strokeStyle = '#b7d0cf';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 504, 88);
  ctx.fillStyle = '#f1f5ef';
  ctx.font = 'bold 42px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 48);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.9), material);
  sign.position.set(x, 8, z);
  sign.rotation.y = Math.PI;
  scene.add(sign);
}

function buildElphi(scene, m) {
  const group = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0x967c68, roughness: .82 });
  add(group, new THREE.BoxGeometry(86, 22, 38), stone, 0, 11, 0);
  add(group, new THREE.BoxGeometry(90, 2, 42), m.darkMetal, 0, 22, 0, false);
  const shape = new THREE.Shape();
  shape.moveTo(-44, 0);
  shape.lineTo(44, 0);
  shape.lineTo(44, 18);
  shape.quadraticCurveTo(30, 30, 17, 22);
  shape.quadraticCurveTo(5, 16, -9, 23);
  shape.quadraticCurveTo(-28, 33, -44, 20);
  shape.closePath();
  const glassGeo = new THREE.ExtrudeGeometry(shape, { depth: 34, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: .45, bevelThickness: .35 });
  const glass = new THREE.Mesh(glassGeo, new THREE.MeshPhysicalMaterial({ color: 0x89aeb5, roughness: .15, metalness: .3, transmission: .1, clearcoat: 1, clearcoatRoughness: .04, transparent: true, opacity: .9 }));
  glass.position.set(0, 23, -17);
  glass.castShadow = true;
  glass.receiveShadow = true;
  group.add(glass);
  const finMat = new THREE.MeshStandardMaterial({ color: 0x47616a, roughness: .3, metalness: .7 });
  for (let x = -39; x <= 39; x += 3.2) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(.12, 21, .12), finMat);
    fin.position.set(x, 33, 0);
    group.add(fin);
  }
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-44, 43, -17), new THREE.Vector3(-30, 50, -17),
    new THREE.Vector3(-14, 46, -17), new THREE.Vector3(2, 43, -17),
    new THREE.Vector3(18, 46, -17), new THREE.Vector3(32, 54, -17),
    new THREE.Vector3(44, 42, -17)
  ]);
  const roofLine = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, .22, 8, false), new THREE.MeshStandardMaterial({ color: 0xd8e3df, metalness: .6, roughness: .3 }));
  group.add(roofLine);
  group.position.set(145, 0, 35);
  scene.add(group);
  makeLandmarkLabel(scene, 'ELBPHILHARMONIE', 145, 62);
  return group;
}

function buildMichel(scene, m) {
  const group = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0xc6b79f, roughness: .86 });
  const copper = new THREE.MeshStandardMaterial({ color: 0x536e65, roughness: .42, metalness: .62 });
  add(group, new THREE.BoxGeometry(28, 17, 28), stone, 0, 8.5, 0);
  add(group, new THREE.BoxGeometry(18, 57, 18), stone, 0, 45, 0);
  add(group, new THREE.CylinderGeometry(8, 10, 25, 12), stone, 0, 86, 0);
  add(group, new THREE.CylinderGeometry(7.5, 8.8, 13, 16), copper, 0, 105, 0);
  const dome = add(group, new THREE.SphereGeometry(7.4, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), copper, 0, 112, 0);
  dome.scale.y = .8;
  add(group, new THREE.CylinderGeometry(.42, .65, 17, 12), copper, 0, 125, 0);
  add(group, new THREE.ConeGeometry(.7, 5, 12), copper, 0, 136, 0);
  for (const side of [-1, 1]) {
    const clock = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), new THREE.MeshStandardMaterial({ color: 0xe7ddc5, roughness: .65 }));
    clock.position.set(side * 9.18, 91, 0);
    clock.rotation.y = side * Math.PI / 2;
    group.add(clock);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(.12, 2.2, .08), m.darkMetal);
    hand.position.set(side * 9.25, 91.3, 0);
    group.add(hand);
  }
  for (let y = 27; y < 72; y += 9) {
    for (const x of [-6, 6]) add(group, new THREE.BoxGeometry(2.5, 4.4, .18), m.darkGlass, x, y, -9.15, false);
  }
  group.position.set(-135, 0, -30);
  scene.add(group);
  makeLandmarkLabel(scene, 'MICHAELISKIRCHE', -135, -9);
  return group;
}

function buildTelevisionTower(scene, m) {
  const group = new THREE.Group();
  const concrete = new THREE.MeshStandardMaterial({ color: 0xaaa99e, roughness: .7 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x8e9b9b, roughness: .35, metalness: .72 });
  add(group, new THREE.CylinderGeometry(3.8, 6.1, 106, 32), concrete, 0, 53, 0);
  add(group, new THREE.CylinderGeometry(5.5, 5.5, 4, 32), steel, 0, 79, 0);
  add(group, new THREE.CylinderGeometry(14.5, 14.5, 7.5, 48), steel, 0, 94, 0);
  add(group, new THREE.CylinderGeometry(13.5, 13.5, 2.2, 48), m.darkGlass, 0, 98.8, 0);
  add(group, new THREE.CylinderGeometry(9, 13, 4.5, 40), concrete, 0, 100, 0);
  add(group, new THREE.CylinderGeometry(4.2, 4.2, 32, 28), steel, 0, 118, 0);
  add(group, new THREE.ConeGeometry(1.3, 17, 16), steel, 0, 142, 0);
  group.position.set(-5, 0, -245);
  scene.add(group);
  makeLandmarkLabel(scene, 'FERNSEHTURM', -5, -224);
  return group;
}

function buildRathaus(scene, m) {
  const group = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0xb9a98c, roughness: .84 });
  const roof = new THREE.MeshStandardMaterial({ color: 0x303f40, roughness: .72, metalness: .22 });
  add(group, new THREE.BoxGeometry(78, 24, 46), stone, 0, 12, 0);
  add(group, new THREE.BoxGeometry(81, 2, 49), roof, 0, 25, 0);
  for (let side = -1; side <= 1; side += 2) {
    for (let x = -31; x <= 31; x += 10) {
      add(group, new THREE.BoxGeometry(2.7, 10, .28), m.darkGlass, x, 14, side * 23.2, false);
      add(group, new THREE.BoxGeometry(.18, 10.5, .35), stone, x - 1.55, 14, side * 23, false);
      add(group, new THREE.BoxGeometry(.18, 10.5, .35), stone, x + 1.55, 14, side * 23, false);
    }
  }
  add(group, new THREE.BoxGeometry(14, 36, 14), stone, 0, 42, 0);
  add(group, new THREE.ConeGeometry(10, 17, 4), roof, 0, 68, 0).rotation.y = Math.PI / 4;
  add(group, new THREE.CylinderGeometry(1.2, 1.2, 11, 12), roof, 0, 81, 0);
  add(group, new THREE.ConeGeometry(1.6, 7, 12), roof, 0, 90, 0);
  for (let i = 0; i < 7; i++) {
    const column = new THREE.Mesh(new THREE.CylinderGeometry(.48, .55, 13, 12), stone);
    column.position.set(-24 + i * 8, 15, -23.5);
    group.add(column);
  }
  group.position.set(72, 0, -112);
  scene.add(group);
  makeLandmarkLabel(scene, 'HAMBURGER RATHAUS', 72, -82);
  return group;
}

function addLamp(scene, materials, x, z) {
  const pole = new THREE.Group();
  const dark = materials.darkMetal;
  add(pole, new THREE.CylinderGeometry(.09, .14, 6.2, 10), dark, 0, 3.1, 0, false);
  add(pole, new THREE.BoxGeometry(1.3, .11, .13), dark, .55, 6.0, 0, false);
  const head = add(pole, new THREE.BoxGeometry(.55, .18, .34), materials.lamp, 1.05, 5.9, 0, false);
  pole.position.set(x, 0, z);
  scene.add(pole);
}

function addTrees(scene, materials) {
  const random = seededRandom(9117);
  const trunkGeo = new THREE.CylinderGeometry(.18, .28, 3.5, 8);
  const leafGeo = new THREE.SphereGeometry(1.65, 12, 10);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x584638, roughness: .94 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x38564b, roughness: .9 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, 140);
  const leaves = new THREE.InstancedMesh(leafGeo, leafMat, 140);
  const dummy = new THREE.Object3D();
  let count = 0;
  for (let i = 0; i < 140; i++) {
    const x = -230 + random() * 460;
    const z = -230 + random() * 410;
    if (Math.abs((x + 240) % 60 - 30) < 6 || Math.abs((z + 250) % 60 - 30) < 7) continue;
    dummy.position.set(x, 1.75, z);
    dummy.rotation.y = random() * Math.PI;
    dummy.scale.setScalar(.8 + random() * .55);
    dummy.updateMatrix();
    trunks.setMatrixAt(count, dummy.matrix);
    dummy.position.set(x, 5 + random() * .25, z);
    dummy.scale.set(.85 + random() * .5, 1 + random() * .6, .85 + random() * .5);
    dummy.updateMatrix();
    leaves.setMatrixAt(count, dummy.matrix);
    count++;
  }
  trunks.count = count;
  leaves.count = count;
  trunks.castShadow = true;
  leaves.castShadow = true;
  scene.add(trunks, leaves);
}

function buildRoads(scene, m) {
  const roadXs = [-240, -180, -120, -60, 0, 60, 120, 180, 240];
  const roadZs = [-250, -190, -130, -70, -10, 50, 110, 170, 230];
  const lineMat = new THREE.MeshStandardMaterial({ color: 0xe3dfd1, roughness: .84 });
  const yellow = new THREE.MeshStandardMaterial({ color: 0xd2a83c, roughness: .78 });
  for (const x of roadXs) {
    add(scene, new THREE.BoxGeometry(14, .14, 520), m.asphalt, x, .07, -10, false);
    add(scene, new THREE.BoxGeometry(3.2, .2, 520), m.concrete, x - 8.6, .1, -10, false);
    add(scene, new THREE.BoxGeometry(3.2, .2, 520), m.concrete, x + 8.6, .1, -10, false);
  }
  for (const z of roadZs) {
    add(scene, new THREE.BoxGeometry(520, .14, 14), m.asphalt, 0, .08, z, false);
    add(scene, new THREE.BoxGeometry(520, .2, 3.2), m.concrete, 0, .1, z - 8.6, false);
    add(scene, new THREE.BoxGeometry(520, .2, 3.2), m.concrete, 0, .1, z + 8.6, false);
  }

  const verticalCount = roadXs.length * 27;
  const verticalMarks = new THREE.InstancedMesh(new THREE.BoxGeometry(.16, .025, 7), lineMat, verticalCount);
  const horizontalCount = roadZs.length * 28;
  const horizontalMarks = new THREE.InstancedMesh(new THREE.BoxGeometry(7, .025, .16), lineMat, horizontalCount);
  const yellowMarks = new THREE.InstancedMesh(new THREE.BoxGeometry(520, .028, .16), yellow, roadZs.length);
  const dummy = new THREE.Object3D();
  let index = 0;
  for (const x of roadXs) {
    for (let z = -252; z < 230; z += 18) {
      dummy.position.set(x - 3.4, .16, z);
      dummy.updateMatrix();
      verticalMarks.setMatrixAt(index++, dummy.matrix);
    }
  }
  index = 0;
  for (const z of roadZs) {
    for (let x = -252; x < 250; x += 18) {
      dummy.position.set(x, .16, z - 3.4);
      dummy.updateMatrix();
      horizontalMarks.setMatrixAt(index++, dummy.matrix);
    }
  }
  index = 0;
  for (const z of roadZs) {
    dummy.position.set(0, .16, z + 1.7);
    dummy.updateMatrix();
    yellowMarks.setMatrixAt(index++, dummy.matrix);
  }
  verticalMarks.instanceMatrix.needsUpdate = true;
  horizontalMarks.instanceMatrix.needsUpdate = true;
  yellowMarks.instanceMatrix.needsUpdate = true;
  verticalMarks.frustumCulled = false;
  horizontalMarks.frustumCulled = false;
  yellowMarks.frustumCulled = false;
  scene.add(verticalMarks, horizontalMarks, yellowMarks);
  return { roadXs, roadZs };
}
function buildBuildings(scene, m) {
  const random = seededRandom(30921);
  const facadeMaterials = [m.facade, m.brick];
  const bodyGeo = new THREE.BoxGeometry(1, 1, 1);
  const roofGeo = new THREE.BoxGeometry(1, 1, 1);
  const maxBuildings = 520;
  const bodies = [];
  const roofs = [];
  const bounds = [];
  for (let bx = -210; bx <= 210; bx += 60) {
    for (let bz = -220; bz <= 180; bz += 60) {
      const centreX = bx + 30;
      const centreZ = bz + 30;
      if ((centreX > 105 && centreZ > -5 && centreZ < 90) ||
          (centreX < -95 && centreZ > -65 && centreZ < 15) ||
          (Math.abs(centreX) < 65 && centreZ < -205)) continue;
      const number = 2 + Math.floor(random() * 3);
      for (let n = 0; n < number; n++) {
        const w = 11 + random() * 15;
        const d = 12 + random() * 17;
        const h = 12 + Math.pow(random(), .7) * 47;
        const x = centreX + (random() - .5) * 34;
        const z = centreZ + (random() - .5) * 34;
        const style = random() > .55 ? 0 : 1;
        bodies.push({ x, z, w, d, h, style });
        roofs.push({ x, z, w, d, h });
        bounds.push({ minX: x - w / 2 - 1.3, maxX: x + w / 2 + 1.3, minZ: z - d / 2 - 1.3, maxZ: z + d / 2 + 1.3 });
      }
    }
  }
  const byStyle = [0, 1].map((style) => bodies.filter((b) => b.style === style));
  for (let style = 0; style < 2; style++) {
    const list = byStyle[style];
    const inst = new THREE.InstancedMesh(bodyGeo, facadeMaterials[style], Math.min(maxBuildings, list.length));
    const dummy = new THREE.Object3D();
    for (let i = 0; i < Math.min(maxBuildings, list.length); i++) {
      const b = list[i];
      dummy.position.set(b.x, b.h / 2, b.z);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.rotation.y = (random() - .5) * .06;
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      const tint = style === 0 ? 0xffffff : 0xe7d8ce;
      inst.setColorAt(i, new THREE.Color(tint).multiplyScalar(.82 + random() * .3));
    }
    inst.castShadow = true;
    inst.receiveShadow = true;
    scene.add(inst);
  }
  const roofInst = new THREE.InstancedMesh(roofGeo, m.roof, roofs.length);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < roofs.length; i++) {
    const b = roofs[i];
    dummy.position.set(b.x, b.h + .18, b.z);
    dummy.scale.set(b.w * 1.02, .38, b.d * 1.02);
    dummy.updateMatrix();
    roofInst.setMatrixAt(i, dummy.matrix);
  }
  roofInst.castShadow = true;
  scene.add(roofInst);
  return bounds;
}

export function createCityWorld(scene, materials) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(720, 880), new THREE.MeshStandardMaterial({ color: 0x525b56, roughness: .96 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -.16, -15);
  ground.receiveShadow = true;
  scene.add(ground);

  const roads = buildRoads(scene, materials);
  const buildingBounds = buildBuildings(scene, materials);
  const fireStation = createAppenFireStation(scene, materials);
  buildingBounds.push(...fireStation.collisionBounds);

  const waterGeo = new THREE.PlaneGeometry(720, 220, 100, 40);
  waterGeo.rotateX(-Math.PI / 2);
  const elbe = new THREE.Mesh(waterGeo, materials.water);
  elbe.position.set(0, -.05, 360);
  elbe.receiveShadow = true;
  scene.add(elbe);

  const alsterGeo = new THREE.PlaneGeometry(180, 90, 40, 20);
  alsterGeo.rotateX(-Math.PI / 2);
  const alster = new THREE.Mesh(alsterGeo, materials.water);
  alster.position.set(115, -.04, -320);
  scene.add(alster);

  const quayMat = new THREE.MeshStandardMaterial({ color: 0x888a82, roughness: .89 });
  add(scene, new THREE.BoxGeometry(720, 2.4, 5), quayMat, 0, .15, 248);
  add(scene, new THREE.BoxGeometry(720, 2.4, 5), quayMat, 0, .15, 472);
  for (let x = -320; x < 330; x += 16) {
    add(scene, new THREE.BoxGeometry(1.2, 1.2, 1.2), materials.darkMetal, x, .9, 246, false);
  }

  buildElphi(scene, materials);
  buildMichel(scene, materials);
  buildTelevisionTower(scene, materials);
  buildRathaus(scene, materials);

  for (let x = -240; x <= 240; x += 30) {
    addLamp(scene, materials, x, 118);
    addLamp(scene, materials, x, -72);
  }
  addTrees(scene, materials);

  const ferry = createFerry(materials);
  ferry.position.set(-90, .15, 330);
  scene.add(ferry);
  const containerShip = createContainerShip(materials);
  containerShip.scale.setScalar(1.18);
  containerShip.position.set(110, .1, 390);
  containerShip.rotation.y = .28;
  scene.add(containerShip);

  const docks = [];
  for (const x of [-180, -30, 130, 260]) {
    const pier = add(scene, new THREE.BoxGeometry(18, .75, 38), quayMat, x, .1, 232);
    docks.push(pier);
    for (let z = 220; z <= 245; z += 12) {
      add(scene, new THREE.CylinderGeometry(.5, .7, 5, 10), materials.darkMetal, x - 7, -1.7, z, false);
      add(scene, new THREE.CylinderGeometry(.5, .7, 5, 10), materials.darkMetal, x + 7, -1.7, z, false);
    }
  }

  return {
    buildingBounds,
    fireStation,
    waterMeshes: [elbe, alster],
    ferry,
    containerShip,
    roads,
    spawn: new THREE.Vector3(-5, 0, 220),
    collides(x, z, radius = .5) {
      if (Math.abs(x) > 335 || z < -360 || z > 240) return true;
      for (let i = 0; i < buildingBounds.length; i++) {
        const b = buildingBounds[i];
        if (x + radius > b.minX && x - radius < b.maxX && z + radius > b.minZ && z - radius < b.maxZ) return true;
      }
      for (let i = 0; i < fireStation.doorCollisionBounds.length; i++) {
        const b = fireStation.doorCollisionBounds[i];
        if (x + radius > b.minX && x - radius < b.maxX && z + radius > b.minZ && z - radius < b.maxZ) return true;
      }
      return false;
    },
    updateWater(time) {
      for (const water of [elbe, alster]) {
        const position = water.geometry.attributes.position;
        for (let i = 0; i < position.count; i++) {
          const x = position.getX(i);
          const z = position.getZ(i);
          position.setY(i, Math.sin(x * .045 + time * .8) * .16 + Math.cos(z * .065 + time * 1.15) * .08);
        }
        position.needsUpdate = true;
        water.geometry.computeVertexNormals();
      }
      ferry.position.y = .15 + Math.sin(time * 1.3) * .12;
      ferry.rotation.z = Math.sin(time * .65) * .012;
      containerShip.position.y = .1 + Math.sin(time * .85 + 1) * .1;
    }
  };
}

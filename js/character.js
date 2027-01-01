import * as THREE from 'three';

function addMesh(parent, geometry, material, position, castShadow = true) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(position[0], position[1], position[2]);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function createHumanoid(materials, options = {}) {
  const root = new THREE.Group();
  const shirtColor = options.shirt || 0x253d4a;
  const pantsColor = options.pants || 0x263039;
  const skinColor = options.skin || 0xc99572;
  const jacket = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: .83 });
  const pants = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: .92 });
  const skin = new THREE.MeshStandardMaterial({ color: skinColor, roughness: .72 });
  const shoe = new THREE.MeshStandardMaterial({ color: 0x202326, roughness: .86 });
  const seam = new THREE.MeshStandardMaterial({ color: 0x9eaaa9, roughness: .7 });

  addMesh(root, new THREE.CapsuleGeometry(.265, .43, 6, 12), jacket, [0, 1.18, 0]);
  addMesh(root, new THREE.BoxGeometry(.48, .17, .29), pants, [0, .87, 0]);
  addMesh(root, new THREE.SphereGeometry(.19, 20, 16), skin, [0, 1.58, 0]);
  addMesh(root, new THREE.CapsuleGeometry(.065, .17, 4, 8), skin, [0, 1.36, -.02]);
  const hair = new THREE.MeshStandardMaterial({ color: options.hair || 0x322b29, roughness: .92 });
  addMesh(root, new THREE.SphereGeometry(.192, 18, 12, 0, Math.PI * 2, 0, Math.PI * .48), hair, [0, 1.65, 0]);
  addMesh(root, new THREE.BoxGeometry(.035, .12, .18), seam, [.14, 1.22, -.225], false);

  const armPivots = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * .32, 1.34, 0);
    root.add(pivot);
    addMesh(pivot, new THREE.CapsuleGeometry(.075, .34, 5, 10), jacket, [side * .035, -.23, 0]);
    const forearm = new THREE.Group();
    forearm.position.set(side * .025, -.43, 0);
    pivot.add(forearm);
    addMesh(forearm, new THREE.CapsuleGeometry(.062, .29, 5, 10), jacket, [side * .01, -.17, 0]);
    addMesh(forearm, new THREE.SphereGeometry(.065, 12, 10), skin, [side * .01, -.38, 0]);
    armPivots.push(pivot);
  }

  const legPivots = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * .14, .83, 0);
    root.add(pivot);
    addMesh(pivot, new THREE.CapsuleGeometry(.105, .34, 5, 10), pants, [0, -.22, 0]);
    const knee = new THREE.Group();
    knee.position.set(0, -.42, 0);
    pivot.add(knee);
    addMesh(knee, new THREE.CapsuleGeometry(.082, .32, 5, 10), pants, [0, -.18, 0]);
    addMesh(knee, new THREE.BoxGeometry(.19, .105, .32), shoe, [0, -.4, -.045]);
    legPivots.push(pivot);
  }

  addMesh(root, new THREE.BoxGeometry(.08, .04, .08), seam, [-.23, 1.35, -.01], false);
  root.userData.animate = (time, speed = 0, sprint = false) => {
    const amount = Math.min(1.35, Math.max(.08, speed / 5.2));
    const swing = Math.sin(time * (sprint ? 12 : 8.5)) * amount * (speed > .1 ? .62 : .035);
    legPivots[0].rotation.x = swing;
    legPivots[1].rotation.x = -swing;
    armPivots[0].rotation.x = -swing * .72;
    armPivots[1].rotation.x = swing * .72;
    root.position.y = speed > .1 ? Math.abs(Math.sin(time * 17)) * .035 * amount : 0;
  };
  root.userData.isHumanoid = true;
  root.traverse((object) => {
    if (object.isMesh) object.frustumCulled = true;
  });
  return root;
}

export function createPedestrian(materials, seed = 0) {
  const shirts = [0x52646b, 0x6a4b3b, 0x3c5960, 0x5d5d52, 0x343b50, 0x77736a];
  const pants = [0x29333b, 0x45413c, 0x3d4b52, 0x242a30];
  const shirt = shirts[seed % shirts.length];
  const trouser = pants[(seed * 3 + 1) % pants.length];
  const npc = createHumanoid(materials, { shirt, pants: trouser, skin: seed % 2 ? 0xb77f60 : 0xd1a07e, hair: seed % 3 ? 0x302a27 : 0x76604a });
  npc.scale.setScalar(.92 + (seed % 4) * .035);
  return npc;
}

export function animateHumanoid(actor, time, speed, sprint = false) {
  if (actor && actor.userData.animate) actor.userData.animate(time, speed, sprint);
}

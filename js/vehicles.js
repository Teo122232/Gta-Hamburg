import * as THREE from 'three';

function mesh(parent, geometry, material, x, y, z, cast = true) {
  const item = new THREE.Mesh(geometry, material);
  item.position.set(x, y, z);
  item.castShadow = cast;
  item.receiveShadow = true;
  parent.add(item);
  return item;
}

function createWheel(parent, x, z, materials) {
  const pivot = new THREE.Group();
  pivot.position.set(x, .42, z);
  parent.add(pivot);
  const tire = mesh(pivot, new THREE.CylinderGeometry(.39, .39, .25, 28, 1), materials.rubber, 0, 0, 0);
  tire.rotation.z = Math.PI / 2;
  const rim = mesh(pivot, new THREE.CylinderGeometry(.23, .23, .265, 24, 1), materials.metal, 0, 0, 0, false);
  rim.rotation.z = Math.PI / 2;
  const hub = mesh(pivot, new THREE.CylinderGeometry(.085, .085, .28, 16), materials.darkMetal, 0, 0, 0, false);
  hub.rotation.z = Math.PI / 2;
  for (let i = 0; i < 8; i++) {
    const spoke = mesh(pivot, new THREE.BoxGeometry(.035, .36, .035), materials.darkMetal, 0, 0, 0, false);
    spoke.rotation.x = (Math.PI / 4) * i;
  }
  return pivot;
}

export function createCar(materials, options = {}) {
  const group = new THREE.Group();
  const police = !!options.police;
  const bodyMat = options.color ? new THREE.MeshPhysicalMaterial({ color: options.color, roughness: .25, metalness: .42, clearcoat: 1, clearcoatRoughness: .08 }) : (police ? materials.whitePaint : new THREE.MeshPhysicalMaterial({ color: 0x354c56, roughness: .24, metalness: .55, clearcoat: 1 }));
  const dark = materials.darkMetal;
  mesh(group, new THREE.BoxGeometry(1.92, .48, 4.25), bodyMat, 0, .72, 0);
  mesh(group, new THREE.BoxGeometry(1.82, .22, 1.12), bodyMat, 0, 1.03, -1.42);
  mesh(group, new THREE.BoxGeometry(1.7, .18, .72), bodyMat, 0, 1.01, 1.72);
  const cabin = mesh(group, new THREE.BoxGeometry(1.58, .77, 2.05), materials.darkGlass, 0, 1.34, -.08);
  cabin.material = new THREE.MeshPhysicalMaterial({ color: 0x243a44, roughness: .14, metalness: .35, clearcoat: 1, clearcoatRoughness: .04 });
  mesh(group, new THREE.BoxGeometry(1.49, .08, 1.3), bodyMat, 0, 1.76, .12);
  mesh(group, new THREE.BoxGeometry(1.98, .13, .08), dark, 0, .57, -2.08);
  mesh(group, new THREE.BoxGeometry(1.98, .13, .08), dark, 0, .57, 2.08);
  for (const side of [-1, 1]) {
    mesh(group, new THREE.BoxGeometry(.06, .16, .18), materials.whitePaint, side * .99, .78, -1.97, false);
    mesh(group, new THREE.BoxGeometry(.06, .16, .2), new THREE.MeshStandardMaterial({ color: 0x8d1c1c, emissive: 0x420000 }), side * .99, .78, 1.96, false);
    mesh(group, new THREE.BoxGeometry(.08, .13, .55), dark, side * .99, .58, -.05, false);
  }
  const wheels = [];
  for (const x of [-.98, .98]) {
    for (const z of [-1.36, 1.36]) wheels.push(createWheel(group, x, z, materials));
  }
  if (police) {
    const blueStripe = mesh(group, new THREE.BoxGeometry(1.94, .2, 2.65), materials.policeBlue, 0, .81, .02, false);
    blueStripe.material.side = THREE.DoubleSide;
    mesh(group, new THREE.BoxGeometry(1.42, .12, .3), dark, 0, 1.82, -.1, false);
    const red = new THREE.MeshStandardMaterial({ color: 0xff2736, emissive: 0xd90013, emissiveIntensity: 2.4 });
    const blue = new THREE.MeshStandardMaterial({ color: 0x267dff, emissive: 0x065eff, emissiveIntensity: 2.4 });
    mesh(group, new THREE.BoxGeometry(.55, .13, .16), blue, -.4, 1.91, -.1, false);
    mesh(group, new THREE.BoxGeometry(.55, .13, .16), red, .4, 1.91, -.1, false);
    group.userData.sirenMats = [red, blue];
    group.userData.isPolice = true;
  }
  const headlights = [];
  for (const x of [-.62, .62]) {
    const light = new THREE.PointLight(0xffe8c1, 0, 13, 2);
    light.position.set(x, .9, -2.18);
    group.add(light);
    const lamp = mesh(group, new THREE.BoxGeometry(.36, .12, .035), materials.lamp, x, .86, -2.14, false);
    headlights.push(light);
  }
  group.userData.wheels = wheels;
  group.userData.headlights = headlights;
  group.userData.velocity = 0;
  group.userData.kind = police ? 'Polizeiwagen' : 'PKW';
  group.userData.length = 4.6;
  group.userData.width = 2.0;
  group.traverse((o) => { if (o.isMesh) o.frustumCulled = true; });
  return group;
}

export function createFerry(materials) {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xb92f2d, roughness: .48, metalness: .38 });
  const white = new THREE.MeshPhysicalMaterial({ color: 0xe7e6dc, roughness: .35, metalness: .12, clearcoat: .55 });
  mesh(group, new THREE.BoxGeometry(4.4, 1.0, 12), hullMat, 0, .65, 0);
  mesh(group, new THREE.BoxGeometry(4.0, .32, 10.4), white, 0, 1.25, .1);
  mesh(group, new THREE.BoxGeometry(3.2, 1.25, 3.5), white, 0, 2.0, 2.35);
  mesh(group, new THREE.BoxGeometry(3.5, .95, 4.3), materials.darkGlass, 0, 2.18, -1.05);
  mesh(group, new THREE.BoxGeometry(3.9, .12, 6.7), white, 0, 2.86, -.6);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const railPost = mesh(group, new THREE.CylinderGeometry(.025, .025, .55, 6), materials.metal, side * 2.02, 2.98, -3.1 + i * .72, false);
    }
    mesh(group, new THREE.BoxGeometry(.05, .06, 6.4), materials.metal, side * 2.02, 3.23, -.2, false);
    for (let i = 0; i < 4; i++) mesh(group, new THREE.BoxGeometry(.12, .13, .12), materials.whitePaint, side * 2.23, 1.0, -3.2 + i * 2.0, false);
  }
  mesh(group, new THREE.CylinderGeometry(.04, .06, 1.2, 8), materials.whitePaint, 0, 3.65, 1.8, false);
  group.userData.kind = 'Hafenfähre';
  return group;
}

export function createContainerShip(materials) {
  const group = new THREE.Group();
  const hull = new THREE.MeshStandardMaterial({ color: 0x243840, roughness: .55, metalness: .58 });
  mesh(group, new THREE.BoxGeometry(8, 2.3, 25), hull, 0, 1.15, 0);
  const colours = [0x9f4d36, 0x315e79, 0x8b8e82, 0x9d7347, 0x426b5f];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 5; col++) {
      const material = new THREE.MeshStandardMaterial({ color: colours[(row * 3 + col) % colours.length], roughness: .83, metalness: .12 });
      const box = mesh(group, new THREE.BoxGeometry(1.48, 1.65, 4.65), material, -2.4 + col * 1.2, 2.95 + row * 1.68, -8.8 + (col % 2) * .15, true);
      box.position.z = -8.8 + Math.floor(col / 2) * 5.1;
    }
  }
  mesh(group, new THREE.BoxGeometry(5.4, 5.3, 3.5), materials.whitePaint, 0, 3.0, 9.0);
  mesh(group, new THREE.BoxGeometry(4.8, 1.2, 3.0), materials.darkGlass, 0, 5.45, 9.0);
  group.userData.kind = 'Containerschiff';
  return group;
}

export function rotateVehicleWheels(vehicle, distance) {
  const wheels = vehicle.userData.wheels || [];
  for (const wheel of wheels) wheel.rotation.x = distance;
}

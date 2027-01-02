import * as THREE from 'three';

function box(parent, width, height, depth, material, x, y, z, cast = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function makeStationSign() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#d5d5d0';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#742d2a';
  ctx.font = 'bold 82px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = '7px';
  ctx.fillText('FREIWILLIGE FEUERWEHR APPEN', 1024, 82);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function makePaverMaterial() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#777a78';
  ctx.fillRect(0, 0, 512, 512);
  const colors = ['#858783', '#777a77', '#90918b', '#6e7472', '#828580'];
  for (let row = 0; row < 32; row++) {
    const offset = row % 2 ? 8 : 0;
    for (let col = -1; col < 16; col++) {
      const x = col * 32 + offset;
      const y = row * 16;
      ctx.fillStyle = colors[(row * 7 + col * 3 + 80) % colors.length];
      ctx.fillRect(x + 1, y + 1, 30, 14);
      ctx.strokeStyle = 'rgba(32,36,35,.55)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(x + 1, y + 1, 30, 14);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(10, 7);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map: texture, roughness: .92, metalness: .015 });
}

function makeVehicleLabel(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff2a3';
  ctx.font = 'bold 64px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 512, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide, depthWrite: false });
}

function addWheel(parent, x, z, rubber, rim) {
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(.48, .48, .3, 24), rubber);
  tire.rotation.z = Math.PI / 2;
  tire.position.set(x, .54, z);
  tire.castShadow = true;
  parent.add(tire);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.23, .23, .315, 20), rim);
  hub.rotation.z = Math.PI / 2;
  hub.position.copy(tire.position);
  parent.add(hub);
}

function createFireVehicle(materials, type, length = 8.4) {
  const vehicle = new THREE.Group();
  const red = new THREE.MeshPhysicalMaterial({ color: 0xc51f24, roughness: .3, metalness: .22, clearcoat: .65, clearcoatRoughness: .16 });
  const redDark = new THREE.MeshStandardMaterial({ color: 0x7d171b, roughness: .48 });
  const silver = new THREE.MeshStandardMaterial({ color: 0xb9c0bf, metalness: .68, roughness: .36 });
  const yellow = new THREE.MeshStandardMaterial({ color: 0xf2d548, emissive: 0x332800, roughness: .4 });
  const white = new THREE.MeshStandardMaterial({ color: 0xf0f0e9, roughness: .34 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x24414b, roughness: .12, metalness: .28, clearcoat: 1, clearcoatRoughness: .04 });
  const black = new THREE.MeshStandardMaterial({ color: 0x202426, roughness: .72 });
  const rubber = materials.rubber || black;
  const rim = materials.metal || silver;
  const chassisLength = length;
  box(vehicle, 2.75, .62, chassisLength, black, 0, .73, 0);
  box(vehicle, 2.78, .28, chassisLength - .18, redDark, 0, 1.02, 0);

  const isVan = type === 'MTW';
  const isCargo = type === 'GW-N';
  const cabDepth = isVan ? 3.1 : 2.65;
  const cabZ = chassisLength / 2 - cabDepth / 2 - .18;
  box(vehicle, 2.68, isVan ? 2.15 : 2.28, cabDepth, red, 0, 1.95, cabZ);
  box(vehicle, 2.55, .16, cabDepth + .08, redDark, 0, 3.12, cabZ);
  box(vehicle, 2.34, .86, .09, glass, 0, 2.28, cabZ + cabDepth / 2 + .055, false);
  box(vehicle, .08, .74, .06, redDark, 0, 2.28, cabZ + cabDepth / 2 + .11, false);
  for (const side of [-1, 1]) {
    box(vehicle, .07, .82, isVan ? 1.45 : 1.12, glass, side * 1.36, 2.34, cabZ - .05, false);
    box(vehicle, .1, .2, .14, black, side * 1.4, 2.75, cabZ + .2, false);
    box(vehicle, .12, .45, .16, redDark, side * 1.45, 2.17, cabZ + .86, false);
    box(vehicle, .1, .38, .14, silver, side * 1.48, 2.08, cabZ + .85, false);
  }

  const rearDepth = Math.max(3.2, chassisLength - cabDepth - .5);
  const rearZ = -chassisLength / 2 + rearDepth / 2 + .12;
  if (!isVan) {
    box(vehicle, 2.76, isCargo ? 2.15 : 2.45, rearDepth, red, 0, 1.9, rearZ);
    box(vehicle, 2.82, .13, rearDepth + .12, redDark, 0, 3.16, rearZ);
    for (const side of [-1, 1]) {
      const panelX = side * 1.405;
      for (let row = 0; row < 3; row++) {
        const y = 1.35 + row * .68;
        box(vehicle, .035, .56, rearDepth - .38, silver, panelX, y, rearZ, false);
        for (let z = -rearDepth / 2 + .42; z < rearDepth / 2 - .2; z += .42) {
          box(vehicle, .045, .035, .035, redDark, panelX + side * .025, y - .22, rearZ + z, false);
        }
      }
      box(vehicle, .045, .15, rearDepth - .18, yellow, side * 1.43, 1.23, rearZ, false);
    }
  } else {
    box(vehicle, 2.62, 1.68, rearDepth, red, 0, 1.92, rearZ);
    for (const side of [-1, 1]) {
      box(vehicle, .05, .86, rearDepth - .45, glass, side * 1.33, 2.14, rearZ, false);
      box(vehicle, .05, .13, rearDepth - .2, yellow, side * 1.36, 1.16, rearZ, false);
    }
  }

  for (const side of [-1, 1]) {
    box(vehicle, .045, .17, chassisLength - 1.15, yellow, side * 1.43, 1.18, -.05, false);
    const label = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(2.5, rearDepth - .5), .32), makeVehicleLabel('FEUERWEHR APPEN'));
    label.position.set(side * 1.46, 1.78, rearZ);
    label.rotation.y = side * Math.PI / 2;
    vehicle.add(label);
  }

  // Front fascia, bumper, headlights and grille.
  box(vehicle, 2.83, .25, .28, silver, 0, .66, chassisLength / 2 + .17);
  box(vehicle, 1.18, .56, .055, black, 0, 1.16, chassisLength / 2 + .18, false);
  for (let i = 0; i < 7; i++) box(vehicle, .045, .45, .025, silver, -.5 + i * .165, 1.16, chassisLength / 2 + .22, false);
  for (const side of [-1, 1]) {
    box(vehicle, .38, .23, .08, white, side * .91, 1.27, chassisLength / 2 + .19, false);
    box(vehicle, .26, .12, .08, yellow, side * 1.03, .93, chassisLength / 2 + .2, false);
  }

  const wheelZ = [-chassisLength * .32, chassisLength * .32];
  for (const x of [-1.34, 1.34]) for (const z of wheelZ) addWheel(vehicle, x, z, rubber, rim);

  if (!isVan) {
    box(vehicle, 1.58, .12, .28, black, 0, 3.29, cabZ + .1, false);
    for (const side of [-1, 1]) {
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .18, 12), new THREE.MeshStandardMaterial({ color: 0x287ce9, emissive: 0x1354bb, emissiveIntensity: 1.7 }));
      beacon.position.set(side * .48, 3.45, cabZ + .1);
      vehicle.add(beacon);
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, 1.4, 18), white);
      roller.rotation.z = Math.PI / 2;
      roller.position.set(side * .45, 3.48, rearZ - .2);
      vehicle.add(roller);
    }
    box(vehicle, .42, .34, 1.6, silver, 0, 3.34, rearZ - .45, false);
    box(vehicle, .16, .08, 3.4, yellow, 0, 3.32, rearZ, false);
  } else {
    box(vehicle, 1.42, .12, .26, black, 0, 3.12, cabZ + .05, false);
    for (const side of [-1, 1]) {
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .16, 12), new THREE.MeshStandardMaterial({ color: 0x287ce9, emissive: 0x1354bb, emissiveIntensity: 1.5 }));
      beacon.position.set(side * .47, 3.27, cabZ + .05);
      vehicle.add(beacon);
    }
  }

  vehicle.userData.kind = type;
  vehicle.userData.length = chassisLength;
  vehicle.traverse((object) => { if (object.isMesh) object.frustumCulled = true; });
  return vehicle;
}

function worldCollision(position, minX, maxX, minZ, maxZ) {
  return {
    minX: position.x + minX,
    maxX: position.x + maxX,
    minZ: position.z + minZ,
    maxZ: position.z + maxZ
  };
}

function silverMaterial() {
  return new THREE.MeshStandardMaterial({ color: 0x858f91, metalness: .65, roughness: .4 });
}

function yellowLampMaterial() {
  return new THREE.MeshStandardMaterial({ color: 0xffe7a5, emissive: 0xffd26b, emissiveIntensity: 1.5 });
}

export function createAppenFireStation(scene, materials, options = {}) {
  // Preview anchor inside the current prototype. Replace with the shared geo transform
  // when the Hamburg/Appen world is switched to a single real-world coordinate system.
  const position = options.position || new THREE.Vector3(-285, 0, -300);
  const root = new THREE.Group();
  const concrete = new THREE.MeshStandardMaterial({ color: 0xbfc1bd, roughness: .82 });
  const wall = new THREE.MeshStandardMaterial({ color: 0xd0d1cc, roughness: .86 });
  const red = new THREE.MeshStandardMaterial({ color: 0x8c292b, roughness: .62 });
  const roof = new THREE.MeshStandardMaterial({ color: 0x252a2b, roughness: .57, metalness: .4 });
  const darkTrim = new THREE.MeshStandardMaterial({ color: 0x353a3a, roughness: .5, metalness: .48 });
  const frame = new THREE.MeshStandardMaterial({ color: 0x343b3c, roughness: .52, metalness: .45 });
  const glass = materials.darkGlass || new THREE.MeshStandardMaterial({ color: 0x263e47, roughness: .12, metalness: .28 });
  const paving = makePaverMaterial();
  const collisions = [];
  const addCollision = (minX, maxX, minZ, maxZ) => collisions.push(worldCollision(position, minX, maxX, minZ, maxZ));

  box(root, 72, .12, 42, paving, -6.5, .04, 29.4, false);
  box(root, 22, .1, 13, paving, -6.5, .035, 8.2, false);
  box(root, 16, .12, 29, paving, -6.5, .035, 51.2, false);
  box(root, 58, .12, 1.0, darkTrim, -6.5, .07, 8.0, false);

  box(root, 52, 6.15, .55, wall, 0, 3.075, -10.0);
  box(root, .65, 6.15, 20.0, wall, -25.7, 3.075, 0);
  box(root, .65, 6.15, 20.0, wall, 25.7, 3.075, 0);
  box(root, 53.1, .74, .78, wall, 0, 5.78, 10.0);
  const roofDeck = box(root, 54.2, .42, 21.7, roof, 0, 6.32, -.05);
  roofDeck.rotation.x = -.012;
  box(root, 54.8, .34, .55, darkTrim, 0, 6.16, 10.55);
  box(root, 54.8, .34, .55, darkTrim, 0, 6.16, -10.55);
  box(root, .38, .28, 21.5, darkTrim, -27.1, 6.16, 0);
  box(root, .38, .28, 21.5, darkTrim, 27.1, 6.16, 0);

  const pierXs = [-25.5, -15.25, -5.0, 5.25, 15.5, 25.75];
  for (const x of pierXs) {
    box(root, .72, 5.75, .82, red, x, 2.875, 10.05);
    box(root, .8, .16, .96, darkTrim, x, 5.82, 10.05);
    addCollision(x - .42, x + .42, 9.55, 10.55);
  }

  const bayCenters = [-20.4, -10.15, .1, 10.35, 20.6];
  const doorPanel = new THREE.MeshStandardMaterial({ color: 0xbfc2bf, roughness: .72, metalness: .16 });
  const doorRib = new THREE.MeshStandardMaterial({ color: 0x929895, roughness: .68, metalness: .22 });
  const doorGroups = [];
  const doorCollisionBounds = [];
  const doorCollisionByBay = [];
  const doorState = bayCenters.map(() => false);
  for (let bayIndex = 0; bayIndex < bayCenters.length; bayIndex++) {
    const x = bayCenters[bayIndex];
    box(root, 8.55, .2, .5, frame, x, 4.66, 10.05, false);
    for (const side of [-1, 1]) {
      box(root, .12, 4.55, .15, frame, x + side * 4.33, 2.25, 10.15, false);
      box(root, .08, 4.4, .08, silverMaterial(), x + side * 4.33, 2.22, 10.25, false);
    }
    const strip = new THREE.Mesh(new THREE.BoxGeometry(.85, .09, .04), yellowLampMaterial());
    strip.position.set(x, 4.88, 10.42);
    root.add(strip);

    // Closed sectional door: pale grey horizontal panels and two rows of dark inspection windows.
    const door = new THREE.Group();
    door.position.set(x, 2.35, 10.22);
    box(door, 8.12, 4.22, .15, doorPanel, 0, 0, 0, false);
    for (let ribY = -1.72; ribY <= 1.74; ribY += .42) {
      box(door, 8.0, .035, .035, doorRib, 0, ribY, .095, false);
    }
    for (const windowY of [.72, 1.48]) {
      for (const windowX of [-2.72, -.91, .91, 2.72]) {
        box(door, 1.32, .39, .07, frame, windowX, windowY, .12, false);
        box(door, 1.12, .23, .075, glass, windowX, windowY, .16, false);
      }
    }
    root.add(door);
    doorGroups.push(door);
    const doorCollision = worldCollision(position, x - 4.12, x + 4.12, 9.95, 10.50);
    doorCollisionByBay.push(doorCollision);
    doorCollisionBounds.push(doorCollision);
  }

  const signTexture = makeStationSign();
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(34.5, .74), new THREE.MeshBasicMaterial({ map: signTexture, toneMapped: false }));
  sign.position.set(0, 5.79, 10.43);
  root.add(sign);

  box(root, 13.2, 5.55, 20.1, wall, -32.9, 2.78, -.05);
  box(root, 13.7, .4, 21.0, roof, -32.9, 5.67, -.05);
  box(root, .16, 5.1, 20.1, darkTrim, -39.6, 2.55, -.05);
  box(root, 3.1, 2.25, .12, glass, -34.8, 3.55, 10.15, false);
  box(root, 2.5, 2.4, .24, frame, -29.8, 1.2, 10.2, false);
  box(root, 2.14, 2.06, .08, darkTrim, -29.8, 1.23, 10.34, false);
  box(root, .08, 2.06, .08, silverMaterial(), -29.8, 1.23, 10.39, false);
  box(root, 3.4, .18, 1.0, darkTrim, -29.8, 2.55, 10.55, false);
  for (const z of [-5.7, 0, 5.7]) {
    box(root, .12, 1.1, 2.4, frame, -39.5, 3.65, z, false);
  }

  box(root, 51.5, .16, 19.2, concrete, 0, .04, -.05, false);
  for (let x = -21; x <= 21; x += 10.5) {
    box(root, .12, .16, 19.2, darkTrim, x, 5.95, -.05, false);
    box(root, .12, .12, 19.2, darkTrim, x + 3.4, 5.78, -.05, false);
  }
  const ceilingLight = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0cc, emissiveIntensity: 2.2 });
  for (const x of bayCenters) {
    box(root, 2.6, .08, .42, ceilingLight, x, 5.75, 0, false);
    const lamp = new THREE.PointLight(0xffe6c6, 13, 14, 2);
    lamp.position.set(x, 5.45, 1.8);
    root.add(lamp);
  }
  const backDoor = new THREE.MeshStandardMaterial({ color: 0x626b6d, roughness: .6 });
  box(root, 2.1, 2.25, .15, backDoor, -20.5, 1.17, -9.65, false);
  box(root, 1.4, 1.0, .08, glass, -12.0, 4.3, -9.68, false);
  box(root, 1.4, 1.0, .08, glass, -8.0, 4.3, -9.68, false);

  const fleet = [
    { type: 'HLF 20', length: 8.6, x: -20.4 },
    { type: 'LF 20/16', length: 8.4, x: -10.15 },
    { type: 'LF 10', length: 8.1, x: .1 },
    { type: 'GW-N', length: 7.7, x: 10.35 },
    { type: 'MTW', length: 6.8, x: 20.6 }
  ];
  for (const item of fleet) {
    const truck = createFireVehicle(materials, item.type, item.length);
    truck.position.set(item.x, .08, -.3);
    root.add(truck);
    const halfLength = item.length / 2 + .35;
    addCollision(item.x - 1.85, item.x + 1.85, -.3 - halfLength, -.3 + halfLength);
  }

  addCollision(-26.1, -25.35, -10.7, 10.6);
  addCollision(-40.0, -39.1, -10.7, 10.6);
  addCollision(25.35, 26.1, -10.7, 10.6);
  addCollision(-39.8, 26.1, -10.8, -9.55);
  addCollision(-40.0, -25.8, 9.5, 10.7);
  addCollision(25.8, 26.1, 9.5, 10.7);
  addCollision(-39.9, -39.2, -10.7, 10.6);
  addCollision(-39.6, -26.0, -10.5, -9.5);
  addCollision(-39.6, -26.0, 9.5, 10.6);

  root.position.copy(position);
  root.traverse((object) => {
    if (object.isMesh) {
      object.castShadow = object.castShadow !== false;
      object.receiveShadow = true;
    }
  });
  scene.add(root);
  function nearestDoor(worldPosition, maxDistance = 8.5) {
    let bestIndex = -1;
    let bestDistance = maxDistance;
    const localX = worldPosition.x - position.x;
    const localZ = worldPosition.z - position.z;
    for (let i = 0; i < bayCenters.length; i++) {
      const distance = Math.hypot(localX - bayCenters[i], localZ - 10.22);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = i;
      }
    }
    return bestIndex < 0 ? null : { index: bestIndex, distance: bestDistance, open: doorState[bestIndex] };
  }

  function toggleNearestDoor(worldPosition) {
    const nearby = nearestDoor(worldPosition);
    if (!nearby) return null;
    const index = nearby.index;
    doorState[index] = !doorState[index];
    doorGroups[index].visible = !doorState[index];
    const collisionIndex = doorCollisionBounds.indexOf(doorCollisionByBay[index]);
    if (doorState[index]) {
      if (collisionIndex !== -1) doorCollisionBounds.splice(collisionIndex, 1);
    } else if (collisionIndex === -1) {
      doorCollisionBounds.push(doorCollisionByBay[index]);
    }
    return { index, open: doorState[index] };
  }

  return {
    root,
    collisionBounds: collisions,
    doorCollisionBounds,
    nearestDoor,
    toggleNearestDoor,
    position: position.clone(),
    geoReference: { latitude: 53.663271, longitude: 9.732739, address: 'Almtweg 21, 25482 Appen' },
    previewAnchor: true
  };
}

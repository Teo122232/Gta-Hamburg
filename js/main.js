import * as THREE from 'three';
import { createMaterials } from './materials.js';
import { createHumanoid, createPedestrian, animateHumanoid } from './character.js';
import { createCar, rotateVehicleWheels } from './vehicles.js';
import { createCityWorld } from './world.js';
import { createUI } from './ui.js';

const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aadb2);
scene.fog = new THREE.FogExp2(0x9aadb2, .00082);
const camera = new THREE.PerspectiveCamera(67, window.innerWidth / window.innerHeight, .1, 1200);
camera.position.set(0, 5, 10);

const hemi = new THREE.HemisphereLight(0xdce9ee, 0x4d5148, 1.65);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe6c6, 3.0);
sun.position.set(-180, 260, 120);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -330;
sun.shadow.camera.right = 330;
sun.shadow.camera.top = 330;
sun.shadow.camera.bottom = -330;
sun.shadow.camera.near = 10;
sun.shadow.camera.far = 650;
sun.shadow.bias = -.00018;
scene.add(sun);
scene.add(sun.target);

const materials = createMaterials();
const world = createCityWorld(scene, materials);
const player = createHumanoid(materials);
player.position.copy(world.spawn);
scene.add(player);
const ui = createUI();
const keys = Object.create(null);
const clock = new THREE.Clock();
let started = false;
let headlightsOn = false;
let cameraYaw = 0;
let cameraPitch = .18;
let cameraDistance = 7.8;
let currentVehicle = null;
let elapsed = 0;

const parkedCars = [];
const trafficCars = [];
const pedestrians = [];

function placeCar(x, z, rotation, options = {}) {
  const car = createCar(materials, options);
  car.position.set(x, .05, z);
  car.rotation.y = rotation;
  scene.add(car);
  parkedCars.push(car);
  return car;
}

placeCar(0, 222, 0, { police: true });
placeCar(-44, 49, Math.PI / 2, { color: 0x596d73 });
placeCar(103, 110, Math.PI / 2, { color: 0x7d574a });
placeCar(-120, -70, 0, { color: 0x344c61 });

function addTrafficCar(x, z, route, color) {
  const car = createCar(materials, { color });
  car.position.set(x, .05, z);
  car.userData.ai = { route, index: 0, speed: 5.2 + (trafficCars.length % 3) * 1.2 };
  scene.add(car);
  trafficCars.push(car);
  return car;
}

addTrafficCar(-60, 170, [{x:-60,z:170},{x:-60,z:-250},{x:0,z:-250},{x:0,z:170}], 0x697b7d);
addTrafficCar(120, -130, [{x:120,z:-130},{x:120,z:230},{x:180,z:230},{x:180,z:-130}], 0x596b81);
addTrafficCar(180, 40, [{x:180,z:40},{x:180,z:-250},{x:120,z:-250},{x:120,z:40}], 0x967459);

const ferry = world.ferry;
const containerShip = world.containerShip;

function addNPC(x, z, endX, endZ, seed) {
  const npc = createPedestrian(materials, seed);
  npc.position.set(x, 0, z);
  const deltaX = endX - x;
  const deltaZ = endZ - z;
  const length = Math.max(.001, Math.hypot(deltaX, deltaZ));
  npc.userData.path = { startX: x, startZ: z, endX, endZ, length, phase: seed * .71, speed: .65 + (seed % 4) * .12 };
  scene.add(npc);
  pedestrians.push(npc);
}
addNPC(-34, 121, -34, 68, 1);
addNPC(39, 121, 39, 62, 2);
addNPC(-83, 50, -42, 50, 3);
addNPC(81, -6, 35, -6, 4);
addNPC(-151, 22, -151, -24, 5);
addNPC(178, 160, 178, 115, 6);
addNPC(42, -151, 82, -151, 7);
addNPC(-5, 4, -5, 43, 8);

function nearestVehicle() {
  let nearest = null;
  let best = 7.2;
  for (const car of parkedCars) {
    const distance = Math.hypot(car.position.x - player.position.x, car.position.z - player.position.z);
    if (distance < best) {
      nearest = car;
      best = distance;
    }
  }
  return nearest;
}

function enterOrExitVehicle() {
  if (currentVehicle) {
    const vehicle = currentVehicle;
    const side = new THREE.Vector3(2.1, 0, .3).applyAxisAngle(new THREE.Vector3(0, 1, 0), vehicle.rotation.y);
    const exitX = vehicle.position.x + side.x;
    const exitZ = vehicle.position.z + side.z;
    if (!world.collides(exitX, exitZ, .55)) {
      player.position.set(exitX, 0, exitZ);
      player.visible = true;
      currentVehicle = null;
      ui.showMessage('Du bist ausgestiegen.');
    } else {
      ui.showMessage('Hier ist kein Platz zum Aussteigen.');
    }
    return;
  }
  const car = nearestVehicle();
  if (!car) {
    ui.showMessage('Kein Fahrzeug in der Nähe.');
    return;
  }
  currentVehicle = car;
  player.visible = false;
  car.userData.velocity = 0;
  ui.showMessage(car.userData.kind + ' betreten.');
}

window.addEventListener('keydown', (event) => {
  keys[event.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
  if (event.code === 'KeyF' && started && !event.repeat) enterOrExitVehicle();
  if (event.code === 'KeyE' && started && !event.repeat && !currentVehicle) {
    const result = world.fireStation.toggleNearestDoor(player.position);
    if (result) ui.showMessage(result.open ? 'Hallentor geöffnet.' : 'Hallentor geschlossen.');
    else ui.showMessage('Gehe näher an ein Hallentor heran.');
  }
  if (event.code === 'KeyL' && !event.repeat) {
    headlightsOn = !headlightsOn;
    for (const car of [...parkedCars, ...trafficCars]) {
      for (const light of car.userData.headlights || []) light.intensity = headlightsOn ? 16 : 0;
    }
    ui.showMessage(headlightsOn ? 'Scheinwerfer eingeschaltet.' : 'Scheinwerfer ausgeschaltet.');
  }
  if (event.code === 'Escape' && document.pointerLockElement === canvas) document.exitPointerLock();
});
window.addEventListener('keyup', (event) => { keys[event.code] = false; });
canvas.addEventListener('click', () => {
  if (started && document.pointerLockElement !== canvas && canvas.requestPointerLock) canvas.requestPointerLock();
});
document.addEventListener('mousemove', (event) => {
  if (!started || document.pointerLockElement !== canvas) return;
  cameraYaw -= event.movementX * .0024;
  cameraPitch = THREE.MathUtils.clamp(cameraPitch - event.movementY * .0018, -.12, .72);
});
document.getElementById('start').addEventListener('click', () => {
  started = true;
  document.getElementById('titleScreen').style.opacity = '0';
  window.setTimeout(() => { document.getElementById('titleScreen').style.display = 'none'; }, 380);
  if (canvas.requestPointerLock) canvas.requestPointerLock();
  ui.showMessage('Willkommen in Hamburg. Erkunde die Stadt!');
});

function updateOnFoot(delta) {
  const forward = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  const strafe = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  const moving = Math.hypot(forward, strafe) > 0;
  const sprint = !!(keys.ShiftLeft || keys.ShiftRight);
  const speed = sprint ? 8.4 : 5.15;
  let moveX = 0;
  let moveZ = 0;
  if (moving) {
    const length = Math.hypot(forward, strafe);
    const f = forward / length;
    const s = strafe / length;
    moveX = -Math.sin(cameraYaw) * f + Math.cos(cameraYaw) * s;
    moveZ = -Math.cos(cameraYaw) * f - Math.sin(cameraYaw) * s;
    const nextX = player.position.x + moveX * speed * delta;
    const nextZ = player.position.z + moveZ * speed * delta;
    if (!world.collides(nextX, player.position.z, .55)) player.position.x = nextX;
    if (!world.collides(player.position.x, nextZ, .55)) player.position.z = nextZ;
    player.rotation.y = Math.atan2(-moveX, -moveZ);
  }
  animateHumanoid(player, elapsed, moving ? speed : 0, sprint);
  return moving ? speed : 0;
}

function updateVehicle(delta) {
  const vehicle = currentVehicle;
  if (!vehicle) return;
  let velocity = vehicle.userData.velocity || 0;
  const throttle = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  const steer = (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0);
  if (throttle > 0) velocity += 9.0 * delta;
  if (throttle < 0) velocity -= 7.5 * delta;
  if (keys.Space) velocity *= Math.max(0, 1 - delta * 6.5);
  else velocity *= Math.max(0, 1 - delta * .72);
  velocity = THREE.MathUtils.clamp(velocity, -5.5, 22);
  if (Math.abs(velocity) < .08) velocity = 0;
  vehicle.rotation.y += steer * delta * Math.min(1, Math.abs(velocity) / 5) * Math.sign(velocity || 1) * 1.25;
  const dx = -Math.sin(vehicle.rotation.y) * velocity * delta;
  const dz = -Math.cos(vehicle.rotation.y) * velocity * delta;
  const nextX = vehicle.position.x + dx;
  const nextZ = vehicle.position.z + dz;
  if (!world.collides(nextX, nextZ, 1.25)) {
    vehicle.position.x = nextX;
    vehicle.position.z = nextZ;
  } else {
    velocity = 0;
  }
  vehicle.userData.velocity = velocity;
  rotateVehicleWheels(vehicle, elapsed * velocity * 1.4);
  if (vehicle.userData.sirenMats) {
    const on = Math.floor(elapsed * 7) % 2 === 0;
    vehicle.userData.sirenMats[0].emissiveIntensity = on ? 3.4 : .3;
    vehicle.userData.sirenMats[1].emissiveIntensity = on ? .3 : 3.4;
  }
}

function updateTraffic(delta) {
  for (const car of trafficCars) {
    const ai = car.userData.ai;
    const target = ai.route[ai.index];
    const dx = target.x - car.position.x;
    const dz = target.z - car.position.z;
    const distance = Math.hypot(dx, dz);
    if (distance < 3.5) ai.index = (ai.index + 1) % ai.route.length;
    const desiredYaw = Math.atan2(-dx, -dz);
    let angle = desiredYaw - car.rotation.y;
    angle = Math.atan2(Math.sin(angle), Math.cos(angle));
    car.rotation.y += THREE.MathUtils.clamp(angle, -delta * .9, delta * .9);
    const step = ai.speed * delta;
    const nx = car.position.x - Math.sin(car.rotation.y) * step;
    const nz = car.position.z - Math.cos(car.rotation.y) * step;
    if (!world.collides(nx, nz, 1.2)) {
      car.position.x = nx;
      car.position.z = nz;
      rotateVehicleWheels(car, elapsed * ai.speed);
    }
  }
}

function updatePedestrians() {
  for (const npc of pedestrians) {
    const path = npc.userData.path;
    const phase = (elapsed * path.speed + path.phase) % 2;
    const t = phase <= 1 ? phase : 2 - phase;
    npc.position.x = THREE.MathUtils.lerp(path.startX, path.endX, t);
    npc.position.z = THREE.MathUtils.lerp(path.startZ, path.endZ, t);
    npc.rotation.y = path.endX !== path.startX ? (path.endX > path.startX ? -Math.PI / 2 : Math.PI / 2) : (path.endZ > path.startZ ? Math.PI : 0);
    animateHumanoid(npc, elapsed + path.phase, 1.2, false);
  }
}

function updateCamera(delta) {
  const target = currentVehicle ? currentVehicle.position.clone().add(new THREE.Vector3(0, 1.45, 0)) : player.position.clone().add(new THREE.Vector3(0, 1.45, 0));
  const dist = currentVehicle ? 10.5 : cameraDistance;
  const horizontal = Math.cos(cameraPitch) * dist;
  const desired = new THREE.Vector3(
    target.x + Math.sin(cameraYaw) * horizontal,
    target.y + 2.0 + Math.sin(cameraPitch) * dist,
    target.z + Math.cos(cameraYaw) * horizontal
  );
  camera.position.lerp(desired, 1 - Math.exp(-delta * 5.5));
  camera.lookAt(target);
}

function updatePrompt() {
  if (currentVehicle) {
    ui.setPrompt('F  ·  Aussteigen');
    return;
  }
  const stationDoor = world.fireStation.nearestDoor(player.position);
  if (stationDoor) {
    ui.setPrompt('E  ·  Hallentor ' + (stationDoor.open ? 'schließen' : 'öffnen'));
    return;
  }
  const vehicle = nearestVehicle();
  ui.setPrompt(vehicle ? 'F  ·  ' + vehicle.userData.kind + ' betreten' : '');
}

const fpsClock = new THREE.Clock();
let fpsAccumulator = 0;
let fpsFrames = 0;
let fpsValue = 60;
function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(fpsClock.getDelta(), .035);
  elapsed += delta;
  for (const car of parkedCars) {
    if (car.userData.sirenMats) {
      const flash = Math.floor(elapsed * 7) % 2 === 0;
      car.userData.sirenMats[0].emissiveIntensity = flash ? 3.4 : .25;
      car.userData.sirenMats[1].emissiveIntensity = flash ? .25 : 3.4;
    }
  }
  if (started) {
    if (currentVehicle) updateVehicle(delta);
    else updateOnFoot(delta);
    updateTraffic(delta);
    updatePedestrians();
    updatePrompt();
    world.updateWater(elapsed);
    updateCamera(delta);
    fpsAccumulator += delta;
    fpsFrames++;
    if (fpsAccumulator >= .5) {
      fpsValue = fpsFrames / fpsAccumulator;
      fpsFrames = 0;
      fpsAccumulator = 0;
    }
    ui.update(delta, currentVehicle ? currentVehicle.position : player.position, [...parkedCars, ...trafficCars], cameraYaw, fpsValue, !!currentVehicle);
  } else {
    world.updateWater(elapsed);
    camera.position.set(0, 54, 220);
    camera.lookAt(0, 0, 100);
  }
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
});
window.addEventListener('blur', () => {
  for (const key of Object.keys(keys)) keys[key] = false;
});
console.info('GTA Hamburg procedural prototype loaded. No external 3D assets or textures are requested.');

import * as THREE from 'three';

function seededRandom(seed) {
  let value = seed >>> 0;
  return function () {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function canvasTexture(draw, repeatX = 1, repeatY = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  draw(ctx, { width: 512, height: 512 });
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function makeGrayscaleTexture(seed, repeatX = 1, repeatY = 1, contrast = 1) {
  const random = seededRandom(seed);
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  ctx.fillStyle = 'rgb(128,128,128)';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16000; i++) {
    const value = Math.max(0, Math.min(255, Math.floor(128 + (random() - .5) * 92 * contrast)));
    const size = .6 + random() * 2.4;
    ctx.fillStyle = 'rgb(' + value + ',' + value + ',' + value + ')';
    ctx.fillRect(random() * 512, random() * 512, size, size);
  }
  for (let i = 0; i < 80; i++) {
    const value = Math.floor(112 + random() * 30);
    ctx.strokeStyle = 'rgb(' + value + ',' + value + ',' + value + ')';
    ctx.lineWidth = .4 + random() * 1.4;
    ctx.beginPath();
    ctx.moveTo(random() * 512, random() * 512);
    ctx.lineTo(random() * 512, random() * 512);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.NoColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function makeAsphaltTexture() {
  const random = seededRandom(4812);
  return canvasTexture((ctx, canvas) => {
    ctx.fillStyle = '#343a3b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < 18000; i++) {
      const v = Math.floor(35 + random() * 48);
      ctx.fillStyle = 'rgba(' + v + ',' + (v + 3) + ',' + (v + 4) + ',' + (0.12 + random() * 0.25) + ')';
      const size = 1 + random() * 2.2;
      ctx.fillRect(random() * 512, random() * 512, size, size);
    }
    for (let i = 0; i < 90; i++) {
      ctx.strokeStyle = 'rgba(12,17,18,' + (0.06 + random() * 0.09) + ')';
      ctx.lineWidth = 1 + random() * 2;
      ctx.beginPath();
      const x = random() * 512;
      const y = random() * 512;
      ctx.moveTo(x, y);
      ctx.lineTo(x + random() * 60 - 30, y + random() * 60 - 30);
      ctx.stroke();
    }
  }, 4, 4);
}

function makeFacadeTexture(seed, brick = false) {
  const random = seededRandom(seed);
  return canvasTexture((ctx, canvas) => {
    const base = brick ? '#8e6655' : '#c8c0b2';
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 512, 512);
    if (brick) {
      for (let y = 0; y < 512; y += 14) {
        ctx.strokeStyle = 'rgba(42,27,22,.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();
        const offset = (Math.floor(y / 14) % 2) * 18;
        for (let x = -offset; x < 512; x += 36) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + 14);
          ctx.stroke();
        }
      }
    } else {
      for (let i = 0; i < 9000; i++) {
        const c = Math.floor(110 + random() * 110);
        ctx.fillStyle = 'rgba(' + c + ',' + (c - 3) + ',' + (c - 10) + ',.10)';
        ctx.fillRect(random() * 512, random() * 512, 2, 2);
      }
    }
    const rows = brick ? 5 : 6;
    const cols = brick ? 7 : 6;
    const cellW = 512 / cols;
    const cellH = 512 / rows;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = col * cellW + 9;
        const y = row * cellH + 10;
        const w = cellW - 18;
        const h = cellH - 20;
        ctx.fillStyle = '#252b30';
        ctx.fillRect(x - 3, y - 3, w + 6, h + 8);
        ctx.fillStyle = random() > .36 ? '#526c75' : '#394d55';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(215,232,224,.22)';
        ctx.fillRect(x + 3, y + 3, 3, h - 6);
        ctx.fillStyle = 'rgba(15,21,24,.35)';
        ctx.fillRect(x, y + h - 5, w, 5);
        if (!brick && random() > .55) {
          ctx.fillStyle = '#6e695f';
          ctx.fillRect(x - 6, y + h + 3, w + 12, 4);
        }
      }
    }
    ctx.fillStyle = brick ? '#6d493e' : '#a9a092';
    ctx.fillRect(0, 0, 512, 8);
    ctx.fillRect(0, 504, 512, 8);
  });
}

function makeRoofTexture() {
  return canvasTexture((ctx) => {
    ctx.fillStyle = '#743d30';
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 18) {
      for (let x = (Math.floor(y / 18) % 2) * 24; x < 512; x += 48) {
        ctx.fillStyle = (Math.floor(x / 48 + y / 18) % 2) ? '#874a39' : '#9a5945';
        ctx.beginPath();
        ctx.roundRect(x + 1, y + 1, 45, 16, 3);
        ctx.fill();
        ctx.strokeStyle = 'rgba(39,20,17,.4)';
        ctx.stroke();
      }
    }
  }, 2, 2);
}

function makeConcreteTexture() {
  const random = seededRandom(2026);
  return canvasTexture((ctx) => {
    ctx.fillStyle = '#898b86';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 12000; i++) {
      const v = Math.floor(90 + random() * 100);
      ctx.fillStyle = 'rgba(' + v + ',' + v + ',' + (v - 3) + ',.12)';
      ctx.fillRect(random() * 512, random() * 512, 1 + random() * 3, 1 + random() * 3);
    }
    for (let i = 0; i < 30; i++) {
      ctx.strokeStyle = 'rgba(30,34,32,.16)';
      ctx.beginPath();
      ctx.moveTo(random() * 512, random() * 512);
      ctx.lineTo(random() * 512, random() * 512);
      ctx.stroke();
    }
  }, 3, 3);
}

export function createMaterials() {
  const asphalt = makeAsphaltTexture();
  const facade = makeFacadeTexture(12, false);
  const brick = makeFacadeTexture(28, true);
  const roof = makeRoofTexture();
  const concrete = makeConcreteTexture();
  const water = canvasTexture((ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 512, 512);
    gradient.addColorStop(0, '#25535b');
    gradient.addColorStop(.5, '#37727a');
    gradient.addColorStop(1, '#1d4853');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 512);
    const random = seededRandom(902);
    for (let i = 0; i < 2000; i++) {
      ctx.strokeStyle = 'rgba(190,225,222,' + (random() * .08) + ')';
      ctx.lineWidth = .5 + random() * 2;
      ctx.beginPath();
      const x = random() * 512;
      const y = random() * 512;
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 15, y - 4, x + 35, y + random() * 4);
      ctx.stroke();
    }
  }, 3, 3);

  const asphaltRoughness = makeGrayscaleTexture(711, 4, 4, .45);
  const asphaltBump = makeGrayscaleTexture(712, 4, 4, 1.4);
  const wallRoughness = makeGrayscaleTexture(813, 1, 1, .32);
  const wallBump = makeGrayscaleTexture(814, 1, 1, .8);
  const brickBump = makeGrayscaleTexture(815, 1, 1, 1.2);
  const roofBump = makeGrayscaleTexture(816, 2, 2, .75);
  const concreteBump = makeGrayscaleTexture(817, 3, 3, .9);
  const waterRoughness = makeGrayscaleTexture(818, 3, 3, .7);
  const waterBump = makeGrayscaleTexture(819, 3, 3, .35);
  return {
    asphalt: new THREE.MeshStandardMaterial({ map: asphalt, roughnessMap: asphaltRoughness, bumpMap: asphaltBump, bumpScale: .055, roughness: .91, metalness: .025 }),
    facade: new THREE.MeshStandardMaterial({ map: facade, roughnessMap: wallRoughness, bumpMap: wallBump, bumpScale: .035, roughness: .78, metalness: .035 }),
    brick: new THREE.MeshStandardMaterial({ map: brick, roughnessMap: wallRoughness, bumpMap: brickBump, bumpScale: .065, roughness: .88, metalness: .02 }),
    roof: new THREE.MeshStandardMaterial({ map: roof, roughnessMap: wallRoughness, bumpMap: roofBump, bumpScale: .045, roughness: .83, metalness: .02 }),
    concrete: new THREE.MeshStandardMaterial({ map: concrete, roughnessMap: wallRoughness, bumpMap: concreteBump, bumpScale: .035, roughness: .92, metalness: .02 }),
    water: new THREE.MeshPhysicalMaterial({
      map: water, roughnessMap: waterRoughness, bumpMap: waterBump, bumpScale: .018,
      color: 0x9bc7ca, roughness: .19, metalness: .22,
      clearcoat: 1, clearcoatRoughness: .08, transparent: true, opacity: .94
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x8db0b8, roughness: .12, metalness: .3, transmission: .12,
      thickness: .4, clearcoat: 1, clearcoatRoughness: .04, transparent: true, opacity: .88
    }),
    darkGlass: new THREE.MeshPhysicalMaterial({
      color: 0x243b45, roughness: .14, metalness: .36, clearcoat: 1, clearcoatRoughness: .05
    }),
    metal: new THREE.MeshStandardMaterial({ color: 0x68757a, roughness: .38, metalness: .78 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x20282b, roughness: .56, metalness: .65 }),
    whitePaint: new THREE.MeshPhysicalMaterial({ color: 0xe7e7df, roughness: .24, metalness: .38, clearcoat: 1 }),
    policeBlue: new THREE.MeshPhysicalMaterial({ color: 0x07549a, roughness: .3, metalness: .35, clearcoat: .8 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x171b1d, roughness: .92 }),
    lamp: new THREE.MeshStandardMaterial({ color: 0xffe6bd, emissive: 0xffc66c, emissiveIntensity: 2.1 }),
    neon: new THREE.MeshStandardMaterial({ color: 0xff395b, emissive: 0xff173d, emissiveIntensity: 2.7 }),
    roofMetal: new THREE.MeshStandardMaterial({ color: 0x38494d, roughness: .42, metalness: .72 })
  };
}

export { seededRandom };

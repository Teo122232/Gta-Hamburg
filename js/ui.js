import * as THREE from 'three';

export function createUI() {
  const map = document.getElementById('minimap');
  const ctx = map.getContext('2d');
  const mode = document.getElementById('mode');
  const fps = document.getElementById('fps');
  const prompt = document.getElementById('prompt');
  const message = document.getElementById('centerMessage');
  let messageTimer = 0;

  function showMessage(text) {
    message.textContent = text;
    message.style.opacity = '1';
    messageTimer = 2.2;
  }

  function setMode(text) {
    mode.textContent = text;
  }

  function setPrompt(text) {
    prompt.textContent = text;
    prompt.style.opacity = text ? '1' : '0';
  }

  function drawMap(player, cars, yaw) {
    const w = map.width;
    const h = map.height;
    const scale = 0.42;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#1c3038';
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2 - player.x * scale, h / 2 - player.z * scale);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#2c3a3b';
    ctx.fillRect(-390, -380, 780, 700);
    ctx.fillStyle = '#275c69';
    ctx.fillRect(-390, 248, 780, 240);
    ctx.fillStyle = '#345e66';
    ctx.fillRect(36, -365, 170, 78);
    ctx.strokeStyle = '#89928d';
    ctx.lineWidth = 12;
    for (let x = -240; x <= 240; x += 60) {
      ctx.beginPath(); ctx.moveTo(x, -275); ctx.lineTo(x, 240); ctx.stroke();
    }
    for (let z = -250; z <= 230; z += 60) {
      ctx.beginPath(); ctx.moveTo(-270, z); ctx.lineTo(270, z); ctx.stroke();
    }
    ctx.strokeStyle = '#b4aaa0';
    ctx.lineWidth = 3;
    ctx.strokeRect(-270, -275, 540, 515);
    ctx.restore();

    ctx.fillStyle = '#d8d1c1';
    ctx.font = 'bold 13px Arial';
    ctx.fillText('ELBE', 18, h - 17);
    ctx.fillStyle = '#9db9b8';
    ctx.font = '10px Arial';
    ctx.fillText('HAFENCITY', 238, 280);
    ctx.fillText('ST. PAULI', 20, 72);

    for (const car of cars) {
      const dx = (car.position.x - player.x) * scale + w / 2;
      const dy = (car.position.z - player.z) * scale + h / 2;
      if (dx < 0 || dy < 0 || dx > w || dy > h) continue;
      ctx.fillStyle = car.userData.isPolice ? '#6cb4ff' : '#f1c47b';
      ctx.beginPath(); ctx.arc(dx, dy, 4, 0, Math.PI * 2); ctx.fill();
    }
    const px = w / 2;
    const py = h / 2;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-yaw);
    ctx.fillStyle = '#f5f7ea';
    ctx.strokeStyle = '#14252c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -13); ctx.lineTo(8, 10); ctx.lineTo(0, 6); ctx.lineTo(-8, 10); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function update(delta, player, cars, yaw, fpsValue, inVehicle) {
    setMode(inVehicle ? 'IM FAHRZEUG' : 'ZU FUSS');
    fps.textContent = Math.round(fpsValue) + ' FPS';
    drawMap(player, cars, yaw);
    if (messageTimer > 0) {
      messageTimer -= delta;
      if (messageTimer <= 0) message.style.opacity = '0';
    }
  }

  return { showMessage, setPrompt, update, setMode };
}

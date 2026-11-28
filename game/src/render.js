// Everything the eye sees during a run: sky, ground, props, turkey,
// farmer, knives and pickups — all drawn from code, no image files.
import { CONFIG } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

function drawSky(ctx, stage, scroll, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, CONFIG.groundY);
  gradient.addColorStop(0, stage.skyTop);
  gradient.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.groundY);

  // Sun with a slow pulse.
  const pulse = 1 + Math.sin(time * 1.4) * 0.03;
  ctx.fillStyle = stage.sun;
  ellipse(ctx, 1080, 110, 52 * pulse, 52 * pulse);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ellipse(ctx, 1080, 110, 66 * pulse, 66 * pulse);

  // Drifting clouds, parallax 0.15.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 317 - scroll * 0.15) % (CONFIG.width + 360) + CONFIG.width + 360) % (CONFIG.width + 360) - 180;
    const cy = 70 + i * 42;
    ellipse(ctx, cx, cy, 62, 20);
    ellipse(ctx, cx + 42, cy + 6, 44, 16);
    ellipse(ctx, cx - 44, cy + 8, 40, 14);
  }
}

function drawHills(ctx, stage, scroll) {
  ctx.fillStyle = stage.hillsFar;
  ctx.beginPath();
  ctx.moveTo(0, CONFIG.groundY);
  for (let x = 0; x <= CONFIG.width; x += 16) {
    const sx = x + scroll * 0.3;
    ctx.lineTo(x, CONFIG.groundY - 120 - Math.sin(sx * 0.004) * 46 - Math.sin(sx * 0.011) * 18);
  }
  ctx.lineTo(CONFIG.width, CONFIG.groundY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = stage.hills;
  ctx.beginPath();
  ctx.moveTo(0, CONFIG.groundY);
  for (let x = 0; x <= CONFIG.width; x += 16) {
    const sx = x + scroll * 0.55;
    ctx.lineTo(x, CONFIG.groundY - 58 - Math.sin(sx * 0.006 + 2) * 30);
  }
  ctx.lineTo(CONFIG.width, CONFIG.groundY);
  ctx.closePath();
  ctx.fill();

  // Stage flavour on the horizon: a barn, then a farmhouse, then a kitchen roofline.
  const bx = CONFIG.width - ((scroll * 0.55) % 1500) - 120;
  ctx.fillStyle = stage.name === 'KITCHEN' ? '#5f3a2e' : '#7a3b2e';
  if (stage.name === 'FARMYARD') {
    ctx.fillRect(bx, CONFIG.groundY - 150, 150, 96);
    ctx.beginPath();
    ctx.moveTo(bx - 12, CONFIG.groundY - 150);
    ctx.lineTo(bx + 75, CONFIG.groundY - 205);
    ctx.lineTo(bx + 162, CONFIG.groundY - 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7d9a8';
    ctx.fillRect(bx + 58, CONFIG.groundY - 96, 34, 42);
  } else if (stage.name === 'BARN') {
    ctx.fillRect(bx, CONFIG.groundY - 170, 170, 116);
    ctx.beginPath();
    ctx.moveTo(bx, CONFIG.groundY - 170);
    ctx.quadraticCurveTo(bx + 85, CONFIG.groundY - 235, bx + 170, CONFIG.groundY - 170);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#4a2c20';
    ctx.fillRect(bx, CONFIG.groundY - 130, 190, 76);
    ctx.fillStyle = '#ffe9a8';
    for (let i = 0; i < 3; i++) ctx.fillRect(bx + 18 + i * 58, CONFIG.groundY - 108, 34, 40);
  }
}

function drawGround(ctx, stage, scroll) {
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, CONFIG.groundY, CONFIG.width, CONFIG.height - CONFIG.groundY);
  ctx.fillStyle = stage.groundTop;
  ctx.fillRect(0, CONFIG.groundY, CONFIG.width, 10);
  // Tufts and stones scrolling past.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const gx = ((i * 211 - scroll) % (CONFIG.width + 120) + CONFIG.width + 120) % (CONFIG.width + 120) - 60;
    const gy = CONFIG.groundY + 24 + ((i * 37) % 66);
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 5, gy - 9);
    ctx.moveTo(gx + 4, gy);
    ctx.lineTo(gx + 8, gy - 10);
    ctx.stroke();
  }
}

function drawTurkey(ctx, turkey, time) {
  const { x, y } = turkey;
  const bob = turkey.onGround ? Math.sin(turkey.runPhase * 2) * 2 : 0;
  const bodyY = y - 44 + bob;
  const blink = turkey.invincible > 0 && Math.floor(time * 14) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;

  // Tail feathers, fanned.
  ctx.fillStyle = '#8a5a2e';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(x - 26, bodyY - 6);
    ctx.rotate(i * 0.38 - 0.5);
    ellipse(ctx, -16, -22, 9, 26);
    ctx.restore();
  }
  ctx.fillStyle = '#c98d4e';
  for (let i = -1; i <= 1; i++) {
    ctx.save();
    ctx.translate(x - 26, bodyY - 6);
    ctx.rotate(i * 0.4 - 0.5);
    ellipse(ctx, -13, -18, 6, 20);
    ctx.restore();
  }

  // Legs.
  ctx.strokeStyle = '#e2703a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const legSwing = turkey.onGround ? Math.sin(turkey.runPhase) * 14 : 8;
  ctx.beginPath();
  ctx.moveTo(x - 8, bodyY + 30);
  ctx.lineTo(x - 8 + legSwing, y);
  ctx.moveTo(x + 10, bodyY + 30);
  ctx.lineTo(x + 10 - legSwing, y);
  ctx.stroke();

  // Body.
  ctx.fillStyle = '#7a4a22';
  ellipse(ctx, x, bodyY, 34, 30);
  ctx.fillStyle = '#a06a35';
  ellipse(ctx, x + 6, bodyY + 4, 26, 22);

  // Wing.
  ctx.fillStyle = '#5f3a1a';
  ctx.save();
  ctx.translate(x - 4, bodyY - 2);
  ctx.rotate(turkey.onGround ? Math.sin(turkey.runPhase) * 0.25 : -0.9);
  ellipse(ctx, -6, 0, 20, 12);
  ctx.restore();

  // Head + beak + wattle.
  const headX = x + 26;
  const headY = bodyY - 34;
  ctx.fillStyle = '#8a5a2e';
  ellipse(ctx, headX, headY, 15, 14);
  ctx.fillStyle = '#f5a623';
  ctx.beginPath();
  ctx.moveTo(headX + 10, headY - 2);
  ctx.lineTo(headX + 26, headY + 3);
  ctx.lineTo(headX + 10, headY + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d43d2a';
  ellipse(ctx, headX + 12, headY + 12, 4, 8);
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, headX + 6, headY - 4, 3, 4);

  // Ducking tucks the head down.
  if (turkey.ducking) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    ellipse(ctx, x, y - 4, 40, 6);
  }
  ctx.globalAlpha = 1;
}

function drawFarmer(ctx, farmer, time) {
  const x = farmer.x;
  const y = CONFIG.groundY;
  const bob = Math.sin(farmer.runPhase * 2) * 2;
  // Pitchfork, held high.
  ctx.strokeStyle = '#6e4a22';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 30, y - 96);
  ctx.lineTo(x + 44, y - 8);
  ctx.stroke();
  ctx.strokeStyle = '#c8c8c8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 26, y - 100);
  ctx.lineTo(x + 22, y - 116);
  ctx.moveTo(x + 30, y - 102);
  ctx.lineTo(x + 30, y - 118);
  ctx.moveTo(x + 34, y - 100);
  ctx.lineTo(x + 38, y - 116);
  ctx.stroke();

  // Legs, mid-stride.
  ctx.strokeStyle = '#2e4a7a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const swing = Math.sin(farmer.runPhase) * 16;
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 52);
  ctx.lineTo(x - 6 + swing, y);
  ctx.moveTo(x + 8, y - 52);
  ctx.lineTo(x + 8 - swing, y);
  ctx.stroke();

  // Overalls + shirt.
  ctx.fillStyle = '#2e4a7a';
  roundRect(ctx, x - 18, y - 96 + bob, 40, 48, 8);
  ctx.fillStyle = '#c0392b';
  roundRect(ctx, x - 20, y - 108 + bob, 44, 22, 8);

  // Arms pumping.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 100 + bob);
  ctx.lineTo(x - 30, y - 78 + bob - swing * 0.4);
  ctx.moveTo(x + 18, y - 100 + bob);
  ctx.lineTo(x + 30, y - 82 + bob + swing * 0.4);
  ctx.stroke();

  // Head + straw hat.
  ctx.fillStyle = '#f2c89b';
  ellipse(ctx, x + 2, y - 122 + bob, 15, 15);
  ctx.fillStyle = '#e8c85a';
  ellipse(ctx, x + 2, y - 132 + bob, 26, 6);
  ctx.fillStyle = '#d9b13a';
  roundRect(ctx, x - 10, y - 148 + bob, 24, 16, 6);
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, x + 8, y - 124 + bob, 2.5, 3.5);

  // Shout when close.
  if (farmer.close) {
    ctx.fillStyle = '#fff';
    roundRect(ctx, x - 6, y - 196, 118, 34, 10);
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('COME BACK!', x + 4, y - 172);
  }
}

function drawObstacle(ctx, obstacle, stage) {
  const { x, y, w, h, type, seed } = obstacle;
  if (type === 'fence') {
    ctx.fillStyle = '#8a6a42';
    ctx.fillRect(x, y - h, 8, h);
    ctx.fillRect(x + w - 8, y - h, 8, h);
    ctx.fillStyle = '#a5824f';
    ctx.fillRect(x - 4, y - h + 12, w + 8, 10);
    ctx.fillRect(x - 4, y - h + 44, w + 8, 10);
  } else if (type === 'hay') {
    ctx.fillStyle = '#e8c85a';
    ellipse(ctx, x + w / 2, y - h / 2, w / 2, h / 2);
    ctx.strokeStyle = '#c9a13a';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y - h / 2, w / 2 - 10, h / 2 - 8 - Math.abs(i) * 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (type === 'oven') {
    ctx.fillStyle = '#3a3a3a';
    roundRect(ctx, x, y - h, w, h, 10);
    ctx.fillStyle = '#222';
    roundRect(ctx, x + 12, y - h + 34, w - 24, h - 48, 6);
    // Fire glow in the oven window.
    const flicker = 0.7 + Math.sin(seed * 40 + Date.now() * 0.012) * 0.3;
    ctx.fillStyle = `rgba(255, ${Math.floor(120 + flicker * 80)}, 30, ${0.75 + flicker * 0.2})`;
    roundRect(ctx, x + 18, y - h + 44, w - 36, h - 64, 4);
    ctx.fillStyle = '#c8c8c8';
    ctx.fillRect(x + 14, y - h + 8, w - 28, 8);
    ctx.fillStyle = '#e2703a';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', x + w / 2, y - h + 26);
  } else if (type === 'puddle') {
    ctx.fillStyle = 'rgba(70, 130, 200, 0.75)';
    ellipse(ctx, x + w / 2, y - 6, w / 2, 8);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ellipse(ctx, x + w / 2 - 20, y - 8, 22, 3);
  }
}

function drawPickup(ctx, pickup, time) {
  const bob = Math.sin(time * 3 + pickup.x * 0.05) * 5;
  if (pickup.kind === 'corn') {
    ctx.fillStyle = '#2e7d32';
    ctx.beginPath();
    ctx.moveTo(pickup.x - 8, pickup.y - 14 + bob);
    ctx.lineTo(pickup.x - 16, pickup.y + 14 + bob);
    ctx.lineTo(pickup.x, pickup.y + 10 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7d54a';
    ellipse(ctx, pickup.x + 4, pickup.y + bob, 10, 16);
    ctx.fillStyle = '#d9b13a';
    for (let i = -1; i <= 1; i++) {
      ctx.fillRect(pickup.x + i * 5, pickup.y - 12 + bob, 2, 24);
    }
  } else if (pickup.kind === 'feather') {
    ctx.save();
    ctx.translate(pickup.x, pickup.y + bob);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#f5c542';
    ellipse(ctx, 0, 0, 8, 20);
    ctx.fillStyle = '#fff3c9';
    ellipse(ctx, -2, -4, 4, 14);
    ctx.restore();
  } else {
    // Pie slice: a wedge with a cherry on top.
    ctx.fillStyle = '#d98a4e';
    ctx.beginPath();
    ctx.moveTo(pickup.x, pickup.y + bob);
    ctx.lineTo(pickup.x - 18, pickup.y + 14 + bob);
    ctx.lineTo(pickup.x + 18, pickup.y + 14 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a03d2a';
    ellipse(ctx, pickup.x, pickup.y + 2 + bob, 5, 5);
  }
}

function drawKnife(ctx, knife) {
  ctx.save();
  ctx.translate(knife.x, knife.y);
  ctx.rotate(knife.rot);
  ctx.fillStyle = '#d8d8d8';
  ctx.fillRect(-26, -4, 34, 8);
  ctx.beginPath();
  ctx.moveTo(8, -4);
  ctx.lineTo(26, 0);
  ctx.lineTo(8, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5f3a1a';
  ctx.fillRect(-38, -5, 14, 10);
  ctx.restore();
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ellipse(ctx, p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

export function drawScene(ctx, game, time) {
  const { world, turkey, farmer } = game;
  const stage = world.stage;
  drawSky(ctx, stage, world.scroll, time);
  drawHills(ctx, stage, world.scroll);
  drawGround(ctx, stage, world.scroll);

  for (const pickup of world.pickups) drawPickup(ctx, pickup, time);
  for (const obstacle of world.obstacles) drawObstacle(ctx, obstacle, stage);
  for (const knife of world.knives) drawKnife(ctx, knife);
  drawFarmer(ctx, farmer, time);
  drawTurkey(ctx, turkey, time);
  drawParticles(ctx, world.particles);
}

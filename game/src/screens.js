// HUD, title screen and end screens — the text layer on top of the scene.
import { CONFIG } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(20, 16, 10, 0.55)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
}

export function drawHUD(ctx, game) {
  const { score, distance, lives, world } = game;
  panel(ctx, 16, 14, 430, 64);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'left';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`SCORE ${score}`, 32, 40);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(`${Math.floor(distance)} m / ${CONFIG.escapeDistance} m`, 32, 66);

  // Progress bar to freedom.
  panel(ctx, 16, 88, 430, 18);
  ctx.fillStyle = '#7ec8f7';
  ctx.beginPath();
  ctx.roundRect(20, 91, 422 * Math.min(1, distance / CONFIG.escapeDistance), 12, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('FREEDOM →', 452, 103);

  // Lives as hearts, top right.
  panel(ctx, CONFIG.width - 216, 14, 200, 64);
  ctx.fillStyle = '#ff6b6b';
  ctx.font = '28px sans-serif';
  ctx.textAlign = 'center';
  let hearts = '';
  for (let i = 0; i < CONFIG.maxLives; i++) hearts += i < lives ? '❤' : '♡';
  ctx.fillText(hearts, CONFIG.width - 116, 56);

  // Stage name, bottom left.
  ctx.fillStyle = 'rgba(20, 16, 10, 0.55)';
  ctx.beginPath();
  ctx.roundRect(16, CONFIG.height - 52, 210, 36, 10);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 19px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`◈ ${world.stage.name}`, 30, CONFIG.height - 27);

  // Farmer proximity warning.
  if (game.farmer.close && game.state === 'play') {
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    const blink = Math.floor(game.time * 6) % 2 === 0;
    if (blink) ctx.fillText("HE'S RIGHT BEHIND YOU!", CONFIG.width / 2, 150);
  }

  // Controls reminder, small.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('SPACE jump · ↓ duck · M sound · P pause', CONFIG.width - 16, CONFIG.height - 20);
}

function bigTurkey(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#8a5a2e';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.38 - 0.5);
    ctx.beginPath();
    ctx.ellipse(-30, -40, 12, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath();
  ctx.ellipse(0, 0, 52, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a06a35';
  ctx.beginPath();
  ctx.ellipse(10, 8, 38, 32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a2e';
  ctx.beginPath();
  ctx.ellipse(42, -52, 22, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5a623';
  ctx.beginPath();
  ctx.moveTo(58, -56);
  ctx.lineTo(84, -48);
  ctx.lineTo(58, -40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d43d2a';
  ctx.beginPath();
  ctx.ellipse(56, -38, 6, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.ellipse(48, -58, 4, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e2703a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, 42);
  ctx.lineTo(-12, 72);
  ctx.moveTo(16, 42);
  ctx.lineTo(16, 72);
  ctx.stroke();
  ctx.restore();
}

export function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(30, 20, 8, 0.45)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  bigTurkey(ctx, 240, 380, 1.5);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffdf5e';
  ctx.font = 'bold 84px sans-serif';
  ctx.strokeStyle = 'rgba(60, 30, 5, 0.9)';
  ctx.lineWidth = 10;
  ctx.strokeText('GOBBLE DASH', CONFIG.width / 2 + 90, 170);
  ctx.fillText('GOBBLE DASH', CONFIG.width / 2 + 90, 170);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText("The turkey's great escape", CONFIG.width / 2 + 90, 222);

  ctx.font = '22px sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', CONFIG.width / 2 + 90, 280);
  ctx.fillStyle = '#fff';
  ctx.fillText('Jump fences and ovens · Duck the carving knives', CONFIG.width / 2 + 90, 316);
  ctx.fillText('Grab corn and feathers · Run 1,500 m to freedom', CONFIG.width / 2 + 90, 348);

  const pulse = 0.75 + Math.sin(game.time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffdf5e';
  ctx.font = 'bold 32px sans-serif';
  ctx.fillText('Press SPACE or click to run', CONFIG.width / 2 + 90, 440);
  ctx.globalAlpha = 1;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.font = '18px sans-serif';
  ctx.fillText('SPACE / ↑ jump · ↓ duck · M sound · P pause', CONFIG.width / 2 + 90, 490);
  if (game.best > 0) {
    ctx.fillStyle = '#ffdf5e';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`Best escape so far: ${Math.floor(game.best)} m`, CONFIG.width / 2 + 90, 528);
  }
}

export function drawEnd(ctx, game) {
  const escaped = game.state === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(20, 60, 20, 0.5)' : 'rgba(60, 10, 5, 0.55)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#a8e6a1' : '#ff9a8a';
  ctx.font = 'bold 88px sans-serif';
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.lineWidth = 10;
  const headline = escaped ? 'ESCAPED!' : 'CAUGHT!';
  ctx.strokeText(headline, CONFIG.width / 2, 250);
  ctx.fillText(headline, CONFIG.width / 2, 250);

  ctx.fillStyle = '#fff';
  ctx.font = '30px sans-serif';
  ctx.fillText(
    escaped
      ? 'The turkey made it to the woods — no Thanksgiving dinner today.'
      : 'The farmer got his turkey. Thanksgiving dinner is served.',
    CONFIG.width / 2,
    310,
  );

  ctx.font = 'bold 34px sans-serif';
  ctx.fillStyle = '#ffdf5e';
  ctx.fillText(`Score ${game.score} · Distance ${Math.floor(game.distance)} m`, CONFIG.width / 2, 380);
  if (game.best > 0) {
    ctx.fillStyle = '#fff';
    ctx.font = '22px sans-serif';
    ctx.fillText(`Best escape: ${Math.floor(game.best)} m`, CONFIG.width / 2, 420);
  }

  const pulse = 0.75 + Math.sin(game.time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffdf5e';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('Press R or click to run again', CONFIG.width / 2, 500);
  ctx.globalAlpha = 1;
}

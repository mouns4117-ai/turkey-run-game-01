// Gobble Dash — game loop, states, collisions, scoring and screenshot mode.
// The turkey runs, the farmer chases, and 1,500 m of farmyard, barn and
// kitchen stand between the bird and freedom.
import { CONFIG } from './config.js';
import { makeRng } from './random.js';
import { SoundFX } from './audio.js';
import { Input } from './input.js';
import { World } from './world.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { drawScene } from './render.js';
import { drawHUD, drawTitle, drawEnd } from './screens.js';

const params = new URLSearchParams(window.location.search);
const SHOT = params.get('shot');
const SEED = Number(params.get('seed') || 7);

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.canvas.width = CONFIG.width;
    this.canvas.height = CONFIG.height;
    this.sound = new SoundFX();
    this.input = new Input(canvas, () => this.sound.unlock());
    this.rng = makeRng(SEED);
    this.world = new World(this.rng);
    this.turkey = new Turkey();
    this.farmer = new Farmer(this.rng);
    this.state = 'title';
    this.score = 0;
    this.bonus = 0;
    this.lives = CONFIG.maxLives;
    this.time = 0;
    this.paused = false;
    this.frozen = false;
    this.prevKeys = new Set();
    this.best = 0;
    try {
      this.best = Number(window.localStorage.getItem('gobble-dash-best') || 0);
    } catch {
      this.best = 0;
    }
    this.last = performance.now();
    this.shotReady = false;

    if (SHOT) this.setupShot(SHOT);
    requestAnimationFrame((now) => this.frame(now));
  }

  get distance() {
    return this.world.distanceMetres;
  }

  currentSpeed() {
    return Math.min(
      CONFIG.maxSpeed,
      CONFIG.baseSpeed + this.distance * CONFIG.speedGainPerMetre,
    );
  }

  saveBest() {
    if (this.distance > this.best) {
      this.best = this.distance;
      try {
        window.localStorage.setItem('gobble-dash-best', String(Math.floor(this.best)));
      } catch {
        // Storage unavailable — best score just lives for this session.
      }
    }
  }

  startGame() {
    this.world.reset();
    this.turkey.reset();
    this.farmer.reset();
    this.score = 0;
    this.bonus = 0;
    this.lives = CONFIG.maxLives;
    this.state = 'play';
    this.paused = false;
    this.sound.click();
  }

  endGame(escaped) {
    this.state = escaped ? 'escaped' : 'caught';
    this.saveBest();
    if (escaped) this.sound.escaped();
    else this.sound.caught();
  }

  // Deterministic staged scenes for screenshots: fast-forward the world
  // with collisions off, then freeze one lively frame.
  setupShot(mode) {
    const fastForward = (targetMetres) => {
      // Collisions off while fast-forwarding: only the layout matters.
      this.state = 'play';
      while (this.world.distanceMetres < targetMetres) {
        const speed = this.currentSpeed();
        this.world.update(1 / 60, speed);
        this.farmer.update(1 / 60, speed, false);
        this.turkey.runPhase += (1 / 60) * (speed / 34);
      }
      this.turkey.y = CONFIG.groundY;
      this.turkey.vy = 0;
      this.turkey.onGround = true;
      this.lives = CONFIG.maxLives;
      this.score = Math.floor(this.distance * 10);
    };

    if (mode === 'start') {
      this.state = 'title';
      this.time = 1.2;
    } else if (mode === 'play') {
      fastForward(620);
      this.farmer.gap = 110;
      this.world.spawnKnife(CONFIG.turkeyX + 520, 430);
      this.world.pickups.push({ kind: 'corn', x: CONFIG.turkeyX + 260, y: CONFIG.groundY - 150, taken: false });
      this.world.pickups.push({ kind: 'corn', x: CONFIG.turkeyX + 306, y: CONFIG.groundY - 150, taken: false });
      this.score = Math.floor(this.distance * 10) + 350;
      this.state = 'play';
    } else if (mode === 'kitchen') {
      fastForward(1150);
      this.farmer.gap = 150;
      this.world.obstacles.push({ type: 'oven', x: CONFIG.turkeyX + 420, y: CONFIG.groundY, w: 112, h: 128, kind: 'jump', seed: 0.4 });
      this.world.spawnKnife(CONFIG.turkeyX + 480, 400);
      this.world.pickups.push({ kind: 'feather', x: CONFIG.turkeyX + 240, y: CONFIG.groundY - 170, taken: false });
      this.score = Math.floor(this.distance * 10) + 1200;
      this.state = 'play';
    } else if (mode === 'end') {
      fastForward(1500);
      this.state = 'escaped';
      this.score = 15230;
      this.lives = 2;
      this.best = 1500;
    }
    this.frozen = true;
    this.time = 1.2;
  }

  newlyPressed(code) {
    return this.input.isPressed(code) && !this.prevKeys.has(code);
  }

  hitTurkey() {
    if (this.turkey.invincible > 0 || this.state !== 'play') return;
    this.lives -= 1;
    this.turkey.hurt();
    this.farmer.onStumble();
    this.sound.hit();
    this.world.burst(this.turkey.x, this.turkey.y - 40, '#d43d2a', 18);
    if (this.lives <= 0) this.endGame(false);
  }

  stumble() {
    if (this.turkey.stumble > 0 || this.state !== 'play') return;
    this.turkey.stumble = CONFIG.stumbleSeconds;
    this.farmer.onStumble();
    this.sound.hit();
    this.world.burst(this.turkey.x, this.turkey.y - 10, '#7ec8f7', 12);
  }

  checkCollisions() {
    const box = this.turkey.box;
    for (const obstacle of this.world.obstacles) {
      const ob = { x: obstacle.x + 4, y: obstacle.y - obstacle.h, w: obstacle.w - 8, h: obstacle.h };
      if (!boxesOverlap(box, ob)) continue;
      if (obstacle.kind === 'slip') {
        this.stumble();
      } else {
        this.hitTurkey();
      }
      return;
    }
    for (const knife of this.world.knives) {
      if (Math.abs(knife.x - (box.x + box.w / 2)) < 34 && knife.y > box.y - 6 && knife.y < box.y + box.h + 6) {
        this.hitTurkey();
        return;
      }
    }
    for (const pickup of this.world.pickups) {
      if (pickup.taken) continue;
      const dx = pickup.x - (box.x + box.w / 2);
      const dy = pickup.y - (box.y + box.h / 2);
      if (Math.abs(dx) < 52 && Math.abs(dy) < 56) {
        pickup.taken = true;
        this.bonus += World.pickupScore(pickup.kind);
        if (pickup.kind === 'pie' && this.lives < CONFIG.maxLives) this.lives += 1;
        if (pickup.kind === 'feather') this.sound.feather();
        else this.sound.pickup();
        this.world.burst(pickup.x, pickup.y, pickup.kind === 'feather' ? '#f5c542' : '#f7d54a', 10);
      }
    }
  }

  update(dt) {
    if (this.state === 'title') {
      if (this.input.consumeJump()) this.startGame();
      return;
    }
    if (this.state === 'caught' || this.state === 'escaped') {
      if (this.input.consumeJump()) this.startGame();
      return;
    }
    if (this.newlyPressed('KeyP')) this.paused = !this.paused;
    if (this.newlyPressed('KeyM')) this.sound.toggleMute();
    if (this.paused) return;

    const speed = this.currentSpeed();
    this.turkey.update(dt, this.input, speed);
    this.farmer.update(dt, speed, this.turkey.stumble > 0);
    this.farmer.maybeThrow(this.world, this.sound);
    this.world.update(dt, speed);
    this.checkCollisions();

    this.score = Math.floor(this.distance * 10) + this.bonus;
    if (this.farmer.caught) {
      this.endGame(false);
      return;
    }
    if (this.distance >= CONFIG.escapeDistance) {
      this.endGame(true);
    }
  }

  frame(now) {
    const dt = Math.min(1 / 30, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    if (!this.frozen) {
      this.time += dt;
      this.update(dt);
    }
    this.prevKeys = new Set(this.input.keys);

    this.ctx.clearRect(0, 0, CONFIG.width, CONFIG.height);
    drawScene(this.ctx, this, this.time);
    if (this.state === 'play') {
      drawHUD(this.ctx, this);
      if (this.paused) {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        this.ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
        this.ctx.fillStyle = '#fff';
        this.ctx.font = 'bold 48px sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('PAUSED — press P to run on', CONFIG.width / 2, CONFIG.height / 2);
      }
    } else if (this.state === 'title') {
      drawTitle(this.ctx, this);
    } else {
      drawEnd(this.ctx, this);
    }

    if (!this.shotReady) {
      this.shotReady = true;
      window.__shotReady = true;
    }
    requestAnimationFrame((next) => this.frame(next));
  }
}

const canvas = document.getElementById('game');
window.__game = new Game(canvas);

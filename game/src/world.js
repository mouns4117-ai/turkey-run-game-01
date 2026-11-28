// The scrolling world: obstacles, pickups and thrown knives, spawned ahead
// of the turkey as distance grows, and cleaned up once they pass behind.
// Spawning is distance-driven (not time-driven) so the layout is the same
// at any frame rate, and screenshot mode can rebuild it exactly.
import { CONFIG, stageFor } from './config.js';
import { chance, pick, range } from './random.js';

const OBSTACLE_DEFS = {
  fence: { w: 44, h: 88, kind: 'jump' },
  hay: { w: 92, h: 68, kind: 'jump' },
  oven: { w: 112, h: 128, kind: 'jump' },
  puddle: { w: 130, h: 14, kind: 'slip' },
};

const PICKUP_DEFS = {
  corn: { score: 100, r: 16 },
  feather: { score: 250, r: 18 },
  pie: { score: 150, r: 18 },
};

export class World {
  constructor(rng) {
    this.rng = rng;
    this.reset();
  }

  reset() {
    this.obstacles = [];
    this.pickups = [];
    this.knives = [];
    this.particles = [];
    this.nextSpawnAt = 320;
    this.scroll = 0;
  }

  get distanceMetres() {
    return this.scroll / CONFIG.pxPerMetre;
  }

  get stage() {
    return stageFor(this.distanceMetres);
  }

  spawnKnife(x, y) {
    this.knives.push({
      x,
      y,
      vx: 520,
      vy: -60,
      rot: 0.6,
      spin: 9,
    });
  }

  spawnPattern(x) {
    const stage = this.stage;
    const roll = this.rng();
    let type;
    if (stage.name === 'KITCHEN') {
      type = roll < 0.45 ? 'oven' : roll < 0.7 ? 'fence' : roll < 0.88 ? 'puddle' : 'hay';
    } else if (stage.name === 'BARN') {
      type = roll < 0.4 ? 'hay' : roll < 0.68 ? 'fence' : roll < 0.86 ? 'puddle' : 'oven';
    } else {
      type = roll < 0.42 ? 'fence' : roll < 0.68 ? 'hay' : roll < 0.88 ? 'puddle' : 'oven';
    }
    const def = OBSTACLE_DEFS[type];
    this.obstacles.push({
      type,
      x,
      y: CONFIG.groundY,
      w: def.w,
      h: def.h,
      kind: def.kind,
      seed: this.rng(),
    });

    // A pickup trail often follows an obstacle — a reason to jump well.
    if (chance(this.rng, 0.55)) {
      const kind = chance(this.rng, 0.14) ? 'feather' : chance(this.rng, 0.12) ? 'pie' : 'corn';
      const count = kind === 'corn' ? 3 : 1;
      for (let i = 0; i < count; i++) {
        this.pickups.push({
          kind,
          x: x + 90 + i * 46,
          y: kind === 'corn' ? CONFIG.groundY - 150 : CONFIG.groundY - 170,
          taken: false,
        });
      }
    } else if (chance(this.rng, 0.4)) {
      // A lone corn on the ground, for the cautious runner.
      this.pickups.push({
        kind: 'corn',
        x: x + 200,
        y: CONFIG.groundY - 40,
        taken: false,
      });
    }
  }

  burst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x,
        y,
        vx: range(this.rng, -160, 160),
        vy: range(this.rng, -260, -40),
        life: range(this.rng, 0.4, 0.9),
        maxLife: 0.9,
        color,
        size: range(this.rng, 3, 7),
      });
    }
  }

  update(dt, speed) {
    const dx = speed * dt;
    this.scroll += dx;

    while (this.scroll + CONFIG.width + CONFIG.spawnAhead > this.nextSpawnAt) {
      this.spawnPattern(this.nextSpawnAt);
      const gap = range(this.rng, 300, 560) * (speed / CONFIG.baseSpeed);
      this.nextSpawnAt += gap + 260;
    }

    for (const obstacle of this.obstacles) obstacle.x -= dx;
    for (const pickup of this.pickups) pickup.x -= dx;
    for (const knife of this.knives) {
      knife.x += (knife.vx - speed) * dt;
      knife.y += knife.vy * dt;
      knife.vy += 900 * dt;
      knife.rot += knife.spin * dt;
    }
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > -80);
    this.pickups = this.pickups.filter((p) => p.x > -60 && !p.taken);
    this.knives = this.knives.filter((k) => k.x < CONFIG.width + 120 && k.y < CONFIG.height + 40);

    for (const particle of this.particles) {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 700 * dt;
      particle.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  static pickupScore(kind) {
    return PICKUP_DEFS[kind].score;
  }
}

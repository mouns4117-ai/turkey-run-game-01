// The farmer: he trails the turkey and closes in whenever it stumbles.
// He also hurls carving knives when he gets close enough. His gap is the
// real "lives" pressure — the hearts are just the visible half of it.
import { CONFIG } from './config.js';
import { range as rngRange } from './random.js';

export class Farmer {
  constructor(rng) {
    this.rng = rng;
    this.reset();
  }

  reset() {
    this.gap = CONFIG.farmerStartGap;
    this.throwTimer = rngRange(this.rng, 2.2, 3.4);
    this.runPhase = 0;
    this.armWindup = 0;
  }

  get x() {
    // The turkey sits at a fixed screen x; the farmer is `gap` px behind.
    return CONFIG.turkeyX - this.gap;
  }

  get close() {
    return this.gap < 130;
  }

  update(dt, speed, turkeyStumbling) {
    if (turkeyStumbling) {
      this.gap -= 55 * dt;
    } else if (this.gap < CONFIG.farmerStartGap) {
      this.gap += CONFIG.farmerRecoverPerSecond * dt;
    }
    this.gap = Math.max(CONFIG.farmerCatchGap - 6, this.gap);
    this.runPhase += dt * (speed / 30);

    this.throwTimer -= dt;
    if (this.armWindup > 0) this.armWindup -= dt;
  }

  get caught() {
    return this.gap <= CONFIG.farmerCatchGap;
  }

  maybeThrow(world, sound) {
    if (this.throwTimer > 0 || this.gap > 420) return;
    this.throwTimer = rngRange(
      this.rng,
      CONFIG.knifeThrowEvery[0],
      CONFIG.knifeThrowEvery[1],
    );
    this.armWindup = 0.35;
    world.spawnKnife(this.x + 40, 470);
    if (sound) sound.knifeThrow();
  }

  onStumble() {
    this.gap -= CONFIG.farmerClosePenalty;
  }
}

// The turkey: a fixed screen x, running, jumping and ducking while the
// world scrolls. Physics are plain gravity + ground, nothing fancy.
import { CONFIG } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = CONFIG.turkeyX;
    this.y = CONFIG.groundY;
    this.vy = 0;
    this.onGround = true;
    this.ducking = false;
    this.invincible = 0;
    this.stumble = 0;
    this.runPhase = 0;
    this.width = 64;
    this.height = 84;
  }

  get duckHeight() {
    return 52;
  }

  get box() {
    const height = this.ducking ? this.duckHeight : this.height;
    return {
      x: this.x - this.width / 2 + 8,
      y: this.y - height,
      w: this.width - 16,
      h: height,
    };
  }

  jump() {
    if (this.onGround && this.stumble <= 0) {
      this.vy = CONFIG.jumpVelocity;
      this.onGround = false;
      this.ducking = false;
      return true;
    }
    return false;
  }

  update(dt, input, speed) {
    if (this.invincible > 0) this.invincible -= dt;
    if (this.stumble > 0) this.stumble -= dt;

    this.ducking = input.ducking && this.onGround;
    if (input.consumeJump()) this.jump();

    this.vy += CONFIG.gravity * dt;
    this.y += this.vy * dt;
    if (this.y >= CONFIG.groundY) {
      this.y = CONFIG.groundY;
      this.vy = 0;
      this.onGround = true;
    } else {
      this.onGround = false;
    }

    // Legs only animate while running on the ground.
    if (this.onGround && this.stumble <= 0) {
      this.runPhase += dt * (speed / 34);
    }
  }

  hurt() {
    this.invincible = CONFIG.invincibleSeconds;
    this.stumble = CONFIG.stumbleSeconds;
    this.vy = -320;
    this.onGround = false;
  }
}

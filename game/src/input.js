// Keyboard + mouse input. Jump is edge-triggered (a press, not a hold);
// duck is level-triggered (held down). Clicking the canvas jumps too.
export class Input {
  constructor(canvas, onFirstGesture) {
    this.keys = new Set();
    this.jumpQueued = false;
    this.onFirstGesture = onFirstGesture;
    this.gestureSeen = false;

    window.addEventListener('keydown', (event) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(event.code)) {
        event.preventDefault();
      }
      this.markGesture();
      if (event.repeat) return;
      this.keys.add(event.code);
      if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
        this.jumpQueued = true;
      }
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.code);
    });
    canvas.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.markGesture();
      this.jumpQueued = true;
    });
    window.addEventListener('blur', () => this.keys.clear());
  }

  markGesture() {
    if (!this.gestureSeen) {
      this.gestureSeen = true;
      if (this.onFirstGesture) this.onFirstGesture();
    }
  }

  get ducking() {
    return this.keys.has('ArrowDown') || this.keys.has('KeyS');
  }

  consumeJump() {
    const queued = this.jumpQueued;
    this.jumpQueued = false;
    return queued;
  }

  isPressed(code) {
    return this.keys.has(code);
  }
}

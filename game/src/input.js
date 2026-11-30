// SENJA CLASH — keyboard and mouse input for two local players on one
// keyboard, plus menu clicks. Attack buttons fire on the press edge so a
// held key never auto-repeats a move; holding away from the foe blocks.

export const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', crouch: 'KeyS',
  light: 'KeyF', heavy: 'KeyG', special: 'KeyH', throw: 'KeyT', super: 'KeyR',
};

export const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', crouch: 'ArrowDown',
  light: 'Comma', heavy: 'Period', special: 'Slash', throw: 'ShiftRight', super: 'Enter',
};

export class InputController {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set();
    this.mouse = { x: 0, y: 0, clicked: false };
    this.helpToggled = false;
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Slash'].includes(e.code)) e.preventDefault();
      if (!this.keys.has(e.code)) this.pressed.add(e.code);
      this.keys.add(e.code);
      if (e.code === 'KeyP' || e.code === 'Escape') this.helpToggled = true;
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    canvas.addEventListener('pointermove', (e) => this.setMouse(e));
    canvas.addEventListener('pointerdown', (e) => {
      this.setMouse(e);
      this.mouse.clicked = true;
    });
  }

  setMouse(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
    this.mouse.y = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
  }

  /** Build one player's intent for this frame and consume press edges. */
  intentFor(map) {
    const intent = {
      left: this.keys.has(map.left),
      right: this.keys.has(map.right),
      jump: this.pressed.has(map.jump),
      crouch: this.keys.has(map.crouch),
      light: this.pressed.has(map.light),
      heavy: this.pressed.has(map.heavy),
      special: this.pressed.has(map.special),
      throw: this.pressed.has(map.throw),
      super: this.pressed.has(map.super),
    };
    return intent;
  }

  anyPressed(codes) {
    return codes.some((c) => this.pressed.has(c));
  }

  endFrame() {
    this.pressed.clear();
    this.mouse.clicked = false;
    this.helpToggled = false;
  }
}

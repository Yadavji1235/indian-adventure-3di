export class InputController {
  constructor() {
    this.move = { x: 0, y: 0 };
    this.lookDelta = { x: 0, y: 0 };
    this.jump = false;
    this.sprint = false;
    this.crouch = false;
    this.interact = false;

    this.gas = false;
    this.brake = false;
    this.steer = 0;
    this.exitVehicle = false;
    this.horn = false;
    this.toggleCam = false;
    this.heliUp = false;
    this.heliDown = false;

    this.keys = {};
    this._joyTouchId = null;
    this._lookTouchId = null;
    this._lastLook = { x: 0, y: 0 };

    this.bindTouchUI();
    this.bindKeyboardFallback();
  }

  bindTouchUI() {
    const joyZone = document.getElementById('joystick-zone');
    const joyHandle = document.getElementById('joystick-handle');

    const updateStick = (clientX, clientY) => {
      const rect = joyZone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = rect.width * 0.38;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      joyHandle.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      this.move.x = dx / maxR;
      this.move.y = dy / maxR;
    };

    joyZone.addEventListener('touchstart', e => {
      const t = e.changedTouches[0];
      this._joyTouchId = t.identifier;
      updateStick(t.clientX, t.clientY);
    }, { passive: true });

    joyZone.addEventListener('touchmove', e => {
      for (const t of e.changedTouches) {
        if (t.identifier === this._joyTouchId) updateStick(t.clientX, t.clientY);
      }
    }, { passive: true });

    const resetStick = () => {
      this._joyTouchId = null;
      joyHandle.style.transform = 'translate(-50%, -50%)';
      this.move.x = 0;
      this.move.y = 0;
    };
    joyZone.addEventListener('touchend', resetStick);
    joyZone.addEventListener('touchcancel', resetStick);

    const lookPad = document.getElementById('touch-look-pad');
    lookPad.addEventListener('touchstart', e => {
      const t = e.changedTouches[0];
      this._lookTouchId = t.identifier;
      this._lastLook = { x: t.clientX, y: t.clientY };
    }, { passive: true });

    lookPad.addEventListener('touchmove', e => {
      for (const t of e.changedTouches) {
        if (t.identifier === this._lookTouchId) {
          this.lookDelta.x += (t.clientX - this._lastLook.x);
          this.lookDelta.y += (t.clientY - this._lastLook.y);
          this._lastLook = { x: t.clientX, y: t.clientY };
        }
      }
    }, { passive: true });
    const resetLook = e => {
      for (const t of e.changedTouches) {
        if (t.identifier === this._lookTouchId) this._lookTouchId = null;
      }
    };
    lookPad.addEventListener('touchend', resetLook, { passive: true });
    lookPad.addEventListener('touchcancel', resetLook, { passive: true });

    document.getElementById('btn-jump').addEventListener('touchstart', e => { e.preventDefault(); this.jump = true; });
    document.getElementById('btn-jump').addEventListener('click', () => { this.jump = true; });

    const sprintBtn = document.getElementById('btn-sprint');
    sprintBtn.addEventListener('touchstart', e => { e.preventDefault(); this.sprint = true; });
    sprintBtn.addEventListener('touchend', () => { this.sprint = false; });
    sprintBtn.addEventListener('touchcancel', () => { this.sprint = false; });

    document.getElementById('btn-crouch').addEventListener('click', () => { this.crouch = !this.crouch; });
    document.getElementById('btn-interact').addEventListener('click', () => { this.interact = true; });

    const bindHold = (id, onDown, onUp) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('touchstart', e => { e.preventDefault(); onDown(); });
      el.addEventListener('touchend', onUp);
      el.addEventListener('touchcancel', onUp);
      el.addEventListener('mousedown', onDown);
      el.addEventListener('mouseup', onUp);
    };

    bindHold('btn-gas', () => { this.gas = true; }, () => { this.gas = false; });
    bindHold('btn-brake', () => { this.brake = true; }, () => { this.brake = false; });
    bindHold('btn-steer-left', () => { this.steer = -1; }, () => { this.steer = 0; });
    bindHold('btn-steer-right', () => { this.steer = 1; }, () => { this.steer = 0; });
    document.getElementById('btn-exit-vehicle').addEventListener('click', () => { this.exitVehicle = true; });
    document.getElementById('btn-horn').addEventListener('click', () => { this.horn = true; });
    document.getElementById('btn-cam').addEventListener('click', () => { this.toggleCam = true; });

    // Helicopter Touch Controls
    bindHold('btn-heli-left', () => { this.steer = -1; }, () => { this.steer = 0; });
    bindHold('btn-heli-right', () => { this.steer = 1; }, () => { this.steer = 0; });
    bindHold('btn-heli-up', () => { this.heliUp = true; }, () => { this.heliUp = false; });
    bindHold('btn-heli-down', () => { this.heliDown = true; }, () => { this.heliDown = false; });
    bindHold('btn-heli-fwd', () => { this.gas = true; }, () => { this.gas = false; });
    bindHold('btn-heli-back', () => { this.brake = true; }, () => { this.brake = false; });
    document.getElementById('btn-heli-exit').addEventListener('click', () => { this.exitVehicle = true; });
  }

  bindKeyboardFallback() {
    window.addEventListener('keydown', e => {
      this.keys[e.code] = true;
      if (e.code === 'Space') this.jump = true;
      if (e.code === 'KeyC') this.crouch = !this.crouch;
      if (e.code === 'KeyH') this.horn = true;
      if (e.code === 'KeyV') this.toggleCam = true;
      if (e.code === 'KeyE' || e.code === 'KeyF') {
        this.interact = true;
        this.exitVehicle = true;
      }
    });
    window.addEventListener('keyup', e => { this.keys[e.code] = false; });
  }

  pollKeyboard() {
    if (this._joyTouchId !== null) return;
    let kx = 0, ky = 0;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) ky -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) ky += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) kx -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) kx += 1;
    if (kx !== 0 || ky !== 0) {
      const len = Math.hypot(kx, ky);
      this.move.x = kx / len;
      this.move.y = ky / len;
    } else if (this._joyTouchId === null) {
      this.move.x = 0;
      this.move.y = 0;
    }

    if (this.keys['ShiftLeft']) this.sprint = true;
    else if (!('ontouchstart' in window)) this.sprint = false;

    if (this.keys['KeyW'] || this.keys['ArrowUp']) this.gas = true;
    else if (!('ontouchstart' in window)) this.gas = false;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) this.brake = true;
    else if (!('ontouchstart' in window)) this.brake = false;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) this.steer = -1;
    else if (this.keys['KeyD'] || this.keys['ArrowRight']) this.steer = 1;
    else if (!('ontouchstart' in window)) this.steer = 0;

    if (this.keys['KeyQ'] || this.keys['Space']) this.heliUp = true;
    else if (!('ontouchstart' in window)) this.heliUp = false;
    if (this.keys['KeyZ'] || this.keys['ShiftLeft']) this.heliDown = true;
    else if (!('ontouchstart' in window)) this.heliDown = false;
  }
}

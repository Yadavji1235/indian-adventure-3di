import * as THREE from 'three';
import { createPlayerCharacter } from './assets.js';

function damp(current, target, lambda, dt) {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

function shortestAngleDiff(from, to) {
  let diff = (to - from + Math.PI) % (Math.PI * 2) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export class PlayerController {
  constructor(scene, world, audio) {
    this.scene = scene;
    this.world = world;
    this.audio = audio;

    this.mesh = createPlayerCharacter(0xe86a17, true);
    this.mesh.position.set(0, 0, -18);
    this.scene.add(this.mesh);

    this.health = 100;
    this.stamina = 100;
    this.currency = 2000;
    this.velocityY = 0;
    this.isGrounded = true;
    this.isSwimming = false;
    this.inVehicle = null;

    this.currentSpeed = 0;
    this.currentYaw = Math.PI;
    this.turnVelocity = 0;
    this.gaitPhase = 0;
    this.idlePhase = 0;
    this.landingTimer = 0;
    this.landingStrength = 0;
    this.prevSinPhase = 0;

    this.camYaw = Math.PI;
    this.camPitch = 0.32;
    this.camLookTarget = new THREE.Vector3(0, 1.5, -18);
    this.camPosCurrent = new THREE.Vector3(0, 3.2, -13);
    this.currentFov = 62;
    this.cinematicCam = false;
    this._cineTime = 0;
    this._lookGoal = new THREE.Vector3();
    this._desiredPos = new THREE.Vector3();
  }

  setCharacterPreset(idx) {
    const colors = [0xe86a17, 0x2185d0, 0x21ba45, 0xd63031];
    this.mesh.userData.rig.shirtMat.color.setHex(colors[idx] || 0xe86a17);
  }

  applyCustomization(custom) {
    if (this.mesh.userData.rig && this.mesh.userData.rig.applyCustomization) {
      this.mesh.userData.rig.applyCustomization(custom);
    }
  }

  toggleCinematicCamera() {
    this.cinematicCam = !this.cinematicCam;
    return this.cinematicCam;
  }

  update(dt, input, camera) {
    const manualLook = Math.abs(input.lookDelta.x) > 0.2 || Math.abs(input.lookDelta.y) > 0.2;
    this.camYaw -= input.lookDelta.x * 0.0055;
    this.camPitch = Math.max(0.08, Math.min(1.12, this.camPitch + input.lookDelta.y * 0.0045));
    input.lookDelta.x = 0;
    input.lookDelta.y = 0;

    if (this.cinematicCam) {
      this._cineTime += dt;
      if (!manualLook) this.camYaw += dt * 0.22;
    }

    if (this.world.ridingMetro) {
      this.mesh.visible = true;
      this.mesh.position.set(-34, 9.2, this.world.metroZ);
      this.animateRig(dt, 0, false, false);
      this.updateCamera(dt, camera, this.mesh.position, 11.5, 2.4, false);
      return;
    }

    if (this.inVehicle) {
      this.mesh.visible = false;
      this.isSwimming = false;
      this.mesh.position.copy(this.inVehicle.mesh.position);
      if (!manualLook && !this.cinematicCam && (Math.abs(this.inVehicle.speed) > 1.5 || this.inVehicle.type === 'heli')) {
        const diff = shortestAngleDiff(this.camYaw, this.inVehicle.mesh.rotation.y);
        this.camYaw += diff * (1 - Math.exp(-2.6 * dt));
      }
      const t = this.inVehicle.type;
      const dist = t === 'heli' ? 13.5 : (t === 'bus' || t === 'truck' ? 11.5 : (t === 'boat' ? 9.0 : (t === 'bike' || t === 'auto' ? 6.6 : 8.2)));
      const height = t === 'heli' ? 3.2 : (t === 'bus' || t === 'truck' ? 3.0 : (t === 'boat' ? 2.3 : 2.0));
      this.updateCamera(dt, camera, this.inVehicle.mesh.position, dist, height, Math.abs(this.inVehicle.speed) > 26);
      return;
    }

    this.mesh.visible = true;
    const wasSwimming = this.isSwimming;
    this.isSwimming = this.world.isInWater(this.mesh.position.x, this.mesh.position.z);
    if (this.isSwimming && !wasSwimming) {
      this.audio.playSplash();
    }

    const move = input.move;
    const mag = Math.min(1, Math.hypot(move.x, move.y));
    const sprinting = input.sprint && mag > 0.2 && this.stamina > 2 && !input.crouch;

    if (sprinting) {
      this.stamina = Math.max(0, this.stamina - dt * 18);
    } else {
      this.stamina = Math.min(100, this.stamina + dt * 14);
    }

    let targetSpeed = 0;
    if (mag > 0.06) {
      if (this.isSwimming) {
        targetSpeed = sprinting ? 5.6 : 3.6;
      } else {
        targetSpeed = input.crouch ? 2.5 : (sprinting ? 10.6 : (mag > 0.62 ? 6.4 : 3.1));
      }
      const targetYaw = Math.atan2(move.x, -move.y) + this.camYaw;
      const diff = shortestAngleDiff(this.currentYaw, targetYaw);
      const step = diff * (1 - Math.exp(-12 * dt));
      this.currentYaw += step;
      this.turnVelocity = damp(this.turnVelocity, THREE.MathUtils.clamp(diff * 4.5, -1, 1), 10, dt);
    } else {
      this.turnVelocity = damp(this.turnVelocity, 0, 10, dt);
    }

    this.mesh.rotation.y = this.currentYaw;
    this.currentSpeed = damp(this.currentSpeed, targetSpeed, targetSpeed > this.currentSpeed ? 10 : 14, dt);

    if (this.currentSpeed > 0.05) {
      const nx = this.mesh.position.x + Math.sin(this.currentYaw) * this.currentSpeed * dt;
      const nz = this.mesh.position.z + Math.cos(this.currentYaw) * this.currentSpeed * dt;
      if (!this.collidesWithWorld(nx, this.mesh.position.z)) this.mesh.position.x = nx;
      if (!this.collidesWithWorld(this.mesh.position.x, nz)) this.mesh.position.z = nz;
    }

    if (this.isSwimming) {
      this.mesh.position.y = damp(this.mesh.position.y, -0.45 + Math.sin(performance.now() * 0.004) * 0.06, 8, dt);
      this.velocityY = 0;
      this.isGrounded = true;
      input.jump = false;
    } else {
      if (input.jump && this.isGrounded) {
        this.velocityY = 8.4;
        this.isGrounded = false;
        this.audio.playJump();
      }
      input.jump = false;

      const wasAirborne = !this.isGrounded;
      this.velocityY -= 21 * dt;
      this.mesh.position.y += this.velocityY * dt;

      if (this.mesh.position.y <= 0) {
        if (wasAirborne && this.velocityY < -2.5) {
          this.landingStrength = Math.min(1.0, Math.abs(this.velocityY) / 11);
          this.landingTimer = 0.24;
          this.audio.playLand(this.landingStrength);
        }
        this.mesh.position.y = 0;
        this.velocityY = 0;
        this.isGrounded = true;
      }
    }

    if (this.landingTimer > 0) {
      this.landingTimer = Math.max(0, this.landingTimer - dt);
    }

    this.animateRig(dt, this.currentSpeed, sprinting, input.crouch);
    this.updateCamera(
      dt,
      camera,
      this.mesh.position,
      this.world.currentInterior ? 3.8 : (this.isSwimming ? 4.6 : 5.1),
      this.isSwimming ? 1.4 : (input.crouch ? 1.25 : 1.65),
      sprinting
    );
  }

  collidesWithWorld(x, z) {
    if (this.world.currentInterior) {
      if (z < -467 || z > -452.5 || Math.abs(x) > 200) return true;
    } else if (Math.abs(x) > 340 || Math.abs(z) > 340) {
      return true;
    }
    for (const c of this.world.colliders) {
      if (x > c.minX - 0.5 && x < c.maxX + 0.5 && z > c.minZ - 0.5 && z < c.maxZ + 0.5) return true;
    }
    return false;
  }

  animateRig(dt, speed, sprinting, crouch) {
    const rig = this.mesh.userData.rig;
    const h = this.mesh.position.y;
    const shadowScale = Math.max(0.45, 1 - Math.abs(h) * 0.16);
    rig.contactShadow.position.y = -h + 0.04;
    rig.contactShadow.scale.set(shadowScale, shadowScale, 1);
    rig.contactShadow.material.opacity = this.isSwimming ? 0.08 : Math.max(0.08, 0.34 - h * 0.07);

    if (this.isSwimming) {
      this.gaitPhase += dt * (speed > 0.5 ? 6.8 : 2.4);
      const stroke = Math.sin(this.gaitPhase);
      const moving = speed > 0.5;
      rig.hips.position.y = damp(rig.hips.position.y, 0.55 + Math.cos(this.gaitPhase * 2) * 0.03, 10, dt);
      rig.hips.rotation.z = damp(rig.hips.rotation.z, moving ? stroke * 0.16 : 0, 8, dt);
      rig.spine.rotation.x = damp(rig.spine.rotation.x, moving ? 1.15 : 0.22, 9, dt);
      rig.spine.rotation.y = damp(rig.spine.rotation.y, moving ? stroke * 0.14 : 0, 8, dt);
      rig.head.rotation.x = damp(rig.head.rotation.x, moving ? -0.95 : -0.1, 9, dt);
      rig.leftShoulder.rotation.x = damp(rig.leftShoulder.rotation.x, moving ? -1.45 + stroke * 0.98 : -0.45 + stroke * 0.18, 12, dt);
      rig.rightShoulder.rotation.x = damp(rig.rightShoulder.rotation.x, moving ? -1.45 - stroke * 0.98 : -0.45 - stroke * 0.18, 12, dt);
      rig.leftElbow.rotation.x = damp(rig.leftElbow.rotation.x, moving ? -0.45 - Math.max(0, stroke) * 0.45 : -0.35, 10, dt);
      rig.rightElbow.rotation.x = damp(rig.rightElbow.rotation.x, moving ? -0.45 - Math.max(0, -stroke) * 0.45 : -0.35, 10, dt);
      rig.leftLeg.rotation.x = damp(rig.leftLeg.rotation.x, moving ? 0.48 + stroke * 0.48 : 0.18 + stroke * 0.12, 12, dt);
      rig.rightLeg.rotation.x = damp(rig.rightLeg.rotation.x, moving ? 0.48 - stroke * 0.48 : 0.18 - stroke * 0.12, 12, dt);
      rig.leftKnee.rotation.x = damp(rig.leftKnee.rotation.x, moving ? 0.32 + Math.max(0, -stroke) * 0.35 : 0.25, 10, dt);
      rig.rightKnee.rotation.x = damp(rig.rightKnee.rotation.x, moving ? 0.32 + Math.max(0, stroke) * 0.35 : 0.25, 10, dt);
      return;
    }
    rig.hips.rotation.z = damp(rig.hips.rotation.z, 0, 10, dt);

    const landRatio = this.landingTimer > 0 ? Math.sin((this.landingTimer / 0.24) * Math.PI) * this.landingStrength : 0;

    if (!this.isGrounded) {
      const rising = this.velocityY > 0;
      rig.hips.position.y = damp(rig.hips.position.y, 0.90, 14, dt);
      rig.spine.rotation.x = damp(rig.spine.rotation.x, rising ? -0.08 : 0.16, 10, dt);
      rig.spine.rotation.z = damp(rig.spine.rotation.z, 0, 10, dt);
      rig.leftLeg.rotation.x = damp(rig.leftLeg.rotation.x, rising ? -0.65 : 0.25, 10, dt);
      rig.leftKnee.rotation.x = damp(rig.leftKnee.rotation.x, rising ? 1.05 : 0.35, 10, dt);
      rig.rightLeg.rotation.x = damp(rig.rightLeg.rotation.x, rising ? 0.35 : -0.20, 10, dt);
      rig.rightKnee.rotation.x = damp(rig.rightKnee.rotation.x, rising ? 0.45 : 0.35, 10, dt);
      rig.leftShoulder.rotation.x = damp(rig.leftShoulder.rotation.x, -0.85, 10, dt);
      rig.rightShoulder.rotation.x = damp(rig.rightShoulder.rotation.x, -0.85, 10, dt);
      rig.leftElbow.rotation.x = damp(rig.leftElbow.rotation.x, -0.6, 10, dt);
      rig.rightElbow.rotation.x = damp(rig.rightElbow.rotation.x, -0.6, 10, dt);
      return;
    }

    if (speed > 0.35) {
      const strideFreq = speed > 7.5 ? speed * 1.15 : speed * 1.45;
      this.gaitPhase += dt * strideFreq;

      const curSin = Math.sin(this.gaitPhase);
      if ((this.prevSinPhase < 0 && curSin >= 0) || (this.prevSinPhase > 0 && curSin <= 0)) {
        this.audio.playFootstep(sprinting);
      }
      this.prevSinPhase = curSin;

      const amp = speed > 7.5 ? 0.88 : (speed > 4.5 ? 0.66 : 0.44);
      const legL = curSin * amp;
      const legR = -curSin * amp;
      const kneeL = Math.max(0.08, -Math.cos(this.gaitPhase) * (amp * 0.95));
      const kneeR = Math.max(0.08, Math.cos(this.gaitPhase) * (amp * 0.95));

      const baseHipY = (crouch ? 0.64 : 0.88) - landRatio * 0.22;
      const bob = Math.abs(Math.cos(this.gaitPhase)) * (speed > 7 ? 0.065 : 0.035);
      rig.hips.position.y = damp(rig.hips.position.y, baseHipY + bob, 18, dt);
      rig.hips.rotation.y = damp(rig.hips.rotation.y, Math.sin(this.gaitPhase) * 0.10, 14, dt);

      const leanForward = (crouch ? 0.32 : (speed > 7.5 ? 0.24 : 0.10)) + landRatio * 0.25;
      rig.spine.rotation.x = damp(rig.spine.rotation.x, leanForward, 12, dt);
      rig.spine.rotation.y = damp(rig.spine.rotation.y, -Math.sin(this.gaitPhase) * 0.08, 14, dt);
      rig.spine.rotation.z = damp(rig.spine.rotation.z, -this.turnVelocity * 0.18, 12, dt);
      rig.head.rotation.x = damp(rig.head.rotation.x, -leanForward * 0.45, 12, dt);
      rig.head.rotation.y = damp(rig.head.rotation.y, this.turnVelocity * 0.22, 12, dt);

      rig.leftLeg.rotation.x = damp(rig.leftLeg.rotation.x, legL + landRatio * 0.35, 20, dt);
      rig.rightLeg.rotation.x = damp(rig.rightLeg.rotation.x, legR + landRatio * 0.35, 20, dt);
      rig.leftKnee.rotation.x = damp(rig.leftKnee.rotation.x, kneeL + landRatio * 0.7, 20, dt);
      rig.rightKnee.rotation.x = damp(rig.rightKnee.rotation.x, kneeR + landRatio * 0.7, 20, dt);
      if (rig.leftAnkle && rig.rightAnkle) {
        rig.leftAnkle.rotation.x = damp(rig.leftAnkle.rotation.x, Math.cos(this.gaitPhase) * 0.22, 18, dt);
        rig.rightAnkle.rotation.x = damp(rig.rightAnkle.rotation.x, -Math.cos(this.gaitPhase) * 0.22, 18, dt);
      }

      const armAmp = amp * 0.82;
      rig.leftShoulder.rotation.x = -curSin * armAmp;
      rig.rightShoulder.rotation.x = curSin * armAmp;
      rig.leftElbow.rotation.x = -0.35 - Math.max(0, curSin) * 0.65;
      rig.rightElbow.rotation.x = -0.35 - Math.max(0, -curSin) * 0.65;
    } else {
      this.idlePhase += dt * 2.1;
      const breathe = Math.sin(this.idlePhase) * 0.015;
      const baseHipY = (crouch ? 0.64 : 0.88) - landRatio * 0.24;

      rig.hips.position.y = damp(rig.hips.position.y, baseHipY + breathe * 0.4, 14, dt);
      rig.hips.rotation.y = damp(rig.hips.rotation.y, 0, 10, dt);
      rig.spine.rotation.x = damp(rig.spine.rotation.x, (crouch ? 0.28 : 0.02) + landRatio * 0.28, 12, dt);
      rig.spine.rotation.z = damp(rig.spine.rotation.z, -this.turnVelocity * 0.12, 10, dt);
      rig.head.rotation.x = Math.sin(this.idlePhase * 0.7) * 0.03;
      rig.head.rotation.y = damp(rig.head.rotation.y, this.turnVelocity * 0.25, 10, dt);

      rig.leftLeg.rotation.x = damp(rig.leftLeg.rotation.x, landRatio * 0.32, 12, dt);
      rig.rightLeg.rotation.x = damp(rig.rightLeg.rotation.x, landRatio * 0.32, 12, dt);
      rig.leftKnee.rotation.x = damp(rig.leftKnee.rotation.x, landRatio * 0.65, 12, dt);
      rig.rightKnee.rotation.x = damp(rig.rightKnee.rotation.x, landRatio * 0.65, 12, dt);

      rig.leftShoulder.rotation.x = damp(rig.leftShoulder.rotation.x, Math.sin(this.idlePhase) * 0.04, 10, dt);
      rig.rightShoulder.rotation.x = damp(rig.rightShoulder.rotation.x, -Math.sin(this.idlePhase) * 0.04, 10, dt);
      rig.leftElbow.rotation.x = damp(rig.leftElbow.rotation.x, -0.14, 10, dt);
      rig.rightElbow.rotation.x = damp(rig.rightElbow.rotation.x, -0.14, 10, dt);
    }
  }

  updateCamera(dt, camera, targetPos, dist, height, sprinting) {
    const targetFov = this.cinematicCam ? 54 : (sprinting ? 68 : 62);
    if (Math.abs(this.currentFov - targetFov) > 0.05) {
      this.currentFov = damp(this.currentFov, targetFov, 7, dt);
      camera.fov = this.currentFov;
      camera.updateProjectionMatrix();
    }

    const effectiveDist = this.cinematicCam ? dist * 1.28 : dist;
    const effectivePitch = this.cinematicCam ? 0.18 + Math.sin(this._cineTime * 0.5) * 0.08 : this.camPitch;

    this._lookGoal.set(targetPos.x, targetPos.y + height * 0.9, targetPos.z);
    this.camLookTarget.lerp(this._lookGoal, 1 - Math.exp(-16 * dt));

    const horiz = Math.cos(effectivePitch) * effectiveDist;
    const vert = Math.sin(effectivePitch) * effectiveDist;
    this._desiredPos.set(
      this.camLookTarget.x - Math.sin(this.camYaw) * horiz,
      Math.max(0.45, this.camLookTarget.y + vert),
      this.camLookTarget.z - Math.cos(this.camYaw) * horiz
    );

    this.camPosCurrent.lerp(this._desiredPos, 1 - Math.exp(-14 * dt));
    camera.position.copy(this.camPosCurrent);
    camera.lookAt(this.camLookTarget);
  }

  updateCutsceneCamera(dt, camera) {
    this._cineTime += dt;
    if (Math.abs(this.currentFov - 50) > 0.05) {
      this.currentFov = damp(this.currentFov, 50, 5, dt);
      camera.fov = this.currentFov;
      camera.updateProjectionMatrix();
    }
    const p = this.mesh.position;
    const ang = this.currentYaw + 0.65 + Math.sin(this._cineTime * 0.45) * 0.35;
    this._lookGoal.set(p.x, p.y + 1.45, p.z);
    this.camLookTarget.lerp(this._lookGoal, 1 - Math.exp(-6 * dt));
    this._desiredPos.set(p.x + Math.sin(ang) * 4.2, p.y + 2.1, p.z + Math.cos(ang) * 4.2);
    this.camPosCurrent.lerp(this._desiredPos, 1 - Math.exp(-5 * dt));
    camera.position.copy(this.camPosCurrent);
    camera.lookAt(this.camLookTarget);
  }
}

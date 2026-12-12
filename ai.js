import * as THREE from 'three';
import {
  createPlayerCharacter, createCarMesh, createAutoRickshawMesh,
  createBusMesh, createTruckMesh, createPoliceCarMesh,
  createCowMesh, createDogMesh, createBirdMesh
} from './assets.js';

export class AISystem {
  constructor(scene, world, audio = null) {
    this.scene = scene;
    this.world = world;
    this.audio = audio;
    this.npcs = [];
    this.traffic = [];
    this.police = [];
    this.animals = [];

    this.wantedLevel = 0;
    this._evadeTimer = 0;
    this._violationCooldown = 0;

    const npcConfigs = [
      { x: -12, z: -10, role: 'shop', line: 'Namaste! Mumbai Super Bazaar has fresh Masala Chai & outfits!' },
      { x: 12, z: 10, role: 'shop', line: 'Highway Dhaba serves the hottest samosas on NH-48!' },
      { x: 56, z: -79, role: 'sit', line: 'Waiting for the 10:15 Express Train to Delhi...' },
      { x: -50, z: -15, role: 'walk', line: 'Grand Mall has new parking bays and rooftop lights!' },
      { x: -52, z: 16, role: 'talk', line: 'City Hospital doctors are on 24/7 duty.' },
      { x: 52, z: 16, role: 'talk', line: 'Obey the NH-48 traffic lights — Police Patrol is watching!' },
      { x: -105, z: -10, role: 'walk', line: 'Our village tractor can handle any muddy trail.' },
      { x: -135, z: -125, role: 'walk', line: 'International Airport terminal is open for deliveries!' },
      { x: -52, z: -68, role: 'sit', line: 'City School bell rings every morning at 8 AM.' },
      { x: 0, z: -26, role: 'walk', line: 'Check out the Auto Garage for custom paint and turbo upgrades!' },
      { x: 48, z: -120, role: 'walk', line: 'Cyber Hub skyscrapers look amazing at night!' },
      { x: -24, z: -15, role: 'sit', line: 'Waiting for the next City Metro train at Central Station.' },
      { x: -18, z: -200, role: 'walk', line: 'Golden Beach and the Arabian Sea are great for swimming!' },
      { x: 65, z: -202, role: 'talk', line: 'Cargo ships dock daily at Mumbai Sea Port.' }
    ];

    const npcColors = [0x3498db, 0x9b59b6, 0xf39c12, 0x1abc9c, 0xe74c3c];
    for (let i = 0; i < npcConfigs.length; i++) {
      const cfg = npcConfigs[i];
      const mesh = createPlayerCharacter(npcColors[i % npcColors.length], false);
      mesh.position.set(cfg.x, 0, cfg.z);
      this.scene.add(mesh);

      this.npcs.push({
        mesh,
        originX: cfg.x,
        originZ: cfg.z,
        targetX: cfg.x + 6,
        targetZ: cfg.z + 6,
        role: cfg.role,
        line: cfg.line,
        animTime: i
      });
    }

    const trafficColors = [0xecf0f1, 0xf1c40f, 0xe74c3c, 0x3498db, 0xbdc3c7, 0x2ecc71];
    // Northbound
    for (let i = 0; i < 4; i++) {
      const car = i === 2 ? createBusMesh(0x1e824c) : (i === 3 ? createAutoRickshawMesh(0x2e8b57) : createCarMesh(trafficColors[i % trafficColors.length]));
      car.position.set(3.5, 0, -180 + i * 95);
      this.scene.add(car);
      this.traffic.push({ mesh: car, axis: 'z', dir: 1, speed: i === 2 ? 10 : 13 + (i % 2) * 2 });
    }
    // Southbound
    for (let i = 0; i < 4; i++) {
      const car = i === 1 ? createTruckMesh(0xe67e22) : createCarMesh(trafficColors[(i + 2) % trafficColors.length]);
      car.position.set(-3.5, 0, 170 - i * 95);
      car.rotation.y = Math.PI;
      this.scene.add(car);
      this.traffic.push({ mesh: car, axis: 'z', dir: -1, speed: i === 1 ? 10 : 12 + (i % 2) * 2 });
    }
    // East-West
    for (let i = 0; i < 2; i++) {
      const car = createCarMesh(trafficColors[(i + 4) % trafficColors.length]);
      const dir = i === 0 ? 1 : -1;
      car.position.set(dir * -160, 0, i === 0 ? -37.5 : -42.5);
      car.rotation.y = dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      this.scene.add(car);
      this.traffic.push({ mesh: car, axis: 'x', dir, speed: 11 });
    }

    // Coastal Highway Traffic (z = -179.5 & -184.5)
    for (let i = 0; i < 2; i++) {
      const car = createCarMesh(trafficColors[(i + 1) % trafficColors.length]);
      const dir = i === 0 ? 1 : -1;
      car.position.set(dir * -140, 0, i === 0 ? -179.5 : -184.5);
      car.rotation.y = dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      this.scene.add(car);
      this.traffic.push({ mesh: car, axis: 'x', dir, speed: 13 });
    }

    // 2 Police Patrol Cars
    for (const [px, pz] of [[42, 15], [-38, -40]]) {
      const pMesh = createPoliceCarMesh();
      pMesh.position.set(px, 0, pz);
      this.scene.add(pMesh);
      this.police.push({ mesh: pMesh, homeX: px, homeZ: pz, speed: 18 });
    }

    // Wildlife: Cows, Dogs, Birds
    for (let i = 0; i < 4; i++) {
      const cow = createCowMesh();
      const cx = -90 - i * 16;
      const cz = 12 + (i % 2) * 14;
      cow.position.set(cx, 0, cz);
      this.scene.add(cow);
      this.animals.push({ kind: 'cow', mesh: cow, originX: cx, originZ: cz, targetX: cx + 4, targetZ: cz + 4, speed: 1.0, phase: i });
    }
    for (let i = 0; i < 4; i++) {
      const dog = createDogMesh();
      const dx = -22 + i * 18;
      const dz = -24 + (i % 2) * 32;
      dog.position.set(dx, 0, dz);
      this.scene.add(dog);
      this.animals.push({ kind: 'dog', mesh: dog, originX: dx, originZ: dz, targetX: dx + 6, targetZ: dz - 5, speed: 2.3, phase: i });
    }
    for (let i = 0; i < 6; i++) {
      const bird = createBirdMesh();
      const bx = 75 + i * 14;
      const bz = -40 + i * 20;
      bird.position.set(bx, 14 + (i % 3) * 3, bz);
      this.scene.add(bird);
      this.animals.push({ kind: 'bird', mesh: bird, originX: bx, originZ: bz, radius: 14 + i * 3, speed: 0.7 + i * 0.1, phase: i * 1.1 });
    }
  }

  findNearestNPC(pos, maxDist = 3.5) {
    for (const n of this.npcs) {
      if (n.mesh.position.distanceTo(pos) < maxDist) return n;
    }
    return null;
  }

  addWanted(amount = 1, onToast = null) {
    if (this._violationCooldown > 0) return;
    this._violationCooldown = 5.0;
    const prev = this.wantedLevel;
    this.wantedLevel = Math.min(3, this.wantedLevel + amount);
    this._evadeTimer = 0;
    if (this.wantedLevel > prev && onToast) {
      onToast(`Wanted Level ★${this.wantedLevel}! Evade Police or pay fine at Police Station.`);
    }
  }

  clearWanted() {
    this.wantedLevel = 0;
    this._evadeTimer = 0;
    if (this.audio) this.audio.updateSiren(false);
  }

  update(dt, playerPos, playerVehicle = null, onToast = null) {
    if (this._violationCooldown > 0) this._violationCooldown -= dt;

    // Traffic rule check (red light / speeding near police station)
    if (playerVehicle && Math.abs(playerVehicle.speed) > 16) {
      if (this.world.trafficLightState === 'red' && Math.abs(playerPos.z + 40) < 6 && Math.abs(playerPos.x) < 8) {
        this.addWanted(1, onToast);
      } else if (Math.abs(playerVehicle.speed) > 32 && Math.hypot(playerPos.x - 55, playerPos.z - 25) < 28) {
        this.addWanted(1, onToast);
      }
    }

    const isNight = this.world && (this.world.timeOfDay > 21 || this.world.timeOfDay < 5.5);

    // NPCs with daily routines (sitting / shopping / walking)
    for (const n of this.npcs) {
      if (n.mesh.position.distanceTo(playerPos) > 130) {
        n.mesh.visible = false;
        continue;
      }
      n.mesh.visible = true;
      const rig = n.mesh.userData.rig;
      if (n.role === 'sit' || isNight) {
        n.animTime += dt * 1.8;
        const sit = n.role === 'sit';
        rig.hips.position.y = sit ? 0.62 + Math.sin(n.animTime) * 0.01 : 0.88;
        rig.leftLeg.rotation.x = sit ? -1.2 : 0;
        rig.rightLeg.rotation.x = sit ? -1.2 : 0;
        rig.leftKnee.rotation.x = sit ? 1.2 : 0;
        rig.rightKnee.rotation.x = sit ? 1.2 : 0;
        rig.head.rotation.y = Math.sin(n.animTime * 0.7) * 0.25;
        rig.leftShoulder.rotation.x = sit ? -0.35 + Math.sin(n.animTime) * 0.06 : 0;
        rig.rightShoulder.rotation.x = sit ? -0.35 : 0;
        continue;
      }

      if (n.role === 'talk' && n.mesh.position.distanceTo(playerPos) < 12) {
        n.animTime += dt * 4.0;
        n.mesh.rotation.y = Math.atan2(playerPos.x - n.mesh.position.x, playerPos.z - n.mesh.position.z);
        rig.leftLeg.rotation.x = 0; rig.rightLeg.rotation.x = 0;
        rig.leftKnee.rotation.x = 0; rig.rightKnee.rotation.x = 0;
        rig.rightShoulder.rotation.x = -0.7 + Math.sin(n.animTime) * 0.28;
        rig.rightElbow.rotation.x = -0.85;
        rig.leftShoulder.rotation.x = -0.25 + Math.cos(n.animTime * 0.8) * 0.14;
        rig.head.rotation.x = Math.sin(n.animTime * 0.9) * 0.12;
        continue;
      }

      if (n.role === 'shop' && dist < 1.2) {
        n.animTime += dt * 2.2;
        rig.head.rotation.y = Math.sin(n.animTime) * 0.35;
        rig.rightShoulder.rotation.x = -0.55 + Math.sin(n.animTime * 1.5) * 0.22;
        rig.rightElbow.rotation.x = -0.6;
      }

      const dx = n.targetX - n.mesh.position.x;
      const dz = n.targetZ - n.mesh.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.8) {
        const range = n.role === 'shop' ? 8 : 22;
        n.targetX = n.originX + (Math.random() - 0.5) * range;
        n.targetZ = n.originZ + (Math.random() - 0.5) * range;
      } else {
        const ang = Math.atan2(dx, dz);
        n.mesh.rotation.y = ang;
        n.mesh.position.x += Math.sin(ang) * 1.7 * dt;
        n.mesh.position.z += Math.cos(ang) * 1.7 * dt;

        n.animTime += dt * 4.5;
        const s = Math.sin(n.animTime) * 0.45;
        rig.leftLeg.rotation.x = s;
        rig.rightLeg.rotation.x = -s;
        rig.leftKnee.rotation.x = Math.max(0.05, -Math.cos(n.animTime) * 0.35);
        rig.rightKnee.rotation.x = Math.max(0.05, Math.cos(n.animTime) * 0.35);
        rig.leftShoulder.rotation.x = -s * 0.7;
        rig.rightShoulder.rotation.x = s * 0.7;
      }
    }

    // Traffic AI
    const nsStop = this.world && this.world.trafficLightState !== 'green';
    for (const t of this.traffic) {
      if (t.mesh.position.distanceTo(playerPos) < 8.5) continue;
      if (t.axis === 'z' && nsStop) {
        const z = t.mesh.position.z;
        if (t.dir > 0 && z > -56 && z < -48) continue;
        if (t.dir < 0 && z < -24 && z > -32) continue;
      } else if (t.axis === 'x' && !nsStop) {
        const x = t.mesh.position.x;
        if (t.dir > 0 && x > -22 && x < -12) continue;
        if (t.dir < 0 && x < 22 && x > 12) continue;
      }

      if (t.axis === 'z') {
        t.mesh.position.z += t.dir * t.speed * dt;
        if (t.dir > 0 && t.mesh.position.z > 210) t.mesh.position.z = -210;
        if (t.dir < 0 && t.mesh.position.z < -210) t.mesh.position.z = 210;
      } else {
        t.mesh.position.x += t.dir * t.speed * dt;
        if (t.dir > 0 && t.mesh.position.x > 190) t.mesh.position.x = -190;
        if (t.dir < 0 && t.mesh.position.x < -190) t.mesh.position.x = 190;
      }

      const wheels = t.mesh.userData.wheels || [];
      const rad = t.mesh.userData.wheelRadius || 0.38;
      for (const w of wheels) w.rotation.x += (t.speed / rad) * dt;
    }

    // Police AI
    let minPoliceDist = 999;
    const flash = Math.floor(performance.now() / 180) % 2 === 0;
    for (const p of this.police) {
      const sl = p.mesh.userData.sirenLights;
      if (sl) {
        sl.barRed.visible = this.wantedLevel > 0 ? flash : true;
        sl.barBlue.visible = this.wantedLevel > 0 ? !flash : true;
      }
      if (this.wantedLevel > 0 && !this.world.currentInterior) {
        const dx = playerPos.x - p.mesh.position.x;
        const dz = playerPos.z - p.mesh.position.z;
        const d = Math.hypot(dx, dz);
        minPoliceDist = Math.min(minPoliceDist, d);
        if (d > 6.5 && d < 180) {
          const ang = Math.atan2(dx, dz);
          p.mesh.rotation.y = ang;
          const spd = p.speed + this.wantedLevel * 2.5;
          p.mesh.position.x += Math.sin(ang) * spd * dt;
          p.mesh.position.z += Math.cos(ang) * spd * dt;
          for (const w of (p.mesh.userData.wheels || [])) w.rotation.x += (spd / 0.38) * dt;
        }
      }
    }

    if (this.wantedLevel > 0) {
      if (this.audio) this.audio.updateSiren(minPoliceDist < 90);
      if (minPoliceDist > 90 || this.world.currentInterior) {
        this._evadeTimer += dt;
        if (this._evadeTimer > 7.5) {
          this.clearWanted();
          if (onToast) onToast('Police Evaded! Wanted Level Cleared.');
        }
      } else {
        this._evadeTimer = 0;
      }
    } else if (this.audio) {
      this.audio.updateSiren(false);
    }

    // Animals (Cows, Dogs, Birds)
    for (const a of this.animals) {
      if (a.mesh.position.distanceTo(playerPos) > 150) {
        a.mesh.visible = false;
        continue;
      }
      a.mesh.visible = true;
      a.phase += dt * (a.kind === 'bird' ? 1.2 : 4.2);

      if (a.kind === 'bird') {
        a.mesh.position.x = a.originX + Math.cos(a.phase * a.speed) * a.radius;
        a.mesh.position.z = a.originZ + Math.sin(a.phase * a.speed) * a.radius;
        a.mesh.rotation.y = -a.phase * a.speed;
        const flap = Math.sin(a.phase * 10) * 0.45;
        a.mesh.userData.wingL.rotation.z = flap;
        a.mesh.userData.wingR.rotation.z = -flap;
      } else {
        const dx = a.targetX - a.mesh.position.x;
        const dz = a.targetZ - a.mesh.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.7) {
          a.targetX = a.originX + (Math.random() - 0.5) * 18;
          a.targetZ = a.originZ + (Math.random() - 0.5) * 18;
        } else {
          const ang = Math.atan2(dx, dz);
          a.mesh.rotation.y = ang;
          a.mesh.position.x += Math.sin(ang) * a.speed * dt;
          a.mesh.position.z += Math.cos(ang) * a.speed * dt;
          const legs = a.mesh.userData.legs || [];
          const s = Math.sin(a.phase) * 0.35;
          if (legs.length === 4) {
            legs[0].rotation.x = s; legs[3].rotation.x = s;
            legs[1].rotation.x = -s; legs[2].rotation.x = -s;
          }
        }
      }
    }
  }
}

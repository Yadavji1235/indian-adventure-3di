import * as THREE from 'three';
import {
  createCarMesh, createSportsCarMesh, createBikeMesh,
  createAutoRickshawMesh, createBusMesh, createTruckMesh,
  createTractorMesh, createHelicopterMesh, createBoatMesh
} from './assets.js';

export const VEHICLE_SPECS = {
  car: { name: 'Indian Hatchback', maxSpeed: 34, accelRate: 24, color: 0xd63031 },
  sports: { name: 'Agni GT Sports', maxSpeed: 48, accelRate: 34, color: 0x00a8ff },
  bike: { name: 'Royal Cruiser Bike', maxSpeed: 39, accelRate: 28, color: 0x22272e },
  auto: { name: 'City Auto-Rickshaw', maxSpeed: 28, accelRate: 22, color: 0x2e8b57 },
  bus: { name: 'City Metro Bus', maxSpeed: 25, accelRate: 14, color: 0x1e824c },
  truck: { name: 'Highway Cargo Truck', maxSpeed: 24, accelRate: 12, color: 0xe67e22 },
  tractor: { name: 'Village Tractor', maxSpeed: 21, accelRate: 16, color: 0xc0392b },
  heli: { name: 'Pawan Hans Helicopter', maxSpeed: 46, accelRate: 26, color: 0x1565c0 },
  boat: { name: 'Ganga Speedboat', maxSpeed: 32, accelRate: 20, color: 0xe65100 }
};

export class VehicleSystem {
  constructor(scene, world, audio) {
    this.scene = scene;
    this.world = world;
    this.audio = audio;
    this.vehicles = [];
    this.lastVehicle = null;
    this.upgrades = { engine: 0, suspension: 0, brakes: 0, paint: 0xd63031, wheelStyle: 0 };

    this.spawnVehicle('Indian Hatchback', 'car', -5, -22, 0xd63031, 34, 24);
    this.spawnVehicle('Royal Cruiser Bike', 'bike', 5, -22, 0x22272e, 39, 28);
    this.spawnVehicle('City Auto-Rickshaw', 'auto', -9, -12, 0x2e8b57, 28, 22);
    this.spawnVehicle('Agni GT Sports', 'sports', -48, -10, 0x00a8ff, 48, 34);
    this.spawnVehicle('City Metro Bus', 'bus', -10, -48, 0x1e824c, 25, 14);
    this.spawnVehicle('Highway Cargo Truck', 'truck', 10, -52, 0xe67e22, 24, 12);
    this.spawnVehicle('Village Tractor', 'tractor', -100, -10, 0xc0392b, 21, 16);
    this.spawnVehicle('City Taxi', 'car', -5, 12, 0xf1c40f, 35, 25);
    this.spawnVehicle('Pawan Hans Helicopter', 'heli', 32, -14, 0x1565c0, 46, 26);
    this.spawnVehicle('Airport Helicopter', 'heli', -115, -135, 0x2e7d32, 46, 26);
    this.spawnVehicle('Ganga Speedboat', 'boat', 18, 74, 0xe65100, 32, 20);
    this.spawnVehicle('Sea Port Speedboat', 'boat', 65, -226, 0x00acc1, 35, 22);
  }

  applyUpgrades(up) {
    this.upgrades = { ...this.upgrades, ...up };
    const rimColors = [0xcfd5de, 0xf1c40f, 0x4b535e];
    for (const v of this.vehicles) {
      v.speedBonus = this.upgrades.engine * 3.5;
      v.gripBonus = this.upgrades.suspension * 0.08;
      v.brakeBonus = this.upgrades.brakes * 0.2;
      if ((v.driver || v === this.lastVehicle) && v.mesh.userData.paintMat) {
        v.mesh.userData.paintMat.color.setHex(this.upgrades.paint);
      }
      if ((v.driver || v === this.lastVehicle) && v.mesh.userData.rimMats) {
        const rc = rimColors[this.upgrades.wheelStyle] || 0xcfd5de;
        for (const rm of v.mesh.userData.rimMats) rm.color.setHex(rc);
      }
    }
  }

  spawnVehicle(name, type, x, z, color, maxSpeed, accelRate = 22, wheelStyle = 0) {
    let mesh;
    if (type === 'bike') mesh = createBikeMesh(color, wheelStyle);
    else if (type === 'sports') mesh = createSportsCarMesh(color, wheelStyle);
    else if (type === 'auto') mesh = createAutoRickshawMesh(color, wheelStyle);
    else if (type === 'bus') mesh = createBusMesh(color, wheelStyle);
    else if (type === 'truck') mesh = createTruckMesh(color, wheelStyle);
    else if (type === 'tractor') mesh = createTractorMesh(color, wheelStyle);
    else if (type === 'heli') mesh = createHelicopterMesh(color);
    else if (type === 'boat') mesh = createBoatMesh(color);
    else mesh = createCarMesh(color, wheelStyle);

    mesh.position.set(x, type === 'boat' ? 0.12 : 0, z);
    this.scene.add(mesh);

    const v = {
      name, type, mesh,
      speed: 0, verticalSpeed: 0, rotorSpin: 0,
      maxSpeed, accelRate,
      speedBonus: this.upgrades.engine * 3.5,
      gripBonus: this.upgrades.suspension * 0.08,
      brakeBonus: this.upgrades.brakes * 0.2,
      fuel: 100, steerAngle: 0, pitch: 0, roll: 0,
      driver: null
    };
    this.vehicles.push(v);
    return v;
  }

  findNearest(pos, maxDist = 5.0) {
    let best = null;
    let bestD = maxDist;
    for (const v of this.vehicles) {
      const d = v.mesh.position.distanceTo(pos);
      if (d < bestD) {
        bestD = d;
        best = v;
      }
    }
    return best;
  }

  enterVehicle(v, player) {
    v.driver = player;
    this.lastVehicle = v;
    player.inVehicle = v;
    this.audio.playInteract();
  }

  exitVehicle(v, player) {
    v.driver = null;
    v.speed *= 0.15;
    v.verticalSpeed = 0;
    if (v.type === 'heli' && v.mesh.position.y > 0.5) {
      v.mesh.position.y = 0;
    }
    player.inVehicle = null;
    const sideOffset = (v.type === 'bus' || v.type === 'truck' || v.type === 'heli') ? -3.0 : -2.3;
    const exitZ = v.type === 'boat' ? Math.min(v.mesh.position.z, 68) : v.mesh.position.z - Math.sin(v.mesh.rotation.y) * sideOffset;
    player.mesh.position.set(v.mesh.position.x + Math.cos(v.mesh.rotation.y) * sideOffset, 0, exitZ);
    this.audio.updateEngine(false, 0);
  }

  isOnRoad(x, z) {
    return Math.abs(x) < 7.5 || Math.abs(z + 40) < 6.0 || Math.abs(z - 15) < 5.5 || Math.abs(z + 182) < 6.0 || (Math.abs(z - 85) < 20 && Math.abs(x) < 8.5) || (x < -80 && z < -110);
  }

  update(dt, input) {
    for (const v of this.vehicles) {
      if (!v.driver) {
        if (v.type === 'heli' && v.rotorSpin > 0.05) {
          v.rotorSpin = Math.max(0, v.rotorSpin - dt * 6);
          if (v.mesh.userData.mainRotor) v.mesh.userData.mainRotor.rotation.y += v.rotorSpin * dt;
        }
        continue;
      }

      if (input.horn) {
        this.audio.playHorn(v.type);
        input.horn = false;
      }

      if (v.type === 'heli') {
        this.updateHelicopter(v, dt, input);
        continue;
      }
      if (v.type === 'boat') {
        this.updateBoat(v, dt, input);
        continue;
      }

      const onRoad = this.isOnRoad(v.mesh.position.x, v.mesh.position.z);
      const rainPenalty = (this.world.weather === 'rain' || this.world.weather === 'storm') ? 0.85 : 1.0;
      const tractorOffroad = v.type === 'tractor' ? 0.96 : 0.72;
      const grip = Math.min(1.15, (onRoad ? 1.0 : tractorOffroad) * rainPenalty + (v.gripBonus || 0));

      const prevSpeed = v.speed;
      const accel = input.gas
        ? (v.accelRate + (v.speedBonus || 0) * 0.5) * grip
        : (input.brake ? -v.accelRate * (1.35 + (v.brakeBonus || 0)) : 0);

      if (accel !== 0) {
        v.speed += accel * dt;
        v.fuel = Math.max(5, v.fuel - dt * 0.15);
      } else {
        v.speed *= Math.pow(onRoad ? 0.52 : 0.30, dt);
      }
      const effectiveMax = (v.maxSpeed + (v.speedBonus || 0)) * (onRoad ? 1.0 : tractorOffroad);
      v.speed = Math.max(-12, Math.min(effectiveMax, v.speed));

      v.steerAngle = THREE.MathUtils.lerp(v.steerAngle, input.steer * 0.52, 1 - Math.exp(-10 * dt));
      if (Math.abs(v.speed) > 0.35) {
        const dir = v.speed >= 0 ? 1 : -1;
        const turnRate = (v.type === 'bus' || v.type === 'truck' || v.type === 'tractor') ? 1.55 : (v.type === 'bike' || v.type === 'auto' ? 2.45 : 2.15);
        v.mesh.rotation.y -= v.steerAngle * 3.8 * turnRate * dir * dt * 0.5;
      }

      const nx = v.mesh.position.x + Math.sin(v.mesh.rotation.y) * v.speed * dt;
      const nz = v.mesh.position.z + Math.cos(v.mesh.rotation.y) * v.speed * dt;

      const halfSize = (v.type === 'bus' || v.type === 'truck') ? 1.6 : (v.type === 'bike' || v.type === 'auto' ? 0.75 : 1.15);
      let blocked = Math.abs(nx) > 335 || Math.abs(nz) > 335;
      if (!blocked) {
        for (const c of this.world.colliders) {
          if (nx > c.minX - halfSize && nx < c.maxX + halfSize && nz > c.minZ - halfSize && nz < c.maxZ + halfSize) {
            blocked = true;
            break;
          }
        }
      }

      if (!blocked) {
        v.mesh.position.x = nx;
        v.mesh.position.z = nz;
      } else {
        v.speed = -v.speed * 0.25;
      }

      const data = v.mesh.userData;
      const accelDelta = (v.speed - prevSpeed) / Math.max(0.001, dt);
      const targetPitch = THREE.MathUtils.clamp(-accelDelta * 0.0035, -0.07, 0.07);
      const targetRoll = v.type === 'bike'
        ? -v.steerAngle * 0.55 * Math.min(1, Math.abs(v.speed) / 14)
        : v.steerAngle * 0.14 * Math.min(1, Math.abs(v.speed) / 15);

      v.pitch = THREE.MathUtils.lerp(v.pitch, targetPitch, 1 - Math.exp(-10 * dt));
      v.roll = THREE.MathUtils.lerp(v.roll, targetRoll, 1 - Math.exp(-10 * dt));

      if (data.chassisGroup) {
        const roadBounce = Math.sin(performance.now() * 0.025) * (onRoad ? 0.005 : 0.025) * Math.min(1, Math.abs(v.speed) / 12);
        data.chassisGroup.rotation.x = v.pitch;
        data.chassisGroup.rotation.z = v.roll;
        data.chassisGroup.position.y = roadBounce;
      }

      if (data.steerWheels) {
        for (const sw of data.steerWheels) sw.rotation.y = -v.steerAngle;
      }
      if (data.wheels) {
        const rad = data.wheelRadius || 0.38;
        for (const w of data.wheels) w.rotation.x += (v.speed / rad) * dt;
      }
      if (data.tailMat) {
        data.tailMat.emissiveIntensity = (input.brake || v.speed < -0.5) ? 2.4 : 0.5;
      }
      if (data.beamMat) {
        const isDark = this.world.timeOfDay < 6.5 || this.world.timeOfDay > 17.8 || this.world.weather === 'rain' || this.world.weather === 'storm' || this.world.weather === 'mist';
        data.beamMat.opacity = isDark ? 0.28 : 0.05;
      }

      this.audio.updateEngine(true, Math.abs(v.speed) / effectiveMax, v.type);
    }
  }

  updateHelicopter(v, dt, input) {
    v.rotorSpin = THREE.MathUtils.lerp(v.rotorSpin, 22, 1 - Math.exp(-3 * dt));
    const data = v.mesh.userData;
    if (data.mainRotor) data.mainRotor.rotation.y += v.rotorSpin * dt;
    if (data.tailRotor) data.tailRotor.rotation.x += v.rotorSpin * 1.6 * dt;
    if (data.rotorBlurMat) data.rotorBlurMat.opacity = Math.min(0.42, (v.rotorSpin / 22) * 0.42);

    // Vertical Lift & Landing
    const lift = input.heliUp ? 13 : (input.heliDown ? -12 : 0);
    v.verticalSpeed = THREE.MathUtils.lerp(v.verticalSpeed, lift, 1 - Math.exp(-6 * dt));
    v.mesh.position.y = Math.max(0, Math.min(68, v.mesh.position.y + v.verticalSpeed * dt));

    const airborne = v.mesh.position.y > 0.35;
    if (airborne) {
      const accel = input.gas ? v.accelRate : (input.brake ? -v.accelRate * 0.8 : 0);
      if (accel !== 0) v.speed += accel * dt;
      else v.speed *= Math.pow(0.45, dt);
      v.speed = Math.max(-16, Math.min(v.maxSpeed, v.speed));
      v.mesh.rotation.y -= input.steer * 1.9 * dt;

      const nx = v.mesh.position.x + Math.sin(v.mesh.rotation.y) * v.speed * dt;
      const nz = v.mesh.position.z + Math.cos(v.mesh.rotation.y) * v.speed * dt;
      if (Math.abs(nx) < 330) v.mesh.position.x = nx;
      if (Math.abs(nz) < 330) v.mesh.position.z = nz;
    } else {
      v.speed *= Math.pow(0.15, dt);
    }

    const targetPitch = airborne ? (input.gas ? 0.18 : (input.brake ? -0.14 : 0)) : 0;
    const targetRoll = airborne ? -input.steer * 0.22 : 0;
    v.pitch = THREE.MathUtils.lerp(v.pitch, targetPitch, 1 - Math.exp(-7 * dt));
    v.roll = THREE.MathUtils.lerp(v.roll, targetRoll, 1 - Math.exp(-7 * dt));
    if (data.chassisGroup) {
      data.chassisGroup.rotation.x = v.pitch;
      data.chassisGroup.rotation.z = v.roll;
    }
    this.audio.updateEngine(true, Math.max(0.25, Math.abs(v.speed) / v.maxSpeed), 'heli');
  }

  updateBoat(v, dt, input) {
    const accel = input.gas ? v.accelRate : (input.brake ? -v.accelRate * 0.9 : 0);
    if (accel !== 0) v.speed += accel * dt;
    else v.speed *= Math.pow(0.42, dt);
    v.speed = Math.max(-10, Math.min(v.maxSpeed, v.speed));

    if (Math.abs(v.speed) > 0.3) {
      v.mesh.rotation.y -= input.steer * 1.85 * (v.speed >= 0 ? 1 : -1) * dt;
    }

    const nx = v.mesh.position.x + Math.sin(v.mesh.rotation.y) * v.speed * dt;
    const nz = v.mesh.position.z + Math.cos(v.mesh.rotation.y) * v.speed * dt;
    if (this.world.isInWater(nx, nz) && Math.abs(nx) < 330) {
      v.mesh.position.x = nx;
      v.mesh.position.z = nz;
    } else {
      v.speed = -v.speed * 0.2;
    }

    v.mesh.position.y = 0.12 + Math.sin(performance.now() * 0.004) * 0.08;
    const data = v.mesh.userData;
    if (data.prop) data.prop.rotation.z += (v.speed * 1.8 + 2) * dt;
    if (data.wakeMat && data.wakeMesh) {
      const spdRatio = Math.min(1, Math.abs(v.speed) / v.maxSpeed);
      data.wakeMat.opacity = spdRatio * 0.55;
      data.wakeMesh.scale.set(0.7 + spdRatio * 0.6, 1, 0.5 + spdRatio * 1.1);
    }
    if (data.chassisGroup) {
      data.chassisGroup.rotation.x = THREE.MathUtils.lerp(data.chassisGroup.rotation.x, -v.speed * 0.006, 1 - Math.exp(-6 * dt));
      data.chassisGroup.rotation.z = THREE.MathUtils.lerp(data.chassisGroup.rotation.z, input.steer * 0.14, 1 - Math.exp(-6 * dt));
    }
    this.audio.updateEngine(true, Math.abs(v.speed) / v.maxSpeed, 'boat');
  }
}

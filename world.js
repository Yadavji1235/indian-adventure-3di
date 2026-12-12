import * as THREE from 'three';
import { makeRoadTexture, makeRunwayTexture, makeBuildingTexture, makeGrassTexture, makeWaterTexture, makeWaterNormalTexture, makeAsphaltBumpTexture, makeAOTexture, makeGlowTexture, makeProceduralEnvTexture, createTrainSetMesh, createMetroTrainMesh, createCargoShipMesh } from './assets.js';

export const WORLD_LOCATIONS = [
  { name: 'City Square', x: 0, z: -18, type: 'landmark', color: '#ffab40' },
  { name: 'Aarav House', x: -18, z: 14, type: 'interior', color: '#69f0ae' },
  { name: 'Mumbai Super Bazaar', x: -18, z: -14, type: 'shop', color: '#ff9100' },
  { name: 'Highway Auto Garage', x: 18, z: -14, type: 'garage', color: '#40c4ff' },
  { name: 'Highway Dhaba', x: 18, z: 14, type: 'shop', color: '#ffd54f' },
  { name: 'City Hospital', x: -55, z: 25, type: 'hospital', color: '#ff5252' },
  { name: 'Police Station', x: 55, z: 25, type: 'police', color: '#448aff' },
  { name: 'Grand Mall', x: -55, z: -25, type: 'landmark', color: '#e040fb' },
  { name: 'City School', x: -55, z: -75, type: 'landmark', color: '#ffd740' },
  { name: 'Petrol Pump North', x: 18, z: 35, type: 'petrol', color: '#ff6e40' },
  { name: 'Petrol Pump South', x: -18, z: -110, type: 'petrol', color: '#ff6e40' },
  { name: 'International Airport', x: -145, z: -135, type: 'landmark', color: '#80d8ff' },
  { name: 'Railway Station', x: 60, z: -82, type: 'landmark', color: '#b388ff' },
  { name: 'Rural Village', x: -115, z: -10, type: 'landmark', color: '#a1887f' },
  { name: 'Emerald Forest', x: 115, z: -35, type: 'landmark', color: '#66bb6a' },
  { name: 'Sacred River', x: 0, z: 85, type: 'landmark', color: '#29b6f6' },
  { name: 'Himalayan Peaks', x: 0, z: 155, type: 'landmark', color: '#eceff1' },
  { name: 'Cyber Hub Skyscrapers', x: 55, z: -120, type: 'landmark', color: '#00e5ff' },
  { name: 'Central Metro Station', x: -34, z: -15, type: 'metro', color: '#26c6da' },
  { name: 'South Metro Station', x: -34, z: -85, type: 'metro', color: '#26c6da' },
  { name: 'North Metro Station', x: -34, z: 45, type: 'metro', color: '#26c6da' },
  { name: 'Skyline Penthouse', x: -35, z: 42, type: 'interior', color: '#ff80ab' },
  { name: 'Golden Beach', x: -20, z: -202, type: 'landmark', color: '#ffe082' },
  { name: 'Mumbai Sea Port', x: 65, z: -205, type: 'landmark', color: '#ff7043' },
  { name: 'Coastal Highway', x: 0, z: -182, type: 'landmark', color: '#90a4ae' },
  { name: 'Himalayan Snow Camp', x: 0, z: 142, type: 'landmark', color: '#e1f5fe' }
];

export class OpenWorld {
  constructor(scene, audio = null) {
    this.scene = scene;
    this.audio = audio;
    this.colliders = [];
    this.interactables = [];
    this.collectibles = [];
    this.timeOfDay = 9.5;
    this.weather = 'clear';
    this.autoWeather = true;
    this._weatherTimer = 0;
    this._lightningTimer = 4;
    this._lightningFlash = 0;

    this.train = null;
    this.trainProgress = -180;

    this.trafficLightState = 'green';
    this._trafficTimer = 0;
    this._tlRedMat = null;
    this._tlYellowMat = null;
    this._tlGreenMat = null;

    this.sunLight = null;
    this.hemiLight = null;
    this.sunDisc = null;
    this.moonDisc = null;
    this.clouds = [];
    this.cloudMat = null;
    this.waterTex = null;
    this.waterNormalTex = null;
    this.seaMesh = null;
    this.seaWaveBase = null;
    this.waveDetailEnabled = true;
    this.roadMat = null;
    this.puddles = [];
    this.grassInstanced = null;
    this.bushInstanced = null;
    this.starPoints = null;
    this.sunHalo = null;
    this.fillLight = null;
    this.aoTex = makeAOTexture();
    this.metroSpeed = 0;
    this.cityWindowMats = [];
    this.streetLampBulbs = [];
    this.streetLampPools = [];
    this.glowTex = makeGlowTexture();
    this.rainPoints = null;
    this.snowPoints = null;
    this.metroTrain = null;
    this.metroZ = -85;
    this.metroDir = 1;
    this.metroWait = 0;
    this.ridingMetro = false;

    this.currentInterior = null;
    this._exteriorReturnPos = new THREE.Vector3(0, 0, -18);
    this._interiorLight = null;
    this._interiorLightOn = true;

    this._noonSky = new THREE.Color(0x6eb8ff);
    this._sunsetSky = new THREE.Color(0xf28b50);
    this._nightSky = new THREE.Color(0x090e1c);
    this._skyColor = new THREE.Color();
    this._stormTint = new THREE.Color(0x1e2733);
    this._rainTint = new THREE.Color(0x3a4654);
    this._cloudTint = new THREE.Color(0x8899aa);
    this._interiorSky = new THREE.Color(0x11151e);
    this.scene.environment = makeProceduralEnvTexture();
    this.buildLighting();
    this.buildSkyAndClouds();
    this.buildEnvironment();
    this.buildExpandedCity();
    this.buildMegaCityExpansion();
    this.buildInteriors();
    this.buildCollectibles();
    this.buildTrafficLights();
    this.buildPuddles();
    this.buildInstancedGrass();
    this.buildInstancedBushes();
    this.buildRain();
    this.buildSnow();
    this.setWeather('clear');
  }

  buildLighting() {
    this.hemiLight = new THREE.HemisphereLight(0xaad8ff, 0x3b5323, 0.9);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff4de, 1.6);
    this.sunLight.position.set(60, 90, 40);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.025;
    this.sunLight.shadow.radius = 2.4;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 240;
    const d = 70;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.fillLight = new THREE.DirectionalLight(0x8bb8ff, 0.35);
    this.fillLight.position.set(-60, 45, -50);
    this.scene.add(this.fillLight);
  }

  buildSkyAndClouds() {
    this.sunDisc = new THREE.Mesh(new THREE.SphereGeometry(9, 14, 14), new THREE.MeshBasicMaterial({ color: 0xffe48f }));
    this.scene.add(this.sunDisc);
    this.sunHalo = new THREE.Mesh(
      new THREE.CircleGeometry(24, 24),
      new THREE.MeshBasicMaterial({ color: 0xffb74d, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    this.scene.add(this.sunHalo);
    this.moonDisc = new THREE.Mesh(new THREE.SphereGeometry(6.5, 12, 12), new THREE.MeshBasicMaterial({ color: 0xdbe8ff }));
    this.scene.add(this.moonDisc);

    // Night Starfield Dome
    const starCount = 320;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44;
      const r = 270;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) + 20;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.starPoints = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xeaf4ff, size: 1.8, transparent: true, opacity: 0.0 }));
    this.scene.add(this.starPoints);

    this.cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, transparent: true, opacity: 0.86 });
    const puffGeo = new THREE.DodecahedronGeometry(6, 1);

    for (let i = 0; i < 18; i++) {
      const cloud = new THREE.Group();
      for (let p = 0; p < 3; p++) {
        const puff = new THREE.Mesh(puffGeo, this.cloudMat);
        puff.position.set((p - 1) * 5.2, p === 1 ? 1.5 : 0, (p % 2) * 1.8);
        puff.scale.set(1.2, 0.55, 0.9);
        cloud.add(puff);
      }
      cloud.position.set(-220 + (i * 38) % 440, 62 + (i % 3) * 10, -180 + (i * 47) % 360);
      this.scene.add(cloud);
      this.clouds.push(cloud);
    }
  }

  addBoxCollider(x, z, w, d) {
    this.colliders.push({ minX: x - w * 0.5, maxX: x + w * 0.5, minZ: z - d * 0.5, maxZ: z + d * 0.5 });
  }

  buildTrafficLights() {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x2c3038, metalness: 0.6 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 5.5, 8), poleMat);
    pole.position.set(8.5, 2.75, -33);
    this.scene.add(pole);

    const box = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.8, 0.6), poleMat);
    box.position.set(8.5, 5.2, -33);
    this.scene.add(box);

    this._tlRedMat = new THREE.MeshBasicMaterial({ color: 0x330000 });
    this._tlYellowMat = new THREE.MeshBasicMaterial({ color: 0x332800 });
    this._tlGreenMat = new THREE.MeshBasicMaterial({ color: 0x00ff66 });

    const r = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), this._tlRedMat);
    r.position.set(8.5, 5.7, -32.7);
    const y = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), this._tlYellowMat);
    y.position.set(8.5, 5.2, -32.7);
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), this._tlGreenMat);
    g.position.set(8.5, 4.7, -32.7);
    this.scene.add(r, y, g);
  }

  buildEnvironment() {
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(780, 780),
      new THREE.MeshStandardMaterial({ map: makeGrassTexture(), roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    this.roadMat = new THREE.MeshStandardMaterial({ map: makeRoadTexture(), bumpMap: makeAsphaltBumpTexture(), bumpScale: 0.035, roughness: 0.68, metalness: 0.08 });
    const nh48 = new THREE.Mesh(new THREE.PlaneGeometry(14, 650), this.roadMat);
    nh48.rotation.x = -Math.PI / 2;
    nh48.position.y = 0.03;
    nh48.receiveShadow = true;
    this.scene.add(nh48);

    const ewRoad = new THREE.Mesh(new THREE.PlaneGeometry(420, 11), new THREE.MeshStandardMaterial({ color: 0x2a2d34, roughness: 0.78 }));
    ewRoad.rotation.x = -Math.PI / 2;
    ewRoad.position.set(0, 0.025, -40);
    ewRoad.receiveShadow = true;
    this.scene.add(ewRoad);

    // Cross Avenue at z = 25 (Hospital - Police Station)
    const crossRoad2 = new THREE.Mesh(new THREE.PlaneGeometry(160, 10), new THREE.MeshStandardMaterial({ color: 0x2a2d34, roughness: 0.78 }));
    crossRoad2.rotation.x = -Math.PI / 2;
    crossRoad2.position.set(0, 0.024, 15);
    crossRoad2.receiveShadow = true;
    this.scene.add(crossRoad2);

    const poleMat = new THREE.MeshStandardMaterial({ color: 0x454a54, metalness: 0.6, roughness: 0.4 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe082 });
    for (let z = -120; z <= 120; z += 40) {
      if (Math.abs(z - 85) < 18) continue;
      for (const side of [-8.2, 8.2]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 6.2, 6), poleMat);
        pole.position.set(side, 3.1, z);
        this.scene.add(pole);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), bulbMat);
        bulb.position.set(side * 0.92, 6.1, z);
        const pool = new THREE.Mesh(
          new THREE.PlaneGeometry(10, 10),
          new THREE.MeshBasicMaterial({ map: this.glowTex, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(side * 0.72, 0.042, z);
        pool.visible = false;
        this.scene.add(bulb, pool);
        this.streetLampBulbs.push(bulb);
        this.streetLampPools.push(pool);
      }
    }

    const bank = new THREE.Mesh(new THREE.PlaneGeometry(780, 42), new THREE.MeshStandardMaterial({ color: 0xc8b282, roughness: 0.95 }));
    bank.rotation.x = -Math.PI / 2;
    bank.position.set(0, 0.02, 85);
    bank.receiveShadow = true;
    this.scene.add(bank);

    this.waterTex = makeWaterTexture();
    this.waterNormalTex = makeWaterNormalTexture();
    const river = new THREE.Mesh(
      new THREE.PlaneGeometry(780, 32),
      new THREE.MeshPhysicalMaterial({ map: this.waterTex, normalMap: this.waterNormalTex, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 0.08, metalness: 0.42, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.5 })
    );
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, 0.06, 85);
    this.scene.add(river);

    const bridgeMat = new THREE.MeshStandardMaterial({ color: 0x9e9b93, roughness: 0.78 });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(16, 0.85, 38), bridgeMat);
    bridge.position.set(0, 0.48, 85);
    bridge.castShadow = true;
    bridge.receiveShadow = true;
    this.scene.add(bridge);
    for (const rx of [-7.7, 7.7]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.1, 38), bridgeMat);
      rail.position.set(rx, 1.35, 85);
      rail.castShadow = true;
      this.scene.add(rail);
    }

    const cityColors = ['#d8cfc2', '#bfd2e0', '#e3b08c', '#a8b5c2'];
    const plinthMat = new THREE.MeshStandardMaterial({ color: 0x3b3f47, roughness: 0.9 });
    for (let i = 0; i < 12; i++) {
      const x = (i % 2 === 0 ? -1 : 1) * (24 + (i % 3) * 20);
      const z = -95 + Math.floor(i / 2) * 24;
      if (Math.abs(x) < 25 && Math.abs(z) < 22) continue;
      if (Math.abs(x + 55) < 15 || Math.abs(x - 55) < 15) continue;
      const h = 14 + (i % 4) * 7;

      const plinth = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.5, 13.2), plinthMat);
      plinth.position.set(x, 0.25, z);
      plinth.receiveShadow = true;
      const ao = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), new THREE.MeshBasicMaterial({ map: this.aoTex, transparent: true, opacity: 0.65, depthWrite: false }));
      ao.rotation.x = -Math.PI / 2;
      ao.position.set(x, 0.04, z);
      this.scene.add(plinth, ao);

      const mat = new THREE.MeshStandardMaterial({
        map: makeBuildingTexture(cityColors[i % 4]),
        roughness: 0.5,
        emissive: new THREE.Color(0xffd27d),
        emissiveIntensity: 0
      });
      this.cityWindowMats.push(mat);

      const b = new THREE.Mesh(new THREE.BoxGeometry(12, h, 12), mat);
      b.position.set(x, h * 0.5, z);
      b.castShadow = true;
      b.receiveShadow = true;
      this.scene.add(b);
      this.addBoxCollider(x, z, 12, 12);
    }

    // Mumbai Super Bazaar Shop
    const shop = new THREE.Mesh(new THREE.BoxGeometry(10, 5, 8), new THREE.MeshStandardMaterial({ color: 0xe67e22, roughness: 0.6 }));
    shop.position.set(-18, 2.5, -14);
    shop.castShadow = true;
    this.scene.add(shop);
    const awning = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.25, 7.6), new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.7 }));
    awning.position.set(-12.2, 3.2, -14);
    this.scene.add(awning);
    this.addBoxCollider(-18, -14, 10, 8);
    this.interactables.push({ pos: new THREE.Vector3(-12, 0, -14), label: 'Enter Super Bazaar', type: 'interior', interiorId: 'shop', returnPos: new THREE.Vector3(-11, 0, -14) });

    // Highway Auto Garage
    const garage = new THREE.Mesh(new THREE.BoxGeometry(11, 5.2, 9), new THREE.MeshStandardMaterial({ color: 0x2980b9, roughness: 0.5 }));
    garage.position.set(18, 2.6, -14);
    garage.castShadow = true;
    garage.receiveShadow = true;
    this.scene.add(garage);
    const gBay = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.6, 6.2), new THREE.MeshStandardMaterial({ color: 0x1a252f }));
    gBay.position.set(12.4, 1.8, -14);
    this.scene.add(gBay);
    this.addBoxCollider(18, -14, 11, 9);
    this.interactables.push({ pos: new THREE.Vector3(11.5, 0, -14), label: 'Enter Auto Garage', type: 'interior', interiorId: 'garage', returnPos: new THREE.Vector3(10.5, 0, -14) });

    // Aarav's House (-18, 14)
    const house = new THREE.Mesh(new THREE.BoxGeometry(9, 4.4, 8), new THREE.MeshStandardMaterial({ color: 0xf4e4c1, roughness: 0.7 }));
    house.position.set(-18, 2.2, 14);
    house.castShadow = true;
    const hRoof = new THREE.Mesh(new THREE.ConeGeometry(6.8, 2.4, 4), new THREE.MeshStandardMaterial({ color: 0xa93226, roughness: 0.8 }));
    hRoof.position.set(-18, 5.6, 14);
    hRoof.rotation.y = Math.PI / 4;
    this.scene.add(house, hRoof);
    this.addBoxCollider(-18, 14, 9, 8);
    this.interactables.push({ pos: new THREE.Vector3(-12.5, 0, 14), label: 'Enter Home', type: 'interior', interiorId: 'house', returnPos: new THREE.Vector3(-11.5, 0, 14) });

    // Highway Dhaba Restaurant (18, 14)
    const dhaba = new THREE.Mesh(new THREE.BoxGeometry(10, 4.2, 8), new THREE.MeshStandardMaterial({ color: 0xd35400, roughness: 0.7 }));
    dhaba.position.set(18, 2.1, 14);
    dhaba.castShadow = true;
    const dCanopy = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.2, 7.2), new THREE.MeshStandardMaterial({ color: 0x27ae60 }));
    dCanopy.position.set(12.2, 2.8, 14);
    this.scene.add(dhaba, dCanopy);
    this.addBoxCollider(18, 14, 10, 8);
    this.interactables.push({ pos: new THREE.Vector3(12, 0, 14), label: 'Enter Highway Dhaba', type: 'interior', interiorId: 'dhaba', returnPos: new THREE.Vector3(11, 0, 14) });

    // Rural Village
    const mudMat = new THREE.MeshStandardMaterial({ color: 0xd1ad7b, roughness: 0.92 });
    const thatchMat = new THREE.MeshStandardMaterial({ color: 0x8a5e2b, roughness: 0.95 });
    for (let i = 0; i < 8; i++) {
      const x = -95 - (i % 4) * 18;
      const z = -22 + Math.floor(i / 4) * 22;
      const hut = new THREE.Mesh(new THREE.BoxGeometry(7, 3.8, 6), mudMat);
      hut.position.set(x, 1.9, z);
      hut.castShadow = true;
      this.scene.add(hut);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(5.5, 2.2, 4), thatchMat);
      roof.position.set(x, 4.9, z);
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      this.scene.add(roof);
      this.addBoxCollider(x, z, 7, 6);
    }

    // Forest
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c381f, roughness: 0.95 });
    const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x226b26, roughness: 0.85 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x2d8232, roughness: 0.85 });
    for (let i = 0; i < 48; i++) {
      const x = 68 + ((i * 37) % 135);
      const z = -110 + ((i * 53) % 150);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.62, 4.8, 7), trunkMat);
      trunk.position.set(x, 2.4, z);
      trunk.castShadow = true;
      this.scene.add(trunk);
      const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.8, 0), leafMat1);
      crown1.position.set(x, 5.4, z);
      crown1.castShadow = true;
      this.scene.add(crown1);
      const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.0, 0), leafMat2);
      crown2.position.set(x + 0.5, 7.1, z - 0.4);
      crown2.castShadow = true;
      this.scene.add(crown2);
      this.addBoxCollider(x, z, 1.2, 1.2);
    }

    // Mountains
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x6f6c66, roughness: 0.9 });
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.45 });
    for (let i = 0; i < 12; i++) {
      const x = -200 + i * 38;
      const z = 165 + (i % 2) * 28;
      const h = 42 + (i % 3) * 16;
      const peak = new THREE.Mesh(new THREE.ConeGeometry(36, h, 6), rockMat);
      peak.position.set(x, h * 0.5, z);
      peak.castShadow = true;
      this.scene.add(peak);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(13.5, h * 0.36, 6), snowMat);
      cap.position.set(x, h * 0.82, z);
      this.scene.add(cap);
    }

    // Railway Station & Express Train
    const platform = new THREE.Mesh(new THREE.BoxGeometry(44, 1.1, 9), new THREE.MeshStandardMaterial({ color: 0xa6a096, roughness: 0.85 }));
    platform.position.set(60, 0.55, -82);
    platform.receiveShadow = true;
    this.scene.add(platform);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(42, 0.4, 7), new THREE.MeshStandardMaterial({ color: 0xa83228, roughness: 0.6 }));
    canopy.position.set(60, 4.6, -82);
    this.scene.add(canopy);
    const track = new THREE.Mesh(new THREE.BoxGeometry(420, 0.15, 3.2), new THREE.MeshStandardMaterial({ color: 0x454952, metalness: 0.6 }));
    track.position.set(0, 0.08, -92);
    this.scene.add(track);
    this.train = createTrainSetMesh();
    this.train.position.set(-180, 0, -92);
    this.scene.add(this.train);
    this._trainHornCooldown = 0;

    // Station Benches & Ticket Booth
    const booth = new THREE.Mesh(new THREE.BoxGeometry(5, 3.2, 3), new THREE.MeshStandardMaterial({ color: 0xd35400 }));
    booth.position.set(60, 2.7, -80);
    this.scene.add(booth);

    // City Helipad (32, -14)
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.8, 0.2, 20), new THREE.MeshStandardMaterial({ color: 0x2c3e50, roughness: 0.7 }));
    pad.position.set(32, 0.1, -14);
    const hBar = new THREE.Mesh(new THREE.RingGeometry(4.2, 4.7, 24), new THREE.MeshBasicMaterial({ color: 0xffd54f, side: THREE.DoubleSide }));
    hBar.rotation.x = -Math.PI / 2;
    hBar.position.set(32, 0.22, -14);
    this.scene.add(pad, hBar);

    // River Boat Dock (18, 69)
    const dock = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.4, 8.5), new THREE.MeshStandardMaterial({ color: 0x6d4c41, roughness: 0.9 }));
    dock.position.set(18, 0.35, 69);
    this.scene.add(dock);
  }

  buildExpandedCity() {
    // 1. City Hospital (-55, 25)
    const hosp = new THREE.Mesh(new THREE.BoxGeometry(16, 10, 12), new THREE.MeshStandardMaterial({ color: 0xf7f9fc, roughness: 0.45 }));
    hosp.position.set(-55, 5, 25);
    hosp.castShadow = true;
    const redCrossMat = new THREE.MeshBasicMaterial({ color: 0xe53935 });
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 0.3), redCrossMat);
    crossH.position.set(-55, 7.5, 18.9);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.9, 3.2, 0.3), redCrossMat);
    crossV.position.set(-55, 7.5, 18.9);
    this.scene.add(hosp, crossH, crossV);
    this.addBoxCollider(-55, 25, 16, 12);
    this.interactables.push({ pos: new THREE.Vector3(-55, 0, 17.5), label: 'Enter City Hospital', type: 'interior', interiorId: 'hospital', returnPos: new THREE.Vector3(-55, 0, 16.5) });

    // 2. Police Station (55, 25)
    const pol = new THREE.Mesh(new THREE.BoxGeometry(15, 8, 12), new THREE.MeshStandardMaterial({ color: 0xdce6f2, roughness: 0.5 }));
    pol.position.set(55, 4, 25);
    pol.castShadow = true;
    const polTrim = new THREE.Mesh(new THREE.BoxGeometry(15.2, 1.4, 12.2), new THREE.MeshStandardMaterial({ color: 0x1565c0 }));
    polTrim.position.set(55, 7.5, 25);
    this.scene.add(pol, polTrim);
    this.addBoxCollider(55, 25, 15, 12);
    this.interactables.push({ pos: new THREE.Vector3(55, 0, 17.5), label: 'Enter Police Station', type: 'interior', interiorId: 'police', returnPos: new THREE.Vector3(55, 0, 16.5) });

    // 3. Grand Mall (-55, -25)
    const mall = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 16), new THREE.MeshStandardMaterial({ map: makeBuildingTexture('#394867', '#ffd166'), roughness: 0.35 }));
    mall.position.set(-55, 6, -25);
    mall.castShadow = true;
    const mallSign = new THREE.Mesh(new THREE.BoxGeometry(12, 2.2, 0.6), new THREE.MeshStandardMaterial({ color: 0x8e24aa, emissive: 0x6a1b9a, emissiveIntensity: 0.5 }));
    mallSign.position.set(-55, 11.2, -16.8);
    this.scene.add(mall, mallSign);
    this.addBoxCollider(-55, -25, 20, 16);

    // 4. City School (-55, -75)
    const school = new THREE.Mesh(new THREE.BoxGeometry(18, 7, 12), new THREE.MeshStandardMaterial({ color: 0xffe082, roughness: 0.65 }));
    school.position.set(-55, 3.5, -75);
    school.castShadow = true;
    this.scene.add(school);
    this.addBoxCollider(-55, -75, 18, 12);

    // 5. Two Petrol Pumps (18, 35) & (-18, -110)
    for (const [px, pz] of [[18, 35], [-18, -110]]) {
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(9, 0.6, 7), new THREE.MeshStandardMaterial({ color: 0xd32f2f, roughness: 0.4 }));
      canopy.position.set(px, 4.4, pz);
      canopy.castShadow = true;
      const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.4, 0.4), new THREE.MeshStandardMaterial({ color: 0xeeeeee }));
      p1.position.set(px - 3.6, 2.2, pz);
      const p2 = p1.clone();
      p2.position.x = px + 3.6;
      const pump = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.8, 0.9), new THREE.MeshStandardMaterial({ color: 0xffb300 }));
      pump.position.set(px, 0.9, pz);
      this.scene.add(canopy, p1, p2, pump);
      this.addBoxCollider(px, pz, 1.6, 1.2);
      this.interactables.push({ pos: new THREE.Vector3(px, 0, pz + 2.8), label: 'Refuel & Repair (₹50)', type: 'petrol' });
    }

    // 6. Parking Areas (Mall & Airport)
    const parkMat = new THREE.MeshStandardMaterial({ color: 0x32363e, roughness: 0.85 });
    for (const [pkx, pkz, pw, pd] of [[-55, -9, 18, 10], [-115, -135, 18, 14]]) {
      const lot = new THREE.Mesh(new THREE.PlaneGeometry(pw, pd), parkMat);
      lot.rotation.x = -Math.PI / 2;
      lot.position.set(pkx, 0.03, pkz);
      this.scene.add(lot);
    }

    // 7. International Airport (-145, -135)
    const runway = new THREE.Mesh(new THREE.PlaneGeometry(24, 140), new THREE.MeshStandardMaterial({ map: makeRunwayTexture(), roughness: 0.72 }));
    runway.rotation.x = -Math.PI / 2;
    runway.rotation.z = Math.PI / 2;
    runway.position.set(-155, 0.04, -155);
    this.scene.add(runway);

    const terminal = new THREE.Mesh(new THREE.BoxGeometry(28, 8, 14), new THREE.MeshStandardMaterial({ color: 0xcfd8dc, roughness: 0.4 }));
    terminal.position.set(-145, 4, -125);
    terminal.castShadow = true;
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.8, 18, 8), new THREE.MeshStandardMaterial({ color: 0x90a4ae }));
    tower.position.set(-124, 9, -128);
    const towerCab = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 2.8, 3, 8), new THREE.MeshStandardMaterial({ color: 0x263238 }));
    towerCab.position.set(-124, 19, -128);
    this.scene.add(terminal, tower, towerCab);
    this.addBoxCollider(-145, -125, 28, 14);
    this.addBoxCollider(-124, -128, 5.5, 5.5);

    // Parked Airliner on Runway
    const planeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.4 });
    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 18, 12), planeMat);
    fuselage.rotation.z = Math.PI / 2;
    fuselage.position.set(-165, 2.4, -155);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.25, 19), planeMat);
    wing.position.set(-165, 2.1, -155);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(2.5, 3.8, 0.3), new THREE.MeshStandardMaterial({ color: 0xe65100 }));
    tail.position.set(-173, 4.2, -155);
    this.scene.add(fuselage, wing, tail);
  }


  buildMegaCityExpansion() {
    // 1. Cyber Hub Skyscrapers (East-South Business District)
    const skyColors = ['#2b3a4a', '#37474f', '#1c313a', '#455a64'];
    for (let i = 0; i < 6; i++) {
      const sx = 38 + (i % 2) * 28;
      const sz = -115 - Math.floor(i / 2) * 24;
      const sh = 30 + (i % 3) * 11;
      const mat = new THREE.MeshStandardMaterial({
        map: makeBuildingTexture(skyColors[i % 4], '#80deea'),
        roughness: 0.25, metalness: 0.55,
        emissive: new THREE.Color(0x80deea), emissiveIntensity: 0
      });
      this.cityWindowMats.push(mat);
      const tower = new THREE.Mesh(new THREE.BoxGeometry(14, sh, 14), mat);
      tower.position.set(sx, sh * 0.5, sz);
      tower.castShadow = true;
      tower.receiveShadow = true;
      const crown = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.9, 14.4), new THREE.MeshBasicMaterial({ color: 0x00e5ff }));
      crown.position.set(sx, sh + 0.45, sz);
      const tao = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshBasicMaterial({ map: this.aoTex, transparent: true, opacity: 0.7, depthWrite: false }));
      tao.rotation.x = -Math.PI / 2;
      tao.position.set(sx, 0.04, sz);
      this.scene.add(tower, crown, tao);
      this.addBoxCollider(sx, sz, 14, 14);
    }

    // 2. Skyline Luxury Apartments & Penthouse Tower (-35, 42)
    const pentMat = new THREE.MeshStandardMaterial({
      map: makeBuildingTexture('#e0d7c6', '#ffe082'),
      roughness: 0.3, metalness: 0.35,
      emissive: new THREE.Color(0xffd54f), emissiveIntensity: 0
    });
    this.cityWindowMats.push(pentMat);
    const pentTower = new THREE.Mesh(new THREE.BoxGeometry(15, 34, 15), pentMat);
    pentTower.position.set(-35, 17, 42);
    pentTower.castShadow = true;
    this.scene.add(pentTower);
    this.addBoxCollider(-35, 42, 15, 15);
    this.interactables.push({ pos: new THREE.Vector3(-35, 0, 33.5), label: 'Enter Luxury Penthouse', type: 'interior', interiorId: 'penthouse', returnPos: new THREE.Vector3(-35, 0, 32) });

    // Make Grand Mall enterable
    this.interactables.push({ pos: new THREE.Vector3(-55, 0, -15.5), label: 'Enter Grand Mall', type: 'interior', interiorId: 'mall', returnPos: new THREE.Vector3(-55, 0, -14) });

    // 3. Elevated Metro Viaduct & 3 Metro Stations (x = -34, y = 8.5)
    const viaduct = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.9, 230), new THREE.MeshStandardMaterial({ color: 0x78909c, roughness: 0.7 }));
    viaduct.position.set(-34, 8.2, -45);
    this.scene.add(viaduct);
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x607d8b, roughness: 0.8 });
    for (let pz = -150; pz <= 60; pz += 26) {
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.0, 8.2, 8), pillarMat);
      pil.position.set(-34, 4.1, pz);
      this.scene.add(pil);
    }
    const stationMat = new THREE.MeshStandardMaterial({ color: 0x00838f, roughness: 0.4 });
    for (const [sz, sName] of [[-85, 'South Metro'], [-15, 'Central Metro'], [45, 'North Metro']]) {
      const plat = new THREE.Mesh(new THREE.BoxGeometry(10, 0.7, 18), new THREE.MeshStandardMaterial({ color: 0xb0bec5 }));
      plat.position.set(-34, 8.3, sz);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.4, 18), stationMat);
      roof.position.set(-34, 12.2, sz);
      const kiosk = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.6, 4.2), stationMat);
      kiosk.position.set(-28.5, 1.3, sz);
      this.scene.add(plat, roof, kiosk);
      this.interactables.push({ pos: new THREE.Vector3(-26, 0, sz), label: `Board Metro (${sName})`, type: 'metro_board', stationZ: sz });
    }
    this.metroTrain = createMetroTrainMesh();
    this.metroTrain.position.set(-34, 8.75, -85);
    this.scene.add(this.metroTrain);

    // 4. Coastal Highway (z = -182), Golden Beach (z = -202), Arabian Sea (z = -255)
    const coastalRoad = new THREE.Mesh(new THREE.PlaneGeometry(440, 12), new THREE.MeshStandardMaterial({ color: 0x2a2d34, roughness: 0.72 }));
    coastalRoad.rotation.x = -Math.PI / 2;
    coastalRoad.position.set(0, 0.03, -182);
    this.scene.add(coastalRoad);

    const sand = new THREE.Mesh(new THREE.PlaneGeometry(780, 44), new THREE.MeshStandardMaterial({ color: 0xe6c88a, roughness: 0.95 }));
    sand.rotation.x = -Math.PI / 2;
    sand.position.set(0, 0.02, -206);
    this.scene.add(sand);

    const seaGeo = new THREE.PlaneGeometry(780, 110, 44, 14);
    this.seaWaveBase = new Float32Array(seaGeo.attributes.position.array);
    const sea = new THREE.Mesh(seaGeo, new THREE.MeshPhysicalMaterial({ map: this.waterTex, normalMap: this.waterNormalTex, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.07, metalness: 0.48, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.7 }));
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(0, 0.08, -268);
    this.seaMesh = sea;
    const foam = new THREE.Mesh(new THREE.PlaneGeometry(780, 4.5), new THREE.MeshBasicMaterial({ color: 0xe0f7fa, transparent: true, opacity: 0.38, depthWrite: false }));
    foam.rotation.x = -Math.PI / 2;
    foam.position.set(0, 0.09, -214.5);
    this.scene.add(sea, foam);

    // Beach Palm Trees
    const palmTrunk = new THREE.MeshStandardMaterial({ color: 0x6d4c41 });
    const palmLeaf = new THREE.MeshStandardMaterial({ color: 0x2e7d32 });
    for (let i = 0; i < 10; i++) {
      const px = -90 + i * 22;
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 5.2, 6), palmTrunk);
      tr.position.set(px, 2.6, -198);
      const top = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.4, 6), palmLeaf);
      top.position.set(px, 5.4, -198);
      this.scene.add(tr, top);
    }

    // 5. Mumbai Sea Port (65, -205)
    const pier = new THREE.Mesh(new THREE.BoxGeometry(34, 1.2, 24), new THREE.MeshStandardMaterial({ color: 0x546e7a, roughness: 0.85 }));
    pier.position.set(65, 0.6, -210);
    const crane = new THREE.Mesh(new THREE.BoxGeometry(2.4, 15, 2.4), new THREE.MeshStandardMaterial({ color: 0xf57c00 }));
    crane.position.set(60, 7.5, -212);
    const boom = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.8, 16), new THREE.MeshStandardMaterial({ color: 0xf57c00 }));
    boom.position.set(60, 14.5, -218);
    this.scene.add(pier, crane, boom);
    const ship = createCargoShipMesh();
    ship.position.set(82, 0, -238);
    this.scene.add(ship);

    // 6. Snow-dusted Himalayan Foothill Pines
    const snowPineMat = new THREE.MeshStandardMaterial({ color: 0xdbe9f4, roughness: 0.7 });
    for (let i = 0; i < 12; i++) {
      const hx = -110 + i * 20;
      const hz = 132 + (i % 2) * 10;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(2.2, 6.2, 6), snowPineMat);
      cone.position.set(hx, 3.1, hz);
      this.scene.add(cone);
    }
  }

  buildInteriors() {
    // Dedicated Interior Wing at z = -460
    const configs = [
      { id: 'house', x: -80, wall: 0xf5e6cc, floor: 0x8d6e63, label: 'Aarav Home' },
      { id: 'shop', x: -30, wall: 0xffe0b2, floor: 0x546e7a, label: 'Mumbai Super Bazaar' },
      { id: 'dhaba', x: 20, wall: 0xffcc80, floor: 0x6d4c41, label: 'Highway Dhaba' },
      { id: 'police', x: 70, wall: 0xdce6f2, floor: 0x37474f, label: 'Police Station' },
      { id: 'garage', x: 120, wall: 0xcfd8dc, floor: 0x263238, label: 'Auto Garage Bay' },
      { id: 'hospital', x: 170, wall: 0xffffff, floor: 0xe3f2fd, label: 'City Hospital' },
      { id: 'mall', x: 220, wall: 0xf3e5f5, floor: 0xeceff1, label: 'Grand Mall Atrium' },
      { id: 'penthouse', x: 270, wall: 0xfff8e1, floor: 0x4e342e, label: 'Luxury Penthouse' }
    ];

    this._interiorLight = new THREE.PointLight(0xfff3d6, 1.4, 30);
    this._interiorLight.position.set(0, 4.5, -460);
    this.scene.add(this._interiorLight);

    for (const cfg of configs) {
      const z = -460;
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), new THREE.MeshStandardMaterial({ color: cfg.floor, roughness: 0.8 }));
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(cfg.x, 0.05, z);
      this.scene.add(floor);

      const wallMat = new THREE.MeshStandardMaterial({ color: cfg.wall, roughness: 0.85, side: THREE.DoubleSide });
      const backW = new THREE.Mesh(new THREE.PlaneGeometry(18, 6), wallMat);
      backW.position.set(cfg.x, 3, z - 8);
      const leftW = new THREE.Mesh(new THREE.PlaneGeometry(16, 6), wallMat);
      leftW.rotation.y = Math.PI / 2;
      leftW.position.set(cfg.x - 9, 3, z);
      const rightW = leftW.clone();
      rightW.position.x = cfg.x + 9;
      this.scene.add(backW, leftW, rightW);

      // Counter / Table / Bed props
      const counter = new THREE.Mesh(new THREE.BoxGeometry(5, 1.1, 1.6), new THREE.MeshStandardMaterial({ color: 0x4e342e }));
      counter.position.set(cfg.x, 0.55, z - 4);
      this.scene.add(counter);

      // Exit Door
      const door = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.2, 0.3), new THREE.MeshStandardMaterial({ color: 0x2e7d32 }));
      door.position.set(cfg.x, 1.6, z + 7.5);
      this.scene.add(door);
      this.interactables.push({ pos: new THREE.Vector3(cfg.x, 0, z + 6.5), label: 'Exit to Street', type: 'exit_interior' });

      // Light switch
      this.interactables.push({ pos: new THREE.Vector3(cfg.x - 6.5, 0, z + 5), label: 'Toggle Room Light', type: 'light_switch' });

      if (cfg.id === 'house') {
        const bed = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.6, 3.4), new THREE.MeshStandardMaterial({ color: 0xe65100 }));
        bed.position.set(cfg.x + 5.5, 0.3, z - 4);
        this.scene.add(bed);
        this.interactables.push({ pos: new THREE.Vector3(cfg.x + 4, 0, z - 3.5), label: 'Rest & Heal (+Full HP)', type: 'rest' });
      } else if (cfg.id === 'shop' || cfg.id === 'dhaba') {
        this.interactables.push({ pos: new THREE.Vector3(cfg.x, 0, z - 2.2), label: cfg.id === 'shop' ? 'Open Shop Counter' : 'Order Dhaba Meal', type: 'shop' });
      } else if (cfg.id === 'police') {
        this.interactables.push({ pos: new THREE.Vector3(cfg.x, 0, z - 2.2), label: 'Pay Fine / Clear Wanted', type: 'clear_wanted' });
      } else if (cfg.id === 'garage') {
        this.interactables.push({ pos: new THREE.Vector3(cfg.x, 0, z - 2.2), label: 'Open Garage Customization', type: 'garage' });
      } else if (cfg.id === 'hospital') {
        this.interactables.push({ pos: new THREE.Vector3(cfg.x, 0, z - 2.2), label: 'Hospital Medical Bay (Heal)', type: 'hospital' });
      } else if (cfg.id === 'mall') {
        this.interactables.push({ pos: new THREE.Vector3(cfg.x, 0, z - 2.2), label: 'Mall Boutique & Food Court', type: 'shop' });
      } else if (cfg.id === 'penthouse') {
        const pBed = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.7, 3.6), new THREE.MeshStandardMaterial({ color: 0x8e24aa }));
        pBed.position.set(cfg.x + 5, 0.35, z - 4);
        this.scene.add(pBed);
        this.interactables.push({ pos: new THREE.Vector3(cfg.x + 4, 0, z - 2.5), label: 'Penthouse Suite Rest (+Full HP)', type: 'rest' });
      }

      // Collider walls for interior
      this.addBoxCollider(cfg.x, z - 8.5, 18, 1);
      this.addBoxCollider(cfg.x, z + 8.5, 18, 1);
      this.addBoxCollider(cfg.x - 9.5, z, 1, 16);
      this.addBoxCollider(cfg.x + 9.5, z, 1, 16);
    }
  }

  enterInterior(interiorId, player, returnPos) {
    const xMap = { house: -80, shop: -30, dhaba: 20, police: 70, garage: 120, hospital: 170, mall: 220, penthouse: 270 };
    const ix = xMap[interiorId] ?? -80;
    this.currentInterior = interiorId;
    if (returnPos) this._exteriorReturnPos.copy(returnPos);
    else this._exteriorReturnPos.copy(player.mesh.position);

    player.mesh.position.set(ix, 0.1, -455);
    this._interiorLight.position.set(ix, 4.5, -460);
    this._interiorLight.intensity = this._interiorLightOn ? 1.5 : 0.15;
  }

  exitInterior(player) {
    this.currentInterior = null;
    player.mesh.position.copy(this._exteriorReturnPos);
  }

  toggleInteriorLight() {
    this._interiorLightOn = !this._interiorLightOn;
    if (this._interiorLight) this._interiorLight.intensity = this._interiorLightOn ? 1.5 : 0.15;
    return this._interiorLightOn;
  }

  buildCollectibles() {
    const spots = [
      { x: -12, z: 6, item: null, reward: 150, label: '₹150 Rupee Pouch' },
      { x: 14, z: -32, item: null, reward: 200, label: '₹200 Rupee Pouch' },
      { x: -102, z: 4, item: { id: 'stepwell_key', name: 'Stepwell Key', type: 'key', qty: 1, desc: 'Ancient carved key from the Village' }, reward: 250, label: 'Stepwell Key' },
      { x: -145, z: -135, item: { id: 'airport_pass', name: 'VIP Airport Pass', type: 'key', qty: 1, desc: 'Security clearance for Runway' }, reward: 300, label: 'Airport Pass' },
      { x: 95, z: -20, item: { id: 'forest_herb', name: 'Himalayan Herb', type: 'consumable', qty: 1, desc: 'Restores +60 HP when used' }, reward: 200, label: 'Himalayan Herb' },
      { x: 0, z: 148, item: { id: 'monsoon_relic', name: 'Monsoon Relic', type: 'mission', qty: 1, desc: 'Sacred artifact from the Himalayas' }, reward: 500, label: 'Monsoon Relic' },
      { x: 55, z: -120, item: null, reward: 300, label: 'Cyber Hub Bonus ₹300' },
      { x: -34, z: -15, item: { id: 'metro_card', name: 'Metro Smart Card', type: 'key', qty: 1, desc: 'VIP pass for City Metro' }, reward: 200, label: 'Metro Smart Card' },
      { x: -20, z: -204, item: { id: 'sea_pearl', name: 'Arabian Sea Pearl', type: 'mission', qty: 1, desc: 'Rare pearl found on Golden Beach' }, reward: 400, label: 'Arabian Sea Pearl' },
      { x: 65, z: -208, item: null, reward: 350, label: 'Sea Port Cargo ₹350' },
      { x: -35, z: 32, item: null, reward: 250, label: 'Penthouse Keycard ₹250' },
      { x: 0, z: 142, item: { id: 'snow_crystal', name: 'Himalayan Crystal', type: 'mission', qty: 1, desc: 'Glowing ice crystal from Snow Camp' }, reward: 450, label: 'Himalayan Crystal' }
    ];
    const geo = new THREE.OctahedronGeometry(0.42, 0);
    for (const s of spots) {
      const mat = new THREE.MeshStandardMaterial({ color: s.item ? 0x40c4ff : 0xffd54f, emissive: s.item ? 0x0288d1 : 0xff8f00, emissiveIntensity: 0.7, metalness: 0.7, roughness: 0.2 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(s.x, 1.0, s.z);
      this.scene.add(mesh);
      this.collectibles.push({ ...s, mesh, collected: false });
    }
  }

  buildPuddles() {
    const geo = new THREE.CircleGeometry(2.6, 12);
    const mat = new THREE.MeshStandardMaterial({ color: 0x3b5a75, roughness: 0.05, metalness: 0.85, transparent: true, opacity: 0.65 });
    for (let i = 0; i < 14; i++) {
      const p = new THREE.Mesh(geo, mat);
      p.rotation.x = -Math.PI / 2;
      p.position.set((i % 2 === 0 ? -2.8 : 2.8), 0.045, -110 + i * 18);
      p.visible = false;
      this.scene.add(p);
      this.puddles.push(p);
    }
  }

  buildInstancedGrass() {
    const count = 1200;
    const geo = new THREE.ConeGeometry(0.18, 0.55, 3);
    geo.translate(0, 0.27, 0);
    const mat = new THREE.MeshStandardMaterial({ color: 0x498a36, roughness: 0.85 });
    this.grassInstanced = new THREE.InstancedMesh(geo, mat, count);
    const dummy = new THREE.Object3D();

    let placed = 0;
    let tries = 0;
    while (placed < count && tries < count * 3) {
      tries++;
      const x = (Math.random() - 0.5) * 270;
      const z = (Math.random() - 0.5) * 270;
      if (Math.abs(x) < 11 || Math.abs(z - 85) < 22 || Math.abs(z + 40) < 9 || Math.abs(z - 15) < 8) continue;
      dummy.position.set(x, 0, z);
      dummy.rotation.y = Math.random() * Math.PI;
      const s = 0.7 + Math.random() * 0.9;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      this.grassInstanced.setMatrixAt(placed, dummy.matrix);
      placed++;
    }
    this.grassInstanced.count = placed;
    this.scene.add(this.grassInstanced);
  }


  buildInstancedBushes() {
    const count = 240;
    const geo = new THREE.DodecahedronGeometry(0.65, 0);
    geo.translate(0, 0.45, 0);
    const mat = new THREE.MeshStandardMaterial({ color: 0x2f7028, roughness: 0.88 });
    this.bushInstanced = new THREE.InstancedMesh(geo, mat, count);
    const dummy = new THREE.Object3D();
    let placed = 0, tries = 0;
    while (placed < count && tries < count * 4) {
      tries++;
      const x = (Math.random() - 0.5) * 290;
      const z = (Math.random() - 0.5) * 290;
      if (Math.abs(x) < 13 || Math.abs(z - 85) < 22 || Math.abs(z + 40) < 10 || Math.abs(z - 15) < 10 || z < -190) continue;
      dummy.position.set(x, 0, z);
      dummy.rotation.y = Math.random() * Math.PI;
      const s = 0.7 + Math.random() * 0.9;
      dummy.scale.set(s * 1.2, s * 0.85, s);
      dummy.updateMatrix();
      this.bushInstanced.setMatrixAt(placed, dummy.matrix);
      placed++;
    }
    this.bushInstanced.count = placed;
    this.scene.add(this.bushInstanced);
  }

  buildSnow() {
    const count = 750;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 70;
      pos[i * 3 + 1] = Math.random() * 24;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 70;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: 0xffffff, map: makeGlowTexture('rgba(255,255,255,0.95)', 'rgba(255,255,255,0)'), size: 0.42, transparent: true, opacity: 0.9, depthWrite: false });
    this.snowPoints = new THREE.Points(geo, mat);
    this.snowPoints.visible = false;
    this.scene.add(this.snowPoints);
  }

  buildRain() {
    const count = 900;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 60;
      pos[i * 3 + 1] = Math.random() * 25;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: 0xbcd8ff, size: 0.22, transparent: true, opacity: 0.72 });
    this.rainPoints = new THREE.Points(geo, mat);
    this.rainPoints.visible = false;
    this.scene.add(this.rainPoints);
  }

  setQualityPreset(q) {
    if (this.grassInstanced) this.grassInstanced.visible = (q !== 'low');
    if (this.bushInstanced) this.bushInstanced.visible = (q !== 'low');
    this.waveDetailEnabled = (q === 'high' || q === 'ultra');
    this.sunLight.castShadow = (q !== 'low');
    const res = q === 'ultra' ? 2048 : (q === 'high' ? 1024 : 512);
    this.sunLight.shadow.mapSize.set(res, res);
    for (let i = 0; i < this.clouds.length; i++) {
      this.clouds[i].visible = q === 'low' ? i < 6 : true;
    }
  }

  setLowEndMode(isLow) {
    this.setQualityPreset(isLow ? 'low' : 'medium');
  }

  setWeather(w) {
    this.weather = w;
    const wet = (w === 'rain' || w === 'storm');
    this.rainPoints.visible = wet;
    for (const p of this.puddles) p.visible = wet;

    if (this.roadMat) {
      this.roadMat.roughness = wet ? 0.16 : 0.72;
      this.roadMat.metalness = wet ? 0.52 : 0.05;
    }
    if (this.cloudMat) {
      this.cloudMat.color.setHex(w === 'storm' ? 0x4f5b66 : (w === 'rain' ? 0x7c8a99 : (w === 'cloudy' ? 0xd2dbe6 : 0xffffff)));
      this.cloudMat.opacity = w === 'clear' ? 0.8 : 0.96;
    }
    if (w === 'clear') this.scene.fog = new THREE.FogExp2(0x88bbee, 0.0018);
    else if (w === 'cloudy') this.scene.fog = new THREE.FogExp2(0x9fb0c4, 0.0040);
    else if (w === 'rain') this.scene.fog = new THREE.FogExp2(0x526478, 0.0072);
    else if (w === 'storm') this.scene.fog = new THREE.FogExp2(0x2f3b4a, 0.0092);
    else if (w === 'mist') this.scene.fog = new THREE.FogExp2(0xc4d0dc, 0.0115);
  }

  isInWater(x, z) {
    if (this.currentInterior) return false;
    const inRiver = Math.abs(z - 85) < 15.2 && Math.abs(x) > 8.4;
    const inSea = z < -218;
    return inRiver || inSea;
  }

  update(dt, playerPos) {
    // Auto-changing weather every 90s when enabled
    if (this.autoWeather) {
      this._weatherTimer += dt;
      if (this._weatherTimer > 90) {
        this._weatherTimer = 0;
        const cycle = ['clear', 'cloudy', 'rain', 'storm', 'mist'];
        const next = cycle[(cycle.indexOf(this.weather) + 1) % cycle.length];
        this.setWeather(next);
      }
    }

    // Thunderstorm lightning
    if (this.weather === 'storm') {
      this._lightningTimer -= dt;
      if (this._lightningTimer <= 0) {
        this._lightningTimer = 6 + Math.random() * 9;
        this._lightningFlash = 1.0;
        if (this.audio) this.audio.playThunder();
      }
    }
    if (this._lightningFlash > 0) this._lightningFlash = Math.max(0, this._lightningFlash - dt * 4.5);

    // Traffic light cycle
    this._trafficTimer = (this._trafficTimer + dt) % 14;
    if (this._trafficTimer < 7) this.trafficLightState = 'green';
    else if (this._trafficTimer < 9) this.trafficLightState = 'yellow';
    else this.trafficLightState = 'red';

    if (this._tlRedMat) {
      this._tlRedMat.color.setHex(this.trafficLightState === 'red' ? 0xff1744 : 0x330000);
      this._tlYellowMat.color.setHex(this.trafficLightState === 'yellow' ? 0xffd600 : 0x332800);
      this._tlGreenMat.color.setHex(this.trafficLightState === 'green' ? 0x00e676 : 0x003314);
    }

    this.timeOfDay = (this.timeOfDay + dt * (24 / 720)) % 24;
    const angle = (this.timeOfDay / 24) * Math.PI * 2 - Math.PI / 2;
    const sunY = Math.sin(angle);
    const sunX = Math.cos(angle);

    this.sunLight.position.set(playerPos.x + sunX * 95, Math.max(12, sunY * 105), playerPos.z + 40);
    this.sunLight.target.position.copy(playerPos);

    if (this.sunDisc) {
      this.sunDisc.position.set(playerPos.x + sunX * 220, sunY * 220, playerPos.z - 80);
      this.sunDisc.visible = sunY > -0.15 && !this.currentInterior;
    }
    if (this.sunHalo) {
      this.sunHalo.position.set(playerPos.x + sunX * 216, sunY * 216, playerPos.z - 80);
      this.sunHalo.lookAt(playerPos.x, 2, playerPos.z);
      this.sunHalo.visible = sunY > -0.15 && !this.currentInterior && this.weather === 'clear';
    }
    if (this.moonDisc) {
      this.moonDisc.position.set(playerPos.x - sunX * 220, -sunY * 220, playerPos.z - 80);
      this.moonDisc.visible = sunY < 0.15 && !this.currentInterior;
    }
    if (this.starPoints) {
      this.starPoints.position.set(playerPos.x, 0, playerPos.z);
      this.starPoints.visible = !this.currentInterior && sunY < 0.08;
      this.starPoints.material.opacity = sunY < 0.08 ? Math.min(0.9, (0.08 - sunY) * 2.5) : 0;
    }

    const isDay = sunY > 0;
    const isTwilight = sunY > -0.18 && sunY <= 0.25;
    const weatherDim = this.weather === 'storm' ? 0.42 : (this.weather === 'rain' ? 0.55 : (this.weather === 'cloudy' ? 0.75 : 1.0));

    this.sunLight.intensity = (isDay ? 0.45 + sunY * 1.15 : 0.22) * weatherDim + this._lightningFlash * 2.5;
    this.sunLight.color.setHex(this._lightningFlash > 0.2 ? 0xdbeeff : (isTwilight ? 0xff9a52 : (isDay ? 0xfff5e4 : 0x6f8fd6)));
    this.hemiLight.intensity = (isDay ? 0.85 * weatherDim : 0.35) + this._lightningFlash * 0.8;

    if (this.currentInterior) {
      this._skyColor.copy(this._interiorSky);
    } else if (isTwilight) {
      const t = (sunY + 0.18) / 0.43;
      this._skyColor.copy(this._nightSky).lerp(this._sunsetSky, Math.sin(t * Math.PI));
    } else if (isDay) {
      this._skyColor.copy(this._sunsetSky).lerp(this._noonSky, Math.min(1, (sunY - 0.25) * 1.6));
    } else {
      this._skyColor.copy(this._nightSky);
    }

    if (!this.currentInterior) {
      if (this.weather === 'storm') this._skyColor.lerp(this._stormTint, 0.7);
      else if (this.weather === 'rain') this._skyColor.lerp(this._rainTint, 0.55);
      else if (this.weather === 'cloudy') this._skyColor.lerp(this._cloudTint, 0.35);
    }

    this.scene.background = this._skyColor;
    if (this.weather === 'clear' && this.scene.fog) this.scene.fog.color.copy(this._skyColor);

    const nightFactor = isDay ? 0 : 0.75;
    for (const m of this.cityWindowMats) m.emissiveIntensity = nightFactor;
    const lampsOn = !isDay || this.weather === 'rain' || this.weather === 'storm';
    for (let i = 0; i < this.streetLampBulbs.length; i++) {
      const b = this.streetLampBulbs[i];
      b.visible = lampsOn;
      if (this.streetLampPools[i]) {
        this.streetLampPools[i].visible = lampsOn && !this.currentInterior && Math.abs(b.position.z - playerPos.z) < 120;
      }
    }

    for (const c of this.clouds) {
      c.position.x += dt * 2.2;
      if (c.position.x > 240) c.position.x = -240;
    }

    if (this.waterTex) this.waterTex.offset.x += dt * 0.045;
    if (this.waterNormalTex) {
      this.waterNormalTex.offset.x -= dt * 0.032;
      this.waterNormalTex.offset.y += dt * 0.022;
    }
    if (this.waveDetailEnabled && this.seaMesh && this.seaWaveBase && !this.currentInterior && playerPos.z < -120) {
      const t = performance.now() * 0.0022;
      const arr = this.seaMesh.geometry.attributes.position.array;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 2] = this.seaWaveBase[i + 2] + Math.sin(this.seaWaveBase[i] * 0.08 + t) * 0.28 + Math.cos(this.seaWaveBase[i + 1] * 0.14 + t * 1.3) * 0.18;
      }
      this.seaMesh.geometry.attributes.position.needsUpdate = true;
    }

    if (this._trainHornCooldown > 0) this._trainHornCooldown -= dt;
    if (this.train) {
      this.trainProgress += dt * 18;
      if (this.trainProgress > 220) this.trainProgress = -220;
      this.train.position.x = this.trainProgress;
      if (this.audio && this._trainHornCooldown <= 0 && Math.abs(this.trainProgress - 50) < 4 && Math.hypot(playerPos.x - 60, playerPos.z + 82) < 130) {
        this._trainHornCooldown = 10;
        this.audio.playTrainHorn();
      }
    }

    for (const col of this.collectibles) {
      if (!col.collected) col.mesh.rotation.y += dt * 2.4;
    }


    // Moving Metro Train with smooth ease-in/ease-out braking at stations (-85, -15, 45)
    if (this.metroTrain) {
      if (this.metroWait > 0) {
        this.metroWait -= dt;
        this.metroSpeed = THREE.MathUtils.lerp(this.metroSpeed, 0, 1 - Math.exp(-8 * dt));
      } else {
        let minStationDist = 999;
        for (const stZ of [-85, -15, 45]) {
          const ahead = (stZ - this.metroZ) * this.metroDir;
          if (ahead > 0 && ahead < minStationDist) minStationDist = ahead;
        }
        const targetSpd = minStationDist < 14 ? Math.max(4.5, (minStationDist / 14) * 18) : 18;
        this.metroSpeed = THREE.MathUtils.lerp(this.metroSpeed, targetSpd, 1 - Math.exp(-3.5 * dt));

        const prevZ = this.metroZ;
        this.metroZ += this.metroDir * this.metroSpeed * dt;
        for (const stZ of [-85, -15, 45]) {
          if ((prevZ < stZ && this.metroZ >= stZ) || (prevZ > stZ && this.metroZ <= stZ)) {
            this.metroZ = stZ;
            this.metroWait = 3.5;
            this.metroSpeed = 0;
            if (this.audio && Math.hypot(playerPos.x + 34, playerPos.z - stZ) < 60) this.audio.playMetroChime();
          }
        }
        if (this.metroZ >= 55) this.metroDir = -1;
        else if (this.metroZ <= -95) this.metroDir = 1;
        this.metroTrain.position.z = this.metroZ;
      }
    }

    // Mountain Snow Effect when in Himalayas (z > 118)
    if (this.snowPoints) {
      const inSnow = !this.currentInterior && playerPos.z > 118;
      this.snowPoints.visible = inSnow;
      if (inSnow) {
        this.snowPoints.position.set(playerPos.x, 0, playerPos.z);
        const sArr = this.snowPoints.geometry.attributes.position.array;
        for (let i = 1; i < sArr.length; i += 3) {
          sArr[i] -= dt * 5.2;
          if (sArr[i] < 0) sArr[i] = 24;
        }
        this.snowPoints.geometry.attributes.position.needsUpdate = true;
      }
    }

    if (this.rainPoints && this.rainPoints.visible && !this.currentInterior) {
      this.rainPoints.position.set(playerPos.x, 0, playerPos.z);
      const arr = this.rainPoints.geometry.attributes.position.array;
      const windX = this.weather === 'storm' ? 5.5 : 2.2;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i] += dt * windX;
        arr[i + 1] -= dt * (this.weather === 'storm' ? 34 : 26);
        if (arr[i] > 30) arr[i] = -30;
        if (arr[i + 1] < 0) arr[i + 1] = 24;
      }
      this.rainPoints.geometry.attributes.position.needsUpdate = true;
    }
  }
}

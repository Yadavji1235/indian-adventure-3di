const SAVE_KEY = 'open_world_indian_adventure_v2';

export class SaveSystem {
  static getDefault() {
    return {
      selectedCharacter: 0,
      customization: {
        outfit: 0,      // 0..4
        hairStyle: 0,   // 0..3
        shoeColor: 0,   // 0..3
        backpack: 1     // 0..3 (0 = none)
      },
      unlockedOutfits: [0, 1, 2],
      unlockedVehicles: ['car', 'bike', 'auto'],
      vehicleUpgrades: {
        engine: 0,      // 0..3
        suspension: 0,  // 0..3
        brakes: 0,      // 0..3
        paint: 0xd63031,
        wheelStyle: 0   // 0=Standard, 1=Sport, 2=OffRoad
      },
      health: 100,
      stamina: 100,
      currency: 2000,
      pos: { x: 0, y: 0, z: -18 },
      checkpoint: { x: 0, y: 0, z: -18 },
      activeMissionId: 1,
      completedMissions: [],
      inventory: [
        { id: 'chai_flask', name: 'Chai Flask', type: 'consumable', qty: 1, desc: 'Restores +40 HP & Full Stamina' },
        { id: 'house_key', name: 'Aarav House Key', type: 'key', qty: 1, desc: 'Unlocks your home in City Square' }
      ],
      discoveredLocations: ['City Square'],
      achievements: [],
      wantedLevel: 0,
      timeOfDay: 9.5,
      weather: 'clear',
      autoWeather: true,
      quality: 'medium',
      showFps: false,
      volumes: { master: 0.8, music: 0.65, sfx: 0.85 }
    };
  }

  static hasSave() {
    try {
      return !!(localStorage.getItem(SAVE_KEY) || localStorage.getItem('open_world_indian_adventure_v1'));
    } catch {
      return false;
    }
  }

  static load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem('open_world_indian_adventure_v1');
      if (!raw) return this.getDefault();
      const parsed = JSON.parse(raw);
      const def = this.getDefault();
      return {
        ...def,
        ...parsed,
        customization: { ...def.customization, ...(parsed.customization || {}) },
        vehicleUpgrades: { ...def.vehicleUpgrades, ...(parsed.vehicleUpgrades || {}) },
        volumes: { ...def.volumes, ...(parsed.volumes || {}) },
        pos: { ...def.pos, ...(parsed.pos || {}) },
        checkpoint: { ...def.checkpoint, ...(parsed.checkpoint || {}) },
        inventory: Array.isArray(parsed.inventory) ? parsed.inventory : def.inventory,
        discoveredLocations: Array.isArray(parsed.discoveredLocations) ? parsed.discoveredLocations : def.discoveredLocations,
        achievements: Array.isArray(parsed.achievements) ? parsed.achievements : def.achievements,
        completedMissions: Array.isArray(parsed.completedMissions) ? parsed.completedMissions : def.completedMissions,
        unlockedOutfits: Array.isArray(parsed.unlockedOutfits) ? parsed.unlockedOutfits : def.unlockedOutfits,
        unlockedVehicles: Array.isArray(parsed.unlockedVehicles) ? parsed.unlockedVehicles : def.unlockedVehicles
      };
    } catch {
      return this.getDefault();
    }
  }

  static save(data) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Save failed:', e);
    }
  }

  static reset() {
    try {
      localStorage.removeItem(SAVE_KEY);
      localStorage.removeItem('open_world_indian_adventure_v1');
    } catch {}
    return this.getDefault();
  }
}

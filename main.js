import * as THREE from 'three';
import { AudioSystem } from './audio.js';
import { SaveSystem } from './storage.js';
import { OpenWorld, WORLD_LOCATIONS } from './world.js';
import { PlayerController } from './player.js';
import { VehicleSystem, VEHICLE_SPECS } from './vehicles.js';
import { MissionSystem, MISSIONS, ACHIEVEMENTS } from './missions.js';
import { AISystem } from './ai.js';
import { InputController } from './input.js';


function showLoadingError(errMsg) {
  const ls = document.getElementById('loading-screen');
  const lt = document.getElementById('loading-text');
  if (ls) ls.classList.add('active');
  if (lt) {
    lt.style.color = '#ff5252';
    lt.textContent = `Error: ${errMsg}. Please reload in Android Chrome with WebGL enabled.`;
  }
}
window.addEventListener('error', e => showLoadingError(e.message || 'Unexpected game error'));
window.addEventListener('unhandledrejection', e => showLoadingError((e.reason && e.reason.message) || 'Module load failed'));

const container = document.getElementById('game-container');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.2, 520);

const audio = new AudioSystem();
const input = new InputController();
const world = new OpenWorld(scene, audio);
const player = new PlayerController(scene, world, audio);
const vehicles = new VehicleSystem(scene, world, audio);
const ai = new AISystem(scene, world, audio);

let gameState = 'menu';
let currentSave = SaveSystem.load();
let toastTimer = 0;
let missionBannerTimer = 0;
let collectedCount = 0;
let fpsFrames = 0;
let fpsAccum = 0;
let currentFps = 60;
let lowFpsStreak = 0;

// Loading Screen Sequence
(() => {
  const fill = document.getElementById('loading-fill');
  const txt = document.getElementById('loading-text');
  const steps = [
    [35, 'Loading City, Airport & Interiors...'],
    [70, 'Spawning Vehicles, Wildlife & Traffic...'],
    [100, 'Ready!']
  ];
  let i = 0;
  const iv = setInterval(() => {
    if (i < steps.length) {
      fill.style.width = `${steps[i][0]}%`;
      txt.textContent = steps[i][1];
      i++;
    } else {
      clearInterval(iv);
      window.__gameBooted = true;
      document.getElementById('loading-screen').classList.remove('active');
      document.getElementById('main-menu').classList.add('active');
    }
  }, 260);
})();

function showToast(msg, duration = 3.2) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  toastTimer = duration;
}

function unlockAchievement(id) {
  if (currentSave.achievements.includes(id)) return;
  const ach = ACHIEVEMENTS.find(a => a.id === id);
  if (!ach) return;
  currentSave.achievements.push(id);
  player.currency += ach.reward;
  audio.playAchievement();
  showToast(`Achievement Unlocked: ${ach.title} (+₹${ach.reward})`, 4.0);
}

function showMissionCompleteBanner(mission, completedCount, totalCount) {
  const banner = document.getElementById('mission-complete-banner');
  if (!banner) return;
  document.getElementById('mc-title').textContent = mission.title;
  document.getElementById('mc-reward').textContent = `+₹ ${mission.reward.toLocaleString()}`;
  document.getElementById('mc-count').textContent = `${completedCount} / ${totalCount} Completed`;
  banner.classList.remove('hidden');
  missionBannerTimer = 4.0;
  const flash = document.getElementById('mission-flash');
  if (flash) {
    flash.classList.remove('hidden');
    setTimeout(() => flash.classList.add('hidden'), 950);
  }
  player.currentFov = 56;
  camera.fov = 56;
  camera.updateProjectionMatrix();

  if (completedCount >= 1) unlockAchievement('first_mission');
  if (completedCount >= 10) unlockAchievement('missions_10');
  if (completedCount >= 30) unlockAchievement('missions_30');
}

function openStoryCutscene(lines, onDone) {
  if (!lines || lines.length === 0) {
    if (onDone) onDone();
    return;
  }
  gameState = 'cutscene';
  let idx = 0;
  let typeIv = null;
  let typing = false;
  const bar = document.getElementById('cutscene-bar');
  const spk = document.getElementById('cutscene-speaker');
  const txt = document.getElementById('cutscene-text');
  const lbTop = document.getElementById('cutscene-letterbox-top');
  const lbBot = document.getElementById('cutscene-letterbox-bot');

  const showLine = () => {
    if (typeIv) clearInterval(typeIv);
    const full = lines[idx].text;
    spk.textContent = lines[idx].speaker;
    txt.textContent = '';
    let c = 0;
    typing = true;
    audio.playInteract();
    typeIv = setInterval(() => {
      c += 2;
      txt.textContent = full.slice(0, c);
      if (c >= full.length) {
        clearInterval(typeIv);
        typing = false;
      }
    }, 24);
  };
  const finish = () => {
    if (typeIv) clearInterval(typeIv);
    bar.classList.add('hidden');
    if (lbTop) lbTop.classList.add('hidden');
    if (lbBot) lbBot.classList.add('hidden');
    gameState = 'playing';
    if (onDone) onDone();
  };

  showLine();
  bar.classList.remove('hidden');
  if (lbTop) lbTop.classList.remove('hidden');
  if (lbBot) lbBot.classList.remove('hidden');
  document.getElementById('btn-cutscene-next').onclick = () => {
    if (typing) {
      clearInterval(typeIv);
      typing = false;
      txt.textContent = lines[idx].text;
      return;
    }
    idx++;
    if (idx >= lines.length) finish();
    else showLine();
  };
  document.getElementById('btn-cutscene-skip').onclick = finish;
}

function openPuzzleModal(mission, callback) {
  gameState = 'paused';
  const modal = document.getElementById('puzzle-modal');
  document.getElementById('puzzle-question').textContent = mission.question;
  const optsEl = document.getElementById('puzzle-options');
  optsEl.innerHTML = '';
  mission.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'btn secondary';
    btn.textContent = opt;
    btn.onclick = () => {
      modal.classList.remove('active');
      gameState = 'playing';
      callback(idx === mission.correct);
    };
    optsEl.appendChild(btn);
  });
  modal.classList.add('active');
}

const missions = new MissionSystem(scene, audio, showToast, openPuzzleModal, showMissionCompleteBanner, openStoryCutscene);

function applyGraphicsQuality(q) {
  currentSave.quality = q;
  document.querySelectorAll('#graphics-presets button').forEach(b => b.classList.toggle('active', b.dataset.q === q));
  if (q === 'low') {
    renderer.setPixelRatio(0.85);
    renderer.shadowMap.enabled = false;
    camera.far = 360;
  } else if (q === 'medium') {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.35));
    renderer.shadowMap.enabled = true;
    camera.far = 500;
  } else if (q === 'high') {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.shadowMap.enabled = true;
    camera.far = 620;
  } else {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.0));
    renderer.shadowMap.enabled = true;
    camera.far = 740;
  }
  camera.updateProjectionMatrix();
  world.setQualityPreset(q);
}

function startGame(isNew) {
  audio.startBackgroundMusic();
  currentSave = isNew ? SaveSystem.reset() : SaveSystem.load();

  player.setCharacterPreset(currentSave.selectedCharacter);
  player.applyCustomization(currentSave.customization);
  player.health = currentSave.health;
  player.stamina = currentSave.stamina;
  player.currency = currentSave.currency;
  player.mesh.position.set(currentSave.pos.x, 0, currentSave.pos.z);

  world.timeOfDay = currentSave.timeOfDay;
  world.autoWeather = currentSave.autoWeather !== false;
  world.setWeather(currentSave.weather || 'clear');
  ai.wantedLevel = currentSave.wantedLevel || 0;
  vehicles.applyUpgrades(currentSave.vehicleUpgrades);

  applyGraphicsQuality(currentSave.quality || 'medium');
  document.getElementById('fps-badge').classList.toggle('hidden', !currentSave.showFps);
  document.getElementById('btn-toggle-fps').textContent = `FPS Monitor: ${currentSave.showFps ? 'ON' : 'OFF'}`;
  document.getElementById('btn-toggle-fps').classList.toggle('active', !!currentSave.showFps);
  document.getElementById('btn-toggle-autoweather').textContent = `Auto Weather: ${world.autoWeather ? 'ON' : 'OFF'}`;
  document.getElementById('btn-toggle-autoweather').classList.toggle('active', world.autoWeather);
  document.querySelectorAll('#weather-select button').forEach(b => b.classList.toggle('active', b.dataset.w === world.weather));
  document.getElementById('vol-master').value = Math.round(currentSave.volumes.master * 100);
  document.getElementById('val-master').textContent = `${Math.round(currentSave.volumes.master * 100)}%`;
  document.getElementById('vol-music').value = Math.round(currentSave.volumes.music * 100);
  document.getElementById('val-music').textContent = `${Math.round(currentSave.volumes.music * 100)}%`;
  document.getElementById('vol-sfx').value = Math.round(currentSave.volumes.sfx * 100);
  document.getElementById('val-sfx').textContent = `${Math.round(currentSave.volumes.sfx * 100)}%`;
  document.querySelectorAll('.char-card').forEach(c => c.classList.toggle('active', Number(c.dataset.char) === currentSave.selectedCharacter));
  document.querySelectorAll('#outfit-select button').forEach(b => b.classList.toggle('active', Number(b.dataset.outfit) === currentSave.customization.outfit));
  document.querySelectorAll('#hair-select button').forEach(b => b.classList.toggle('active', Number(b.dataset.hair) === currentSave.customization.hairStyle));
  document.querySelectorAll('#shoe-select button').forEach(b => b.classList.toggle('active', Number(b.dataset.shoe) === currentSave.customization.shoeColor));
  document.querySelectorAll('#pack-select button').forEach(b => b.classList.toggle('active', Number(b.dataset.pack) === currentSave.customization.backpack));

  audio.setVolume('master', currentSave.volumes.master);
  audio.setVolume('music', currentSave.volumes.music);
  audio.setVolume('sfx', currentSave.volumes.sfx);

  document.querySelectorAll('.overlay-screen').forEach(s => s.classList.remove('active'));
  document.getElementById('hud').classList.remove('hidden');
  gameState = 'playing';
  missions.startMission(currentSave.activeMissionId, currentSave.completedMissions);
}

function saveProgress() {
  currentSave.health = player.health;
  currentSave.stamina = player.stamina;
  currentSave.currency = player.currency;
  if (!world.currentInterior) {
    currentSave.pos = { x: player.mesh.position.x, y: 0, z: player.mesh.position.z };
  }
  currentSave.timeOfDay = world.timeOfDay;
  currentSave.weather = world.weather;
  currentSave.autoWeather = world.autoWeather;
  currentSave.wantedLevel = ai.wantedLevel;
  currentSave.activeMissionId = missions.activeMission ? missions.activeMission.id : 86;
  currentSave.completedMissions = missions.completedIds;
  SaveSystem.save(currentSave);
  showToast('Progress Saved!');
}

// Main Menu & Character Customization
document.getElementById('btn-new-game').onclick = () => startGame(true);
document.getElementById('btn-continue').onclick = () => startGame(false);
document.getElementById('btn-character').onclick = () => {
  document.getElementById('main-menu').classList.remove('active');
  document.getElementById('character-menu').classList.add('active');
};
document.getElementById('btn-char-back').onclick = () => {
  document.getElementById('character-menu').classList.remove('active');
  document.getElementById('main-menu').classList.add('active');
};

const charBios = [
  'Aarav Sharma — Balanced agility and stamina for city & Himalayan exploration.',
  'Meera Nair — Expert driver built for NH-48 sprints and bridge races.',
  'Vikram Singh — Resilient ranger skilled in forest rescues and mountain treks.',
  'Priya Deshmukh — Skilled aviator & courier operating out of the International Airport.'
];
document.querySelectorAll('.char-card').forEach(card => {
  card.onclick = () => {
    document.querySelectorAll('.char-card').forEach(c => c.classList.remove('active'));
    card.classList.add('active');
    const idx = Number(card.dataset.char);
    currentSave.selectedCharacter = idx;
    currentSave.customization.outfit = Math.min(idx, 2);
    player.applyCustomization(currentSave.customization);
    document.getElementById('char-bio').textContent = charBios[idx];
  };
});

document.querySelectorAll('#outfit-select button').forEach(btn => {
  btn.onclick = () => {
    const o = Number(btn.dataset.outfit);
    if (!currentSave.unlockedOutfits.includes(o)) {
      showToast('Unlock this outfit at Mumbai Super Bazaar!');
      return;
    }
    document.querySelectorAll('#outfit-select button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSave.customization.outfit = o;
    player.applyCustomization(currentSave.customization);
  };
});
document.querySelectorAll('#hair-select button').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('#hair-select button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSave.customization.hairStyle = Number(btn.dataset.hair);
    player.applyCustomization(currentSave.customization);
  };
});
document.querySelectorAll('#shoe-select button').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('#shoe-select button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSave.customization.shoeColor = Number(btn.dataset.shoe);
    player.applyCustomization(currentSave.customization);
  };
});
document.querySelectorAll('#pack-select button').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('#pack-select button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSave.customization.backpack = Number(btn.dataset.pack);
    player.applyCustomization(currentSave.customization);
  };
});

// Settings
let settingsReturnTo = 'main-menu';
document.getElementById('btn-settings').onclick = () => {
  settingsReturnTo = 'main-menu';
  document.getElementById('main-menu').classList.remove('active');
  document.getElementById('settings-menu').classList.add('active');
};
document.getElementById('btn-pause-settings').onclick = () => {
  settingsReturnTo = 'pause-modal';
  document.getElementById('pause-modal').classList.remove('active');
  document.getElementById('settings-menu').classList.add('active');
};
document.getElementById('btn-settings-back').onclick = () => {
  document.getElementById('settings-menu').classList.remove('active');
  document.getElementById(settingsReturnTo).classList.add('active');
};

document.querySelectorAll('#graphics-presets button').forEach(btn => {
  btn.onclick = () => applyGraphicsQuality(btn.dataset.q);
});
document.querySelectorAll('#weather-select button').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('#weather-select button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    world.setWeather(btn.dataset.w);
  };
});
document.getElementById('btn-toggle-autoweather').onclick = e => {
  world.autoWeather = !world.autoWeather;
  e.target.textContent = `Auto Weather: ${world.autoWeather ? 'ON' : 'OFF'}`;
  e.target.classList.toggle('active', world.autoWeather);
};
document.getElementById('btn-toggle-fps').onclick = e => {
  currentSave.showFps = !currentSave.showFps;
  e.target.textContent = `FPS Monitor: ${currentSave.showFps ? 'ON' : 'OFF'}`;
  e.target.classList.toggle('active', currentSave.showFps);
  document.getElementById('fps-badge').classList.toggle('hidden', !currentSave.showFps);
};

document.getElementById('vol-master').oninput = e => {
  document.getElementById('val-master').textContent = `${e.target.value}%`;
  currentSave.volumes.master = e.target.value / 100;
  audio.setVolume('master', currentSave.volumes.master);
};
document.getElementById('vol-music').oninput = e => {
  document.getElementById('val-music').textContent = `${e.target.value}%`;
  currentSave.volumes.music = e.target.value / 100;
  audio.setVolume('music', currentSave.volumes.music);
};
document.getElementById('vol-sfx').oninput = e => {
  document.getElementById('val-sfx').textContent = `${e.target.value}%`;
  currentSave.volumes.sfx = e.target.value / 100;
  audio.setVolume('sfx', currentSave.volumes.sfx);
};

// Pause & HUD Buttons
document.getElementById('btn-pause').onclick = () => {
  gameState = 'paused';
  document.getElementById('pause-modal').classList.add('active');
};
document.getElementById('btn-resume').onclick = () => {
  document.getElementById('pause-modal').classList.remove('active');
  gameState = 'playing';
};
document.getElementById('btn-pause-save').onclick = saveProgress;
document.getElementById('btn-save').onclick = saveProgress;
document.getElementById('btn-main-menu').onclick = () => {
  saveProgress();
  gameState = 'menu';
  document.getElementById('pause-modal').classList.remove('active');
  document.getElementById('hud').classList.add('hidden');
  document.getElementById('main-menu').classList.add('active');
};

// Achievements Modal
let achReturnTo = 'main-menu';
function openAchievements(returnId) {
  achReturnTo = returnId;
  const listEl = document.getElementById('achievements-list');
  listEl.innerHTML = ACHIEVEMENTS.map(a => {
    const done = currentSave.achievements.includes(a.id);
    return `<div class="inv-row"><div><b>${done ? '🏆' : '🔒'} ${a.title}</b><br><small style="color:#b8c4d8;">${a.desc}</small></div><span style="color:${done ? '#69f0ae' : '#ffab40'};font-weight:800;">₹${a.reward}</span></div>`;
  }).join('');
  document.getElementById(returnId).classList.remove('active');
  document.getElementById('achievements-modal').classList.add('active');
}
document.getElementById('btn-achievements').onclick = () => openAchievements('main-menu');
document.getElementById('btn-pause-ach').onclick = () => openAchievements('pause-modal');
document.getElementById('btn-ach-close').onclick = () => {
  document.getElementById('achievements-modal').classList.remove('active');
  document.getElementById(achReturnTo).classList.add('active');
};

// Inventory Modal
function openInventory() {
  gameState = 'paused';
  const listEl = document.getElementById('inventory-list');
  if (currentSave.inventory.length === 0) {
    listEl.innerHTML = '<p class="bio-text">Your backpack is empty. Explore India or visit the Bazaar!</p>';
  } else {
    listEl.innerHTML = '';
    currentSave.inventory.forEach((item, idx) => {
      const row = document.createElement('div');
      row.className = 'inv-row';
      row.innerHTML = `<div><b>${item.name} (x${item.qty})</b><br><small style="color:#b8c4d8;">${item.desc}</small></div>`;
      if (item.type === 'consumable') {
        const useBtn = document.createElement('button');
        useBtn.className = 'mini-btn';
        useBtn.style.background = '#2e7d32';
        useBtn.textContent = 'USE';
        useBtn.onclick = () => {
          player.health = Math.min(100, player.health + 50);
          player.stamina = 100;
          item.qty--;
          if (item.qty <= 0) currentSave.inventory.splice(idx, 1);
          audio.playInteract();
          showToast(`Used ${item.name}!`);
          openInventory();
        };
        row.appendChild(useBtn);
      }
      listEl.appendChild(row);
    });
  }
  document.getElementById('inventory-modal').classList.add('active');
}
document.getElementById('btn-inv').onclick = openInventory;
document.getElementById('btn-inv-close').onclick = () => {
  document.getElementById('inventory-modal').classList.remove('active');
  gameState = 'playing';
};

// Interactive World Map & Mission Selector
function drawWorldMap() {
  const c = document.getElementById('world-map-canvas');
  const ctx = c.getContext('2d');
  const w = c.width, h = c.height;
  ctx.fillStyle = '#152218';
  ctx.fillRect(0, 0, w, h);

  const toCanvas = (wx, wz) => ({
    x: w / 2 + wx * 1.05,
    y: h / 2 + (wz + 30) * 0.44
  });

  // River & Roads
  const rv = toCanvas(0, 85);
  ctx.fillStyle = '#16789c';
  ctx.fillRect(0, rv.y - 8, w, 16);

  ctx.fillStyle = '#3b4048';
  ctx.fillRect(w / 2 - 4, 0, 8, h);
  const ew = toCanvas(0, -40);
  ctx.fillRect(0, ew.y - 3, w, 6);

  // Landmarks
  for (const loc of WORLD_LOCATIONS) {
    const p = toCanvas(loc.x, loc.z);
    const disc = currentSave.discoveredLocations.includes(loc.name);
    ctx.fillStyle = disc ? loc.color : '#606c7a';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = disc ? '#ffffff' : '#8a96a6';
    ctx.font = '9px sans-serif';
    ctx.fillText(loc.name, p.x + 6, p.y + 3);
  }

  // Active Mission Marker
  const pt = missions.getTargetPoint();
  if (pt) {
    const mp = toCanvas(pt.x, pt.z);
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mp.x, mp.y, 8, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Player
  const pp = toCanvas(player.mesh.position.x, player.mesh.position.z);
  ctx.fillStyle = '#ff5252';
  ctx.beginPath();
  ctx.arc(pp.x, pp.y, 5, 0, Math.PI * 2);
  ctx.fill();
}


document.getElementById('world-map-canvas').addEventListener('click', e => {
  const c = e.target;
  const rect = c.getBoundingClientRect();
  const cx = (e.clientX - rect.left) * (c.width / rect.width);
  const cy = (e.clientY - rect.top) * (c.height / rect.height);
  for (const loc of WORLD_LOCATIONS) {
    const px = c.width / 2 + loc.x * 1.05;
    const py = c.height / 2 + (loc.z + 30) * 0.44;
    if (Math.hypot(cx - px, cy - py) < 16) {
      if (currentSave.discoveredLocations.includes(loc.name) && !player.inVehicle) {
        world.currentInterior = null;
        world.ridingMetro = false;
        player.mesh.position.set(loc.x, 0, loc.z + 4);
        document.getElementById('map-modal').classList.remove('active');
        gameState = 'playing';
        showToast(`Fast Traveled to ${loc.name}`);
      } else {
        showToast(`${loc.name} (${Math.round(Math.hypot(player.mesh.position.x - loc.x, player.mesh.position.z - loc.z))}m away)`);
      }
      break;
    }
  }
});

document.getElementById('btn-map').onclick = () => {
  gameState = 'paused';
  document.getElementById('discovered-count').textContent = `Discovered: ${currentSave.discoveredLocations.length} / ${WORLD_LOCATIONS.length} Locations`;
  drawWorldMap();

  const listEl = document.getElementById('mission-list');
  listEl.innerHTML = '';
  MISSIONS.forEach(m => {
    const done = missions.completedIds.includes(m.id);
    const active = missions.activeMission && missions.activeMission.id === m.id;
    const row = document.createElement('div');
    row.className = 'mission-row-btn';
    const tag = done ? '<span style="color:#4caf50">[DONE]</span>' : (active ? '<span style="color:#ffca28">[ACTIVE]</span>' : '[ ]');
    row.innerHTML = `<div>${tag} <b>${m.id}. ${m.title}</b> (${m.type}) — ₹${m.reward}</div>`;
    const goBtn = document.createElement('button');
    goBtn.className = 'mini-btn';
    goBtn.textContent = active ? 'ACTIVE' : 'SELECT';
    goBtn.onclick = () => {
      document.getElementById('map-modal').classList.remove('active');
      gameState = 'playing';
      missions.startMission(m.id, missions.completedIds);
    };
    row.appendChild(goBtn);
    listEl.appendChild(row);
  });
  document.getElementById('map-modal').classList.add('active');
};
document.getElementById('btn-map-close').onclick = () => {
  document.getElementById('map-modal').classList.remove('active');
  gameState = 'playing';
};

// Shop & Dhaba Modal
document.getElementById('btn-shop-close').onclick = () => {
  document.getElementById('shop-modal').classList.remove('active');
  gameState = 'playing';
};
document.querySelectorAll('#shop-modal [data-buy]').forEach(btn => {
  btn.onclick = () => {
    const item = btn.dataset.buy;
    const prices = { chai: 80, thali: 150, medkit: 250, outfit_racer: 600, outfit_sherwani: 1200 };
    const cost = prices[item];
    if (player.currency < cost) {
      showToast('Not enough ₹ Rupees!');
      return;
    }
    player.currency -= cost;
    if (item === 'chai') {
      player.health = 100; player.stamina = 100;
      showToast('Drank Masala Chai! Full HP & Stamina.');
    } else if (item === 'thali') {
      const existing = currentSave.inventory.find(i => i.id === 'thali');
      if (existing) existing.qty++;
      else currentSave.inventory.push({ id: 'thali', name: 'Highway Thali', type: 'consumable', qty: 1, desc: 'Restores +50 HP & Full Stamina' });
      showToast('Added Highway Thali to Inventory!');
    } else if (item === 'medkit') {
      player.health = Math.min(100, player.health + 50);
      showToast('Used Medkit (+50 HP)!');
    } else if (item === 'outfit_racer') {
      if (!currentSave.unlockedOutfits.includes(3)) currentSave.unlockedOutfits.push(3);
      currentSave.customization.outfit = 3;
      player.applyCustomization(currentSave.customization);
      showToast('Unlocked & Equipped Crimson Racer Outfit!');
    } else if (item === 'outfit_sherwani') {
      if (!currentSave.unlockedOutfits.includes(4)) currentSave.unlockedOutfits.push(4);
      currentSave.customization.outfit = 4;
      player.applyCustomization(currentSave.customization);
      showToast('Unlocked & Equipped Golden Sherwani!');
    }
    audio.playInteract();
  };
});

// Garage & Customization Modal
document.getElementById('btn-garage-close').onclick = () => {
  document.getElementById('garage-modal').classList.remove('active');
  gameState = 'playing';
};
document.querySelectorAll('#garage-paints button').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('#garage-paints button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSave.vehicleUpgrades.paint = Number(btn.dataset.paint);
    vehicles.applyUpgrades(currentSave.vehicleUpgrades);
    showToast('Paint Color Selected!');
  };
});
document.querySelectorAll('#garage-wheels button').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('#garage-wheels button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSave.vehicleUpgrades.wheelStyle = Number(btn.dataset.wheel);
    vehicles.applyUpgrades(currentSave.vehicleUpgrades);
    showToast('Wheel Style Updated!');
  };
});
document.getElementById('upg-engine').onclick = () => {
  if (player.currency < 400 || currentSave.vehicleUpgrades.engine >= 3) return showToast(currentSave.vehicleUpgrades.engine >= 3 ? 'Engine Maxed!' : 'Need ₹400!');
  player.currency -= 400;
  currentSave.vehicleUpgrades.engine++;
  vehicles.applyUpgrades(currentSave.vehicleUpgrades);
  audio.playInteract();
  showToast(`Turbo Engine Lv.${currentSave.vehicleUpgrades.engine} Installed!`);
};
document.getElementById('upg-susp').onclick = () => {
  if (player.currency < 350 || currentSave.vehicleUpgrades.suspension >= 3) return showToast(currentSave.vehicleUpgrades.suspension >= 3 ? 'Suspension Maxed!' : 'Need ₹350!');
  player.currency -= 350;
  currentSave.vehicleUpgrades.suspension++;
  vehicles.applyUpgrades(currentSave.vehicleUpgrades);
  audio.playInteract();
  showToast(`Sport Grip Lv.${currentSave.vehicleUpgrades.suspension} Installed!`);
};
document.getElementById('upg-brakes').onclick = () => {
  if (player.currency < 300 || currentSave.vehicleUpgrades.brakes >= 3) return showToast(currentSave.vehicleUpgrades.brakes >= 3 ? 'Brakes Maxed!' : 'Need ₹300!');
  player.currency -= 300;
  currentSave.vehicleUpgrades.brakes++;
  vehicles.applyUpgrades(currentSave.vehicleUpgrades);
  audio.playInteract();
  showToast(`ABS Brakes Lv.${currentSave.vehicleUpgrades.brakes} Installed!`);
};

document.querySelectorAll('#garage-modal [data-spawn]').forEach(btn => {
  btn.onclick = () => {
    const type = btn.dataset.spawn;
    const unlockPrices = { sports: 1500, bus: 1800, truck: 2000, tractor: 900 };
    if (!currentSave.unlockedVehicles.includes(type)) {
      const cost = unlockPrices[type] || 0;
      if (player.currency < cost) {
        showToast(`Need ₹${cost} to unlock ${VEHICLE_SPECS[type].name}!`);
        return;
      }
      player.currency -= cost;
      currentSave.unlockedVehicles.push(type);
    }
    const spec = VEHICLE_SPECS[type];
    vehicles.spawnVehicle(spec.name, type, 9.5, -14, currentSave.vehicleUpgrades.paint, spec.maxSpeed, spec.accelRate, currentSave.vehicleUpgrades.wheelStyle);
    document.getElementById('garage-modal').classList.remove('active');
    gameState = 'playing';
    audio.playInteract();
    showToast(`Spawned ${spec.name} outside Auto Garage!`);
  };
});

document.getElementById('btn-respawn').onclick = () => {
  player.health = 100;
  player.stamina = 100;
  ai.clearWanted();
  world.currentInterior = null;
  world.ridingMetro = false;
  player.mesh.position.set(0, 0, -18);
  document.getElementById('gameover-modal').classList.remove('active');
  gameState = 'playing';
};

// Minimap
const minimapCtx = document.getElementById('minimap').getContext('2d');
function drawMinimap() {
  const ctx = minimapCtx;
  const w = 130, h = 130;
  ctx.fillStyle = world.currentInterior ? '#261e1a' : '#1b2b1e';
  ctx.fillRect(0, 0, w, h);

  if (!world.currentInterior) {
    const toMap = (wx, wz) => ({
      x: w / 2 + (wx - player.mesh.position.x) * 0.45,
      y: h / 2 + (wz - player.mesh.position.z) * 0.45
    });

    const rPos = toMap(0, 85);
    ctx.fillStyle = '#16789c';
    ctx.fillRect(0, rPos.y - 7, w, 14);

    const hPos = toMap(0, 0);
    ctx.fillStyle = '#444';
    ctx.fillRect(hPos.x - 4, 0, 8, h);

    const target = missions.getTargetPoint();
    if (target) {
      const t = toMap(target.x, target.z);
      ctx.fillStyle = '#ffca28';
      ctx.beginPath();
      ctx.arc(Math.max(6, Math.min(w - 6, t.x)), Math.max(6, Math.min(h - 6, t.y)), 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = '#ff5722';
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 4.5, 0, Math.PI * 2);
  ctx.fill();
}

function updateHUD() {
  document.getElementById('hp-fill').style.width = `${player.health}%`;
  document.getElementById('sp-fill').style.width = `${player.stamina}%`;
  document.getElementById('currency-text').textContent = `₹ ${player.currency.toLocaleString()}`;
  document.getElementById('wanted-stars').textContent = ai.wantedLevel > 0 ? '★'.repeat(ai.wantedLevel) : '';

  const hrs = Math.floor(world.timeOfDay);
  const mins = Math.floor((world.timeOfDay - hrs) * 60);
  document.getElementById('time-text').textContent = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;

  const onFootUI = document.getElementById('onfoot-controls');
  const vehUI = document.getElementById('vehicle-controls');
  const heliUI = document.getElementById('heli-controls');
  const dashEl = document.getElementById('speedometer');

  if (player.inVehicle) {
    const v = player.inVehicle;
    const kmh = Math.round(Math.abs(v.speed) * 3.6);
    if (kmh >= 140) unlockAchievement('speed_140');
    const isHeli = v.type === 'heli';
    const gear = isHeli ? `ALT ${Math.round(v.mesh.position.y)}m` : (v.speed < -0.5 ? 'R' : (kmh < 2 ? 'N' : Math.min(5, Math.ceil(kmh / 26))));
    const rpmPct = Math.min(100, Math.round((Math.abs(v.speed) / v.maxSpeed) * 100));

    onFootUI.classList.add('hidden');
    vehUI.classList.toggle('hidden', isHeli);
    heliUI.classList.toggle('hidden', !isHeli);
    dashEl.classList.remove('hidden');
    document.getElementById('dash-veh-name').textContent = v.name.toUpperCase();
    document.getElementById('dash-gear').textContent = String(gear);
    document.getElementById('dash-speed').innerHTML = `${kmh} <span>km/h</span>`;
    document.getElementById('dash-rpm-fill').style.width = `${rpmPct}%`;
  } else {
    onFootUI.classList.remove('hidden');
    vehUI.classList.add('hidden');
    heliUI.classList.add('hidden');
    dashEl.classList.add('hidden');
  }

  const typeBadgeEl = document.getElementById('mission-type-badge');
  const rewardBadgeEl = document.getElementById('mission-reward-badge');
  const titleEl = document.getElementById('mission-title');
  const distEl = document.getElementById('mission-distance');
  const stepEl = document.getElementById('mission-step');
  const progressFillEl = document.getElementById('mission-progress-fill');

  const active = missions.activeMission;
  if (active) {
    const pt = missions.getTargetPoint();
    const prog = missions.getProgress();
    typeBadgeEl.textContent = active.type.toUpperCase();
    rewardBadgeEl.textContent = `₹ ${active.reward.toLocaleString()}`;
    titleEl.textContent = active.title;
    stepEl.textContent = `Step ${Math.min(prog.step + 1, prog.total)} / ${prog.total}`;

    if (pt && typeof pt.x === 'number' && typeof pt.z === 'number') {
      const d = Math.round(Math.hypot(player.mesh.position.x - pt.x, player.mesh.position.z - pt.z));
      distEl.textContent = `${d}m away`;
      const proximityBonus = Math.max(0, 1 - Math.min(d, 150) / 150) * (1 / Math.max(1, prog.total));
      const pct = Math.min(100, Math.round((prog.ratio + proximityBonus) * 100));
      progressFillEl.style.width = `${pct}%`;
    } else {
      distEl.textContent = 'Target Unavailable';
      progressFillEl.style.width = `${Math.round(prog.ratio * 100)}%`;
    }
  } else {
    const completed = missions.completedIds.length;
    typeBadgeEl.textContent = 'FREE ROAM';
    rewardBadgeEl.textContent = `${completed}/${MISSIONS.length}`;
    titleEl.textContent = completed >= MISSIONS.length ? 'All 85 Missions Complete!' : 'Explore India';
    distEl.textContent = 'No active waypoint';
    stepEl.textContent = `${completed} / ${MISSIONS.length} Done`;
    progressFillEl.style.width = `${Math.round((completed / MISSIONS.length) * 100)}%`;
  }
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

let lastTime = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  // FPS & Adaptive Android Graphics
  fpsFrames++;
  fpsAccum += dt;
  if (fpsAccum >= 1.0) {
    currentFps = Math.round(fpsFrames / fpsAccum);
    fpsFrames = 0;
    fpsAccum = 0;
    if (currentSave.showFps) document.getElementById('fps-badge').textContent = `FPS: ${currentFps}`;
    if (gameState === 'playing') {
      if (currentFps < 22 && (currentSave.quality === 'high' || currentSave.quality === 'ultra')) {
        lowFpsStreak++;
        if (lowFpsStreak >= 3) {
          lowFpsStreak = 0;
          applyGraphicsQuality('medium');
          showToast('Adaptive Graphics: Switched to Medium for smoother FPS.');
        }
      } else {
        lowFpsStreak = 0;
      }
    }
  }

  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) document.getElementById('toast').classList.add('hidden');
  }
  if (missionBannerTimer > 0) {
    missionBannerTimer -= dt;
    if (missionBannerTimer <= 0) document.getElementById('mission-complete-banner').classList.add('hidden');
  }

  if (gameState === 'playing') {
    input.pollKeyboard();
    if (input.toggleCam) {
      input.toggleCam = false;
      const isCine = player.toggleCinematicCamera();
      showToast(isCine ? 'Cinematic Camera ON' : 'Standard Camera');
    }

    world.update(dt, player.mesh.position);
    player.update(dt, input, camera);
    vehicles.update(dt, input);
    missions.update(dt, player);
    ai.update(dt, player.mesh.position, player.inVehicle, showToast);

    const isForest = player.mesh.position.x > 60 && player.mesh.position.z > -110 && player.mesh.position.z < 50;
    const isBeach = player.mesh.position.z < -190;
    audio.updateAmbient(dt, world.timeOfDay > 6 && world.timeOfDay < 19, world.weather, isForest, isBeach);

    // Discover Locations
    if (!world.currentInterior) {
      for (const loc of WORLD_LOCATIONS) {
        if (!currentSave.discoveredLocations.includes(loc.name)) {
          if (Math.hypot(player.mesh.position.x - loc.x, player.mesh.position.z - loc.z) < 25) {
            currentSave.discoveredLocations.push(loc.name);
            showToast(`Discovered: ${loc.name}!`);
            if (currentSave.discoveredLocations.length >= 5) unlockAchievement('explorer_5');
            if (currentSave.discoveredLocations.length >= 12) unlockAchievement('explorer_all');
          }
        }
      }
    }

    // Collectibles
    for (const col of world.collectibles) {
      if (!col.collected && col.mesh.position.distanceTo(player.mesh.position) < 2.6) {
        col.collected = true;
        col.mesh.visible = false;
        player.currency += col.reward;
        collectedCount++;
        if (col.item) {
          const ex = currentSave.inventory.find(i => i.id === col.item.id);
          if (ex) ex.qty++;
          else currentSave.inventory.push({ ...col.item });
        }
        audio.playPickup();
        showToast(`Collected ${col.label}! (+₹${col.reward})`);
        if (collectedCount >= 3) unlockAchievement('collector_3');
      }
    }

    if (player.currency >= 5000) unlockAchievement('rich_5000');
    if (player.health <= 0) {
      gameState = 'paused';
      document.getElementById('gameover-modal').classList.add('active');
    }

    if (player.inVehicle && input.exitVehicle) {
      vehicles.exitVehicle(player.inVehicle, player);
    }
    input.exitVehicle = false;

    const interactBtn = document.getElementById('btn-interact');
    if (world.ridingMetro) {
      interactBtn.textContent = 'EXIT METRO';
      interactBtn.classList.remove('hidden');
      if (input.interact) {
        world.ridingMetro = false;
        player.mesh.position.set(-25, 0, world.metroZ);
        audio.playMetroChime();
        showToast('Disembarked from City Metro!');
      }
    } else if (!player.inVehicle) {
      const nearVeh = vehicles.findNearest(player.mesh.position);
      const nearNPC = ai.findNearestNPC(player.mesh.position);
      const nearInter = world.interactables.find(i => i.pos.distanceTo(player.mesh.position) < 4.5);

      if (nearVeh) {
        interactBtn.textContent = `DRIVE ${nearVeh.name.toUpperCase()}`;
        interactBtn.classList.remove('hidden');
        if (input.interact) vehicles.enterVehicle(nearVeh, player);
      } else if (nearInter) {
        interactBtn.textContent = nearInter.label.toUpperCase();
        interactBtn.classList.remove('hidden');
        if (input.interact) {
          audio.playInteract();
          if (nearInter.type === 'garage') {
            gameState = 'paused';
            document.getElementById('garage-modal').classList.add('active');
          } else if (nearInter.type === 'shop') {
            gameState = 'paused';
            document.getElementById('shop-modal').classList.add('active');
          } else if (nearInter.type === 'interior') {
            world.enterInterior(nearInter.interiorId, player, nearInter.returnPos);
            showToast(`Entered ${nearInter.label.replace('Enter ', '')}`);
          } else if (nearInter.type === 'exit_interior') {
            world.exitInterior(player);
            showToast('Returned to City Street');
          } else if (nearInter.type === 'light_switch') {
            const on = world.toggleInteriorLight();
            showToast(`Room Light: ${on ? 'ON' : 'OFF'}`);
          } else if (nearInter.type === 'rest') {
            player.health = 100; player.stamina = 100;
            world.timeOfDay = (world.timeOfDay + 4) % 24;
            showToast('Rested at Home! Full HP & Stamina.');
          } else if (nearInter.type === 'hospital') {
            player.health = 100;
            showToast('City Hospital: Treated to Full Health!');
          } else if (nearInter.type === 'clear_wanted') {
            if (ai.wantedLevel > 0) {
              const fine = ai.wantedLevel * 150;
              if (player.currency >= fine) {
                player.currency -= fine;
                ai.clearWanted();
                showToast(`Paid ₹${fine} Fine. Wanted Level Cleared!`);
              } else showToast(`Need ₹${fine} to pay fine!`);
            } else showToast('Clean Record! No active warrants.');
          } else if (nearInter.type === 'metro_board') {
            world.ridingMetro = true;
            world.metroZ = nearInter.stationZ;
            world.metroWait = 2.0;
            audio.playMetroChime();
            showToast('Boarded City Metro! Tap EXIT METRO to disembark.');
          } else if (nearInter.type === 'petrol') {
            if (player.currency >= 50) {
              player.currency -= 50;
              vehicles.vehicles.forEach(v => { v.fuel = 100; });
              showToast('Refueled & Serviced Nearby Vehicles (-₹50)!');
            } else showToast('Need ₹50 for fuel!');
          }
        }
      } else if (nearNPC) {
        interactBtn.textContent = 'TALK TO RESIDENT';
        interactBtn.classList.remove('hidden');
        if (input.interact) {
          audio.playInteract();
          showToast(nearNPC.line);
        }
      } else {
        interactBtn.classList.add('hidden');
      }
    } else {
      interactBtn.classList.add('hidden');
    }
    input.interact = false;

    updateHUD();
    drawMinimap();
  } else if (gameState === 'cutscene') {
    world.update(dt * 0.4, player.mesh.position);
    player.updateCutsceneCamera(dt, camera);
  }

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);

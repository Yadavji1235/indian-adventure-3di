export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.engineOsc = null;
    this.engineGain = null;
    this.sirenOsc = null;
    this.sirenGain = null;
    this.musicPlaying = false;
    this.volumes = { master: 0.8, music: 0.65, sfx: 0.85 };
    this._ambientTimer = 0;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.musicGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();

    this.musicGain.connect(this.masterGain);
    this.sfxGain.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);
    // Soft filtered noise for rain & wind ambience
    const bufSize = this.ctx.sampleRate * 2;
    const noiseBuf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    this.rainNoise = this.ctx.createBufferSource();
    this.rainNoise.buffer = noiseBuf;
    this.rainNoise.loop = true;
    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 900;
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0;
    this.rainNoise.connect(rainFilter);
    rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.sfxGain);
    this.rainNoise.start();

    this.applyVolumes();
  }

  setVolume(channel, normVal) {
    this.volumes[channel] = Math.max(0, Math.min(1, normVal));
    this.applyVolumes();
  }

  applyVolumes() {
    if (!this.ctx) return;
    this.masterGain.gain.value = this.volumes.master;
    this.musicGain.gain.value = this.volumes.music * 0.32;
    this.sfxGain.gain.value = this.volumes.sfx;
  }

  startBackgroundMusic() {
    this.init();
    if (!this.ctx || this.musicPlaying) return;
    this.musicPlaying = true;

    const drone1 = this.ctx.createOscillator();
    const drone2 = this.ctx.createOscillator();
    const droneGain = this.ctx.createGain();
    drone1.type = 'sine';
    drone2.type = 'triangle';
    drone1.frequency.value = 130.81;
    drone2.frequency.value = 196.00;
    droneGain.gain.value = 0.07;
    drone1.connect(droneGain);
    drone2.connect(droneGain);
    droneGain.connect(this.musicGain);
    drone1.start();
    drone2.start();

    const notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 440.00, 392.00, 329.63, 293.66];
    let idx = 0;
    setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = notes[idx % notes.length];
      g.gain.setValueAtTime(0.001, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.13, this.ctx.currentTime + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.88);
      osc.connect(g);
      g.connect(this.musicGain);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.92);
      idx++;
    }, 950);
  }

  playTone(freq, duration = 0.12, type = 'sine', vol = 0.25) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    g.gain.setValueAtTime(vol, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playJump() { this.playTone(320, 0.14, 'sine', 0.22); }
  playLand(strength = 1) { this.playTone(92, 0.09, 'triangle', Math.min(0.28, 0.12 * strength)); }
  playSplash() {
    this.playTone(180, 0.18, 'triangle', 0.22);
    setTimeout(() => this.playTone(120, 0.22, 'sine', 0.18), 60);
  }
  playMetroChime() {
    this.playTone(587.33, 0.14, 'sine', 0.18);
    setTimeout(() => this.playTone(783.99, 0.24, 'sine', 0.18), 140);
  }
  playOceanWave() {
    this.playTone(85, 0.55, 'sine', 0.045);
  }
  playTrainHorn() {
    this.playTone(233.08, 0.55, 'sawtooth', 0.18);
    this.playTone(293.66, 0.55, 'sawtooth', 0.15);
  }
  playFootstep(sprinting = false) {
    this.playTone((sprinting ? 145 : 112) + Math.random() * 18, 0.045, 'triangle', sprinting ? 0.11 : 0.075);
  }
  playHorn(type = 'car') {
    if (type === 'truck' || type === 'bus') {
      this.playTone(220, 0.35, 'sawtooth', 0.22);
      this.playTone(277, 0.35, 'sawtooth', 0.18);
    } else if (type === 'auto') {
      this.playTone(520, 0.16, 'square', 0.12);
    } else if (type === 'boat') {
      this.playTone(175, 0.45, 'triangle', 0.22);
    } else {
      this.playTone(392, 0.28, 'sawtooth', 0.18);
      this.playTone(493.88, 0.28, 'sawtooth', 0.16);
    }
  }
  playInteract() { this.playTone(580, 0.09, 'triangle', 0.24); }
  playPickup() {
    this.playTone(660, 0.08, 'sine', 0.22);
    setTimeout(() => this.playTone(880, 0.12, 'sine', 0.22), 70);
  }
  playAchievement() {
    this.playTone(587.33, 0.1, 'triangle', 0.26);
    setTimeout(() => this.playTone(739.99, 0.1, 'triangle', 0.26), 90);
    setTimeout(() => this.playTone(880.0, 0.22, 'triangle', 0.28), 180);
  }
  playThunder() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    this.playTone(58, 0.75, 'sawtooth', 0.28);
    setTimeout(() => this.playTone(44, 0.9, 'triangle', 0.22), 140);
  }
  playBirdChirp() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const base = 1800 + Math.random() * 600;
    this.playTone(base, 0.05, 'sine', 0.04);
    setTimeout(() => this.playTone(base * 1.18, 0.06, 'sine', 0.04), 65);
  }
  playMissionComplete() {
    this.playTone(523.25, 0.12, 'triangle', 0.3);
    setTimeout(() => this.playTone(659.25, 0.12, 'triangle', 0.3), 110);
    setTimeout(() => this.playTone(783.99, 0.24, 'triangle', 0.32), 220);
  }

  updateAmbient(dt, isDay, weather, isForest, isBeach = false) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    if (this.rainGain) {
      const targetRain = weather === 'storm' ? 0.11 : (weather === 'rain' ? 0.065 : (weather === 'mist' ? 0.02 : 0.0));
      this.rainGain.gain.value += (targetRain - this.rainGain.gain.value) * Math.min(1, dt * 3);
    }
    this._ambientTimer += dt;
    if (this._ambientTimer > (isForest ? 2.2 : 4.5)) {
      this._ambientTimer = 0;
      if (isBeach) this.playOceanWave();
      else if (isDay && weather !== 'storm' && Math.random() < 0.7) this.playBirdChirp();
      else if (!isDay && weather === 'clear' && Math.random() < 0.65) {
        this.playTone(3400, 0.04, 'sine', 0.025);
        setTimeout(() => this.playTone(3450, 0.04, 'sine', 0.02), 70);
      }
    }
  }

  updateSiren(active) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    if (!active) {
      if (this.sirenGain) this.sirenGain.gain.value = 0;
      return;
    }
    if (!this.sirenOsc) {
      this.sirenOsc = this.ctx.createOscillator();
      this.sirenGain = this.ctx.createGain();
      this.sirenOsc.type = 'triangle';
      this.sirenOsc.connect(this.sirenGain);
      this.sirenGain.connect(this.sfxGain);
      this.sirenOsc.start();
    }
    const t = performance.now() * 0.005;
    this.sirenGain.gain.value = 0.07;
    this.sirenOsc.frequency.value = 620 + Math.sin(t) * 190;
  }

  updateEngine(active, speedRatio, vehicleType = 'car') {
    if (!this.ctx || this.ctx.state !== 'running') return;
    if (!active) {
      if (this.engineGain) this.engineGain.gain.value = 0;
      return;
    }
    if (!this.engineOsc) {
      this.engineOsc = this.ctx.createOscillator();
      this.engineGain = this.ctx.createGain();
      this.engineOsc.type = 'sawtooth';
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 360;
      this.engineOsc.connect(filter);
      filter.connect(this.engineGain);
      this.engineGain.connect(this.sfxGain);
      this.engineOsc.start();
    }
    const baseMap = { bus: 40, truck: 38, tractor: 34, bike: 68, auto: 74, sports: 62, boat: 48, heli: 28, car: 54 };
    const baseFreq = baseMap[vehicleType] || 54;
    this.engineGain.gain.value = vehicleType === 'heli' ? 0.14 : 0.12;
    this.engineOsc.frequency.value = baseFreq + Math.min(1, Math.abs(speedRatio)) * (vehicleType === 'heli' ? 42 : 125);
  }
}

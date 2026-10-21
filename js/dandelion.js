/**
 * ====================================================================
 * FOR WHEN IT HURTS — THE DANDELION SIMULATION
 * ====================================================================
 * 
 * Signature distraction experience:
 * - HTML Canvas particle simulation
 * - Organic seed dispersal with wind turbulence, rotation, flutter
 * - Springy stem reaction and gentle regrowth
 * - Optional local microphone breath detection (no recording, pure RMS)
 * - Sound-enhanced breeze whoosh
 */

class DandelionExperience {
  constructor(canvasId = 'dandelion-canvas', containerId = 'dandelion-experience') {
    this.canvas = document.getElementById(canvasId);
    this.container = document.getElementById(containerId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    this.seeds = [];
    this.flowerSeeds = []; // seeds attached to the head
    this.stemSway = 0;
    this.stemVelocity = 0;
    this.isBlowing = false;
    this.regrowTimer = null;
    this.regrowProgress = 1; // 0 to 1
    this.animId = null;
    this.lastTime = performance.now();

    // Wind field
    this.windTime = 0;

    // Mic blow detection state
    this.micStream = null;
    this.micAudioContext = null;
    this.micAnalyser = null;
    this.isMicEnabled = false;

    this.resize();
    this.setupFlower();
    this.bindEvents();
    this.animate();
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = rect.width || window.innerWidth;
    this.height = rect.height || 480;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.scale(dpr, dpr);

    // Center flower head coordinates
    this.flowerX = this.width * 0.5;
    this.flowerY = this.height * 0.44;
    this.stemBaseX = this.width * 0.5;
    this.stemBaseY = this.height + 20;
  }

  setupFlower() {
    this.flowerSeeds = [];
    const seedCount = 68;

    // Fibonacci / phyllotaxis spiral distribution on seed head
    const goldenAngle = Math.PI * (3 - Math.sqrt(5)); // ~137.5 deg
    const maxRadius = Math.min(this.width * 0.16, 52);

    for (let i = 0; i < seedCount; i++) {
      const radius = Math.sqrt(i / seedCount) * maxRadius;
      const theta = i * goldenAngle;
      
      const relX = Math.cos(theta) * radius;
      const relY = Math.sin(theta) * radius;
      const angle = Math.atan2(relY, relX);

      this.flowerSeeds.push({
        relX,
        relY,
        length: Math.random() * 22 + 28,
        angle: angle,
        tuftSize: Math.random() * 5 + 7,
        alpha: 1
      });
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.resize();
      this.setupFlower();
    }, { passive: true });

    this.canvas.addEventListener('click', (e) => this.handleDisperse(e));
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.handleDisperse(e.touches[0]);
    }, { passive: false });

    // Blow button
    const blowBtn = document.getElementById('btn-dandelion-blow');
    if (blowBtn) {
      blowBtn.addEventListener('click', () => this.disperseSeeds());
    }

    // Mic toggle button
    const micBtn = document.getElementById('btn-dandelion-mic');
    if (micBtn) {
      micBtn.addEventListener('click', () => this.toggleMicrophone());
    }
  }

  handleDisperse(e) {
    this.disperseSeeds();
  }

  disperseSeeds() {
    // Stem kick recoil
    this.stemVelocity = -0.06;

    // Play breeze whoosh
    if (window.soundEngine) {
      window.soundEngine.playWindBreeze();
    }

    // Convert attached flowerSeeds into airborne flying particles
    const currentX = this.flowerX + this.stemSway * 80;
    const currentY = this.flowerY;

    this.flowerSeeds.forEach((fs, idx) => {
      // Stagger seed detachment slightly
      setTimeout(() => {
        const spreadAngle = fs.angle + (Math.random() - 0.5) * 0.4;
        const speed = Math.random() * 2.8 + 1.2;

        this.seeds.push({
          x: currentX + fs.relX,
          y: currentY + fs.relY,
          vx: Math.cos(spreadAngle) * speed + 0.6, // overall breeze rightwards & upwards
          vy: Math.sin(spreadAngle) * speed - 1.2,
          length: fs.length,
          angle: fs.angle,
          vAngle: (Math.random() - 0.5) * 0.04,
          flutterPhase: Math.random() * Math.PI * 2,
          flutterSpeed: Math.random() * 0.04 + 0.02,
          opacity: 1,
          size: fs.tuftSize,
          life: 0,
          maxLife: Math.random() * 240 + 200
        });
      }, idx * 12);
    });

    // Flower seed head disappears temporarily, then softly regrows
    this.regrowProgress = 0;
    if (this.regrowTimer) clearTimeout(this.regrowTimer);
    
    this.regrowTimer = setTimeout(() => {
      this.startRegrow();
    }, 1800);
  }

  startRegrow() {
    const startTime = performance.now();
    const duration = 2400; // smooth 2.4s blossoming

    const step = (now) => {
      const elapsed = now - startTime;
      this.regrowProgress = Math.min(1, elapsed / duration);

      if (this.regrowProgress < 1) {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  }

  // --- OPTIONAL MICROPHONE BREATH DETECTION ---
  async toggleMicrophone() {
    const micBtn = document.getElementById('btn-dandelion-mic');
    const micStatus = document.getElementById('mic-status-text');

    if (this.isMicEnabled) {
      this.stopMicrophone();
      if (micBtn) micBtn.classList.remove('active');
      if (micStatus) micStatus.textContent = "Microphone disabled";
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      this.micStream = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.micAudioContext = new AudioCtx();
      const source = this.micAudioContext.createMediaStreamSource(stream);

      // Low pass to isolate breath / blowing noise
      const filter = this.micAudioContext.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 400;

      this.micAnalyser = this.micAudioContext.createAnalyser();
      this.micAnalyser.fftSize = 256;

      source.connect(filter);
      filter.connect(this.micAnalyser);

      this.isMicEnabled = true;
      if (micBtn) micBtn.classList.add('active');
      if (micStatus) micStatus.textContent = "Gentle blow active — blow softly on your mic!";

      this.checkBreathLevel();
    } catch (err) {
      console.warn("Microphone access declined or unavailable:", err);
      if (micStatus) micStatus.textContent = "Microphone unavailable. Tapping works delightfully!";
      this.isMicEnabled = false;
    }
  }

  checkBreathLevel() {
    if (!this.isMicEnabled || !this.micAnalyser) return;

    const buffer = new Uint8Array(this.micAnalyser.frequencyBinCount);
    this.micAnalyser.getByteTimeDomainData(buffer);

    let sum = 0;
    for (let i = 0; i < buffer.length; i++) {
      const val = (buffer[i] - 128) / 128;
      sum += val * val;
    }
    const rms = Math.sqrt(sum / buffer.length);

    // Breath threshold (puff of air produces distinct energy)
    if (rms > 0.16 && this.regrowProgress > 0.7) {
      this.disperseSeeds();
    }

    requestAnimationFrame(() => this.checkBreathLevel());
  }

  stopMicrophone() {
    if (this.micStream) {
      this.micStream.getTracks().forEach(track => track.stop());
      this.micStream = null;
    }
    if (this.micAudioContext) {
      this.micAudioContext.close();
      this.micAudioContext = null;
    }
    this.isMicEnabled = false;
  }

  // --- DRAWING & ANIMATION LOOP ---
  animate(now = performance.now()) {
    const delta = Math.min(now - this.lastTime, 100);
    this.lastTime = now;
    this.windTime += 0.008;

    this.ctx.clearRect(0, 0, this.width, this.height);

    // Natural gentle breeze sway + spring oscillation
    const springForce = -this.stemSway * 0.04;
    const damping = 0.94;
    const naturalWind = Math.sin(this.windTime * 0.8) * 0.008;

    this.stemVelocity = (this.stemVelocity + springForce + naturalWind) * damping;
    this.stemSway += this.stemVelocity;

    const currentHeadX = this.flowerX + this.stemSway * 100;
    const currentHeadY = this.flowerY;

    // 1. Draw elegant, organic dandelion stem
    this.drawStem(currentHeadX, currentHeadY);

    // 2. Draw attached flower head (scaled by regrowProgress)
    if (this.regrowProgress > 0.05) {
      this.drawFlowerHead(currentHeadX, currentHeadY, this.regrowProgress);
    }

    // 3. Draw flying airborne seeds
    this.updateAndDrawSeeds(delta);

    this.animId = requestAnimationFrame(t => this.animate(t));
  }

  drawStem(headX, headY) {
    const ctx = this.ctx;
    ctx.save();
    
    // Slender green-sage stem with subtle curve
    ctx.beginPath();
    ctx.moveTo(this.stemBaseX, this.stemBaseY);
    const ctrlX = this.stemBaseX + (headX - this.stemBaseX) * 0.45;
    const ctrlY = this.stemBaseY - (this.stemBaseY - headY) * 0.55;
    ctx.quadraticCurveTo(ctrlX, ctrlY, headX, headY + 10);
    
    ctx.strokeStyle = '#99AA88';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Receptacle / small green flower base
    ctx.beginPath();
    ctx.ellipse(headX, headY + 8, 8, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#829672';
    ctx.fill();

    ctx.restore();
  }

  drawFlowerHead(headX, headY, scale) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(headX, headY);
    ctx.scale(scale, scale);

    // Center button / disc
    const centerGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 10);
    centerGrad.addColorStop(0, '#EDE0D0');
    centerGrad.addColorStop(0.7, '#C8B6A2');
    centerGrad.addColorStop(1, '#94806D');
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fillStyle = centerGrad;
    ctx.fill();

    // Draw attached seeds
    this.flowerSeeds.forEach(seed => {
      const x = seed.relX;
      const y = seed.relY;

      // Stem from seed disc
      ctx.beginPath();
      ctx.moveTo(x * 0.25, y * 0.25);
      ctx.lineTo(x, y);
      ctx.strokeStyle = 'rgba(235, 230, 222, 0.7)';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Fluffy white seed parachute tufts (umbrella bristles)
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(seed.angle);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.lineWidth = 0.75;
      const bristles = 7;
      for (let b = -3; b <= 3; b++) {
        const spread = (b / 3) * 0.65;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(spread) * seed.tuftSize, Math.sin(spread) * seed.tuftSize);
        ctx.stroke();
      }

      // Little bright core spark
      ctx.beginPath();
      ctx.arc(0, 0, 1.2, 0, Math.PI * 2);
      ctx.fillStyle = '#FFF8EE';
      ctx.fill();

      ctx.restore();
    });

    ctx.restore();
  }

  updateAndDrawSeeds(delta) {
    const ctx = this.ctx;

    for (let i = this.seeds.length - 1; i >= 0; i--) {
      const s = this.seeds[i];
      s.life += delta / 16;
      s.flutterPhase += s.flutterSpeed;

      // Wind turbulence (flowing sine drift + upward gentle lift)
      const windTurbulence = Math.sin(s.y * 0.015 + this.windTime) * 0.35;
      s.vx += (0.012 + windTurbulence * 0.02) * (delta / 16);
      s.vy += (-0.008 + Math.cos(s.flutterPhase) * 0.05) * (delta / 16);

      // Terminal velocity & air resistance
      s.vx *= 0.985;
      s.vy *= 0.985;

      s.x += s.vx * (delta / 16);
      s.y += s.vy * (delta / 16);
      s.angle += s.vAngle;

      // Gradual fade out
      const lifeProgress = s.life / s.maxLife;
      s.opacity = Math.max(0, 1 - lifeProgress);

      if (s.life > s.maxLife || s.x > this.width + 60 || s.y < -60) {
        this.seeds.splice(i, 1);
        continue;
      }

      // Draw single flying seed
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle + Math.sin(s.flutterPhase) * 0.2);
      ctx.globalAlpha = s.opacity;

      // Seed grain (tiny brown pip at bottom)
      ctx.beginPath();
      ctx.ellipse(0, 12, 1.2, 2.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#7A6856';
      ctx.fill();

      // Slender spine
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.lineTo(0, 0);
      ctx.strokeStyle = 'rgba(235, 230, 222, 0.75)';
      ctx.lineWidth = 0.9;
      ctx.stroke();

      // Parachute radial hairs
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 0.75;
      const count = 9;
      for (let j = 0; j < count; j++) {
        const spread = ((j - count / 2) / count) * 1.5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.sin(spread) * s.size, -Math.cos(spread) * s.size);
        ctx.stroke();
      }

      // Soft glowing center pip
      ctx.beginPath();
      ctx.arc(0, 0, 1.2, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      ctx.restore();
    }
  }

  destroy() {
    if (this.animId) cancelAnimationFrame(this.animId);
    if (this.regrowTimer) clearTimeout(this.regrowTimer);
    this.stopMicrophone();
  }
}

window.DandelionExperience = DandelionExperience;

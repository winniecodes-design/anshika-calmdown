/**
 * ====================================================================
 * FOR WHEN IT HURTS — FLOATING HEARTS EXPERIENCE
 * ====================================================================
 * 
 * Interactive full-screen canvas where every tap or touch gesture
 * blooms with floating glowing hearts, stars, and romantic fairy dust.
 */

class FloatingHeartsExperience {
  constructor(canvasId = 'hearts-canvas', containerId = 'floating-hearts-wrap') {
    this.canvas = document.getElementById(canvasId);
    this.container = document.getElementById(containerId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    this.particles = [];
    this.ambientStars = [];
    this.animId = null;
    this.lastTime = performance.now();
    this.burstCount = 0;

    this.palette = [
      { r: 247, g: 168, b: 184 }, // soft blush pink
      { r: 232, g: 139, b: 151 }, // dusty rose
      { r: 216, g: 199, b: 232 }, // whisper lavender
      { r: 255, g: 214, b: 220 }, // baby pink
      { r: 255, g: 235, b: 180 }, // pale gold
      { r: 255, g: 255, b: 255 }  // pure glow
    ];

    this.resize();
    this.initAmbient();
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
  }

  initAmbient() {
    this.ambientStars = [];
    for (let i = 0; i < 24; i++) {
      this.ambientStars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vy: -Math.random() * 0.25 - 0.1,
        size: Math.random() * 3 + 1.5,
        alpha: Math.random() * 0.5 + 0.2,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize(), { passive: true });

    this.canvas.addEventListener('pointerdown', (e) => this.handleBurst(e));
    this.canvas.addEventListener('pointermove', (e) => {
      if (e.buttons === 1) { // dragging/drawing hearts
        this.handleMoveTrail(e);
      }
    });

    const burstBtn = document.getElementById('btn-burst-hearts');
    if (burstBtn) {
      burstBtn.addEventListener('click', () => {
        this.spawnBurst(this.width * 0.5, this.height * 0.5, 24);
      });
    }
  }

  handleBurst(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    this.spawnBurst(x, y, 16);

    if (window.soundEngine) {
      window.soundEngine.playSparkleChime();
    }
  }

  handleMoveTrail(e) {
    if (Math.random() > 0.4) return; // throttle trail
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    this.spawnBurst(x, y, 3, 0.6);
  }

  spawnBurst(x, y, count = 14, speedMult = 1.0) {
    this.burstCount++;
    const isSpecial = this.burstCount % 5 === 0;

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = (Math.random() * 2.8 + 1.2) * speedMult;
      const color = this.palette[Math.floor(Math.random() * this.palette.length)];
      const type = Math.random() > 0.35 ? 'heart' : (Math.random() > 0.5 ? 'star' : 'sparkle');

      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8, // buoyant lift
        size: Math.random() * 10 + 10,
        color: color,
        type: type,
        rotation: (Math.random() - 0.5) * 0.5,
        vRot: (Math.random() - 0.5) * 0.05,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: Math.random() * 0.05 + 0.02,
        opacity: 1,
        life: 0,
        maxLife: Math.random() * 70 + 60
      });
    }
  }

  animate(now = performance.now()) {
    const delta = Math.min(now - this.lastTime, 100);
    this.lastTime = now;

    this.ctx.clearRect(0, 0, this.width, this.height);

    // 1. Draw ambient gentle drifting motes
    this.ambientStars.forEach(s => {
      s.y += s.vy * (delta / 16);
      s.phase += 0.03;
      if (s.y < -10) s.y = this.height + 10;

      const alpha = s.alpha + Math.sin(s.phase) * 0.2;
      this.ctx.beginPath();
      this.ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(255, 235, 240, ${Math.max(0.1, alpha)})`;
      this.ctx.fill();
    });

    // 2. Update and draw burst particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += delta / 16;
      p.swayPhase += p.swaySpeed;

      // Gentle air drag and upward float
      p.vx *= 0.96;
      p.vy = (p.vy - 0.04) * 0.96;

      p.x += (p.vx + Math.sin(p.swayPhase) * 0.4) * (delta / 16);
      p.y += p.vy * (delta / 16);
      p.rotation += p.vRot;

      const progress = p.life / p.maxLife;
      p.opacity = Math.max(0, 1 - progress);

      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.rotation);
      this.ctx.globalAlpha = p.opacity;

      const c = p.color;
      this.ctx.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, 1)`;

      if (p.type === 'heart') {
        this.drawHeart(0, 0, p.size);
      } else if (p.type === 'star') {
        this.drawStar(0, 0, 5, p.size * 0.8, p.size * 0.4);
      } else {
        // Glowing sparkle diamond
        this.drawSparkle(0, 0, p.size * 0.6);
      }

      this.ctx.restore();
    }

    this.animId = requestAnimationFrame(t => this.animate(t));
  }

  drawHeart(x, y, size) {
    const ctx = this.ctx;
    ctx.beginPath();
    const topCurveHeight = size * 0.3;
    ctx.moveTo(x, y + topCurveHeight);
    // Left curve
    ctx.bezierCurveTo(
      x, y, 
      x - size / 2, y, 
      x - size / 2, y + topCurveHeight
    );
    // Bottom left to tip
    ctx.bezierCurveTo(
      x - size / 2, y + (size + topCurveHeight) / 2, 
      x, y + (size + topCurveHeight) / 2, 
      x, y + size
    );
    // Bottom right to tip
    ctx.bezierCurveTo(
      x, y + (size + topCurveHeight) / 2, 
      x + size / 2, y + (size + topCurveHeight) / 2, 
      x + size / 2, y + topCurveHeight
    );
    // Right curve
    ctx.bezierCurveTo(
      x + size / 2, y, 
      x, y, 
      x, y + topCurveHeight
    );
    ctx.closePath();
    ctx.fill();
  }

  drawStar(cx, cy, spikes, outerRadius, innerRadius) {
    const ctx = this.ctx;
    let rot = (Math.PI / 2) * 3;
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;

    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerRadius;
      y = cy + Math.sin(rot) * outerRadius;
      ctx.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      ctx.lineTo(x, y);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
    ctx.fill();
  }

  drawSparkle(cx, cy, radius) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(cx, cy - radius);
    ctx.quadraticCurveTo(cx, cy, cx + radius, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy + radius);
    ctx.quadraticCurveTo(cx, cy, cx - radius, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy - radius);
    ctx.closePath();
    ctx.fill();
  }

  destroy() {
    if (this.animId) cancelAnimationFrame(this.animId);
  }
}

window.FloatingHeartsExperience = FloatingHeartsExperience;

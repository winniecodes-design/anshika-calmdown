/**
 * ====================================================================
 * FOR WHEN IT HURTS — LIVING BACKGROUND ATMOSPHERE
 * ====================================================================
 * 
 * Renders slowly drifting stars, tiny glowing dust motes, and soft 
 * floating petals on a full-screen canvas.
 * - Respects reduced-motion preference
 * - Pauses when document is hidden to preserve battery
 * - Ultra lightweight and smooth (60fps)
 */

class LivingBackground {
  constructor(canvasId = 'bg-canvas') {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.stars = [];
    this.petals = [];
    this.particles = [];
    this.animId = null;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.isReducedMotion = false;
    this.lastTime = performance.now();

    this.checkReducedMotion();
    this.init();
    this.bindEvents();
  }

  checkReducedMotion() {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const manualSetting = localStorage.getItem('reduced_motion_enabled');
    if (manualSetting !== null) {
      this.isReducedMotion = manualSetting === 'true';
    } else {
      this.isReducedMotion = mediaQuery.matches;
    }
  }

  setReducedMotion(enabled) {
    this.isReducedMotion = enabled;
    localStorage.setItem('reduced_motion_enabled', enabled ? 'true' : 'false');
    if (this.isReducedMotion) {
      this.drawStaticScene();
    } else if (!this.animId) {
      this.lastTime = performance.now();
      this.animate();
    }
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.scale(dpr, dpr);
    this.initElements();
  }

  init() {
    this.resize();
    if (!this.isReducedMotion) {
      this.animate();
    } else {
      this.drawStaticScene();
    }
  }

  initElements() {
    this.stars = [];
    this.petals = [];
    this.particles = [];

    // Ambient twinkling stars (35-50 count)
    const starCount = Math.floor((this.width * this.height) / 25000);
    for (let i = 0; i < Math.max(30, starCount); i++) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        radius: Math.random() * 1.5 + 0.6,
        alpha: Math.random() * 0.7 + 0.2,
        twinkleSpeed: Math.random() * 0.002 + 0.001,
        phase: Math.random() * Math.PI * 2,
        color: Math.random() > 0.4 ? 'rgba(255, 240, 245,' : 'rgba(235, 230, 255,'
      });
    }

    // Glowing warm firefly / dust motes
    const particleCount = Math.floor(this.width / 50);
    for (let i = 0; i < Math.max(16, particleCount); i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        radius: Math.random() * 2.8 + 1.2,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -Math.random() * 0.35 - 0.1,
        alpha: Math.random() * 0.4 + 0.2,
        phase: Math.random() * Math.PI * 2
      });
    }

    // Soft drifting petals
    const petalCount = Math.min(12, Math.floor(this.width / 90));
    for (let i = 0; i < Math.max(6, petalCount); i++) {
      this.petals.push(this.createPetal(true));
    }
  }

  createPetal(randomY = false) {
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : -30,
      size: Math.random() * 6 + 6,
      vx: Math.random() * 0.5 - 0.2,
      vy: Math.random() * 0.55 + 0.3,
      angle: Math.random() * Math.PI * 2,
      vAngle: (Math.random() - 0.5) * 0.02,
      sway: Math.random() * 20 + 10,
      swaySpeed: Math.random() * 0.0015 + 0.001,
      phase: Math.random() * Math.PI * 2,
      color: Math.random() > 0.5 ? 'rgba(247, 214, 216, 0.55)' : 'rgba(255, 230, 235, 0.5)'
    };
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize(), { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (this.animId) {
          cancelAnimationFrame(this.animId);
          this.animId = null;
        }
      } else {
        if (!this.animId && !this.isReducedMotion) {
          this.lastTime = performance.now();
          this.animate();
        }
      }
    });
  }

  drawStaticScene() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    // Draw gentle stars
    this.stars.forEach(s => {
      this.ctx.beginPath();
      this.ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = `${s.color} 0.5)`;
      this.ctx.fill();
    });
  }

  animate(now = performance.now()) {
    if (this.isReducedMotion) return;

    const delta = Math.min(now - this.lastTime, 100);
    this.lastTime = now;

    this.ctx.clearRect(0, 0, this.width, this.height);

    // 1. Draw & twinkle stars
    this.stars.forEach(s => {
      s.phase += s.twinkleSpeed * delta;
      const curAlpha = s.alpha + Math.sin(s.phase) * 0.25;
      const clampedAlpha = Math.max(0.08, Math.min(0.85, curAlpha));

      this.ctx.beginPath();
      this.ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = `${s.color} ${clampedAlpha})`;
      this.ctx.fill();
    });

    // 2. Draw & drift glowing warm particles
    this.particles.forEach(p => {
      p.x += p.vx * (delta / 16);
      p.y += p.vy * (delta / 16);
      p.phase += 0.002 * delta;

      if (p.y < -10) p.y = this.height + 10;
      if (p.x < -10) p.x = this.width + 10;
      if (p.x > this.width + 10) p.x = -10;

      const alpha = p.alpha + Math.sin(p.phase) * 0.15;

      const grad = this.ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 2);
      grad.addColorStop(0, `rgba(255, 235, 210, ${Math.max(0.1, alpha)})`);
      grad.addColorStop(1, 'rgba(255, 235, 210, 0)');

      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius * 2, 0, Math.PI * 2);
      this.ctx.fillStyle = grad;
      this.ctx.fill();
    });

    // 3. Draw & sway falling soft petals
    this.petals.forEach((p, idx) => {
      p.phase += p.swaySpeed * delta;
      p.x += Math.sin(p.phase) * 0.6 + p.vx * (delta / 16);
      p.y += p.vy * (delta / 16);
      p.angle += p.vAngle * (delta / 16);

      if (p.y > this.height + 30) {
        this.petals[idx] = this.createPetal(false);
        return;
      }

      this.ctx.save();
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.angle);

      // Draw simple organic curved petal shape
      this.ctx.beginPath();
      this.ctx.moveTo(0, -p.size);
      this.ctx.bezierCurveTo(p.size * 0.7, -p.size * 0.5, p.size * 0.7, p.size * 0.7, 0, p.size);
      this.ctx.bezierCurveTo(-p.size * 0.7, p.size * 0.7, -p.size * 0.7, -p.size * 0.5, 0, -p.size);
      this.ctx.fillStyle = p.color;
      this.ctx.fill();

      this.ctx.restore();
    });

    this.animId = requestAnimationFrame(t => this.animate(t));
  }
}

window.livingBackground = null;

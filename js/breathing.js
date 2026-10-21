/**
 * ====================================================================
 * FOR WHEN IT HURTS — GUIDED BREATHING EXPERIENCE
 * ====================================================================
 * 
 * A soft, glowing, organic flower-orb that expands and contracts.
 * Unhurried, pressure-free, soothing.
 */

class BreathingGuide {
  constructor(containerId = 'breathing-container') {
    this.container = document.getElementById(containerId);
    this.isRunning = false;
    this.isPaused = false;
    this.phase = 'idle'; // 'inhale', 'holdIn', 'exhale', 'holdOut'
    this.stepTimeout = null;
    this.cycleCount = 0;

    // Timings in milliseconds (unhurried and gentle)
    this.timings = {
      inhale: 4200,
      holdIn: 2200,
      exhale: 4600,
      holdOut: 1800
    };

    if (this.container) {
      this.render();
      this.bindEvents();
    }
  }

  render() {
    this.container.innerHTML = `
      <div class="breathing-card">
        <div class="breathing-header">
          <span class="breathing-badge">Calm Rhythm</span>
          <h3 class="breathing-title">Soft & Gentle Breathing</h3>
          <p class="breathing-sub">Take your time. Stop whenever you want.</p>
        </div>

        <div class="breathing-visual-wrap">
          <div class="breathing-glow-halo" id="breathing-glow"></div>
          
          <div class="breathing-circle-outer" id="breathing-circle">
            <div class="breathing-petal petal-1"></div>
            <div class="breathing-petal petal-2"></div>
            <div class="breathing-petal petal-3"></div>
            <div class="breathing-petal petal-4"></div>
            <div class="breathing-petal petal-5"></div>
            <div class="breathing-petal petal-6"></div>
            <div class="breathing-core">
              <span class="breathing-phase-text" id="breathing-phase-text">Tap Start</span>
            </div>
          </div>
        </div>

        <div class="breathing-instruction" id="breathing-instruction">
          Take a comfortable posture. There is no rush at all.
        </div>

        <div class="breathing-controls">
          <button class="btn btn-primary" id="btn-breathing-toggle">
            <span class="btn-icon">🌸</span> <span id="breathing-btn-label">Begin breathing</span>
          </button>
          <button class="btn btn-secondary btn-icon-only" id="btn-breathing-reset" title="Reset" aria-label="Reset exercise" style="display: none;">
            ↺
          </button>
        </div>
      </div>
    `;

    this.circle = document.getElementById('breathing-circle');
    this.glow = document.getElementById('breathing-glow');
    this.phaseText = document.getElementById('breathing-phase-text');
    this.instruction = document.getElementById('breathing-instruction');
    this.toggleBtn = document.getElementById('btn-breathing-toggle');
    this.btnLabel = document.getElementById('breathing-btn-label');
    this.resetBtn = document.getElementById('btn-breathing-reset');
  }

  bindEvents() {
    if (this.toggleBtn) {
      this.toggleBtn.addEventListener('click', () => this.toggle());
    }
    if (this.resetBtn) {
      this.resetBtn.addEventListener('click', () => this.reset());
    }
  }

  toggle() {
    if (!this.isRunning) {
      this.start();
    } else if (this.isPaused) {
      this.resume();
    } else {
      this.pause();
    }
  }

  start() {
    this.isRunning = true;
    this.isPaused = false;
    this.btnLabel.textContent = "Pause";
    this.resetBtn.style.display = "inline-flex";
    this.runInhale();
  }

  pause() {
    this.isPaused = true;
    this.btnLabel.textContent = "Resume";
    if (this.stepTimeout) clearTimeout(this.stepTimeout);
    this.phaseText.textContent = "Paused";
    this.instruction.textContent = "Rest here for a moment.";
    this.circle.style.animationPlayState = 'paused';
  }

  resume() {
    this.isPaused = false;
    this.btnLabel.textContent = "Pause";
    this.circle.style.animationPlayState = 'running';
    this.runInhale();
  }

  reset() {
    if (this.stepTimeout) clearTimeout(this.stepTimeout);
    this.isRunning = false;
    this.isPaused = false;
    this.phase = 'idle';
    this.btnLabel.textContent = "Begin breathing";
    this.resetBtn.style.display = "none";
    this.phaseText.textContent = "Tap Start";
    this.instruction.textContent = "Take a comfortable posture. There is no rush at all.";
    
    if (this.circle) {
      this.circle.className = 'breathing-circle-outer';
    }
  }

  runInhale() {
    if (!this.isRunning || this.isPaused) return;
    this.phase = 'inhale';
    
    this.circle.className = 'breathing-circle-outer inhale';
    this.phaseText.textContent = "Breathe In";
    this.instruction.textContent = "Gently breathe in, filling yourself with calmness...";

    if (window.soundEngine) {
      window.soundEngine.playBreathingChime(true);
    }

    this.stepTimeout = setTimeout(() => {
      this.runHoldIn();
    }, this.timings.inhale);
  }

  runHoldIn() {
    if (!this.isRunning || this.isPaused) return;
    this.phase = 'holdIn';
    
    this.circle.className = 'breathing-circle-outer hold-in';
    this.phaseText.textContent = "Soft Hold";
    this.instruction.textContent = "A gentle, quiet pause...";

    this.stepTimeout = setTimeout(() => {
      this.runExhale();
    }, this.timings.holdIn);
  }

  runExhale() {
    if (!this.isRunning || this.isPaused) return;
    this.phase = 'exhale';

    this.circle.className = 'breathing-circle-outer exhale';
    this.phaseText.textContent = "Breathe Out";
    this.instruction.textContent = "Slowly release all tension and heaviness...";

    if (window.soundEngine) {
      window.soundEngine.playBreathingChime(false);
    }

    this.stepTimeout = setTimeout(() => {
      this.runHoldOut();
    }, this.timings.exhale);
  }

  runHoldOut() {
    if (!this.isRunning || this.isPaused) return;
    this.phase = 'holdOut';

    this.circle.className = 'breathing-circle-outer hold-out';
    this.phaseText.textContent = "Rest";
    this.instruction.textContent = "Feel the ground supporting you softly...";

    this.stepTimeout = setTimeout(() => {
      this.cycleCount++;
      this.runInhale();
    }, this.timings.holdOut);
  }

  destroy() {
    this.reset();
  }
}

window.BreathingGuide = BreathingGuide;

/**
 * ====================================================================
 * FOR WHEN IT HURTS — PERSONAL POEM SHOWCASE
 * ====================================================================
 * 
 * A beautiful, elegant poem card with staggered line-by-line reveal
 * animation, decorative flourishes, and a warm, intimate aesthetic.
 */

class PoemShowcase {
  constructor(containerId = 'love-letter-wrap') {
    this.container = document.getElementById(containerId);
    this.isRevealed = false;

    if (this.container) {
      this.render();
      this.bindEvents();
    }
  }

  render() {
    const config = window.getComfortConfig ? window.getComfortConfig() : window.DEFAULT_COMFORT_CONFIG;
    const poem = config.poem || window.DEFAULT_COMFORT_CONFIG.poem;

    const linesHtml = poem.lines.map((line, i) => `
      <p class="poem-line" style="--line-index: ${i};">${line}</p>
    `).join('');

    this.container.innerHTML = `
      <div class="poem-outer-card">
        <div class="poem-badge">Written For You</div>
        <h3 class="poem-heading">${poem.title}</h3>
        <p class="poem-sub">${poem.subtitle}</p>

        <div class="poem-reveal-wrap">
          <!-- Decorative Flourish Top -->
          <div class="poem-flourish top-flourish">
            <svg viewBox="0 0 120 24" width="120" height="24">
              <path d="M 0 12 Q 20 2 40 12 Q 60 22 80 12 Q 100 2 120 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              <circle cx="60" cy="12" r="3" fill="currentColor"/>
            </svg>
          </div>

          <!-- Poem Body -->
          <div class="poem-body ${this.isRevealed ? 'revealed' : ''}" id="poem-body">
            <div class="poem-lines-wrap">
              ${linesHtml}
            </div>
          </div>

          <!-- Decorative Flourish Bottom -->
          <div class="poem-flourish bottom-flourish">
            <svg viewBox="0 0 120 24" width="120" height="24">
              <path d="M 0 12 Q 20 22 40 12 Q 60 2 80 12 Q 100 22 120 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              <circle cx="60" cy="12" r="3" fill="currentColor"/>
            </svg>
          </div>

          <!-- Signature -->
          <div class="poem-signature">${poem.signature}</div>
        </div>

        <div class="poem-actions">
          <button class="btn btn-pill btn-primary" id="btn-reveal-poem">
            <span class="btn-icon">✨</span> <span id="poem-btn-text">${this.isRevealed ? 'Read again from the start' : 'Read my poem for you'}</span>
          </button>
        </div>
      </div>
    `;

    this.poemBody = document.getElementById('poem-body');
    this.btnReveal = document.getElementById('btn-reveal-poem');
    this.btnText = document.getElementById('poem-btn-text');
  }

  bindEvents() {
    if (this.btnReveal) {
      this.btnReveal.addEventListener('click', () => this.revealPoem());
    }
  }

  revealPoem() {
    if (!this.poemBody) return;

    if (this.isRevealed) {
      // Reset and replay
      this.poemBody.classList.remove('revealed');
      void this.poemBody.offsetWidth; // reflow
    }

    this.isRevealed = true;
    this.poemBody.classList.add('revealed');
    this.btnText.textContent = 'Read again from the start';

    if (window.soundEngine) {
      window.soundEngine.playSparkleChime();
    }
  }

  updateContent() {
    this.isRevealed = false;
    this.render();
    this.bindEvents();
  }
}

window.LoveLetter = PoemShowcase; // keep the same global name so app.js works

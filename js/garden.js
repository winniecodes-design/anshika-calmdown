/**
 * ====================================================================
 * FOR WHEN IT HURTS — THE TINY GARDEN
 * ====================================================================
 * 
 * Interactive flower meadow:
 * - Tap anywhere to plant and grow flowers with blossoming animations
 * - Flower varieties (tulips, daisies, lavender, roses, bells)
 * - Saved in localStorage so her garden is remembered
 * - Floating fireflies and an adorable fluttering butterfly
 * - Clear garden with gentle confirmation
 */

class TinyGarden {
  constructor(containerId = 'garden-canvas-wrap') {
    this.container = document.getElementById(containerId);
    this.gardenArea = document.getElementById('garden-soil-area');
    this.flowers = [];
    this.butterflies = [];
    this.maxFlowers = 35;

    this.flowerTypes = [
      { name: 'daisy', petals: 8, color: '#FFFFFF', center: '#F4C430', stemColor: '#789262' },
      { name: 'tulip', petals: 3, color: '#F7A8B8', center: '#E87A90', stemColor: '#6B8756' },
      { name: 'lavender', petals: 5, color: '#C4B5E0', center: '#A892D0', stemColor: '#7E966B' },
      { name: 'rose', petals: 6, color: '#E88B97', center: '#D36F7D', stemColor: '#6E8A58' },
      { name: 'bluebell', petals: 4, color: '#A0C4E2', center: '#7BA4C7', stemColor: '#728E5D' },
      { name: 'sunflower', petals: 10, color: '#FFD166', center: '#7F5539', stemColor: '#6B8756' },
      { name: 'magic', petals: 5, color: '#FFD6E8', center: '#FFF9D2', stemColor: '#8EAA7C' }
    ];

    if (this.container && this.gardenArea) {
      this.loadSavedGarden();
      this.bindEvents();
      this.initAtmosphere();
    }
  }

  loadSavedGarden() {
    try {
      const saved = localStorage.getItem('for_when_it_hurts_garden');
      if (saved) {
        const list = JSON.parse(saved);
        list.forEach(fData => {
          this.renderFlower(fData, false);
        });
      }
    } catch (e) {
      console.warn("Could not load garden:", e);
    }
  }

  saveGarden() {
    try {
      const dataToSave = this.flowers.map(f => ({
        xPercent: f.xPercent,
        yPercent: f.yPercent,
        typeIndex: f.typeIndex,
        scale: f.scale,
        swayDelay: f.swayDelay
      }));
      localStorage.setItem('for_when_it_hurts_garden', JSON.stringify(dataToSave));
    } catch (e) {}
  }

  bindEvents() {
    this.gardenArea.addEventListener('click', (e) => this.handlePlant(e));
    this.gardenArea.addEventListener('touchstart', (e) => {
      // Allow click through touch without zoom
      const touch = e.touches[0];
      this.handlePlant(touch);
    }, { passive: true });

    const clearBtn = document.getElementById('btn-clear-garden');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => this.confirmClearGarden());
    }
  }

  handlePlant(e) {
    if (this.flowers.length >= this.maxFlowers) {
      this.showToast("Your garden is full of love! Clear a few or rest here. 🌸");
      return;
    }

    const rect = this.gardenArea.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Constrain planting to meadow soil area (lower 65% of container)
    const minY = rect.height * 0.35;
    const maxY = rect.height * 0.92;
    const clampedY = Math.max(minY, Math.min(maxY, clickY));

    const xPercent = (clickX / rect.width) * 100;
    const yPercent = (clampedY / rect.height) * 100;

    // Pick random flower type
    const typeIndex = Math.floor(Math.random() * this.flowerTypes.length);
    const scale = (0.75 + (clampedY / rect.height) * 0.45).toFixed(2); // Perspective scaling
    const swayDelay = (Math.random() * 3).toFixed(2);

    const flowerData = {
      xPercent,
      yPercent,
      typeIndex,
      scale: parseFloat(scale),
      swayDelay: parseFloat(swayDelay)
    };

    if (window.soundEngine) {
      window.soundEngine.playSparkleChime();
    }

    this.renderFlower(flowerData, true);
    this.saveGarden();
  }

  renderFlower(fData, isNew = false) {
    const fType = this.flowerTypes[fData.typeIndex % this.flowerTypes.length];
    const flowerEl = document.createElement('div');
    flowerEl.className = `garden-flower-item ${isNew ? 'growing' : ''}`;
    flowerEl.style.left = `${fData.xPercent}%`;
    flowerEl.style.top = `${fData.yPercent}%`;
    flowerEl.style.transform = `scale(${fData.scale})`;
    flowerEl.style.zIndex = Math.floor(fData.yPercent);

    // SVG Flower Graphic
    flowerEl.innerHTML = `
      <div class="flower-sway" style="animation-delay: ${fData.swayDelay}s;">
        <svg viewBox="0 0 60 90" class="flower-svg" width="48" height="72">
          <!-- Stem -->
          <path d="M 30 45 Q 28 65 30 88" stroke="${fType.stemColor}" stroke-width="3" fill="none" stroke-linecap="round"/>
          <!-- Little Leaf -->
          <path d="M 29 65 Q 16 60 20 54 Q 28 60 29 65" fill="${fType.stemColor}"/>
          
          <!-- Petals Group -->
          <g class="petals-group" transform="translate(30, 42)">
            ${this.generatePetalsSvg(fType)}
            <!-- Center Disc -->
            <circle cx="0" cy="0" r="5" fill="${fType.center}"/>
          </g>
        </svg>
      </div>
    `;

    this.gardenArea.appendChild(flowerEl);
    this.flowers.push(fData);

    if (isNew) {
      this.spawnPollen(flowerEl);
      setTimeout(() => flowerEl.classList.remove('growing'), 900);
    }
  }

  generatePetalsSvg(fType) {
    let petalsSvg = '';
    const count = fType.petals;
    for (let i = 0; i < count; i++) {
      const angle = (360 / count) * i;
      petalsSvg += `
        <ellipse cx="0" cy="-12" rx="4.5" ry="8" fill="${fType.color}" 
          transform="rotate(${angle})" opacity="0.92"/>
      `;
    }
    return petalsSvg;
  }

  spawnPollen(parentEl) {
    for (let i = 0; i < 4; i++) {
      const sparkle = document.createElement('div');
      sparkle.className = 'garden-sparkle';
      sparkle.textContent = ['✨', '🌸', '💫'][i % 3];
      sparkle.style.left = `calc(50% + ${(Math.random() - 0.5) * 30}px)`;
      sparkle.style.top = `calc(40% + ${(Math.random() - 0.5) * 20}px)`;
      parentEl.appendChild(sparkle);
      setTimeout(() => sparkle.remove(), 1200);
    }
  }

  initAtmosphere() {
    // Add floating fireflies inside the meadow
    for (let i = 0; i < 5; i++) {
      const firefly = document.createElement('div');
      firefly.className = 'garden-firefly';
      firefly.style.left = `${Math.random() * 90 + 5}%`;
      firefly.style.top = `${Math.random() * 60 + 20}%`;
      firefly.style.animationDelay = `${Math.random() * 4}s`;
      firefly.style.animationDuration = `${Math.random() * 3 + 4}s`;
      this.gardenArea.appendChild(firefly);
    }

    // Add lovely fluttering butterfly
    const butterfly = document.createElement('div');
    butterfly.className = 'garden-butterfly';
    butterfly.innerHTML = `
      <div class="butterfly-wing wing-left"></div>
      <div class="butterfly-body"></div>
      <div class="butterfly-wing wing-right"></div>
    `;
    this.gardenArea.appendChild(butterfly);
  }

  confirmClearGarden() {
    if (this.flowers.length === 0) return;
    if (confirm("Would you like to give the meadow a quiet rest and gently clear your flowers?")) {
      this.clearGarden();
    }
  }

  clearGarden() {
    const flowerEls = this.gardenArea.querySelectorAll('.garden-flower-item');
    flowerEls.forEach(el => {
      el.style.transition = 'all 0.6s ease';
      el.style.opacity = '0';
      el.style.transform = 'scale(0.2)';
      setTimeout(() => el.remove(), 600);
    });

    this.flowers = [];
    localStorage.removeItem('for_when_it_hurts_garden');
  }

  showToast(msg) {
    const toast = document.createElement('div');
    toast.className = 'garden-toast';
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('visible'), 50);
    setTimeout(() => {
      toast.classList.remove('visible');
      setTimeout(() => toast.remove(), 400);
    }, 2800);
  }
}

window.TinyGarden = TinyGarden;

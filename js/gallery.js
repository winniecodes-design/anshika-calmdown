/**
 * ====================================================================
 * FOR WHEN IT HURTS — PHOTO GALLERY & MEMORIES LIGHTBOX
 * ====================================================================
 * 
 * Renders Polaroid-style memory cards with warm captions and
 * an elegant, touch-friendly full-screen lightbox.
 */

class PhotoGallery {
  constructor(containerId = 'photo-gallery-wrap') {
    this.container = document.getElementById(containerId);
    this.currentIndex = 0;
    this.photos = [];

    if (this.container) {
      this.init();
    }
  }

  init() {
    const config = window.getComfortConfig ? window.getComfortConfig() : window.DEFAULT_COMFORT_CONFIG;
    this.photos = config.photos || window.DEFAULT_COMFORT_CONFIG.photos;
    this.render();
    this.bindEvents();
  }

  render() {
    const cardsHtml = this.photos.map((photo, index) => {
      // Subtle alternate tilt for Polaroid charm
      const rotation = index % 2 === 0 ? '-1.8deg' : '1.8deg';
      return `
        <div class="polaroid-card" style="--card-tilt: ${rotation};" data-index="${index}" role="button" tabindex="0" aria-label="View photo: ${photo.caption}">
          <div class="polaroid-tape"></div>
          <div class="polaroid-img-wrap">
            <img src="${photo.src}" alt="${photo.caption}" class="polaroid-img" loading="lazy" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'400\\' height=\\'300\\' viewBox=\\'0 0 400 300\\'><rect width=\\'400\\' height=\\'300\\' fill=\\'%23FAF5EE\\'/><text x=\\'50%\\' y=\\'50%\\' dominant-baseline=\\'middle\\' text-anchor=\\'middle\\' fill=\\'%23B86B77\\' font-family=\\'sans-serif\\' font-size=\\'18\\'>Memory with you ♡</text></svg>'">
          </div>
          <div class="polaroid-caption">
            <p class="polaroid-text">${photo.caption}</p>
            <span class="polaroid-date">${photo.date || ''}</span>
          </div>
        </div>
      `;
    }).join('');

    this.container.innerHTML = `
      <div class="gallery-header">
        <span class="gallery-badge">Quiet Memories</span>
        <h3 class="gallery-title">A Few of My Favorite Moments</h3>
        <p class="gallery-sub">Just small reminders of how bright you make every ordinary day.</p>
      </div>

      <div class="polaroid-grid">
        ${cardsHtml}
      </div>

      <div class="gallery-privacy-note">
        <span class="privacy-icon">🔒</span>
        <span class="privacy-text">
          <strong>Privacy Note:</strong> Personal photos added to any public website may be accessible to anyone with the link. Keep intimate memories safe.
        </span>
      </div>

      <!-- Lightbox Modal -->
      <div class="lightbox-modal" id="gallery-lightbox" aria-hidden="true" role="dialog" aria-label="Enlarged photo view">
        <div class="lightbox-backdrop" id="lightbox-backdrop"></div>
        <div class="lightbox-dialog">
          <button class="lightbox-close" id="lightbox-close" aria-label="Close enlarged view">✕</button>
          
          <div class="lightbox-content">
            <button class="lightbox-nav lightbox-prev" id="lightbox-prev" aria-label="Previous photo">‹</button>
            <div class="lightbox-image-wrap">
              <img src="" alt="" class="lightbox-img" id="lightbox-img">
              <p class="lightbox-caption" id="lightbox-caption"></p>
            </div>
            <button class="lightbox-nav lightbox-next" id="lightbox-next" aria-label="Next photo">›</button>
          </div>
        </div>
      </div>
    `;

    this.lightbox = document.getElementById('gallery-lightbox');
    this.lightboxImg = document.getElementById('lightbox-img');
    this.lightboxCaption = document.getElementById('lightbox-caption');
  }

  bindEvents() {
    const cards = this.container.querySelectorAll('.polaroid-card');
    cards.forEach(card => {
      card.addEventListener('click', () => {
        const idx = parseInt(card.dataset.index, 10);
        this.openLightbox(idx);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const idx = parseInt(card.dataset.index, 10);
          this.openLightbox(idx);
        }
      });
    });

    const closeBtn = document.getElementById('lightbox-close');
    const backdrop = document.getElementById('lightbox-backdrop');
    if (closeBtn) closeBtn.addEventListener('click', () => this.closeLightbox());
    if (backdrop) backdrop.addEventListener('click', () => this.closeLightbox());

    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');
    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); this.navigate(-1); });
    if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); this.navigate(1); });

    document.addEventListener('keydown', (e) => {
      if (!this.lightbox || this.lightbox.getAttribute('aria-hidden') === 'true') return;
      if (e.key === 'Escape') this.closeLightbox();
      if (e.key === 'ArrowLeft') this.navigate(-1);
      if (e.key === 'ArrowRight') this.navigate(1);
    });
  }

  openLightbox(index) {
    if (!this.photos[index]) return;
    this.currentIndex = index;
    const photo = this.photos[index];

    this.lightboxImg.src = photo.src;
    this.lightboxCaption.textContent = photo.caption;
    this.lightbox.setAttribute('aria-hidden', 'false');
    this.lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  closeLightbox() {
    if (!this.lightbox) return;
    this.lightbox.setAttribute('aria-hidden', 'true');
    this.lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  navigate(dir) {
    let nextIdx = this.currentIndex + dir;
    if (nextIdx < 0) nextIdx = this.photos.length - 1;
    if (nextIdx >= this.photos.length) nextIdx = 0;
    this.openLightbox(nextIdx);
  }

  updateContent() {
    this.init();
  }
}

window.PhotoGallery = PhotoGallery;

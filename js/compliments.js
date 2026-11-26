/**
 * ====================================================================
 * FOR WHEN IT HURTS — SWIPEABLE & FLIPPABLE COMPLIMENTS DECK
 * ====================================================================
 *
 * Mobile-first Tinder-style photo card stack:
 * - Endless non-repeating randomized rounds (every card shown once per round)
 * - Drag/swipe left or right with smooth rotation & spring snap-back
 * - Tap/click any card to 3D-flip and read matched WhatsApp compliments
 * - Ghosted low-opacity photo behind the compliments on the back face
 */

class ComplimentsDeck {
  constructor(containerId = 'compliments-container') {
    this.container = document.getElementById(containerId);
    this.baseCards = Array.isArray(window.COMPLIMENTS_DECK_DATA)
      ? [...window.COMPLIMENTS_DECK_DATA]
      : [];
    this.cards = [];
    this.currentIndex = 0;
    this.isFlipped = false;
    this.isAnimating = false;
    this.undoEntering = false;

    // Active drag tracking
    this.activeDrag = null;
    this.boundPointerMove = (e) => this.onPointerMove(e);
    this.boundPointerUp = (e) => this.onPointerUp(e);
    this.boundKeyDown = (e) => this.onKeyDown(e);

    if (this.container) {
      this.ensureUpcomingCards();
      this.renderShell();
      this.renderDeck();
      this.bindControls();
    }
  }

  isReducedMotion() {
    return Boolean(
      (window.livingBackground && window.livingBackground.isReducedMotion) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  getBoyfriendName() {
    const config = window.getComfortConfig ? window.getComfortConfig() : window.DEFAULT_COMFORT_CONFIG;
    return (config && config.boyfriendName) ? config.boyfriendName : 'Hrithwin';
  }

  /**
   * Append another full Fisher-Yates shuffled round whenever the deck buffer runs low,
   * ensuring no card repeats within a round and avoiding an immediate back-to-back
   * repeat across round boundaries.
   */
  ensureUpcomingCards() {
    if (this.baseCards.length === 0) return;

    while (this.cards.length - this.currentIndex < 4) {
      const round = this.shuffleArray([...this.baseCards]);
      if (round.length > 1 && this.cards.length > 0) {
        const lastCardId = this.cards[this.cards.length - 1].id;
        if (round[0].id === lastCardId) {
          const swapIdx = 1 + Math.floor(Math.random() * (round.length - 1));
          [round[0], round[swapIdx]] = [round[swapIdx], round[0]];
        }
      }
      this.cards.push(...round);
    }
  }

  renderShell() {
    this.container.innerHTML = `
      <div class="compliments-view-shell">
        <div class="compliments-meta-bar">
          <span class="compliments-hint-pill" id="compliments-hint-pill">← Swipe card left or right • Tap to flip →</span>
          <span class="compliments-counter-pill" id="compliments-counter">0 / 0</span>
        </div>

        <div class="compliments-stage" id="compliments-stage" aria-live="polite"></div>

        <div class="compliments-controls">
          <button type="button" class="compliment-ctrl-btn" id="btn-compliment-prev" aria-label="Previous photo">
            ↶ Previous
          </button>
          <button type="button" class="compliment-ctrl-btn ctrl-flip" id="btn-compliment-flip" aria-label="Flip card to read compliment">
            💌 Read compliment
          </button>
        </div>

        <p class="compliments-swipe-caption" id="compliments-swipe-caption">
          Swipe the card left or right for the next random photo ♡
        </p>
      </div>
    `;

    this.stageEl = document.getElementById('compliments-stage');
    this.counterEl = document.getElementById('compliments-counter');
    this.hintPillEl = document.getElementById('compliments-hint-pill');
    this.swipeCaptionEl = document.getElementById('compliments-swipe-caption');
    this.prevBtn = document.getElementById('btn-compliment-prev');
    this.flipBtn = document.getElementById('btn-compliment-flip');
  }

  bindControls() {
    if (this.prevBtn) {
      this.prevBtn.addEventListener('click', () => this.goPrevious());
    }
    if (this.flipBtn) {
      this.flipBtn.addEventListener('click', () => this.toggleFlip());
    }
    document.addEventListener('keydown', this.boundKeyDown);
  }

  onKeyDown(e) {
    const tabEl = document.getElementById('tab-compliments');
    if (!tabEl || !tabEl.classList.contains('active')) return;
    if (document.querySelector('.app-modal.active, .virtual-hug-modal.active')) return;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      this.swipeProgrammatic(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this.goPrevious();
    } else if (e.key === ' ' || e.key === 'Enter') {
      if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
      e.preventDefault();
      this.toggleFlip();
    }
  }

  renderDeck() {
    if (!this.stageEl) return;

    this.ensureUpcomingCards();

    // Remove only live stack slots / empty state, leaving any flying-out card to finish animating
    const existingSlots = this.stageEl.querySelectorAll('.compliment-card-slot:not(.flying-out), .compliments-done-card');
    existingSlots.forEach(el => el.remove());

    this.updateMetaUI();

    if (this.baseCards.length === 0) {
      this.stageEl.appendChild(this.buildEmptyCard(
        '📷',
        'No photos loaded yet',
        'Add photos and matching compliments to get started.'
      ));
      return;
    }

    // Render top 3 cards (back-to-front so top card sits on top cleanly)
    const visibleCount = Math.min(3, this.cards.length - this.currentIndex);
    for (let offset = visibleCount - 1; offset >= 0; offset--) {
      const cardData = this.cards[this.currentIndex + offset];
      const slot = this.createCardElement(cardData, offset);
      if (offset === 0 && this.undoEntering) {
        slot.classList.add('undo-entering');
        setTimeout(() => slot.classList.remove('undo-entering'), 360);
      }
      this.stageEl.appendChild(slot);
    }
    this.undoEntering = false;

    // Preload the next image beyond the visible stack
    this.preloadIndex(this.currentIndex + 3);
  }

  preloadIndex(idx) {
    if (idx >= 0 && idx < this.cards.length) {
      const img = new Image();
      img.src = this.cards[idx].image;
    }
  }

  createCardElement(cardData, stackPos) {
    const slot = document.createElement('div');
    slot.className = 'compliment-card-slot';
    slot.dataset.stackPos = String(stackPos);
    if (stackPos === 0 && this.isFlipped) {
      slot.classList.add('is-flipped');
    }

    const sender = this.escapeHtml(this.getBoyfriendName());
    const messagesHtml = (cardData.messages || [])
      .map(msg => `<div class="compliment-msg-bubble">${this.escapeHtml(msg)}</div>`)
      .join('');

    const safeImgSrc = this.escapeHtml(cardData.image);

    slot.innerHTML = `
      <div class="compliment-card-flipper">
        <div class="compliment-card-face compliment-card-front">
          <div class="compliment-photo-backdrop" style="background-image: url('${safeImgSrc}');"></div>
          <div class="compliment-photo-scrim"></div>
          <img class="compliment-photo-img" src="${safeImgSrc}" alt="Photo ${cardData.number} of Anshika" draggable="false" />
          <div class="compliment-swipe-stamp stamp-right">💖 Swipe next</div>
          <div class="compliment-swipe-stamp stamp-left">✨ Swipe next</div>
          <div class="compliment-front-prompt">Tap to flip 💌 • Swipe ← → for next</div>
        </div>

        <div class="compliment-card-face compliment-card-back">
          <div class="compliment-back-bg-wrap" aria-hidden="true">
            <img class="compliment-back-bg-img" src="${safeImgSrc}" alt="" draggable="false" />
          </div>

          <div class="compliment-back-header">
            <div class="compliment-back-identity">
              <img class="compliment-back-thumb" src="${safeImgSrc}" alt="" draggable="false" />
              <div class="compliment-back-meta">
                <div class="compliment-back-sender">${sender}</div>
                <div class="compliment-back-sub">What I texted you for this ♡</div>
              </div>
            </div>
            <button type="button" class="compliment-flip-back-btn" aria-label="Flip back to photo">
              ↻ Photo
            </button>
          </div>

          <div class="compliment-messages-scroll">
            ${messagesHtml}
          </div>

          <div class="compliment-back-footer">
            Swipe ← or → for next • Tap outside to flip back
          </div>
        </div>
      </div>
    `;

    if (stackPos === 0) {
      slot.addEventListener('pointerdown', (e) => this.onPointerDown(e, slot));
      const flipBackBtn = slot.querySelector('.compliment-flip-back-btn');
      if (flipBackBtn) {
        flipBackBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.toggleFlip(false);
        });
      }
    }

    return slot;
  }

  buildEmptyCard(icon, title, desc) {
    const el = document.createElement('div');
    el.className = 'compliments-done-card';
    el.innerHTML = `
      <div class="compliments-done-icon">${icon}</div>
      <h3 class="compliments-done-title">${this.escapeHtml(title)}</h3>
      <p class="compliments-done-desc">${this.escapeHtml(desc)}</p>
    `;
    return el;
  }

  onPointerDown(e, slot) {
    if (this.isAnimating || e.button > 0) return;
    if (e.target.closest('button')) return;

    const scrollBox = e.target.closest('.compliment-messages-scroll');
    const canScrollBack = Boolean(
      this.isFlipped &&
      scrollBox &&
      scrollBox.scrollHeight > scrollBox.clientHeight + 2
    );

    this.activeDrag = {
      slot,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      startTime: performance.now(),
      isDragging: false,
      abortedForScroll: false,
      canScrollBack
    };

    window.addEventListener('pointermove', this.boundPointerMove, { passive: true });
    window.addEventListener('pointerup', this.boundPointerUp);
    window.addEventListener('pointercancel', this.boundPointerUp);
  }

  onPointerMove(e) {
    const drag = this.activeDrag;
    if (!drag || e.pointerId !== drag.pointerId || drag.abortedForScroll) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;

    if (!drag.isDragging) {
      const dist = Math.hypot(dx, dy);
      if (dist < 8) return;

      // Let vertical scrolling inside long flipped compliment threads happen natively
      if (drag.canScrollBack && Math.abs(dy) >= Math.abs(dx) * 0.9) {
        drag.abortedForScroll = true;
        return;
      }

      drag.isDragging = true;
      drag.slot.classList.add('dragging');
    }

    const rotation = Math.max(-18, Math.min(18, dx * 0.055));
    const liftY = dy * 0.28;
    drag.slot.style.transform = `translate3d(${dx}px, ${liftY}px, 0) rotate(${rotation}deg)`;

    // Smoothly scale up next card underneath
    const nextSlot = this.stageEl.querySelector('.compliment-card-slot[data-stack-pos="1"]');
    if (nextSlot) {
      const progress = Math.min(1, Math.abs(dx) / 140);
      const scale = 0.95 + progress * 0.05;
      const offsetY = 10 - progress * 10;
      nextSlot.style.transition = 'none';
      nextSlot.style.transform = `translate3d(0, ${offsetY}px, 0) scale(${scale})`;
      nextSlot.style.opacity = String(0.92 + progress * 0.08);
    }

    // Update swipe indicator stamps on front face
    if (!this.isFlipped) {
      const rightStamp = drag.slot.querySelector('.stamp-right');
      const leftStamp = drag.slot.querySelector('.stamp-left');
      const alpha = Math.min(1, Math.max(0, (Math.abs(dx) - 24) / 85));
      if (rightStamp) rightStamp.style.opacity = dx > 0 ? String(alpha) : '0';
      if (leftStamp) leftStamp.style.opacity = dx < 0 ? String(alpha) : '0';
    }
  }

  onPointerUp(e) {
    const drag = this.activeDrag;
    if (!drag || e.pointerId !== drag.pointerId) return;

    window.removeEventListener('pointermove', this.boundPointerMove);
    window.removeEventListener('pointerup', this.boundPointerUp);
    window.removeEventListener('pointercancel', this.boundPointerUp);
    this.activeDrag = null;

    if (drag.abortedForScroll) return;

    const dx = drag.lastX - drag.startX;
    const dy = drag.lastY - drag.startY;
    const elapsed = Math.max(16, performance.now() - drag.startTime);
    const velocityX = dx / elapsed;

    if (!drag.isDragging) {
      // Tap / Click -> flip card!
      this.toggleFlip();
      return;
    }

    drag.slot.classList.remove('dragging');
    const stageWidth = this.stageEl ? this.stageEl.clientWidth : 360;
    const distanceThreshold = Math.min(95, stageWidth * 0.25);
    const isFlick = Math.abs(velocityX) > 0.42 && Math.abs(dx) > 32;

    if (Math.abs(dx) > distanceThreshold || isFlick) {
      const dir = dx >= 0 ? 1 : -1;
      this.commitSwipeOut(drag.slot, dir, dy);
    } else {
      this.snapCardBack(drag.slot);
    }
  }

  snapCardBack(slot) {
    slot.style.transform = '';
    const stamps = slot.querySelectorAll('.compliment-swipe-stamp');
    stamps.forEach(s => { s.style.opacity = '0'; });

    const nextSlot = this.stageEl.querySelector('.compliment-card-slot[data-stack-pos="1"]');
    if (nextSlot) {
      nextSlot.style.transition = '';
      nextSlot.style.transform = '';
      nextSlot.style.opacity = '';
    }
  }

  swipeProgrammatic(direction = 1) {
    if (this.isAnimating || this.baseCards.length === 0) return;
    const topSlot = this.stageEl.querySelector('.compliment-card-slot[data-stack-pos="0"]');
    if (!topSlot) return;
    this.commitSwipeOut(topSlot, direction, -12);
  }

  commitSwipeOut(slot, dir, dy = 0) {
    if (this.isAnimating) return;
    this.isAnimating = true;

    if (window.soundEngine) {
      window.soundEngine.playSparkleChime();
    }

    const flyX = dir * (Math.max(window.innerWidth, 420) + 140);
    const flyY = dy * 0.4 + 28;
    const flyRot = dir * 22;

    slot.classList.add('flying-out');
    if (this.isReducedMotion()) {
      slot.style.opacity = '0';
    } else {
      slot.style.transform = `translate3d(${flyX}px, ${flyY}px, 0) rotate(${flyRot}deg)`;
      slot.style.opacity = '0';
    }

    // Advance endless state and render underlying cards immediately
    this.currentIndex++;
    this.isFlipped = false;
    this.renderDeck();

    setTimeout(() => {
      if (slot.parentNode) slot.remove();
      this.isAnimating = false;
    }, 350);
  }

  goPrevious() {
    if (this.isAnimating || this.currentIndex <= 0) return;
    this.currentIndex--;
    this.isFlipped = false;
    this.undoEntering = true;
    if (window.soundEngine) {
      window.soundEngine.playSparkleChime();
    }
    this.renderDeck();
  }

  toggleFlip(forceState) {
    if (this.isAnimating || this.baseCards.length === 0) return;
    const topSlot = this.stageEl.querySelector('.compliment-card-slot[data-stack-pos="0"]');
    if (!topSlot) return;

    this.isFlipped = typeof forceState === 'boolean' ? forceState : !this.isFlipped;
    topSlot.classList.toggle('is-flipped', this.isFlipped);

    if (window.soundEngine) {
      window.soundEngine.playSparkleChime();
    }

    if (navigator.vibrate && !this.isReducedMotion()) {
      navigator.vibrate(8);
    }

    this.updateMetaUI();
  }

  shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  updateMetaUI() {
    const total = this.baseCards.length;
    const roundPos = total === 0 ? 0 : (this.currentIndex % total) + 1;
    if (this.counterEl) {
      this.counterEl.textContent = `${roundPos} / ${total}`;
    }

    const hasCards = total > 0;
    if (this.prevBtn) {
      this.prevBtn.disabled = this.currentIndex <= 0;
    }
    if (this.flipBtn) {
      this.flipBtn.disabled = !hasCards;
      this.flipBtn.textContent = this.isFlipped ? '📷 Show photo' : '💌 Read compliment';
    }
    if (this.hintPillEl) {
      this.hintPillEl.textContent = this.isFlipped
        ? '← Swipe card for next • Tap to flip back →'
        : '← Swipe card left or right • Tap to flip →';
    }
    if (this.swipeCaptionEl) {
      this.swipeCaptionEl.textContent = this.isFlipped
        ? 'Swipe the card left or right anytime for the next photo ♡'
        : 'Swipe the card left or right for the next random photo ♡';
    }
  }

  escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  destroy() {
    window.removeEventListener('pointermove', this.boundPointerMove);
    window.removeEventListener('pointerup', this.boundPointerUp);
    window.removeEventListener('pointercancel', this.boundPointerUp);
    document.removeEventListener('keydown', this.boundKeyDown);
  }
}

window.ComplimentsDeck = ComplimentsDeck;

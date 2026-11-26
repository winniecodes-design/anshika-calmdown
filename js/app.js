/**
 * ====================================================================
 * FOR WHEN IT HURTS — MASTER APPLICATION CONTROLLER
 * ====================================================================
 * 
 * Orchestrates navigation, reassurance messages, voice player,
 * virtual hug modal, personalization settings, and accessibility.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Background
  window.livingBackground = new LivingBackground('bg-canvas');

  // Application State
  const state = {
    currentTab: 'home',
    currentDistraction: 'dandelion',
    activeVoiceTrack: null,
    lastMessageIndex: -1,
    lastImageIndex: -1,
    reassuranceHistory: []
  };

  // Components instances
  let companionInstance = null;
  let breathingInstance = null;
  let dandelionInstance = null;
  let gardenInstance = null;
  let heartsInstance = null;
  let letterInstance = null;
  let galleryInstance = null;
  let complimentsInstance = null;

  // Cache DOM Elements
  const tabViews = document.querySelectorAll('.tab-view');
  const navItems = document.querySelectorAll('.nav-pill-item');
  const distractionViews = document.querySelectorAll('.distraction-subview');
  const distractionNavBtns = document.querySelectorAll('.distraction-nav-btn');

  const VALID_TABS = new Set(['home', 'comfort', 'distractions', 'compliments', 'im-here']);

  // Initialize UI text from config
  function applyConfigToUI() {
    const config = window.getComfortConfig ? window.getComfortConfig() : window.DEFAULT_COMFORT_CONFIG;

    // Welcome message
    const welcomeMsgEl = document.getElementById('home-welcome-msg');
    if (welcomeMsgEl) welcomeMsgEl.textContent = config.welcomeMessage;

    const welcomeSubEl = document.getElementById('home-welcome-sub');
    if (welcomeSubEl) welcomeSubEl.textContent = config.welcomeSubtitle;

    // Reassurance initial text
    const reassureTextEl = document.getElementById('reassurance-display-text');
    if (reassureTextEl && config.reassuranceMessages && config.reassuranceMessages.length > 0) {
      reassureTextEl.textContent = config.reassuranceMessages[0];
    }

    // Virtual hug message
    const hugMsgEl = document.getElementById('virtual-hug-msg');
    if (hugMsgEl) hugMsgEl.textContent = config.virtualHugMessage;

    // Wellbeing note
    const wellbeingNoteEl = document.getElementById('wellbeing-note-text');
    if (wellbeingNoteEl) wellbeingNoteEl.textContent = config.wellbeingNote;
  }

  // --- NAVIGATION CONTROLLER ---
  function switchTab(tabId) {
    if (!tabId || !VALID_TABS.has(tabId)) return;
    state.currentTab = tabId;

    // Update active tab views
    tabViews.forEach(view => {
      const isTarget = view.id === `tab-${tabId}`;
      view.classList.toggle('active', isTarget);
      view.setAttribute('aria-hidden', !isTarget);
    });

    // Update bottom navigation bar
    navItems.forEach(nav => {
      const target = nav.dataset.tab;
      const isActive = target === tabId;
      nav.classList.toggle('active', isActive);
      nav.setAttribute('aria-selected', isActive);
    });

    // Scroll to top smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Initialize or refresh target tab components on demand
    handleTabActivation(tabId);
  }

  function handleTabActivation(tabId) {
    if (tabId === 'comfort') {
      if (!companionInstance) {
        companionInstance = new ComfortCompanion('companion-container');
      }
      if (!breathingInstance) {
        breathingInstance = new BreathingGuide('breathing-container');
      }
      // Comfort tab activated
    } else if (tabId === 'distractions') {
      switchDistraction(state.currentDistraction);
    } else if (tabId === 'compliments') {
      if (!complimentsInstance && window.ComplimentsDeck) {
        complimentsInstance = new ComplimentsDeck('compliments-container');
      }
    } else if (tabId === 'im-here') {
      if (!letterInstance) {
        letterInstance = new LoveLetter('love-letter-wrap');
      }
    }
  }

  // --- DISTRACTIONS SUB-NAVIGATION ---
  function switchDistraction(distractionId) {
    state.currentDistraction = distractionId;

    distractionViews.forEach(view => {
      const isTarget = view.id === `distraction-${distractionId}`;
      view.classList.toggle('active', isTarget);
    });

    distractionNavBtns.forEach(btn => {
      const isTarget = btn.dataset.distraction === distractionId;
      btn.classList.toggle('active', isTarget);
    });

    // Lazy instantiate interactive distraction modules
    if (distractionId === 'dandelion') {
      if (!dandelionInstance) {
        dandelionInstance = new DandelionExperience('dandelion-canvas', 'distraction-dandelion');
      } else {
        dandelionInstance.resize();
      }
    } else if (distractionId === 'garden') {
      if (!gardenInstance) {
        gardenInstance = new TinyGarden('garden-canvas-wrap');
      }
    } else if (distractionId === 'hearts') {
      if (!heartsInstance) {
        heartsInstance = new FloatingHeartsExperience('hearts-canvas', 'floating-hearts-wrap');
      } else {
        heartsInstance.resize();
      }
    }
  }

  // --- REASSURANCE MESSAGES ("Tell me something nice ♡") ---
  function showNextReassurance() {
    const config = window.getComfortConfig ? window.getComfortConfig() : window.DEFAULT_COMFORT_CONFIG;
    const messages = config.reassuranceMessages || window.DEFAULT_COMFORT_CONFIG.reassuranceMessages;
    if (!messages || messages.length === 0) return;

    // Avoid immediate repeat
    let nextIndex;
    if (messages.length === 1) {
      nextIndex = 0;
    } else {
      do {
        nextIndex = Math.floor(Math.random() * messages.length);
      } while (nextIndex === state.lastMessageIndex);
    }
    state.lastMessageIndex = nextIndex;

    const displayEl = document.getElementById('reassurance-display-text');
    const cardEl = document.getElementById('reassurance-card-inner');

    if (displayEl && cardEl) {
      // Gentle card fade/slide transition
      cardEl.classList.add('message-transition');
      
      if (window.soundEngine) {
        window.soundEngine.playSparkleChime();
      }

      setTimeout(() => {
        displayEl.textContent = messages[nextIndex];
        cardEl.classList.remove('message-transition');
      }, 250);
    }
  }

  // --- RANDOM PHOTO FOR HER ("A Picture Just For You") ---
  function showNextRandomPhoto() {
    const config = window.getComfortConfig ? window.getComfortConfig() : window.DEFAULT_COMFORT_CONFIG;
    const images = config.imagesForHer || (window.DEFAULT_COMFORT_CONFIG && window.DEFAULT_COMFORT_CONFIG.imagesForHer);
    if (!images || images.length === 0) return;

    let nextIndex;
    if (images.length === 1) {
      nextIndex = 0;
    } else {
      do {
        nextIndex = Math.floor(Math.random() * images.length);
      } while (nextIndex === state.lastImageIndex);
    }
    state.lastImageIndex = nextIndex;

    const imgEl = document.getElementById('random-photo-img');
    const placeholderEl = document.getElementById('random-photo-placeholder');

    if (imgEl) {
      imgEl.classList.remove('loaded');
      
      if (window.soundEngine) {
        window.soundEngine.playSparkleChime();
      }

      const newSrc = images[nextIndex];
      const tempImg = new Image();
      tempImg.onload = () => {
        imgEl.src = newSrc;
        imgEl.style.display = 'block';
        if (placeholderEl) placeholderEl.style.display = 'none';
        // Trigger smooth pop-in animation
        requestAnimationFrame(() => {
          imgEl.classList.add('loaded');
        });
      };
      tempImg.src = newSrc;
    }
  }

  // --- VOICE RECORDING PLAYERS (Removed as requested) ---
  function renderVoicePlayers() {}
  function renderVoiceCollection() {}


  // --- VIRTUAL HUG MODAL ---
  function openVirtualHug() {
    const modal = document.getElementById('virtual-hug-modal');
    if (!modal) return;

    modal.setAttribute('aria-hidden', 'false');
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    if (window.soundEngine) {
      window.soundEngine.playHeartbeat();
    }

    // Trigger hug animation inside modal
    const hugCompanion = document.getElementById('modal-hug-companion');
    if (hugCompanion) {
      hugCompanion.classList.add('modal-hugging');
    }

    // Spawn heart burst inside modal
    spawnModalHearts();
  }

  function closeVirtualHug() {
    const modal = document.getElementById('virtual-hug-modal');
    if (!modal) return;

    modal.setAttribute('aria-hidden', 'true');
    modal.classList.remove('active');
    document.body.style.overflow = '';

    const hugCompanion = document.getElementById('modal-hug-companion');
    if (hugCompanion) {
      hugCompanion.classList.remove('modal-hugging');
    }
  }

  function spawnModalHearts() {
    const wrap = document.getElementById('virtual-hug-hearts-wrap');
    if (!wrap) return;

    wrap.innerHTML = '';
    for (let i = 0; i < 18; i++) {
      const heart = document.createElement('div');
      heart.className = 'modal-floating-heart';
      heart.textContent = ['❤️', '💖', '💕', '✨', '🌸'][i % 5];
      heart.style.left = `${Math.random() * 85 + 5}%`;
      heart.style.top = `${Math.random() * 80 + 10}%`;
      heart.style.animationDelay = `${Math.random() * 1.5}s`;
      wrap.appendChild(heart);
    }
  }

  // --- PERSONALIZATION MODAL ---
  function openPersonalizeModal() {
    const modal = document.getElementById('personalize-modal');
    if (!modal) return;

    const config = window.getComfortConfig ? window.getComfortConfig() : window.DEFAULT_COMFORT_CONFIG;

    document.getElementById('input-girlfriend-name').value = config.girlfriendName || '';
    document.getElementById('input-boyfriend-name').value = config.boyfriendName || '';
    document.getElementById('input-welcome-message').value = config.welcomeMessage || '';
    const letterInput = document.getElementById('input-letter-title');
    if (letterInput) letterInput.value = config.poem ? config.poem.title : '';

    modal.setAttribute('aria-hidden', 'false');
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closePersonalizeModal() {
    const modal = document.getElementById('personalize-modal');
    if (!modal) return;
    modal.setAttribute('aria-hidden', 'true');
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  function savePersonalizeForm(e) {
    e.preventDefault();
    const girlfriendName = document.getElementById('input-girlfriend-name').value.trim() || "Anshika";
    const boyfriendName = document.getElementById('input-boyfriend-name').value.trim() || "Hrithwin";
    const welcomeMessage = document.getElementById('input-welcome-message').value.trim();
    const customNiceMsg = document.getElementById('input-custom-reassurance').value.trim();

    const updates = {
      girlfriendName,
      boyfriendName
    };

    if (welcomeMessage) updates.welcomeMessage = welcomeMessage;

    if (customNiceMsg) {
      const curConfig = window.getComfortConfig();
      updates.reassuranceMessages = [customNiceMsg, ...(curConfig.reassuranceMessages || [])];
    }

    window.saveComfortConfig(updates);
    applyConfigToUI();
    if (letterInstance) letterInstance.updateContent();
    if (complimentsInstance) complimentsInstance.renderDeck();

    closePersonalizeModal();
    alert("Saved with love! ❤️ Your customized words are now live.");
  }

  function resetPersonalizeData() {
    if (confirm("Reset everything back to the original gift defaults?")) {
      window.resetComfortConfig();
      applyConfigToUI();
      if (letterInstance) letterInstance.updateContent();
      if (complimentsInstance) complimentsInstance.renderDeck();
      closePersonalizeModal();
      alert("Reset back to defaults!");
    }
  }

  // --- WELLBEING & HEALTH MODAL ---
  function openWellbeingModal() {
    const modal = document.getElementById('wellbeing-modal');
    if (!modal) return;
    modal.setAttribute('aria-hidden', 'false');
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeWellbeingModal() {
    const modal = document.getElementById('wellbeing-modal');
    if (!modal) return;
    modal.setAttribute('aria-hidden', 'true');
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  // --- AMBIENT SOUND & REDUCED MOTION TOGGLES ---
  function setupHeaderControls() {
    const soundBtn = document.getElementById('btn-sound-toggle');
    const soundIcon = document.getElementById('sound-toggle-icon');

    if (soundBtn && window.soundEngine) {
      soundBtn.addEventListener('click', () => {
        const isPlaying = window.soundEngine.toggleAmbient();
        soundBtn.classList.toggle('active', isPlaying);
        if (soundIcon) soundIcon.textContent = isPlaying ? '🎵' : '🔇';
      });
    }

    const motionBtn = document.getElementById('btn-reduced-motion-toggle');
    if (motionBtn && window.livingBackground) {
      document.body.classList.toggle('reduced-motion', window.livingBackground.isReducedMotion);
      motionBtn.classList.toggle('active', window.livingBackground.isReducedMotion);
      motionBtn.addEventListener('click', () => {
        const isReduced = !window.livingBackground.isReducedMotion;
        window.livingBackground.setReducedMotion(isReduced);
        document.body.classList.toggle('reduced-motion', isReduced);
        motionBtn.classList.toggle('active', isReduced);
        alert(isReduced ? "Soft calm mode enabled (reduced animations)." : "Living animations restored.");
      });
    }

    const personalizeBtn = document.getElementById('btn-open-personalize');
    if (personalizeBtn) {
      personalizeBtn.addEventListener('click', () => openPersonalizeModal());
    }

    const wellbeingBtn = document.getElementById('btn-open-wellbeing');
    if (wellbeingBtn) {
      wellbeingBtn.addEventListener('click', () => openWellbeingModal());
    }
  }

  // --- GLOBAL EVENT BINDING ---
  function bindGlobalEvents() {
    // Bottom Nav & Top Nav clicks
    document.querySelectorAll('[data-nav-target]').forEach(el => {
      el.addEventListener('click', (e) => {
        const target = el.dataset.navTarget;
        if (!VALID_TABS.has(target)) return;
        e.preventDefault();
        switchTab(target);
      });
    });

    // Sub-distraction nav buttons
    distractionNavBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const dist = btn.dataset.distraction;
        switchDistraction(dist);
      });
    });

    // Reassurance button
    const reassureBtn = document.getElementById('btn-tell-nice');
    if (reassureBtn) {
      reassureBtn.addEventListener('click', () => showNextReassurance());
    }

    // Random photo button
    const randomPhotoBtn = document.getElementById('btn-random-photo');
    if (randomPhotoBtn) {
      randomPhotoBtn.addEventListener('click', () => showNextRandomPhoto());
    }

    // Virtual hug buttons
    const triggerHugBtns = document.querySelectorAll('.trigger-virtual-hug');
    triggerHugBtns.forEach(btn => {
      btn.addEventListener('click', () => openVirtualHug());
    });

    const closeHugBtn = document.getElementById('btn-close-virtual-hug');
    const repeatHugBtn = document.getElementById('btn-repeat-virtual-hug');
    if (closeHugBtn) closeHugBtn.addEventListener('click', () => closeVirtualHug());
    if (repeatHugBtn) {
      repeatHugBtn.addEventListener('click', () => {
        if (window.soundEngine) window.soundEngine.playHeartbeat();
        spawnModalHearts();
      });
    }

    // Personalize form
    const form = document.getElementById('form-personalize');
    if (form) form.addEventListener('submit', (e) => savePersonalizeForm(e));

    const closePersonalizeBtn = document.getElementById('btn-close-personalize');
    if (closePersonalizeBtn) closePersonalizeBtn.addEventListener('click', () => closePersonalizeModal());

    const resetPersonalizeBtn = document.getElementById('btn-reset-personalize');
    if (resetPersonalizeBtn) resetPersonalizeBtn.addEventListener('click', () => resetPersonalizeData());

    // Wellbeing modal close
    const closeWellbeingBtn = document.getElementById('btn-close-wellbeing');
    if (closeWellbeingBtn) closeWellbeingBtn.addEventListener('click', () => closeWellbeingModal());

    // Close modals on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeVirtualHug();
        closePersonalizeModal();
        closeWellbeingModal();
      }
    });
  }

  // --- INITIAL BOOTSTRAP ---
  applyConfigToUI();
  setupHeaderControls();
  bindGlobalEvents();
  const initialHash = (window.location.hash || '').replace(/^#/, '');
  switchTab(VALID_TABS.has(initialHash) ? initialHash : 'home');
});

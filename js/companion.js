/**
 * ====================================================================
 * FOR WHEN IT HURTS — ADORABLE ANIMATED COMPANION
 * ====================================================================
 * 
 * "Mochi the Comfort Bear" — an original, vector SVG character that
 * gently breathes, blinks, waves, reacts to taps with blushes & hearts,
 * and gives warm, soothing hugs!
 */

class ComfortCompanion {
  constructor(containerId = 'companion-container') {
    this.container = document.getElementById(containerId);
    this.speechBubble = null;
    this.svgElement = null;
    this.blinkInterval = null;
    this.earInterval = null;
    this.hugActive = false;

    this.sweetQuotes = [
      "I'm staying right here with you, Anshika. ♡",
      "I love you so much, sweet girl.",
      "You are so safe and so deeply loved by me.",
      "Just resting right next to you, my love.",
      "You're doing great, Anshika. I'm so proud of you.",
      "Sending you the softest forehead kisses!",
      "Take all the time you need, Anshika. I've got you. ❤️",
      "Whenever you hurt, I wish I could absorb it all for you.",
      "Just close your eyes. I'm right here holding your hand."
    ];

    if (this.container) {
      this.render();
      this.startIdleAnimations();
    }
  }

  render() {
    this.container.innerHTML = `
      <div class="companion-wrapper" id="companion-wrapper">
        <div class="companion-speech" id="companion-speech" aria-live="polite">
          <span class="speech-text">Hey Anshika! I'm staying right here with you all day today! ♡</span>
        </div>
        
        <div class="companion-avatar" id="companion-avatar" title="Tap Win for a gentle cuddle!" role="button" tabindex="0" aria-label="Win. Tap for a cuddle.">
          <svg viewBox="0 0 200 210" class="companion-svg" id="companion-svg">
            <defs>
              <radialGradient id="bodyGrad" cx="45%" cy="40%" r="65%">
                <stop offset="0%" stop-color="#FFFDF9"/>
                <stop offset="85%" stop-color="#F4ECE1"/>
                <stop offset="100%" stop-color="#E9DDD0"/>
              </radialGradient>
              <radialGradient id="earInnerGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#FFDEE2"/>
                <stop offset="100%" stop-color="#F5B8BE"/>
              </radialGradient>
              <radialGradient id="blushGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#FF7B8E" stop-opacity="0.6"/>
                <stop offset="100%" stop-color="#FF7B8E" stop-opacity="0"/>
              </radialGradient>
              <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur"/>
                <feComposite in="SourceGraphic" in2="blur" operator="over"/>
              </filter>
            </defs>

            <!-- Shadow underneath -->
            <ellipse cx="100" cy="195" rx="55" ry="10" fill="rgba(180, 140, 150, 0.18)" class="companion-shadow"/>

            <!-- Left Ear -->
            <g class="ear left-ear" id="left-ear">
              <ellipse cx="60" cy="50" rx="22" ry="26" fill="url(#bodyGrad)" stroke="#DFCFBF" stroke-width="2.5"/>
              <ellipse cx="60" cy="52" rx="13" ry="16" fill="url(#earInnerGrad)"/>
            </g>

            <!-- Right Ear -->
            <g class="ear right-ear" id="right-ear">
              <ellipse cx="140" cy="50" rx="22" ry="26" fill="url(#bodyGrad)" stroke="#DFCFBF" stroke-width="2.5"/>
              <ellipse cx="140" cy="52" rx="13" ry="16" fill="url(#earInnerGrad)"/>
            </g>

            <!-- Main Body & Head (chubby pear shape) -->
            <path class="companion-body" id="companion-body" d="
              M 100 48
              C 142 48, 168 80, 168 116
              C 168 142, 162 182, 142 188
              C 126 193, 74 193, 58 188
              C 38 182, 32 142, 32 116
              C 32 80, 58 48, 100 48 Z
            " fill="url(#bodyGrad)" stroke="#DFCFBF" stroke-width="2.5"/>

            <!-- Soft Tummy Patch -->
            <ellipse cx="100" cy="138" rx="42" ry="36" fill="#FFFDF8" opacity="0.85"/>

            <!-- Little Flower on Ear -->
            <g class="flower-accessory" transform="translate(48, 38)">
              <circle cx="0" cy="-6" r="5" fill="#FAD4D8"/>
              <circle cx="6" cy="-2" r="5" fill="#FAD4D8"/>
              <circle cx="4" cy="5" r="5" fill="#FAD4D8"/>
              <circle cx="-4" cy="5" r="5" fill="#FAD4D8"/>
              <circle cx="-6" cy="-2" r="5" fill="#FAD4D8"/>
              <circle cx="0" cy="1" r="3.5" fill="#FFE5A3"/>
            </g>

            <!-- Rosy Blushing Cheeks -->
            <circle cx="58" cy="120" r="14" fill="url(#blushGrad)" class="blush left-blush"/>
            <circle cx="142" cy="120" r="14" fill="url(#blushGrad)" class="blush right-blush"/>

            <!-- Eyes Group -->
            <g class="eyes" id="eyes-group">
              <!-- Left Eye -->
              <g class="eye left-eye" id="left-eye">
                <circle cx="75" cy="106" r="6.5" fill="#3D242B"/>
                <circle cx="73" cy="103.5" r="2.2" fill="#FFFFFF"/>
                <circle cx="77" cy="108" r="1" fill="#FFFFFF"/>
              </g>
              <!-- Right Eye -->
              <g class="eye right-eye" id="right-eye">
                <circle cx="125" cy="106" r="6.5" fill="#3D242B"/>
                <circle cx="123" cy="103.5" r="2.2" fill="#FFFFFF"/>
                <circle cx="127" cy="108" r="1" fill="#FFFFFF"/>
              </g>

              <!-- Happy squint eyes (for purr/hug, initially hidden) -->
              <g class="eyes-happy" id="eyes-happy" style="display: none;">
                <path d="M 68 108 Q 75 101 82 108" fill="none" stroke="#3D242B" stroke-width="3" stroke-linecap="round"/>
                <path d="M 118 108 Q 125 101 132 108" fill="none" stroke="#3D242B" stroke-width="3" stroke-linecap="round"/>
              </g>
            </g>

            <!-- Cute Button Nose & Mouth -->
            <g class="snout">
              <ellipse cx="100" cy="112" rx="4" ry="3" fill="#D47B88"/>
              <path d="M 100 115 L 100 118 M 100 118 Q 94 125 89 120 M 100 118 Q 106 125 111 120" 
                    fill="none" stroke="#3D242B" stroke-width="2" stroke-linecap="round"/>
            </g>

            <!-- Little Paws / Arms -->
            <!-- Left Arm -->
            <g class="arm left-arm" id="left-arm">
              <path d="M 44 128 C 30 138 32 154 48 152 C 58 150 64 140 62 130 Z" 
                    fill="url(#bodyGrad)" stroke="#DFCFBF" stroke-width="2"/>
              <!-- Paw pad -->
              <ellipse cx="44" cy="144" rx="4" ry="3.5" fill="#FFCCD2"/>
            </g>
            <!-- Right Arm (Waveable) -->
            <g class="arm right-arm" id="right-arm">
              <path d="M 156 128 C 170 138 168 154 152 152 C 142 150 136 140 138 130 Z" 
                    fill="url(#bodyGrad)" stroke="#DFCFBF" stroke-width="2"/>
              <!-- Paw pad -->
              <ellipse cx="156" cy="144" rx="4" ry="3.5" fill="#FFCCD2"/>
            </g>

            <!-- Little Feet -->
            <ellipse cx="74" cy="188" rx="14" ry="9" fill="url(#bodyGrad)" stroke="#DFCFBF" stroke-width="2"/>
            <ellipse cx="126" cy="188" rx="14" ry="9" fill="url(#bodyGrad)" stroke="#DFCFBF" stroke-width="2"/>
          </svg>
        </div>

        <div class="companion-actions">
          <button class="btn btn-pill btn-soft" id="btn-hug-companion">
            <span class="btn-icon">🧸</span> Hug from Win
          </button>
        </div>
      </div>
    `;

    this.speechBubble = document.getElementById('companion-speech');
    this.svgElement = document.getElementById('companion-svg');
    this.avatar = document.getElementById('companion-avatar');

    this.bindEvents();
  }

  bindEvents() {
    if (this.avatar) {
      this.avatar.addEventListener('click', () => this.handleTap());
      this.avatar.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.handleTap();
        }
      });
    }

    const hugBtn = document.getElementById('btn-hug-companion');
    if (hugBtn) {
      hugBtn.addEventListener('click', () => this.giveHug());
    }
  }

  startIdleAnimations() {
    // Subtle blinking every 3.5 - 5 seconds
    this.blinkInterval = setInterval(() => {
      this.blink();
    }, 4200);

    // Subtle ear wiggle every 7 seconds
    this.earInterval = setInterval(() => {
      this.wiggleEars();
    }, 7000);
  }

  blink() {
    if (this.hugActive) return;
    const leftEye = document.getElementById('left-eye');
    const rightEye = document.getElementById('right-eye');
    if (!leftEye || !rightEye) return;

    leftEye.style.transform = 'scaleY(0.1)';
    rightEye.style.transform = 'scaleY(0.1)';
    leftEye.style.transformOrigin = '75px 106px';
    rightEye.style.transformOrigin = '125px 106px';
    leftEye.style.transition = 'transform 0.12s ease';
    rightEye.style.transition = 'transform 0.12s ease';

    setTimeout(() => {
      leftEye.style.transform = 'scaleY(1)';
      rightEye.style.transform = 'scaleY(1)';
    }, 150);
  }

  wiggleEars() {
    if (this.hugActive) return;
    const leftEar = document.getElementById('left-ear');
    const rightEar = document.getElementById('right-ear');
    if (!leftEar || !rightEar) return;

    leftEar.classList.add('ear-twitch');
    setTimeout(() => {
      rightEar.classList.add('ear-twitch');
    }, 150);

    setTimeout(() => {
      leftEar.classList.remove('ear-twitch');
      rightEar.classList.remove('ear-twitch');
    }, 800);
  }

  handleTap() {
    if (this.hugActive) return;

    // Sound effect
    if (window.soundEngine) {
      window.soundEngine.playSparkleChime();
    }

    // Cute wiggle animation
    if (this.avatar) {
      this.avatar.classList.add('companion-tapped');
      setTimeout(() => this.avatar.classList.remove('companion-tapped'), 600);
    }

    // Spawn floating heart particles near character
    this.spawnHeartBurst();

    // Show fresh cute quote in speech bubble
    const quote = this.sweetQuotes[Math.floor(Math.random() * this.sweetQuotes.length)];
    this.showSpeech(quote);
  }

  giveHug() {
    if (this.hugActive) return;
    this.hugActive = true;

    if (window.soundEngine) {
      window.soundEngine.playHeartbeat();
    }

    const wrapper = document.getElementById('companion-wrapper');
    const leftArm = document.getElementById('left-arm');
    const rightArm = document.getElementById('right-arm');
    const eyesNormal = document.getElementById('eyes-group');
    const eyesHappy = document.getElementById('eyes-happy');
    const regularEyes = [document.getElementById('left-eye'), document.getElementById('right-eye')];

    // Wrap arms open wide then embrace
    wrapper.classList.add('companion-hugging');
    if (eyesHappy) eyesHappy.style.display = 'block';
    regularEyes.forEach(e => { if (e) e.style.display = 'none'; });

    this.showSpeech("Mmm, I've got you tight... hold on to me as long as you need, Anshika. ❤️");

    // Burst hearts continuously during hug
    for (let i = 0; i < 6; i++) {
      setTimeout(() => this.spawnHeartBurst(), i * 350);
    }

    setTimeout(() => {
      wrapper.classList.remove('companion-hugging');
      if (eyesHappy) eyesHappy.style.display = 'none';
      regularEyes.forEach(e => { if (e) e.style.display = 'block'; });
      this.hugActive = false;
      this.showSpeech("I'm always right here with you, sweet girl. Forever. ♡");
    }, 3800);
  }

  showSpeech(text) {
    if (!this.speechBubble) return;
    this.speechBubble.classList.remove('show');
    void this.speechBubble.offsetWidth; // trigger reflow
    this.speechBubble.querySelector('.speech-text').textContent = text;
    this.speechBubble.classList.add('show');
  }

  spawnHeartBurst() {
    if (!this.container) return;
    const rect = this.avatar.getBoundingClientRect();
    const count = 5;

    for (let i = 0; i < count; i++) {
      const heart = document.createElement('div');
      heart.className = 'companion-floating-heart';
      heart.textContent = ['❤️', '💖', '🌸', '✨', '💕'][i % 5];
      
      const xOffset = (Math.random() - 0.5) * 80;
      const yOffset = (Math.random() - 0.5) * 40;
      
      heart.style.left = `calc(50% + ${xOffset}px)`;
      heart.style.top = `calc(50% + ${yOffset}px)`;
      heart.style.animationDelay = `${Math.random() * 0.15}s`;

      this.avatar.appendChild(heart);

      setTimeout(() => heart.remove(), 1600);
    }
  }

  destroy() {
    if (this.blinkInterval) clearInterval(this.blinkInterval);
    if (this.earInterval) clearInterval(this.earInterval);
  }
}

window.ComfortCompanion = ComfortCompanion;

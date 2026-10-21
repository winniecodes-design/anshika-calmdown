/**
 * ====================================================================
 * FOR WHEN IT HURTS — PROCEDURAL SOUND & AUDIO ENGINE
 * ====================================================================
 * 
 * Generates soothing ambient chords, cat purrs, dandelion wind, and
 * provides a resilient voice message player with musical fallback.
 * Pure Web Audio API — works offline, zero external audio dependencies.
 * Never autoplays without user interaction.
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.isAmbientPlaying = false;
    this.ambientGain = null;
    this.ambientNodes = [];
    
    // Cat purr state
    this.isPurring = false;
    this.purrGain = null;
    this.purrNodes = [];

    // Initialize state from storage
    const savedAmbient = localStorage.getItem('ambient_sound_enabled');
    this.ambientPrefEnabled = savedAmbient === 'true';
  }

  initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // --- AMBIENT SOUND (WARM ETHEREAL CHORDS) ---
  toggleAmbient(enable) {
    this.initContext();
    if (!this.ctx) return false;

    if (enable === undefined) {
      enable = !this.isAmbientPlaying;
    }

    if (enable) {
      this.startAmbient();
      localStorage.setItem('ambient_sound_enabled', 'true');
    } else {
      this.stopAmbient();
      localStorage.setItem('ambient_sound_enabled', 'false');
    }

    return this.isAmbientPlaying;
  }

  startAmbient() {
    if (this.isAmbientPlaying || !this.ctx) return;
    this.initContext();

    try {
      const now = this.ctx.currentTime;
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(0.001, now);
      this.ambientGain.gain.exponentialRampToValueAtTime(0.12, now + 2.5); // slow gentle fade in
      this.ambientGain.connect(this.ctx.destination);

      // Low pass filter for warm, dreamy velvet sound
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(380, now);
      filter.Q.setValueAtTime(1.2, now);
      filter.connect(this.ambientGain);

      // Subtle LFO for breathing filter sweep
      const lfo = this.ctx.createOscillator();
      lfo.frequency.setValueAtTime(0.1, now); // 10 second cycle
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.setValueAtTime(90, now);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      this.ambientNodes.push(lfo, lfoGain);

      // Harmonic frequencies: F major 9 warm chord (F2, C3, A3, E4, G4)
      const freqs = [87.31, 130.81, 220.00, 329.63, 392.00];

      freqs.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();
        
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        // Very slight detune for lush analog warmth
        osc.detune.setValueAtTime((i - 2) * 4, now);

        // Soft individual volume
        const vol = 0.08 / (i + 1);
        oscGain.gain.setValueAtTime(vol, now);

        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start();

        this.ambientNodes.push(osc, oscGain);
      });

      // Pink noise whisper (distant gentle breeze)
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
        b6 = white * 0.115926;
      }

      const noiseSource = this.ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;

      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(280, now);
      noiseFilter.Q.setValueAtTime(0.8, now);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.018, now);

      noiseSource.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(this.ambientGain);
      noiseSource.start();

      this.ambientNodes.push(noiseSource, noiseFilter, noiseGain);
      this.isAmbientPlaying = true;
    } catch (e) {
      console.warn("Could not start ambient sound:", e);
      this.isAmbientPlaying = false;
    }
  }

  stopAmbient() {
    if (!this.isAmbientPlaying || !this.ambientGain || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      this.ambientGain.gain.setValueAtTime(this.ambientGain.gain.value, now);
      this.ambientGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);

      setTimeout(() => {
        this.ambientNodes.forEach(node => {
          try {
            if (node.stop) node.stop();
            if (node.disconnect) node.disconnect();
          } catch (e) {}
        });
        this.ambientNodes = [];
        this.isAmbientPlaying = false;
      }, 1300);
    } catch (e) {
      this.ambientNodes = [];
      this.isAmbientPlaying = false;
    }
  }

  // --- SLEEPY CAT PURR ---
  startPurr() {
    this.initContext();
    if (!this.ctx || this.isPurring) return;

    try {
      const now = this.ctx.currentTime;
      this.purrGain = this.ctx.createGain();
      this.purrGain.gain.setValueAtTime(0.001, now);
      this.purrGain.gain.exponentialRampToValueAtTime(0.09, now + 1.0);
      this.purrGain.connect(this.ctx.destination);

      // Low rumble base ~28Hz
      const osc1 = this.ctx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(28, now);

      // Vibrato / purr modulation ~24Hz
      const modOsc = this.ctx.createOscillator();
      modOsc.type = 'sawtooth';
      modOsc.frequency.setValueAtTime(24, now);

      const modGain = this.ctx.createGain();
      modGain.gain.setValueAtTime(15, now);
      modOsc.connect(modGain);
      modGain.connect(osc1.frequency);

      // Low pass to keep it soft and deep
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(160, now);

      osc1.connect(filter);
      filter.connect(this.purrGain);

      osc1.start();
      modOsc.start();

      this.purrNodes = [osc1, modOsc, modGain, filter];
      this.isPurring = true;
    } catch (e) {
      console.warn("Could not play purr:", e);
    }
  }

  stopPurr() {
    if (!this.isPurring || !this.purrGain || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      this.purrGain.gain.setValueAtTime(this.purrGain.gain.value, now);
      this.purrGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);

      setTimeout(() => {
        this.purrNodes.forEach(node => {
          try {
            if (node.stop) node.stop();
            if (node.disconnect) node.disconnect();
          } catch (e) {}
        });
        this.purrNodes = [];
        this.isPurring = false;
      }, 900);
    } catch (e) {
      this.purrNodes = [];
      this.isPurring = false;
    }
  }

  // --- DANDELION WIND WHOOSH ---
  playWindBreeze() {
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const bufferSize = this.ctx.sampleRate * 2.5;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(250, now);
      filter.frequency.exponentialRampToValueAtTime(550, now + 1.2);
      filter.frequency.exponentialRampToValueAtTime(200, now + 2.4);
      filter.Q.setValueAtTime(1.5, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.07, now + 0.8);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start();
      noise.stop(now + 2.5);
    } catch (e) {}
  }

  // --- BREATHING BELL CHIME ---
  playBreathingChime(isInhale) {
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      // Soft crystal bell frequency: Inhale = D5 (587Hz), Exhale = A4 (440Hz)
      const freq = isInhale ? 587.33 : 440.0;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(now + 2.1);
    } catch (e) {}
  }

  // --- HEARTBEAT PULSE FOR VIRTUAL HUG ---
  playHeartbeat() {
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      
      const playThump = (time, freq, vol) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        osc.frequency.exponentialRampToValueAtTime(35, time + 0.15);

        gain.gain.setValueAtTime(0.001, time);
        gain.gain.linearRampToValueAtTime(vol, time + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.22);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(time);
        osc.stop(time + 0.25);
      };

      // Lub-dub double beat
      playThump(now, 70, 0.12);
      playThump(now + 0.18, 55, 0.08);
    } catch (e) {}
  }

  // --- GENTLE TAP SPARKLE CHIME ---
  playSparkleChime() {
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      // Sweet harp-like high note
      const notes = [523.25, 659.25, 783.99, 1046.50];
      const pitch = notes[Math.floor(Math.random() * notes.length)];

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pitch, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.035, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(now + 0.65);
    } catch (e) {}
  }

  // --- VOICE RECORDING / LULLABY PLAYER ---
  playVoice(recording, onProgress, onEnd) {
    this.stopVoice();
    this.initContext();

    this.activeVoiceId = recording.id;
    this.isVoicePlaying = true;
    this.onVoiceUpdate = onProgress;

    // Check if real audio file exists and can play
    let triedHtmlAudio = false;
    if (recording.src) {
      const audio = new Audio();
      audio.src = recording.src;
      this.currentVoiceAudio = audio;

      audio.addEventListener('timeupdate', () => {
        if (this.onVoiceUpdate && audio.duration) {
          const progress = audio.currentTime / audio.duration;
          this.onVoiceUpdate(progress, audio.currentTime, audio.duration);
        }
      });

      audio.addEventListener('ended', () => {
        this.stopVoice();
        if (onEnd) onEnd();
      });

      audio.addEventListener('error', () => {
        // If file not found, gracefully fallback to gentle procedural lullaby!
        console.info(`Voice file not found at ${recording.src}. Falling back to soothing music box note melody!`);
        this.currentVoiceAudio = null;
        this.startSynthLullaby(recording, onProgress, onEnd);
      });

      audio.play().catch(err => {
        console.info("HTML5 Audio play failed, using procedural melody fallback:", err);
        this.currentVoiceAudio = null;
        this.startSynthLullaby(recording, onProgress, onEnd);
      });
      triedHtmlAudio = true;
    }

    if (!triedHtmlAudio) {
      this.startSynthLullaby(recording, onProgress, onEnd);
    }
  }

  startSynthLullaby(recording, onProgress, onEnd) {
    if (!this.ctx) return;
    this.initContext();

    // Gentle music box notes in pentatonic scale
    const melody = [
      { note: 392.00, time: 0 },    // G4
      { note: 440.00, time: 0.6 },  // A4
      { note: 523.25, time: 1.2 },  // C5
      { note: 587.33, time: 1.8 },  // D5
      { note: 659.25, time: 2.6 },  // E5
      { note: 587.33, time: 3.4 },  // D5
      { note: 523.25, time: 4.2 },  // C5
      { note: 440.00, time: 5.0 },  // A4
      { note: 392.00, time: 5.8 },  // G4
      { note: 329.63, time: 6.8 },  // E4
      { note: 392.00, time: 7.6 },  // G4
      { note: 523.25, time: 8.6 },  // C5
    ];

    const totalSeconds = 12.0;
    const startTime = Date.now();
    let noteIndex = 0;

    const playNextNotes = () => {
      if (!this.isVoicePlaying || !this.ctx) return;
      const elapsed = (Date.now() - startTime) / 1000;
      const loopedTime = elapsed % 9.6;

      melody.forEach(item => {
        if (Math.abs(item.time - loopedTime) < 0.15) {
          // Play a sweet music box note
          try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(item.note, now);

            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.06, now + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start();
            osc.stop(now + 1.3);
          } catch (e) {}
        }
      });

      const progress = Math.min(1, elapsed / totalSeconds);
      if (this.onVoiceUpdate) {
        this.onVoiceUpdate(progress, elapsed, totalSeconds);
      }

      if (elapsed >= totalSeconds) {
        this.stopVoice();
        if (onEnd) onEnd();
      }
    };

    this.voiceSynthTimer = setInterval(playNextNotes, 150);
  }

  stopVoice() {
    this.isVoicePlaying = false;
    this.activeVoiceId = null;

    if (this.voiceSynthTimer) {
      clearInterval(this.voiceSynthTimer);
      this.voiceSynthTimer = null;
    }

    if (this.currentVoiceAudio) {
      try {
        this.currentVoiceAudio.pause();
        this.currentVoiceAudio.currentTime = 0;
      } catch (e) {}
      this.currentVoiceAudio = null;
    }

    if (this.onVoiceUpdate) {
      this.onVoiceUpdate(0, 0, 0);
      this.onVoiceUpdate = null;
    }
  }
}

// Global sound engine instance
window.soundEngine = new SoundEngine();

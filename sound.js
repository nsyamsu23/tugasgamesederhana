/* =============================================================
   🗡️ HYRULE AUDIO & FLOATING BGM CONTROLLER
   - Direct DOM <audio id="bgm-player"> binding
   - Multi-event auto-unlock (Click, Tap, Scroll, Key)
   - Auto-pause in game & Auto-resume in catalog
   ============================================================= */
(() => {
  'use strict';

  class SoundManager {
    constructor() {
      this.enabled = true;
      this.inGame = false;
      this.isPlaying = false;
      this.ctx = null;
      this.master = null;
      this.audioEl = null;

      const init = () => {
        this.audioEl = document.getElementById('bgm-player');
        if (!this.audioEl) {
          this.audioEl = new Audio('backsound.mp3');
          this.audioEl.id = 'bgm-player';
          this.audioEl.loop = true;
          document.body.appendChild(this.audioEl);
        }

        this.audioEl.volume = 0.35;
        this.audioEl.loop = true;

        this.audioEl.addEventListener('play', () => {
          this.isPlaying = true;
          this.updateUI();
        });

        this.audioEl.addEventListener('pause', () => {
          this.isPlaying = false;
          this.updateUI();
        });

        // Try playing after 5 seconds
        setTimeout(() => {
          if (!this.inGame && !this.isPlaying && this.enabled) {
            this.playBGM();
          }
        }, 5000);

        this.bindEvents();
        this.updateUI();
      };

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
      } else {
        init();
      }

      // Universal user interaction listeners to bypass Chrome/Edge autoplay policy
      const unlockListener = () => {
        if (!this.inGame && !this.isPlaying && this.enabled) {
          this.playBGM();
        }
      };

      ['click', 'pointerdown', 'touchstart', 'wheel', 'scroll'].forEach((evt) => {
        window.addEventListener(evt, unlockListener, { passive: true });
        document.addEventListener(evt, unlockListener, { passive: true });
      });
    }

    bindEvents() {
      const btnFloat = document.getElementById('btn-toggle-bgm');
      if (btnFloat && !btnFloat._bound) {
        btnFloat._bound = true;
        btnFloat.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          this.toggle();
        });
      }

      const barFloat = document.getElementById('floating-music-player');
      if (barFloat && !barFloat._bound) {
        barFloat._bound = true;
        barFloat.addEventListener('click', (e) => {
          if (e.target.closest('#btn-toggle-bgm')) return;
          this.toggle();
        });
      }

      const btnSound = document.getElementById('btn-sound');
      if (btnSound && !btnSound._bound) {
        btnSound._bound = true;
        btnSound.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          this.toggle();
        });
      }
    }

    _wake() {
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) {
            this.ctx = new AC();
            this.master = this.ctx.createGain();
            this.master.gain.value = 0.4;
            this.master.connect(this.ctx.destination);
          }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume();
        }
      } catch (err) {
        console.warn('Web Audio error:', err);
      }
    }

    playBGM() {
      if (this.inGame) return;
      this.enabled = true;
      this._wake();

      if (!this.audioEl) {
        this.audioEl = document.getElementById('bgm-player');
      }
      if (this.audioEl) {
        const p = this.audioEl.play();
        if (p && p.then) {
          p.then(() => {
            this.isPlaying = true;
            this.updateUI();
          }).catch((err) => {
            console.log('Autoplay waiting for user gesture (Chrome/Edge Policy):', err.name);
          });
        }
      }
    }

    pauseBGM() {
      if (this.audioEl) {
        try {
          this.audioEl.pause();
        } catch {}
      }
      this.isPlaying = false;
      this.updateUI();
    }

    toggle() {
      this._wake();
      if (this.isPlaying) {
        this.enabled = false;
        this.pauseBGM();
      } else {
        this.enabled = true;
        this.playBGM();
      }
      this.updateUI();
      return this.enabled;
    }

    setInGame(inGame) {
      this.inGame = inGame;
      const floatingBar = document.getElementById('floating-music-player');
      if (floatingBar) {
        floatingBar.style.display = inGame ? 'none' : 'flex';
      }

      if (inGame) {
        this.pauseBGM();
      } else {
        if (this.enabled) {
          this.playBGM();
        }
      }
    }

    updateUI() {
      const floatingBar = document.getElementById('floating-music-player');
      const icon = document.getElementById('music-play-icon');
      const statusText = document.getElementById('music-status-text');
      const soundIcon = document.getElementById('sound-icon');

      if (floatingBar) {
        floatingBar.classList.toggle('is-playing', this.isPlaying);
      }
      if (icon) {
        icon.className = this.isPlaying ? 'fa-solid fa-pause' : 'fa-solid fa-play';
      }
      if (statusText) {
        statusText.textContent = this.isPlaying ? 'Sedang Memutar' : 'Musik Jeda';
      }
      if (soundIcon) {
        soundIcon.className = this.isPlaying ? 'fa-solid fa-volume-high' : 'fa-solid fa-volume-xmark';
      }
    }

    play(name) {
      if (!this.enabled) return;
      const VOICES = {
        click: ['sine',     [660, 990],            0.05, 0.03, 0.16],
        open:  ['triangle', [523.25, 784, 1046.5], 0.11, 0.055, 0.15],
        back:  ['sine',     [660, 440],            0.08, 0.05, 0.13],
        roll:  ['square',   [440, 620, 520, 780, 660], 0.04, 0.045, 0.07],
        beep:  ['sine',     [587.33],              0.12, 0.05, 0.20],
        go:    ['triangle', [523.25, 659.25, 783.99, 1046.5], 0.18, 0.06, 0.25],
      };
      const voice = VOICES[name];
      if (!voice || !this._wake() || !this.ctx) return;

      try {
        const [type, notes, dur, gap, peak] = voice;
        const t0 = this.ctx.currentTime;

        notes.forEach((freq, i) => {
          const at = t0 + i * gap;
          const osc = this.ctx.createOscillator();
          const env = this.ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, at);
          env.gain.setValueAtTime(0.0001, at);
          env.gain.exponentialRampToValueAtTime(peak, at + 0.008);
          env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
          osc.connect(env).connect(this.master);
          osc.start(at);
          osc.stop(at + dur + 0.02);
        });
      } catch {}
    }
  }

  window.retroAudio = new SoundManager();
})();

(function () {
  "use strict";

  const CHANNELS = [10, 9, 11, 12, 13, 14, 15, 16];

  const DEFAULT_FX = Object.freeze({
    volume: 1.0,
    attack: 0.005,
    release: 0.14,
    cutTail: false,
    chorus: 0.0,
    comp: 0.45,
    eq: 0,
    mute: false
  });

  function clamp(v, min, max, fallback) {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
  }

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (Number(midi) - 69) / 12);
  }

  class StyleAudioEngine {
    constructor(opts = {}) {
      this.ctx = opts.ctx || null;
      this.masterGain = null;
      this.drumsGain = null;
      this.acmpGain = null;
      this.leadGain = null;

      this.tempo = 120;
      this.pitchBendSemitones = 0;
      this.modulation = 0;
      this.expression = 1;

      this.pcmBank = opts.pcmBank || window.korgPcmBank || null;

      this.channelPrograms = { 10: 0, 9: 0, 11: 33, 12: 27, 13: 21, 14: 0, 15: 56, 16: 65 };
      this.channelBanks = {};
      this.channelFx = {};
      this.mutedChannels = new Set();
      this.soloChannels = new Set();
      this.drumPadVolumes = new Map();

      this._noiseBuffer = null;
      this.activeStyle = null;

      CHANNELS.forEach((ch) => {
        this.channelFx[ch] = { ...DEFAULT_FX };
      });
    }

    ensureContext(resume = true) {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = window.__mx1AudioCtx || (window.__mx1AudioCtx = new AudioCtx());
      }
      if (!this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(0.9, now);

        this.drumsGain = this.ctx.createGain();
        this.acmpGain = this.ctx.createGain();
        this.leadGain = this.ctx.createGain();

        this.drumsGain.connect(this.masterGain);
        this.acmpGain.connect(this.masterGain);
        this.leadGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
      }
      if (resume && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      this.pcmBank?.attachAudio?.(this.ctx, this.masterGain);
      return this.ctx;
    }

    _resolveBusDest(busName = "lead", ctx = this.ctx) {
      this.ensureContext(false);
      if (busName === "drums") return this.drumsGain || ctx.destination;
      if (busName === "accompaniment") return this.acmpGain || ctx.destination;
      return this.leadGain || ctx.destination;
    }

    setTempo(bpm) {
      this.tempo = clamp(bpm, 40, 280, 120);
    }

    setPitchBend(semitones) {
      this.pitchBendSemitones = clamp(semitones, -24, 24, 0);
      this.pcmBank?.setPitchBend?.(this.pitchBendSemitones);
    }

    setModulation(amount) {
      this.modulation = clamp(amount, 0, 1, 0);
      this.pcmBank?.setModulation?.(this.modulation);
    }

    setDrumPadVolume(note, vol) {
      const n = Number(note);
      const v = clamp(vol, 0, 1.5, 1);
      this.drumPadVolumes.set(n, v);
      this.pcmBank?.setDrumPadVolume?.(n, v);
    }

    getDrumPadVolume(note) {
      const v = this.drumPadVolumes.get(Number(note));
      return Number.isFinite(v) ? v : 1;
    }

    setChannelFx(ch, patch = {}) {
      const c = Number(ch);
      const cur = this.channelFx[c] || { ...DEFAULT_FX };
      this.channelFx[c] = { ...cur, ...patch };
      if (patch.mute === true) this.mutedChannels.add(c);
      if (patch.mute === false) this.mutedChannels.delete(c);
    }

    setChannelProgram(ch, prog, bank = 0) {
      const c = Number(ch);
      this.channelPrograms[c] = Number(prog) || 0;
      this.channelBanks[c] = Number(bank) || 0;
    }

    setSoloChannels(channels = []) {
      this.soloChannels = new Set((Array.isArray(channels) ? channels : []).map(Number));
    }

    isChannelAudible(ch) {
      const c = Number(ch);
      if (this.mutedChannels.has(c)) return false;
      return this.soloChannels.size > 0 ? this.soloChannels.has(c) : true;
    }

    _getNoiseBuffer(ctx) {
      if (this._noiseBuffer && this._noiseBuffer.sampleRate === ctx.sampleRate) {
        return this._noiseBuffer;
      }
      const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      this._noiseBuffer = buf;
      return buf;
    }

    async loadStylePackage(styleJson) {
      if (!styleJson || typeof styleJson !== "object") return false;

      let normalized = styleJson;
      if (typeof window.validateAndMigrateStyle === "function") {
        const res = window.validateAndMigrateStyle(styleJson);
        if (!res.ok || !res.style) return false;
        normalized = res.style;
      }

      const meta = normalized.meta || normalized;
      const mixer = normalized.mixer || normalized;

      this.activeStyle = normalized;
      this.setTempo(meta.tempo ?? 120);

      if (mixer.channelPrograms) {
        Object.entries(mixer.channelPrograms).forEach(([ch, prog]) => {
          this.setChannelProgram(ch, prog, mixer.channelBanks?.[ch] ?? 0);
        });
      }
      if (mixer.channelFx) {
        Object.entries(mixer.channelFx).forEach(([ch, fx]) => this.setChannelFx(ch, fx));
      }
      if (mixer.drumNoteVolumes) {
        Object.entries(mixer.drumNoteVolumes).forEach(([note, vol]) => this.setDrumPadVolume(note, vol));
      }

      this.mutedChannels = new Set((mixer.mutedChannels || []).map(Number));
      this.soloChannels = new Set((mixer.soloChannels || []).map(Number));

      this.pcmBank?.syncFromAudioEngine?.(this);
      return true;
    }

    playDrum(note, velocity = 100) {
      const ctx = this.ensureContext(true);
      if (!ctx || !this.isChannelAudible(10)) return false;

      const padVol = this.getDrumPadVolume(note);
      const fx = this.channelFx[10] || DEFAULT_FX;
      const vel = clamp(((Number(velocity) || 100) / 127) * padVol * fx.volume * this.expression, 0.02, 1.5, 0.8);

      if (this.pcmBank?.playDrum) {
        this.pcmBank.syncFromAudioEngine?.(this);
        return this.pcmBank.playDrum(note, Math.round(vel * 127), true);
      }

      const now = ctx.currentTime;
      const noise = ctx.createBufferSource();
      noise.buffer = this._getNoiseBuffer(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.setValueAtTime(note === 38 || note === 40 ? 1100 : 7500, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.35 * vel, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      noise.connect(hp);
      hp.connect(g);
      g.connect(this._resolveBusDest("drums", ctx));
      noise.start(now);
      noise.stop(now + 0.15);
      return true;
    }

    triggerChannelNote({ channel, note, velocity = 100, durSec = 0.35, prog, bus = "lead", preScaledVel = false }) {
      const ch = Number(channel);
      if (!this.isChannelAudible(ch)) return false;

      if (ch === 10 || ch === 9) {
        return this.playDrum(note, velocity);
      }

      const fx = this.channelFx[ch] || DEFAULT_FX;
      const velNorm = preScaledVel
        ? clamp(velocity / 127, 0.02, 1.5, 0.75)
        : clamp(((Number(velocity) || 100) / 127) * fx.volume * this.expression, 0.02, 1.5, 0.75);

      const program = prog ?? this.channelPrograms[ch] ?? 0;
      if (this.pcmBank?.playNote) {
        this.pcmBank.syncFromAudioEngine?.(this);
        return this.pcmBank.playNote(program, note, durSec, Math.round(velNorm * 127), {
          pitchBend: this.pitchBendSemitones,
          modulation: this.modulation
        });
      }

      const ctx = this.ensureContext(true);
      if (!ctx) return false;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(midiToFreq(note) * Math.pow(2, this.pitchBendSemitones / 12), now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.25 * velNorm, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + durSec);
      osc.connect(g);
      g.connect(this._resolveBusDest(bus, ctx));
      osc.start(now);
      osc.stop(now + durSec + 0.02);
      return true;
    }
  }

  window.StyleAudioEngine = StyleAudioEngine;
})();

(function () {
  "use strict";

  const CHANNELS = [
    { ch: 10, name: "CH10 • Drums", role: "drum", defaultProg: 0 },
    { ch: 9,  name: "CH9 • Perc 2", role: "drum", defaultProg: 0 },
    { ch: 11, name: "CH11 • Bass", role: "bass", defaultProg: 33 },
    { ch: 12, name: "CH12 • Guitar", role: "chord", defaultProg: 25 },
    { ch: 13, name: "CH13 • Chord 2", role: "chord", defaultProg: 0 },
    { ch: 14, name: "CH14 • Pad", role: "pad", defaultProg: 48 },
    { ch: 15, name: "CH15 • Phrase 1", role: "phrase", defaultProg: 56 },
    { ch: 16, name: "CH16 • Phrase 2", role: "phrase", defaultProg: 21 }
  ];

  const SECTIONS = ["INTRO A", "MAIN A", "MAIN B", "FILL A", "BREAK", "ENDING A"];
  const LIVE_PREVIEW_CHORDS = [
    "C", "Cm", "C7", "Cmaj7", "Cm7", "Csus4", "Cdim", "Caug", "C/E",
    "Db", "Dbm", "Db7", "D", "Dm", "D7", "Dm7",
    "Eb", "Ebm", "Eb7", "E", "Em", "E7", "Em7",
    "F", "Fm", "F7", "Fmaj7", "Fm7",
    "F#", "F#m", "Gb", "Gbm", "G", "Gm", "G7", "Gsus4", "G/B",
    "Ab", "Abm", "Ab7", "A", "Am", "A7", "Am7",
    "Bb", "Bbm", "Bb7", "B", "Bm", "B7", "Bm7b5"
  ];

  const GM_VOICES = [
    { prog: 0, name: "000 • Grand Piano" },
    { prog: 4, name: "004 • Electric Piano 1" },
    { prog: 5, name: "005 • Electric Piano 2" },
    { prog: 16, name: "016 • Drawbar Organ" },
    { prog: 19, name: "019 • Church Organ" },
    { prog: 21, name: "021 • Accordion" },
    { prog: 24, name: "024 • Acoustic Guitar (Nylon)" },
    { prog: 25, name: "025 • Acoustic Guitar (Steel)" },
    { prog: 26, name: "026 • Electric Guitar (Jazz)" },
    { prog: 27, name: "027 • Electric Guitar (Clean)" },
    { prog: 33, name: "033 • Finger Bass" },
    { prog: 34, name: "034 • Pick Bass" },
    { prog: 35, name: "035 • Fretless Bass" },
    { prog: 38, name: "038 • Synth Bass 1" },
    { prog: 40, name: "040 • Violin" },
    { prog: 48, name: "048 • String Ensemble 1" },
    { prog: 52, name: "052 • Choir Aahs" },
    { prog: 56, name: "056 • Trumpet" },
    { prog: 61, name: "061 • Brass Section" },
    { prog: 65, name: "065 • Alto Sax" },
    { prog: 66, name: "066 • Tenor Sax" },
    { prog: 73, name: "073 • Flute" },
    { prog: 80, name: "080 • Lead 1 (Square)" },
    { prog: 81, name: "081 • Lead 2 (Sawtooth)" },
    { prog: 88, name: "088 • Pad 1 (New Age)" },
    { prog: 89, name: "089 • Pad 2 (Warm)" }
  ];

  const DRUM_PADS = [
    { note: 36, label: "Kick 1 (36)", group: "bombo" },
    { note: 35, label: "Kick 2 (35)", group: "bombo" },
    { note: 38, label: "Snare (38)", group: "caja" },
    { note: 40, label: "Snare Rim (40)", group: "caja" },
    { note: 37, label: "Side Stick (37)", group: "caja" },
    { note: 42, label: "Closed HH (42)", group: "hh" },
    { note: 44, label: "Pedal HH (44)", group: "hh" },
    { note: 46, label: "Open HH (46)", group: "hh" },
    { note: 45, label: "Low Tom (45)", group: "toms" },
    { note: 47, label: "Mid Tom (47)", group: "toms" },
    { note: 50, label: "High Tom (50)", group: "toms" },
    { note: 49, label: "Crash 1 (49)", group: "perc" },
    { note: 57, label: "Crash 2 (57)", group: "perc" },
    { note: 51, label: "Ride 1 (51)", group: "perc" },
    { note: 39, label: "Clap (39)", group: "perc" },
    { note: 56, label: "Cowbell (56)", group: "perc" }
  ];

  const DRUM_GROUPS = [
    { id: "bombo", label: "Bombo", notes: [36, 35] },
    { id: "caja",  label: "Caja",  notes: [38, 40, 37] },
    { id: "hh",    label: "Hi-Hat", notes: [42, 44, 46] },
    { id: "toms",  label: "Toms",  notes: [45, 47, 50] },
    { id: "perc",  label: "Platos/Perc", notes: [49, 57, 51, 39, 56] }
  ];

  const NOTE_NAMES_SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const NOTE_NAMES_FLAT  = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
  const BLACK_SEMIS = new Set([1, 3, 6, 8, 10]);
  const NOTE_CLASS_SLUGS = {
    0: "c", 1: "cs", 2: "d", 3: "ds", 4: "e", 5: "f",
    6: "fs", 7: "g", 8: "gs", 9: "a", 10: "as", 11: "b"
  };

  const QUANTIZE_OPTIONS = [
    { value: "free", label: "FREE (OFF)", stepSize: 0 },
    { value: "0.5", label: "1/32 (0.5)", stepSize: 0.5 },
    { value: "1", label: "1/16 (1)", stepSize: 1 },
    { value: "2", label: "1/8 (2)", stepSize: 2 },
    { value: "4", label: "1/4 (4)", stepSize: 4 }
  ];

  const KBD_2OCT_NOTES = Array.from({ length: 24 }, (_, idx) => {
    const midi = 48 + idx;
    const semi = midi % 12;
    const isBlack = BLACK_SEMIS.has(semi);
    return { midi, semi, isBlack, label: `${NOTE_NAMES_SHARP[semi]}${Math.floor(midi / 12) - 1}` };
  });

  const DB_NAME = "MX1StyleCreatorDB";
  const DB_VERSION = 2;
  const STORE_BACKUPS = "styleBackups";
  const STORE_MEDIA = "styleMediaAssets";
  const STORE_PACKS = "expansionPacks";
  const FX_STORAGE_KEY = "MX1CreatorFx_v1";
  const MX1_BUNDLE_FORMAT = "mx1-bundle-v1";

  const DEFAULT_FX = Object.freeze({
    volume: 1.0,
    attack: 0.005,
    release: 0.14,
    cutTail: false,
    chorus: 0.0,
    comp: 0.45,
    eq: 0,
    delay: 0.0,
    delayTime: 0.28,
    delayFeedback: 0.35,
    echo: 0.0,
    reverb: 0.0
  });

  const DEFAULT_WAV_FX = Object.freeze({
    enabled: true,
    eqLow: 0,
    eqMid: 0,
    eqHigh: 0,
    attack: 0.006,
    release: 0.14,
    delay: 0,
    delayTime: 0.28,
    delayFeedback: 0.35,
    echo: 0,
    reverb: 0,
    bassDrive: 0,
    bassSub: 0,
    bassComp: 0.35,
    gtrDrive: 0,
    gtrTone: 0,
    gtrChorus: 0
  });

  const TIME_FX_KEYS = new Set(["attack", "release", "delay", "echo", "reverb"]);

  function clampNum(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  function midiToNoteLabel(midi, useFlats = false) {
    const m = clampNum(midi, 0, 127, 60);
    const names = useFlats ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP;
    return `${names[m % 12]}${Math.floor(m / 12) - 1}`;
  }

  const MELODIC_NOTES = Array.from({ length: 84 - 36 + 1 }, (_, idx) => {
    const note = 36 + idx;
    return { note, label: midiToNoteLabel(note) };
  });

  function parseEv(raw) {
    if (raw && typeof raw === "object") {
      return {
        note: Number(raw.note ?? 60),
        vel: Math.max(1, Math.min(127, Math.round(clampNum(raw.vel ?? raw.velocity, 1, 127, 100)))),
        gateSteps: clampNum(raw.gateSteps ?? raw.gate, 0.25, 32, 1),
        offset: clampNum(raw.offset ?? 0, 0, 0.99, 0)
      };
    }
    return { note: Number(raw), vel: 100, gateSteps: 1, offset: 0 };
  }

  function getQuantizeStepSize(quantizeKey) {
    if (String(quantizeKey) === "free") return 0;
    const found = QUANTIZE_OPTIONS.find((q) => q.value === String(quantizeKey));
    if (found) return found.stepSize;
    const num = Number(quantizeKey);
    return Number.isFinite(num) && num > 0 ? num : 1;
  }

  function openCreatorDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error("IndexedDB no disponible"));
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_BACKUPS)) db.createObjectStore(STORE_BACKUPS, { keyPath: "id" });
        if (!db.objectStoreNames.contains(STORE_MEDIA)) db.createObjectStore(STORE_MEDIA, { keyPath: "hash" });
        if (!db.objectStoreNames.contains(STORE_PACKS)) db.createObjectStore(STORE_PACKS, { keyPath: "packId" });
      };
      req.onblocked = () => reject(new Error("IndexedDB bloqueada"));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("Error abriendo IndexedDB"));
    });
  }

  function idbOp(storeName, mode, fn) {
    return openCreatorDB().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      const store = tx.objectStore(storeName);
      let req;
      try { req = fn(store); } catch (err) { reject(err); return; }
      tx.oncomplete = () => resolve(req ? req.result : true);
      tx.onerror = () => reject(tx.error || new Error("Error en IndexedDB"));
      tx.onabort = () => reject(tx.error || new Error("Transacción abortada"));
    }));
  }

  const idbPut = (store, val) => idbOp(store, "readwrite", (s) => s.put(val));
  const idbGet = (store, key) => idbOp(store, "readonly", (s) => s.get(key));
  const idbGetAll = (store) => idbOp(store, "readonly", (s) => s.getAll());
  const idbDelete = (store, key) => idbOp(store, "readwrite", (s) => s.delete(key));

  async function sha256Hex(buffer) {
    if (window.crypto?.subtle) {
      const digest = await window.crypto.subtle.digest("SHA-256", buffer);
      return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    const bytes = new Uint8Array(buffer);
    let h = 2166136261 >>> 0;
    for (let i = 0; i < bytes.length; i++) {
      h ^= bytes[i];
      h = Math.imul(h, 16777619);
    }
    return `fnv_${(h >>> 0).toString(16)}_${bytes.length}`;
  }

  function arrayBufferToBase64(buf) {
    const bytes = new Uint8Array(buf);
    let bin = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function base64ToBlob(base64, mime = "audio/wav") {
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: mime || "audio/wav" });
  }

  function audioBufferToWavBlob(audioBuffer, startSec = 0, endSec = null) {
    if (!audioBuffer) return null;
    const numChannels = audioBuffer.numberOfChannels || 1;
    const sampleRate = audioBuffer.sampleRate || 44100;
    const totalLen = audioBuffer.length || 0;
    const startSample = Math.max(0, Math.min(totalLen, Math.floor(startSec * sampleRate)));
    const endSample = endSec == null
      ? totalLen
      : Math.max(startSample, Math.min(totalLen, Math.floor(endSec * sampleRate)));
    const length = Math.max(0, endSample - startSample);
    const bytesPerSample = 2;
    const blockAlign = numChannels * bytesPerSample;
    const dataSize = length * blockAlign;
    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    const writeStr = (offset, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };

    writeStr(0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, dataSize, true);

    let offset = 44;
    for (let i = 0; i < length; i++) {
      const idx = startSample + i;
      for (let ch = 0; ch < numChannels; ch++) {
        const sample = Math.max(-1, Math.min(1, audioBuffer.getChannelData(ch)[idx] || 0));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
        offset += 2;
      }
    }
    return new Blob([buffer], { type: "audio/wav" });
  }

  function normalizeRackNote(rawNote) {
    if (rawNote === undefined || rawNote === null || rawNote === "" || rawNote === "null") return null;
    const n = Number(rawNote);
    return Number.isFinite(n) ? n : null;
  }

  async function extractEntryBlob(entry) {
    if (!entry) return null;
    if (entry.blob instanceof Blob) return { blob: entry.blob, name: entry.name };
    if (entry.file instanceof Blob) return { blob: entry.file, name: entry.file.name || entry.name };
    if (entry.arrayBuffer instanceof ArrayBuffer) return { blob: new Blob([entry.arrayBuffer], { type: entry.mime || "audio/wav" }), name: entry.name };
    if (entry.data instanceof Blob) return { blob: entry.data, name: entry.name };
    if (entry.data instanceof ArrayBuffer) return { blob: new Blob([entry.data], { type: entry.mime || "audio/wav" }), name: entry.name };
    if (ArrayBuffer.isView(entry.data)) return { blob: new Blob([entry.data], { type: entry.mime || "audio/wav" }), name: entry.name };
    const audioBuf = entry.audioBuffer || entry.buffer;
    if (audioBuf && typeof audioBuf.getChannelData === "function") return { blob: audioBufferToWavBlob(audioBuf), name: entry.name };
    return null;
  }

  async function exportRackAssetsFallback(rack) {
    if (!rack) return [];
    const results = [];
    const seen = new Set();
    const pushEntry = async (rawCh, rawNote, entry) => {
      const ch = Number(rawCh);
      if (!Number.isFinite(ch) || !entry) return;
      const note = normalizeRackNote(rawNote);
      const key = `${ch}:${note ?? "null"}`;
      if (seen.has(key)) return;
      const extracted = await extractEntryBlob(entry);
      if (!extracted?.blob) return;
      seen.add(key);
      const params = typeof rack.getParams === "function" ? rack.getParams(ch, note) : (entry.params || null);
      results.push({
        channel: ch,
        note,
        name: extracted.name || entry.name || `ch${ch}${note != null ? `_n${note}` : ""}.wav`,
        mime: extracted.blob.type || entry.mime || "audio/wav",
        blob: extracted.blob,
        params
      });
    };
    const pools = [rack.samples, rack.slots, rack.wavMap, rack.buffers, rack.entries];
    for (const pool of pools) {
      if (!pool) continue;
      if (pool instanceof Map) {
        for (const [key, entry] of pool.entries()) {
          const [chStr, noteStr] = String(key).split(":");
          await pushEntry(entry?.channel ?? chStr, entry?.note !== undefined ? entry.note : noteStr, entry);
        }
      } else if (typeof pool === "object") {
        for (const [key, entry] of Object.entries(pool)) {
          const [chStr, noteStr] = String(key).split(":");
          await pushEntry(entry?.channel ?? chStr, entry?.note !== undefined ? entry.note : noteStr, entry);
        }
      }
    }
    return results;
  }

  class StyleCreatorApp {
    constructor(opts = {}) {
      this.sty = opts.sty || null;
      this.audio = opts.audio || null;
      this.onChange = typeof opts.onChange === "function" ? opts.onChange : () => {};
      this.onTogglePlay = typeof opts.onTogglePlay === "function" ? opts.onTogglePlay : null;
      this.isPlayingGetter = typeof opts.isPlayingGetter === "function" ? opts.isPlayingGetter : null;

      this.selectedChannel = 11;
      this.selectedBar = 0;
      this.previewChord = this.sty?.currentChord || "C";
      this.activeStep = -1;
      this.isOpen = false;
      this.isRecordingLive = false;

      this.sectionsOpen = false;
      this.fadersOpen = false;
      this.drumMixOpen = false;
      this.wavPanelOpen = false;

      this.acompKbdEnabled = true;
      this.acompEnabled = true;
      this.editAcompEnabled = false;
      this.acompChordMode = "major";
      this.useFlats = false;
      this.pressedKbdNotes = new Set();
      this.activeChordKeys = new Set();

      this.loopBufferSource = null;
      this.loopAudioBuffer = null;
      this.loopName = "";
      this.loopWavBlob = null;
      this.loopFollowBar = true;
      this.loopBarEdits = {}; // clave: `${section}:${barIndex}` -> { startSec, durSec }

      this.stepEditVel = 100;
      this.stepEditGateSteps = 1.45;
      this.quantizeSteps = "1";
      this.selectedStepForInspect = null;

      this.mutedChannels = new Set();
      this.soloChannels = new Set();
      this._fallbackRules = {};

      this.channelFx = {};
      CHANNELS.forEach((c) => { this.channelFx[c.ch] = { ...DEFAULT_FX }; });

      this.drumNoteVolumes = {};
      DRUM_PADS.forEach((p) => { this.drumNoteVolumes[p.note] = 1.0; });

      this._loadFxState();

      this.savedStyles = [];
      this.installedPacks = [];
      this.lastExpansionInfo = null;
      this.selectedDrumPadNote = 36;
      this.statusMessage = "MX1 Style Creator listo (.MX1.JSON expansión).";
      this._boundKeyDown = (e) => this._handleKeyDown(e);
      this._downloadTimers = new Set();
      this._initPersistence();
    }

    _beatsPerBar() {
      const sig = String(this.sty?.timeSignature || "4/4");
      const num = Number(sig.split("/")[0]);
      return Number.isFinite(num) && num > 0 ? num : 4;
    }

    _barDurationSec() {
      const tempo = clampNum(this.sty?.tempo, 40, 280, 120);
      return (60 / tempo) * this._beatsPerBar();
    }

    _loopRegionKey(sec = null, bar = this.selectedBar) {
      const targetSec = sec || this.sty?.currentSection || "MAIN A";
      return `${targetSec}:${Number(bar) || 0}`;
    }

    _getDefaultBarRegion(barIdx = this.selectedBar) {
      const barDur = this._barDurationSec();
      const totalDur = Number(this.loopAudioBuffer?.duration) || 0;
      const startSec = totalDur > 0 ? Math.min(barIdx * barDur, Math.max(0, totalDur - 0.05)) : barIdx * barDur;
      const durSec = totalDur > 0 ? Math.min(barDur, Math.max(0.05, totalDur - startSec)) : barDur;
      return { startSec: Number(startSec.toFixed(3)), durSec: Number(durSec.toFixed(3)) };
    }

    getLoopBarRegion(sec = null, bar = this.selectedBar) {
      const key = this._loopRegionKey(sec, bar);
      const saved = this.loopBarEdits[key];
      const def = this._getDefaultBarRegion(bar);
      if (!saved) return def;
      return {
        startSec: clampNum(saved.startSec, 0, Math.max(0, (this.loopAudioBuffer?.duration || 9999) - 0.05), def.startSec),
        durSec: clampNum(saved.durSec, 0.05, 60, def.durSec)
      };
    }

    setLoopBarRegion(patch, sec = null, bar = this.selectedBar) {
      const key = this._loopRegionKey(sec, bar);
      const cur = this.getLoopBarRegion(sec, bar);
      this.loopBarEdits[key] = {
        startSec: clampNum(patch.startSec ?? cur.startSec, 0, 9999, cur.startSec),
        durSec: clampNum(patch.durSec ?? cur.durSec, 0.05, 60, cur.durSec)
      };
      this._persistNow();
    }

    _stopLoopSource() {
      if (!this.loopBufferSource) return;
      try { this.loopBufferSource.stop(); } catch (_) {}
      try { this.loopBufferSource.disconnect(); } catch (_) {}
      this.loopBufferSource = null;
    }

    _toggleLoopPlayback(forceStart = false, regionOnly = null) {
      const useRegion = regionOnly !== null ? Boolean(regionOnly) : this.loopFollowBar;
      if (this.loopBufferSource && !forceStart) {
        this._stopLoopSource();
        this.statusMessage = "Loop detenido.";
        this._preserveScrollRender();
        return;
      }
      this._stopLoopSource();
      const ctx = this._wakeAudio()?.ctx;
      if (!ctx || !this.loopAudioBuffer) {
        this.statusMessage = "Carga un archivo WAV de loop primero.";
        this._preserveScrollRender();
        return;
      }

      const src = ctx.createBufferSource();
      src.buffer = this.loopAudioBuffer;
      src.loop = true;
      src.connect(this.audio?.masterGain || ctx.destination);

      if (useRegion) {
        const reg = this.getLoopBarRegion(null, this.selectedBar);
        const maxDur = Math.max(0.05, this.loopAudioBuffer.duration - reg.startSec);
        const dur = Math.min(reg.durSec, maxDur);
        src.loopStart = reg.startSec;
        src.loopEnd = reg.startSec + dur;
        src.start(0, reg.startSec);
        this.statusMessage = `Loop C${this.selectedBar + 1}: ${reg.startSec.toFixed(2)}s → ${(reg.startSec + dur).toFixed(2)}s`;
      } else {
        src.loopStart = 0;
        src.loopEnd = this.loopAudioBuffer.duration;
        src.start(0);
        this.statusMessage = `Loop completo: ${this.loopName || "WAV"}`;
      }

      this.loopBufferSource = src;
      this._preserveScrollRender();
    }

    async _extractBarSliceBlob(barIdx = this.selectedBar) {
      if (!this.loopAudioBuffer) return null;
      const reg = this.getLoopBarRegion(null, barIdx);
      const endSec = Math.min(this.loopAudioBuffer.duration, reg.startSec + reg.durSec);
      return audioBufferToWavBlob(this.loopAudioBuffer, reg.startSec, endSec);
    }

    async _applyBarSliceToSelectedChannelWav() {
      const blob = await this._extractBarSliceBlob(this.selectedBar);
      if (!blob || !this.audio?.wavRack?.loadWavFile) {
        this.statusMessage = "No hay loop o wavRack disponible para recortar.";
        this._preserveScrollRender();
        return;
      }
      const note = this._isDrumChannel(this.selectedChannel) ? this.selectedDrumPadNote : null;
      const fileName = `${(this.loopName || "loop").replace(/\.wav$/i, "")}_C${this.selectedBar + 1}.wav`;
      const wavFile = new File([blob], fileName, { type: "audio/wav" });
      await this.audio.wavRack.loadWavFile(this.selectedChannel, note, wavFile);
      this.statusMessage = `Tramo C${this.selectedBar + 1} asignado a ${this._getChannelInfo(this.selectedChannel).name}.`;
      this._preserveScrollRender();
    }

    async _downloadBarSliceWav() {
      const blob = await this._extractBarSliceBlob(this.selectedBar);
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const base = (this.loopName || "loop").replace(/\.wav$/i, "");
      a.href = url;
      a.download = `${base}_C${this.selectedBar + 1}.wav`;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      const timer = setTimeout(() => {
        this._downloadTimers.delete(timer);
        a.remove();
        URL.revokeObjectURL(url);
      }, 1500);
      this._downloadTimers.add(timer);
      this.statusMessage = `Exportado ${a.download}.`;
      this._preserveScrollRender();
    }

    _isFreeQuantizeActive() { return String(this.quantizeSteps) === "free"; }

    _setEventOffset(sec, ch, stepIdx, note, offsetVal) {
      const stepsArr = this._getStepsArray(ch, sec);
      const list = Array.isArray(stepsArr[stepIdx]) ? stepsArr[stepIdx] : [];
      const offset = clampNum(offsetVal, 0, 0.99, 0);
      const idx = list.findIndex((item) => parseEv(item).note === Number(note));
      if (idx === -1) return;
      const base = parseEv(list[idx]);
      const nextEv = { note: base.note, vel: base.vel, gateSteps: base.gateSteps };
      if (offset > 0.001) nextEv.offset = Number(offset.toFixed(3));
      list[idx] = nextEv;
    }

    _noteNameFromMidi(midi, useFlats = this.useFlats) {
      const semi = ((Number(midi) % 12) + 12) % 12;
      return useFlats ? NOTE_NAMES_FLAT[semi] : NOTE_NAMES_SHARP[semi];
    }

    _detectChordFromPressedKeys(fallbackMidi) {
      const notes = Array.from(this.activeChordKeys).sort((a, b) => a - b);
      const rootMidi = notes.length ? notes[0] : Number(fallbackMidi);
      const rootName = this._noteNameFromMidi(rootMidi, this.useFlats);
      if (notes.length >= 2) {
        const intervals = new Set(notes.slice(1).map((n) => (((n - rootMidi) % 12) + 12) % 12));
        if (intervals.has(3) && intervals.has(10)) return `${rootName}m7`;
        if (intervals.has(3)) return `${rootName}m`;
        if (intervals.has(4) && intervals.has(11)) return `${rootName}maj7`;
        if (intervals.has(4) && intervals.has(10)) return `${rootName}7`;
        if (intervals.has(4)) return rootName;
      }
      const suffix = this.acompChordMode === "minor" ? "m" : this.acompChordMode === "7" ? "7" : this.acompChordMode === "m7" ? "m7" : "";
      return `${rootName}${suffix}`;
    }

    _wakeAudio() {
      const eng = this.audio || null;
      if (eng && typeof eng.ensureContext === "function") eng.ensureContext(true);
      return eng;
    }

    _isDrumChannel(ch = this.selectedChannel) { return Number(ch) === 10 || Number(ch) === 9; }

    _syncAudioAudibilityAndFx(ch = null) {
      const eng = this.audio;
      if (!eng) return;
      const targets = ch !== null ? [Number(ch)] : CHANNELS.map((c) => c.ch);
      targets.forEach((c) => {
        eng.setChannelFx?.(c, { ...this.getChannelFx(c), mute: !this.isChannelAudible(c) });
      });
      eng.setSoloChannels?.(Array.from(this.soloChannels));
    }

    isChannelMuted(ch) { return this.mutedChannels.has(Number(ch)); }
    isChannelSolo(ch) { return this.soloChannels.has(Number(ch)); }
    isChannelAudible(ch) {
      const c = Number(ch);
      if (this.mutedChannels.has(c)) return false;
      return this.soloChannels.size > 0 ? this.soloChannels.has(c) : true;
    }

    toggleChannelMute(ch) {
      const c = Number(ch);
      if (this.mutedChannels.has(c)) this.mutedChannels.delete(c);
      else this.mutedChannels.add(c);
      this._afterChannelStateChange();
    }

    toggleChannelSolo(ch) {
      const c = Number(ch);
      if (this.soloChannels.has(c)) this.soloChannels.delete(c);
      else this.soloChannels.add(c);
      this._afterChannelStateChange();
    }

    _afterChannelStateChange() {
      this._syncAudioAudibilityAndFx();
      this._persistNow();
      this.onChange();
      if (this.isOpen) this._preserveScrollRender();
    }

    _getCurrentSectionBars(sec = null) {
      if (!this.sty) return 2;
      const targetSec = sec || this.sty.currentSection || "MAIN A";
      const raw = this.sty.sectionBars?.[targetSec] ?? (typeof this.sty.getSectionBars === "function" ? this.sty.getSectionBars(targetSec) : 2);
      return clampNum(raw, 1, 8, 2);
    }

    _setCurrentSectionBars(targetBars, sec = null) {
      if (!this.sty) return 2;
      const targetSec = sec || this.sty.currentSection || "MAIN A";
      const clampedBars = clampNum(targetBars, 1, 8, 2);
      const expectedLen = clampedBars * 16;
      if (typeof this.sty.setSectionBars === "function") this.sty.setSectionBars(targetSec, clampedBars);
      this.sty.sectionBars = { ...(this.sty.sectionBars || {}), [targetSec]: clampedBars };
      this.sty.patterns = this.sty.patterns || {};
      this.sty.patterns[targetSec] = this.sty.patterns[targetSec] || {};
      CHANNELS.forEach((c) => {
        const existing = Array.isArray(this.sty.patterns[targetSec][c.ch]) ? this.sty.patterns[targetSec][c.ch] : [];
        if (existing.length < expectedLen) this.sty.patterns[targetSec][c.ch] = existing.concat(Array.from({ length: expectedLen - existing.length }, () => []));
        else if (existing.length > expectedLen) this.sty.patterns[targetSec][c.ch] = existing.slice(0, expectedLen);
      });
      if (this.selectedBar >= clampedBars) this.selectedBar = clampedBars - 1;
      return clampedBars;
    }

    _preserveScrollRender(fn) {
      const overlay = this._getOverlay();
      const sb = overlay.querySelector(".sc-sidebar");
      const ms = overlay.querySelector(".sc-matrix-scroll");
      const sbTop = sb ? sb.scrollTop : 0;
      const msTop = ms ? ms.scrollTop : 0;
      const msLeft = ms ? ms.scrollLeft : 0;
      if (typeof fn === "function") fn();
      this.render();
      requestAnimationFrame(() => {
        const nOverlay = this._getOverlay();
        const nSb = nOverlay.querySelector(".sc-sidebar");
        const nMs = nOverlay.querySelector(".sc-matrix-scroll");
        if (nSb) nSb.scrollTop = sbTop;
        if (nMs) { nMs.scrollTop = msTop; nMs.scrollLeft = msLeft; }
      });
    }

    _saveFxState() {
      try {
        if (!window.localStorage) return;
        window.localStorage.setItem(FX_STORAGE_KEY, JSON.stringify({
          channelFx: this.channelFx,
          drumNoteVolumes: this.drumNoteVolumes,
          mutedChannels: Array.from(this.mutedChannels),
          soloChannels: Array.from(this.soloChannels),
          loopBarEdits: this.loopBarEdits,
          loopFollowBar: this.loopFollowBar
        }));
      } catch (_) {}
    }

    _loadFxState() {
      try {
        const raw = window.localStorage?.getItem(FX_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed.channelFx) CHANNELS.forEach((c) => { if (parsed.channelFx[c.ch]) this.channelFx[c.ch] = { ...DEFAULT_FX, ...parsed.channelFx[c.ch] }; });
        if (parsed.drumNoteVolumes) this.drumNoteVolumes = { ...this.drumNoteVolumes, ...parsed.drumNoteVolumes };
        if (Array.isArray(parsed.mutedChannels)) this.mutedChannels = new Set(parsed.mutedChannels.map(Number));
        if (Array.isArray(parsed.soloChannels)) this.soloChannels = new Set(parsed.soloChannels.map(Number));
        if (parsed.loopBarEdits && typeof parsed.loopBarEdits === "object") this.loopBarEdits = parsed.loopBarEdits;
        if (typeof parsed.loopFollowBar === "boolean") this.loopFollowBar = parsed.loopFollowBar;
      } catch (_) {}
    }

    _persistNow() {
      try { if (this.sty && typeof this.sty.saveDraftToStorage === "function") this.sty.saveDraftToStorage(); } catch (_) {}
      this._saveFxState();
    }

    getChannelOctave(ch = this.selectedChannel) { return Number(this.sty?.getChannelEditConfig?.(ch)?.octaveShift) || 0; }

    changeChannelOctave(ch = this.selectedChannel, delta = 1) {
      const c = Number(ch);
      let nextOct = 0;
      if (typeof this.sty?.stepChannelOctave === "function") nextOct = Number(this.sty.stepChannelOctave(c, delta).octaveShift) || 0;
      else if (typeof this.sty?.updateChannelEditConfig === "function") {
        nextOct = clampNum(this.getChannelOctave(c) + Number(delta), -2, 2, 0);
        this.sty.updateChannelEditConfig(c, { octaveShift: nextOct });
      }
      this._persistNow();
      this._playChannelPreviewNote(c, 48, this.stepEditVel, this.stepEditGateSteps);
      this.onChange();
      if (this.isOpen) this._preserveScrollRender();
    }

    createNewBlankStyle() {
      if (!this.sty) return;
      if (typeof this.sty.createNewStyle === "function") this.sty.createNewStyle("New MX1 Style", 120, "4/4");
      this.audio?.setTempo?.(this.sty.tempo);
      this.selectedBar = 0;
      this.selectedStepForInspect = null;
      this._persistNow();
      this.onChange();
      if (this.isOpen) this._preserveScrollRender();
    }

    getChannelFx(ch = this.selectedChannel) {
      const c = Number(ch);
      if (!this.channelFx[c]) this.channelFx[c] = { ...DEFAULT_FX };
      return this.channelFx[c];
    }

    setChannelFx(ch, patch = {}, rerender = false) {
      const c = Number(ch);
      const cur = this.getChannelFx(c);
      this.channelFx[c] = { ...cur, ...patch };
      this._syncAudioAudibilityAndFx(c);
      this._persistNow();
      this.onChange();
      if (rerender && this.isOpen) this._preserveScrollRender();
    }

    getDrumNoteVolume(note) { return Number.isFinite(this.drumNoteVolumes[Number(note)]) ? this.drumNoteVolumes[Number(note)] : 1.0; }

    setDrumNoteVolume(note, vol, rerender = false) {
      this.drumNoteVolumes[Number(note)] = clampNum(vol, 0, 1.5, 1.0);
      this.audio?.setDrumPadVolume?.(Number(note), this.drumNoteVolumes[Number(note)]);
      this._persistNow();
      this.onChange();
      if (rerender && this.isOpen) this._preserveScrollRender();
    }

    setDrumGroupVolume(groupId, vol, rerender = true) {
      const grp = DRUM_GROUPS.find((g) => g.id === groupId);
      if (!grp) return;
      const v = clampNum(vol, 0, 1.5, 1.0);
      grp.notes.forEach((n) => { this.drumNoteVolumes[n] = v; this.audio?.setDrumPadVolume?.(n, v); });
      this._persistNow();
      this.onChange();
      if (rerender && this.isOpen) this._preserveScrollRender();
    }

    _isPlayingNow() { return this.isPlayingGetter ? Boolean(this.isPlayingGetter()) : false; }

    _handlePlayStopInsideCreator() {
      this._wakeAudio();
      if (this.onTogglePlay) this.onTogglePlay();
      if (this.isOpen) this._preserveScrollRender();
    }

    _getChannelRuleSafe(ch) {
      if (typeof this.sty?.getChannelRule === "function") return this.sty.getChannelRule(ch);
      if (!this._fallbackRules[ch]) this._fallbackRules[ch] = { ntr: Number(ch) >= 15 ? "melody" : "root", ntt: Number(ch) >= 15 ? "melody" : "chord" };
      return this._fallbackRules[ch];
    }

    _setChannelRuleSafe(ch, patch) {
      if (typeof this.sty?.setChannelRule === "function") { this.sty.setChannelRule(ch, patch); this._persistNow(); return; }
      this._fallbackRules[ch] = { ...this._getChannelRuleSafe(ch), ...patch };
      this._persistNow();
    }

    _quantizeStepIndex(rawStep) {
      const sec = this.sty?.currentSection || "MAIN A";
      const totalSteps = this._getCurrentSectionBars(sec) * 16;
      const clamped = clampNum(rawStep, 0, totalSteps - 1, 0);
      if (this._isFreeQuantizeActive()) return clamped;
      const stepSize = getQuantizeStepSize(this.quantizeSteps);
      return stepSize ? clampNum(Math.round(clamped / stepSize) * stepSize, 0, totalSteps - 1, 0) : clamped;
    }

    _mergeRecordsById(primaryList, secondaryList) {
      const map = new Map();
      (secondaryList || []).forEach((item) => { if (item?.id) map.set(item.id, { ...item }); });
      (primaryList || []).forEach((item) => { if (item?.id) map.set(item.id, { ...(map.get(item.id) || {}), ...item }); });
      return Array.from(map.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }

    async _initPersistence() {
      try { await Promise.all([this.refreshSavedStyles(), this.refreshInstalledPacks()]); } catch (_) {}
    }

    async refreshSavedStyles() {
      const list = await idbGetAll(STORE_BACKUPS).catch(() => []);
      this.savedStyles = this._mergeRecordsById(list, this.savedStyles);
      return this.savedStyles;
    }

    async refreshInstalledPacks() {
      const packs = await idbGetAll(STORE_PACKS).catch(() => []);
      this.installedPacks = (packs || []).sort((a, b) => (b.installedAtMs || 0) - (a.installedAtMs || 0));
      if (this.installedPacks.length) this.lastExpansionInfo = this.installedPacks[0];
      return this.installedPacks;
    }

    async deleteSavedStyle(id) {
      await idbDelete(STORE_BACKUPS, id).catch(() => {});
      this.savedStyles = this.savedStyles.filter((item) => item.id !== id);
      if (this.isOpen) this._preserveScrollRender();
    }

    async deleteInstalledPack(packId) {
      await idbDelete(STORE_PACKS, packId).catch(() => {});
      await this.refreshInstalledPacks();
      if (this.isOpen) this._preserveScrollRender();
    }

    exportStylePackage() {
      const base = typeof this.sty?.exportStylePackage === "function" ? this.sty.exportStylePackage() : {
        format: "mx1-style-v1",
        meta: { styleName: this.sty?.styleName || "New MX1 Style", tempo: Number(this.sty?.tempo) || 120, timeSignature: this.sty?.timeSignature || "4/4" },
        patterns: JSON.parse(JSON.stringify(this.sty?.patterns || {}))
      };
      return {
        ...base,
        mixer: {
          ...(base.mixer || {}),
          channelFx: JSON.parse(JSON.stringify(this.channelFx)),
          drumNoteVolumes: { ...this.drumNoteVolumes },
          mutedChannels: Array.from(this.mutedChannels),
          soloChannels: Array.from(this.soloChannels),
          loopBarEdits: JSON.parse(JSON.stringify(this.loopBarEdits))
        }
      };
    }

    async exportMx1ExpansionFile(customStylePkg = null, customLabel = "") {
      const stylePkg = customStylePkg || this.exportStylePackage();
      const title = customLabel || stylePkg?.meta?.styleName || "mx1_style";
      const safeName = String(title).toLowerCase().replace(/[^a-z0-9-_]+/gi, "_") || "mx1_style";
      let loopAsset = null;
      if (!customStylePkg && this.loopAudioBuffer) {
        const wavBlob = this.loopWavBlob || audioBufferToWavBlob(this.loopAudioBuffer);
        if (wavBlob) {
          const buf = await wavBlob.arrayBuffer();
          loopAsset = { hash: await sha256Hex(buf), name: this.loopName || "loop.wav", mime: "audio/wav", base64: arrayBufferToBase64(buf) };
        }
      }
      const bundle = {
        format: MX1_BUNDLE_FORMAT,
        exportedAt: new Date().toISOString(),
        style: stylePkg,
        creatorState: {
          channelFx: this.channelFx,
          drumNoteVolumes: this.drumNoteVolumes,
          loopBarEdits: this.loopBarEdits,
          loopFollowBar: this.loopFollowBar
        },
        loopAsset
      };
      this._downloadJson(safeName, "mx1.json", bundle, "Expansión MX1 exportada");
      return bundle;
    }

    async installMx1ExpansionFile(file) {
      if (!file) return false;
      const parsed = JSON.parse(await file.text());
      if (parsed.style) await this.applyImportedStyleSnapshot(parsed.style, file.name);
      if (parsed.creatorState?.loopBarEdits) this.loopBarEdits = parsed.creatorState.loopBarEdits;
      if (parsed.loopAsset?.base64 && this._wakeAudio()?.ctx) {
        const blob = base64ToBlob(parsed.loopAsset.base64, "audio/wav");
        this.loopWavBlob = blob;
        this.loopName = parsed.loopAsset.name || "loop.wav";
        this.loopAudioBuffer = await this.audio.ctx.decodeAudioData(await blob.arrayBuffer());
      }
      this._persistNow();
      if (this.isOpen) this._preserveScrollRender();
      return true;
    }

    async applyImportedStyleSnapshot(data, label = "") {
      this.sty?.applySnapshot?.(data);
      if (data?.mixer?.loopBarEdits) this.loopBarEdits = data.mixer.loopBarEdits;
      this.statusMessage = `Estilo cargado${label ? `: ${label}` : ""}.`;
      this.onChange();
      if (this.isOpen) this._preserveScrollRender();
      return true;
    }

    async loadSavedStyleById(id) {
      const item = this.savedStyles.find((s) => s.id === id);
      return item?.styleData ? this.applyImportedStyleSnapshot(item.styleData, item.label) : false;
    }

    triggerLoadStyleFile() {
      let input = document.getElementById("scLoadStyleInput");
      if (!input) {
        input = document.createElement("input");
        input.type = "file";
        input.id = "scLoadStyleInput";
        input.accept = ".mx1.json,.mx1,.json,.sty,application/json,*/*";
        input.className = "sc-file-input-offscreen";
        document.body.appendChild(input);
        input.addEventListener("change", async (e) => {
          const file = e.target.files?.[0];
          if (file) await this.installMx1ExpansionFile(file);
          e.target.value = "";
        });
      }
      input.click();
    }

    _downloadJson(rawTitle, ext, payload, statusPrefix) {
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${rawTitle}.${ext}`;
      document.body.appendChild(a);
      a.click();
      const timer = setTimeout(() => { this._downloadTimers.delete(timer); a.remove(); URL.revokeObjectURL(url); }, 1500);
      this._downloadTimers.add(timer);
      this.statusMessage = `${statusPrefix} (${a.download}).`;
      if (this.isOpen) this._preserveScrollRender();
    }

    async saveStyleBackup(label = "") {
      if (!this.sty) return;
      const nowMs = Date.now();
      const pkg = this.exportStylePackage();
      await idbPut(STORE_BACKUPS, { id: `mx1_style_${nowMs}`, label: label || `${pkg.meta.styleName}`, savedAt: new Date(nowMs).toLocaleString(), createdAt: nowMs, styleData: pkg }).catch(() => {});
      await this.refreshSavedStyles();
      if (this.isOpen) this._preserveScrollRender();
    }

    open() {
      this.isOpen = true;
      this._wakeAudio();
      this._syncAudioAudibilityAndFx();
      this.sty?.setCreatorFullScreen?.(true);
      const overlay = this._getOverlay();
      overlay.hidden = false;
      overlay.classList.add("open");
      document.documentElement.classList.add("sc-modal-open");
      document.body.classList.add("sc-modal-open");
      window.addEventListener("keydown", this._boundKeyDown);
      this.render();
    }

    close() {
      this._stopLoopSource();
      this._persistNow();
      this.isOpen = false;
      window.removeEventListener("keydown", this._boundKeyDown);
      document.documentElement.classList.remove("sc-modal-open");
      document.body.classList.remove("sc-modal-open");
      const overlay = this._getOverlay();
      overlay.classList.remove("open");
      overlay.hidden = true;
      this.onChange();
    }

    _handleKeyDown(e) { if (this.isOpen && e.key === "Escape") { e.preventDefault(); this.close(); } }

    _getOverlay() {
      let overlay = document.getElementById("styleCreatorOverlay");
      if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "styleCreatorOverlay";
        overlay.className = "sc-fullscreen-overlay";
        document.body.appendChild(overlay);
      }
      return overlay;
    }

    setActiveStep(stepIdx) {
      this.activeStep = typeof stepIdx === "number" ? stepIdx : -1;
      if (!this.isOpen) return;
      this._getOverlay().querySelectorAll("[data-step-idx]").forEach((el) => {
        el.classList.toggle("is-playhead", Number(el.getAttribute("data-step-idx")) === this.activeStep);
      });
    }

    async _loadLoopFile(file) {
      const ctx = this._wakeAudio()?.ctx;
      if (!ctx || !file) return;
      this.loopWavBlob = file;
      this.loopAudioBuffer = await ctx.decodeAudioData(await file.arrayBuffer());
      this.loopName = file.name;
      this.statusMessage = `Loop cargado: ${file.name} (${this.loopAudioBuffer.duration.toFixed(2)}s)`;
      this._toggleLoopPlayback(true);
    }

    _triggerAcompFromMidi(midiNote) {
      if (!this.acompKbdEnabled || !this.sty) return;
      const symbol = this._detectChordFromPressedKeys(midiNote);
      this.previewChord = symbol;
      this.sty.setChord?.(symbol);
      const chordBadge = this._getOverlay().querySelector("#scAcompChordBadge");
      if (chordBadge) chordBadge.textContent = symbol;
    }

    _getChannelInfo(ch = this.selectedChannel) { return CHANNELS.find((c) => c.ch === Number(ch)) || CHANNELS[0]; }

    _getStepsArray(ch = this.selectedChannel, section = null) {
      if (!this.sty) return [];
      const sec = section || this.sty.currentSection || "MAIN A";
      const expectedLen = this._getCurrentSectionBars(sec) * 16;
      this.sty.patterns = this.sty.patterns || {};
      this.sty.patterns[sec] = this.sty.patterns[sec] || {};
      const existing = Array.isArray(this.sty.patterns[sec][ch]) ? this.sty.patterns[sec][ch] : [];
      if (existing.length < expectedLen) this.sty.patterns[sec][ch] = existing.concat(Array.from({ length: expectedLen - existing.length }, () => []));
      return this.sty.patterns[sec][ch];
    }

    _findStepEvent(stepsArr, stepIdx, note) {
      const list = Array.isArray(stepsArr[stepIdx]) ? stepsArr[stepIdx] : [];
      return list.find((item) => parseEv(item).note === note) || null;
    }

    _playChannelPreviewNote(ch, rawNote, velocity = 100, gateSteps = 1) {
      const channel = Number(ch);
      if (!this.isChannelAudible(channel)) return;
      const eng = this._wakeAudio();
      const info = this._getChannelInfo(channel);
      const note = info.role === "drum" ? Number(rawNote) : clampNum(Number(rawNote) + this.getChannelOctave(channel) * 12, 0, 127, 60);
      const stepSec = 60 / (Number(this.sty?.tempo) || 128) / 4;
      eng?.triggerChannelNote?.({
        channel,
        note,
        velocity: clampNum(velocity, 1, 127, 100),
        durSec: Math.max(0.12, (Number(gateSteps) || 1) * stepSec),
        prog: this.sty?.channelPrograms?.[channel] ?? info.defaultProg,
        bus: info.role === "drum" ? "drums" : "lead"
      });
    }

    _getInspectedData(stepsArr) {
      if (!this.selectedStepForInspect) return null;
      const matched = this._findStepEvent(stepsArr, this.selectedStepForInspect.stepIdx, this.selectedStepForInspect.note);
      return matched ? { stepIdx: this.selectedStepForInspect.stepIdx, ...parseEv(matched) } : null;
    }

    _renderInspectorHtml(inspected) {
      if (!inspected) return `<div class="sc-sample-status">Toca una nota activa para editar su vel/gate.</div>`;
      return `<div class="sc-sample-status">Paso <strong>${inspected.stepIdx + 1}</strong> (${midiToNoteLabel(inspected.note, this.useFlats)})</div>`;
    }

    _refreshSingleCellAndInspector(stepIdx, note) {
      const overlay = this._getOverlay();
      const sec = this.sty?.currentSection || "MAIN A";
      const stepsArr = this._getStepsArray(this.selectedChannel, sec);
      const ev = this._findStepEvent(stepsArr, stepIdx, note) ? parseEv(this._findStepEvent(stepsArr, stepIdx, note)) : null;
      overlay.querySelectorAll(`.sc-step-cell[data-step-idx="${stepIdx}"][data-note="${note}"]`).forEach((cell) => {
        cell.classList.toggle("is-active", Boolean(ev));
        cell.textContent = ev ? (ev.gateSteps > 1 ? `●${ev.gateSteps}` : "●") : "";
      });
    }

    _renderLoopBarEditorHtml(bars) {
      const region = this.getLoopBarRegion(null, this.selectedBar);
      const hasLoop = Boolean(this.loopAudioBuffer);
      return `
        <div class="sc-loop-bar-editor">
          <div class="sc-row-gap">
            <span class="sc-panel-title">LOOP C${this.selectedBar + 1}</span>
            ${Array.from({ length: bars }, (_, b) => `
              <button type="button" class="sc-chip ${b === this.selectedBar ? "is-active" : ""}" data-sc-action="select-bar" data-bar="${b}">C${b + 1}</button>
            `).join("")}
            <button type="button" class="sc-chip ${this.loopFollowBar ? "is-active" : ""}" data-sc-action="toggle-loop-follow">Seguir C${this.selectedBar + 1}</button>
          </div>
          <div class="sc-row-gap">
            <button type="button" class="sc-btn sc-small" data-sc-action="load-loop">🔁 WAV</button>
            <button type="button" class="sc-btn sc-small ${this.loopBufferSource ? "is-active" : ""}" data-sc-action="toggle-loop-play" ${!hasLoop ? "disabled" : ""}>${this.loopBufferSource ? "■ Loop" : `▶ C${this.selectedBar + 1}`}</button>
            <label class="sc-inline-label">Ini(s) <input type="number" id="scLoopStartSec" class="sc-input sc-mini" step="0.05" min="0" value="${region.startSec.toFixed(2)}" ${!hasLoop ? "disabled" : ""} /></label>
            <label class="sc-inline-label">Dur(s) <input type="number" id="scLoopDurSec" class="sc-input sc-mini" step="0.05" min="0.05" value="${region.durSec.toFixed(2)}" ${!hasLoop ? "disabled" : ""} /></label>
            <button type="button" class="sc-btn sc-small" data-sc-action="loop-auto-bar" ${!hasLoop ? "disabled" : ""}>Auto C${this.selectedBar + 1}</button>
            <button type="button" class="sc-btn sc-small is-primary" data-sc-action="loop-slice-to-ch" ${!hasLoop ? "disabled" : ""}>✂→Canal WAV</button>
            <button type="button" class="sc-btn sc-small" data-sc-action="loop-download-bar" ${!hasLoop ? "disabled" : ""}>⬇ C${this.selectedBar + 1}.wav</button>
          </div>
        </div>
      `;
    }

    _renderTwoOctaveKeyboardHtml() {
      if (!this.acompKbdEnabled) {
        return `<div class="sc-acomp-kbd-wrap is-collapsed"><button type="button" class="sc-chip sc-kbd-toggle-floating" data-sc-action="toggle-acomp-kbd">Teclado OFF</button></div>`;
      }
      const whites = KBD_2OCT_NOTES.filter((k) => !k.isBlack);
      return `
        <div class="sc-acomp-kbd-wrap is-open">
          <div class="sc-acomp-kbd-bar">
            <span class="sc-panel-title">TECLADO ACOMP</span>
            <span class="sc-badge" id="scAcompChordBadge">${this._esc(this.previewChord || "C")}</span>
            <button type="button" class="sc-chip is-active" data-sc-action="toggle-acomp-kbd">ON</button>
          </div>
          <div class="sc-kbd-2oct">
            ${whites.map((k) => `<button type="button" class="sc-key-white" data-kbd-note="${k.midi}">${midiToNoteLabel(k.midi, this.useFlats)}</button>`).join("")}
          </div>
        </div>
      `;
    }

    render() {
      if (!this.isOpen || !this.sty) return;
      const overlay = this._getOverlay();
      const sec = this.sty.currentSection || "MAIN A";
      const bars = this._getCurrentSectionBars(sec);
      if (this.selectedBar >= bars) this.selectedBar = 0;

      const chInfo = this._getChannelInfo(this.selectedChannel);
      const isDrum = chInfo.role === "drum";
      const stepsArr = this._getStepsArray(this.selectedChannel, sec);
      const barStart = this.selectedBar * 16;
      const barEnd = barStart + 16;

      const noteRows = isDrum
        ? DRUM_PADS.map((p) => ({ note: p.note, label: p.label, isBlack: false, isOctaveStart: false, toneSlug: "pad" }))
        : MELODIC_NOTES.slice().reverse().map((m) => {
            const semi = ((m.note % 12) + 12) % 12;
            return { note: m.note, isBlack: BLACK_SEMIS.has(semi), isOctaveStart: semi === 0, toneSlug: NOTE_CLASS_SLUGS[semi] || "c", label: `${midiToNoteLabel(m.note, this.useFlats)} (${m.note})` };
          });

      overlay.innerHTML = `
        <div class="sc-window" role="dialog" aria-modal="true" aria-label="MX1 Style Creator">
          <header class="sc-header">
            <div class="sc-title-group">
              <span class="sc-badge is-mx1">MX1 • STYLE CREATOR</span>
              <button type="button" class="sc-btn ${this._isPlayingNow() ? "is-active" : "is-primary"}" data-sc-action="toggle-play">${this._isPlayingNow() ? "■ STOP" : "▶ START"}</button>
              <input type="text" id="scStyleNameInput" class="sc-input sc-style-name" value="${this._esc(this.sty.styleName || "New MX1 Style")}" />
              <label class="sc-inline-label">BPM <input type="number" id="scTempoInput" class="sc-input sc-tempo" min="40" max="280" value="${Number(this.sty.tempo) || 120}" /></label>
            </div>
            <div class="sc-header-actions">
              <button type="button" class="sc-btn ${this.sectionsOpen ? "is-active" : ""}" data-sc-action="toggle-sections">▾ Secciones</button>
              <button type="button" class="sc-btn" data-sc-action="save-backup">💾 Guardar</button>
              <button type="button" class="sc-btn is-mx1" data-sc-action="export-mx1">⬇ .MX1.JSON</button>
              <button type="button" class="sc-btn" data-sc-action="close">✕</button>
            </div>
          </header>

          ${this.sectionsOpen ? `
            <div class="sc-toolbar">
              <div class="sc-group">${SECTIONS.map((s) => `<button type="button" class="sc-chip ${s === sec ? "is-active" : ""}" data-sc-action="set-section" data-section="${s}">${s}</button>`).join("")}</div>
              <div class="sc-group">${[1, 2, 3, 4, 8].map((b) => `<button type="button" class="sc-chip ${b === bars ? "is-active" : ""}" data-sc-action="set-bars" data-bars="${b}">${b}C</button>`).join("")}</div>
            </div>
          ` : ""}

          <div class="sc-body">
            <aside class="sc-sidebar">
              <div class="sc-panel-title">CANALES</div>
              <div class="sc-channel-list">
                ${CHANNELS.map((c) => `
                  <div class="sc-channel-row">
                    <button type="button" class="sc-channel-item ${c.ch === this.selectedChannel ? "is-active" : ""}" data-sc-action="select-channel" data-ch="${c.ch}">${c.name.replace("CH", "")}</button>
                    <button type="button" class="sc-ms-btn ${this.isChannelMuted(c.ch) ? "is-active is-danger" : ""}" data-sc-action="toggle-mute" data-ch="${c.ch}">M</button>
                    <button type="button" class="sc-ms-btn ${this.isChannelSolo(c.ch) ? "is-active is-primary" : ""}" data-sc-action="toggle-solo" data-ch="${c.ch}">S</button>
                  </div>
                `).join("")}
              </div>
              <div class="sc-panel-title">STEP EDIT</div>
              <div class="sc-voice-box">
                <select id="scQuantizeSelect" class="sc-select">
                  ${QUANTIZE_OPTIONS.map((q) => `<option value="${q.value}" ${String(this.quantizeSteps) === q.value ? "selected" : ""}>${q.label}</option>`).join("")}
                </select>
                <div id="scInspectorBox">${this._renderInspectorHtml(this._getInspectedData(stepsArr))}</div>
              </div>
            </aside>

            <section class="sc-grid-panel">
              <div class="sc-grid-header">
                <div class="sc-grid-heading"><strong>${chInfo.name}</strong> — ${sec} (C${this.selectedBar + 1}/${bars}, pasos ${barStart + 1}..${barEnd})</div>
                <div class="sc-status-text">${this._esc(this.statusMessage)}</div>
              </div>

              ${this._renderLoopBarEditorHtml(bars)}

              <div class="sc-step-ruler">
                <div class="sc-note-col-head">Tecla / Pad</div>
                ${Array.from({ length: 16 }, (_, i) => `<div class="sc-ruler-cell ${barStart + i === this.activeStep ? "is-playhead" : ""}" data-step-idx="${barStart + i}">${Math.floor(i / 4) + 1}.${(i % 4) + 1}</div>`).join("")}
              </div>

              <div class="sc-matrix-scroll">
                ${noteRows.map((row) => `
                  <div class="sc-matrix-row ${!isDrum ? `${row.isBlack ? "is-black-row" : "is-white-row"} ${row.isOctaveStart ? "is-octave-c" : ""}` : ""}">
                    <button type="button" class="sc-note-label ${isDrum && row.note === this.selectedDrumPadNote ? "is-selected-pad" : ""}" data-sc-action="preview-note" data-note="${row.note}">${this._esc(row.label)}</button>
                    ${Array.from({ length: 16 }, (_, i) => {
                      const stepIdx = barStart + i;
                      const matched = this._findStepEvent(stepsArr, stepIdx, row.note);
                      const ev = matched ? parseEv(matched) : null;
                      return `<button type="button" class="sc-step-cell ${ev ? "is-active" : ""} ${i % 4 === 0 ? "is-beat" : ""}" data-sc-action="toggle-step" data-step-idx="${stepIdx}" data-note="${row.note}">${ev ? (ev.gateSteps > 1 ? `●${ev.gateSteps}` : "●") : ""}</button>`;
                    }).join("")}
                  </div>
                `).join("")}
              </div>

              ${this._renderTwoOctaveKeyboardHtml()}
            </section>
          </div>
        </div>
      `;

      this._bindEvents(overlay);
    }

    _bindEvents(overlay) {
      const matrixScroll = overlay.querySelector(".sc-matrix-scroll");

      overlay.querySelectorAll(".sc-step-cell").forEach((el) => {
        let dragState = null;
        el.addEventListener("pointerdown", (e) => {
          if (!this._isFreeQuantizeActive()) return;
          const stepIdx = Number(el.getAttribute("data-step-idx"));
          const note = Number(el.getAttribute("data-note"));
          const sec = this.sty.currentSection || "MAIN A";
          const matched = this._findStepEvent(this._getStepsArray(this.selectedChannel, sec), stepIdx, note);
          if (!matched) return;
          e.preventDefault();
          el.setPointerCapture?.(e.pointerId);
          const prevOverflow = matrixScroll ? matrixScroll.style.overflow : "";
          if (matrixScroll) matrixScroll.style.overflow = "hidden";
          dragState = { pointerId: e.pointerId, startX: e.clientX, stepIdx, note, baseOffset: parseEv(matched).offset || 0, cellWidth: Math.max(18, el.getBoundingClientRect().width || 32), prevOverflow, moved: false };
        });
        el.addEventListener("pointermove", (e) => {
          if (!dragState || dragState.pointerId !== e.pointerId) return;
          const dx = e.clientX - dragState.startX;
          if (Math.abs(dx) > 4) dragState.moved = true;
          if (!dragState.moved) return;
          const nextOffset = clampNum(dragState.baseOffset + dx / dragState.cellWidth, 0, 0.99, 0);
          el.style.transform = `translateX(${(nextOffset * dragState.cellWidth).toFixed(1)}px)`;
          el.dataset.pendingOffset = String(nextOffset);
        });
        const finishDrag = (e) => {
          if (!dragState || dragState.pointerId !== e.pointerId) return;
          const st = dragState;
          dragState = null;
          if (matrixScroll) matrixScroll.style.overflow = st.prevOverflow;
          el.style.transform = "";
          if (!st.moved) return;
          const sec = this.sty.currentSection || "MAIN A";
          const nextOffset = clampNum(Number(el.dataset.pendingOffset ?? st.baseOffset), 0, 0.99, 0);
          delete el.dataset.pendingOffset;
          this._setEventOffset(sec, this.selectedChannel, st.stepIdx, st.note, nextOffset);
          this._persistNow();
          this._refreshSingleCellAndInspector(st.stepIdx, st.note);
        };
        el.addEventListener("pointerup", finishDrag);
        el.addEventListener("pointercancel", finishDrag);
      });

      overlay.querySelectorAll("[data-sc-action]").forEach((btn) => {
        btn.addEventListener("click", async (e) => {
          e.preventDefault();
          this._wakeAudio();
          const action = btn.getAttribute("data-sc-action");
          const sec = this.sty.currentSection || "MAIN A";
          switch (action) {
            case "close": return this.close();
            case "toggle-play": return this._handlePlayStopInsideCreator();
            case "toggle-sections": return this._preserveScrollRender(() => { this.sectionsOpen = !this.sectionsOpen; });
            case "set-section": this.sty.setSection?.(btn.getAttribute("data-section")); this.selectedBar = 0; return this._preserveScrollRender();
            case "set-bars": this._setCurrentSectionBars(Number(btn.getAttribute("data-bars")) || 2, sec); this.selectedBar = 0; return this._preserveScrollRender();
            case "select-bar":
              this.selectedBar = Number(btn.getAttribute("data-bar")) || 0;
              if (this.loopBufferSource && this.loopFollowBar) this._toggleLoopPlayback(true, true);
              return this._preserveScrollRender();
            case "toggle-loop-follow":
              this.loopFollowBar = !this.loopFollowBar;
              this._persistNow();
              if (this.loopBufferSource) this._toggleLoopPlayback(true, this.loopFollowBar);
              return this._preserveScrollRender();
            case "loop-auto-bar": {
              const def = this._getDefaultBarRegion(this.selectedBar);
              this.setLoopBarRegion(def, sec, this.selectedBar);
              this.statusMessage = `Rango C${this.selectedBar + 1} sincronizado a ${this.sty.tempo} BPM.`;
              return this._preserveScrollRender();
            }
            case "loop-slice-to-ch": return this._applyBarSliceToSelectedChannelWav();
            case "loop-download-bar": return this._downloadBarSliceWav();
            case "toggle-loop-play": return this._toggleLoopPlayback(false);
            case "load-loop": {
              let inp = document.getElementById("scLoopFileInput");
              if (!inp) {
                inp = document.createElement("input");
                inp.type = "file";
                inp.id = "scLoopFileInput";
                inp.accept = ".wav,audio/wav,audio/*";
                inp.className = "sc-file-input-offscreen";
                document.body.appendChild(inp);
              }
              inp.onchange = async (ev) => { const f = ev.target.files?.[0]; if (f) await this._loadLoopFile(f); ev.target.value = ""; };
              inp.click();
              return;
            }
            case "select-channel": this.selectedChannel = Number(btn.getAttribute("data-ch")) || 10; return this._preserveScrollRender();
            case "toggle-mute": return this.toggleChannelMute(Number(btn.getAttribute("data-ch")));
            case "toggle-solo": return this.toggleChannelSolo(Number(btn.getAttribute("data-ch")));
            case "toggle-acomp-kbd": this.acompKbdEnabled = !this.acompKbdEnabled; return this._preserveScrollRender();
            case "save-backup": return this.saveStyleBackup();
            case "export-mx1": return this.exportMx1ExpansionFile();
            case "preview-note": {
              const note = Number(btn.getAttribute("data-note"));
              if (this._isDrumChannel(this.selectedChannel)) this.selectedDrumPadNote = note;
              return this._playChannelPreviewNote(this.selectedChannel, note, this.stepEditVel, this.stepEditGateSteps);
            }
            case "toggle-step": {
              const stepIdx = this._quantizeStepIndex(Number(btn.getAttribute("data-step-idx")));
              const note = Number(btn.getAttribute("data-note"));
              if (this._isDrumChannel(this.selectedChannel)) this.selectedDrumPadNote = note;
              this.sty.toggleStepNote?.(sec, this.selectedChannel, stepIdx, note, { vel: this.stepEditVel, gateSteps: this.stepEditGateSteps });
              this.selectedStepForInspect = { stepIdx, note };
              this._playChannelPreviewNote(this.selectedChannel, note, this.stepEditVel, this.stepEditGateSteps);
              this._persistNow();
              this._refreshSingleCellAndInspector(stepIdx, note);
              return;
            }
          }
        });
      });

      overlay.querySelector("#scLoopStartSec")?.addEventListener("change", (e) => {
        this.setLoopBarRegion({ startSec: Number(e.target.value) });
        if (this.loopBufferSource && this.loopFollowBar) this._toggleLoopPlayback(true, true);
      });
      overlay.querySelector("#scLoopDurSec")?.addEventListener("change", (e) => {
        this.setLoopBarRegion({ durSec: Number(e.target.value) });
        if (this.loopBufferSource && this.loopFollowBar) this._toggleLoopPlayback(true, true);
      });
      overlay.querySelector("#scQuantizeSelect")?.addEventListener("change", (e) => { this.quantizeSteps = e.target.value; });
      overlay.querySelector("#scStyleNameInput")?.addEventListener("change", (e) => { this.sty.styleName = e.target.value.trim() || "New MX1 Style"; this._persistNow(); });
      overlay.querySelector("#scTempoInput")?.addEventListener("change", (e) => {
        this.sty.tempo = clampNum(e.target.value, 40, 280, 120);
        this.audio?.setTempo?.(this.sty.tempo);
        if (this.loopBufferSource && this.loopFollowBar) this._toggleLoopPlayback(true, true);
        this._persistNow();
      });
    }

    _esc(str) {
      return String(str ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }
  }

  window.StyleCreatorApp = StyleCreatorApp;
})();

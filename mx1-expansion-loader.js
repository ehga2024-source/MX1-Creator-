export const MX1_EXPANSION_FORMAT = "mx1-expansion-v1";
export const MX1_STORE_PACKS = "styleExpansionPacks";

export class Mx1ExpansionLoader {
  constructor(options = {}) {
    this.storeBackups = options.storeBackups ?? (typeof STORE_BACKUPS !== "undefined" ? STORE_BACKUPS : "styleBackups");
    this.storeMedia = options.storeMedia ?? (typeof STORE_MEDIA !== "undefined" ? STORE_MEDIA : "styleMedia");
    this.idbPut = options.idbPut ?? (typeof idbPut === "function" ? idbPut : null);
    this.idbGet = options.idbGet ?? (typeof idbGet === "function" ? idbGet : null);
  }

  base64ToFile(base64, filename = "sample.wav", mime = "audio/wav") {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new File([bytes], filename, { type: mime || "audio/wav" });
  }

  parsePackageText(rawText) {
    const pkg = JSON.parse(rawText);
    const styles = Array.isArray(pkg?.styles) ? pkg.styles : [];
    if (pkg?.format !== MX1_EXPANSION_FORMAT || !styles[0]?.data) {
      throw new Error("El archivo no es una expansión mx1-expansion-v1 válida.");
    }
    return pkg;
  }

  async persistPack(pkg, fileName = "style.mx1") {
    if (!this.idbPut) return null;

    const packId = pkg.pack?.packId || `pack_${Date.now()}`;
    const samples = pkg.samples && typeof pkg.samples === "object" ? pkg.samples : {};
    const sampleEntries = Object.values(samples);
    const backupId = `mx1_exp_${packId}`;

    for (const smp of sampleEntries) {
      if (!smp?.base64) continue;
      const sampleId = smp.sampleId || smp.hash || `smp_${Math.random().toString(36).slice(2, 8)}`;
      await this.idbPut(this.storeMedia, {
        id: `${packId}:${sampleId}`,
        backupId,
        packId,
        sampleId,
        hash: smp.hash || sampleId,
        name: smp.name || `${sampleId}.wav`,
        mime: smp.mime || "audio/wav",
        size: smp.size || 0,
        base64: smp.base64
      });
    }

    const primary = pkg.styles[0];
    const title = primary?.data?.meta?.styleName || pkg.pack?.title || fileName.replace(/\.mx1$/i, "");

    await this.idbPut(this.storeBackups, {
      id: backupId,
      label: `${title} (.mx1)`,
      savedAt: new Date().toLocaleString(),
      createdAt: Date.now(),
      hasMedia: sampleEntries.length > 0,
      packId,
      format: MX1_EXPANSION_FORMAT,
      styleData: primary.data
    });

    await this.idbPut(this.storeMedia, {
      backupId,
      packId,
      assets: sampleEntries,
      loopAsset: pkg.loopSample || null
    });

    return { packId, backupId, title, sampleCount: sampleEntries.length };
  }

  async mountExpansion(app, pkg, fileName = "style.mx1") {
    const primary = pkg.styles[0];
    const samples = pkg.samples && typeof pkg.samples === "object" ? pkg.samples : {};
    const title = primary.data?.meta?.styleName || pkg.pack?.title || fileName.replace(/\.mx1$/i, "");

    const applied = await app.applyImportedStyleSnapshot(primary.data, title);
    if (!applied) {
      throw new Error("No se pudo aplicar el estilo base de la expansión.");
    }

    const cs = primary.creatorState || {};
    if (cs.channelFx) app.channelFx = JSON.parse(JSON.stringify(cs.channelFx));
    if (cs.drumNoteVolumes) app.drumNoteVolumes = { ...(app.drumNoteVolumes || {}), ...cs.drumNoteVolumes };
    if (Array.isArray(cs.mutedChannels)) app.mutedChannels = new Set(cs.mutedChannels.map(Number));
    if (Array.isArray(cs.soloChannels)) app.soloChannels = new Set(cs.soloChannels.map(Number));
    app._syncAudioAudibilityAndFx?.();

    let restoredWav = 0;
    const mappings = Array.isArray(primary.wavMappings) ? primary.wavMappings : [];
    for (const map of mappings) {
      const smp = samples[map.sampleId];
      if (!smp?.base64 || !app.audio?.wavRack?.loadWavFile) continue;

      const ch = Number(map.channel);
      const note = map.note === undefined ? null : map.note;
      const wavFile = this.base64ToFile(
        smp.base64,
        map.name || smp.name || `ch_${ch}.wav`,
        smp.mime || "audio/wav"
      );

      await app.audio.wavRack.loadWavFile(ch, note, wavFile);
      if (map.params && typeof app.audio.wavRack.updateParams === "function") {
        app.audio.wavRack.updateParams(ch, note, map.params);
      }
      restoredWav++;
    }

    const loopSource = pkg.loopSample?.base64 ? pkg.loopSample : null;
    if (loopSource && app.audio?.ctx) {
      const loopFile = this.base64ToFile(
        loopSource.base64,
        loopSource.name || "loop.wav",
        loopSource.mime || "audio/wav"
      );
      const decoded = await app.audio.ctx.decodeAudioData(await loopFile.arrayBuffer());
      app.loopAudioBuffer = decoded;
      app.loopName = loopSource.name || "loop.wav";
      if (primary.loopMapping?.isLooping || loopSource.isLooping) {
        app._toggleLoopPlayback?.(true);
      }
    }

    return { title, restoredWav, hasLoop: Boolean(loopSource) };
  }

  async installFromFile(app, file) {
    if (!app || !file) return false;
    const startedAt = performance.now();

    try {
      app.statusMessage = `Instalando expansión ${file.name}...`;
      if (app.isOpen) app._preserveScrollRender?.();

      const pkg = this.parsePackageText(await file.text());
      const persisted = await this.persistPack(pkg, file.name);
      const mounted = await this.mountExpansion(app, pkg, file.name);

      await app.refreshSavedStyles?.();
      app._persistNow?.();

      const elapsedMs = Math.round(performance.now() - startedAt);
      app.statusMessage =
        `Expansión ${file.name} instalada en ${elapsedMs} ms: ${mounted.restoredWav} WAV en su canal/FX` +
        (mounted.hasLoop ? " + loop." : ".") +
        (persisted ? ` (ID: ${persisted.packId})` : "");

      app.onChange?.();
      if (app.isOpen) app._preserveScrollRender?.();
      return true;
    } catch (err) {
      app.statusMessage = `Error al cargar expansión .mx1: ${err?.message || err}`;
      if (app.isOpen) app._preserveScrollRender?.();
      return false;
    }
  }
}

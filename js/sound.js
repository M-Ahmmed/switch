/*
  Sound: the song + small sound effects made in code (no files).
  Nothing plays until her first tap. One mute button silences everything.
*/
window.Sound = (function () {
  "use strict";
  const cfg = (window.STORY && STORY.music) || {};
  const btn = document.getElementById("sound");
  let ctx = null, master = null, sfxBus = null;
  let muted = false;
  let song = null, songGain = null, songStarted = false, rampRaf = 0;

  function init() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.connect(ctx.destination);
    sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.55;
    sfxBus.connect(master);
    return true;
  }
  function unlock() {
    keepPlaying();
    if (!init()) return;
    if (ctx.state === "suspended") ctx.resume();
  }
  // the song is never paused on purpose (mute only silences it), so if the phone pauses it, pick it back up
  function keepPlaying() {
    if (songStarted && song && song.paused && document.visibilityState === "visible") song.play().catch(() => {});
  }
  document.addEventListener("visibilitychange", keepPlaying);
  const now = () => ctx.currentTime;

  function noise(dur) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    return src;
  }
  function env(node, t, peak, attack, decay) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    node.connect(g);
    return g;
  }

  /* a wall switch: plastic snap + a small low thunk */
  function click(soft) {
    if (!ctx) return;
    const t = now();
    [0, 0.045].forEach((off, k) => {
      const n = noise(0.03), bp = ctx.createBiquadFilter();
      bp.type = "bandpass"; bp.frequency.value = k ? 2600 : 3400; bp.Q.value = 1.4;
      n.connect(bp);
      env(bp, t + off, soft ? 0.25 : (k ? 0.35 : 0.7), 0.001, 0.035).connect(sfxBus);
      n.start(t + off); n.stop(t + off + 0.05);
    });
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(60, t + 0.08);
    env(o, t, soft ? 0.12 : 0.3, 0.002, 0.09).connect(sfxBus);
    o.start(t); o.stop(t + 0.12);
  }
  /* tube-light buzz (100 Hz, like the real ones) */
  function buzz(dur = 0.12, level = 0.12) {
    if (!ctx) return;
    const t = now(), o = ctx.createOscillator(), lp = ctx.createBiquadFilter();
    o.type = "sawtooth"; o.frequency.value = 100;
    lp.type = "lowpass"; lp.frequency.value = 900;
    o.connect(lp);
    env(lp, t, level, 0.01, dur).connect(sfxBus);
    o.start(t); o.stop(t + dur + 0.05);
  }
  /* chat message pop */
  function pop() {
    if (!ctx) return;
    const t = now(), o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(880, t + 0.07);
    env(o, t, 0.22, 0.005, 0.12).connect(sfxBus);
    o.start(t); o.stop(t + 0.16);
  }
  /* tape-measure / printer tick */
  function tick(level = 0.18, freq = 4200) {
    if (!ctx) return;
    const t = now(), n = noise(0.02), hp = ctx.createBiquadFilter();
    hp.type = "bandpass"; hp.frequency.value = freq; hp.Q.value = 2;
    n.connect(hp);
    env(hp, t, level, 0.001, 0.018).connect(sfxBus);
    n.start(t); n.stop(t + 0.03);
  }
  function printLine() {
    if (!ctx) return;
    for (let i = 0; i < 5; i++) setTimeout(() => tick(0.07, 2800 + Math.random() * 600), i * 22);
  }
  /* a soft star chime */
  function chime(pitch = 0) {
    if (!ctx) return;
    const t = now();
    [1, 2.01].forEach((m, k) => {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = (880 * Math.pow(2, pitch / 12)) * m;
      env(o, t, k ? 0.04 : 0.11, 0.004, 1.2).connect(sfxBus);
      o.start(t); o.stop(t + 1.3);
    });
  }

  /* a pen striking something out: a short scratchy sweep */
  function scratch() {
    if (!ctx) return;
    const t = now(), n = noise(0.3), bp = ctx.createBiquadFilter();
    bp.type = "bandpass"; bp.Q.value = 3;
    bp.frequency.setValueAtTime(1800, t); bp.frequency.linearRampToValueAtTime(3600, t + 0.22);
    n.connect(bp);
    env(bp, t, 0.16, 0.02, 0.22).connect(sfxBus);
    n.start(t); n.stop(t + 0.3);
  }
  /* a rubber stamp: low thud + paper slap */
  function thump() {
    if (!ctx) return;
    const t = now(), o = ctx.createOscillator();
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.16);
    env(o, t, 0.5, 0.003, 0.2).connect(sfxBus);
    o.start(t); o.stop(t + 0.25);
    const n = noise(0.08), lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 1400;
    n.connect(lp);
    env(lp, t, 0.3, 0.001, 0.07).connect(sfxBus);
    n.start(t); n.stop(t + 0.1);
  }

  /* ── the song ────────────────────────────────────────────────── */
  // start downloading right away (online it's a few MB), but play only on her switch press
  if (cfg.src) {
    song = new Audio();
    song.loop = true;
    song.preload = "auto";
    song.src = cfg.src;
    let auto = [];
    song.addEventListener("pause", () => {
      const t = Date.now();
      auto = auto.filter((x) => t - x < 10000);
      if (auto.length < 4) { auto.push(t); setTimeout(keepPlaying, 400); }   // a tap always resumes it too
    });
  }
  function startSong() {
    if (songStarted || !song) return;
    songStarted = true;
    const target = cfg.volume == null ? 0.85 : cfg.volume;
    const fade = (cfg.fadeIn || 6) * 1000;
    // Over http(s) a Web Audio gain fades smoothly everywhere (iPhone included).
    // Opened as a local file, browsers block that route, so we fade the element's volume.
    const web = /^https?:$/.test(location.protocol) && ctx;
    if (web) {
      try {
        const srcNode = ctx.createMediaElementSource(song);
        songGain = ctx.createGain();
        songGain.gain.value = 0.0001;
        srcNode.connect(songGain).connect(master);
        songGain.gain.setValueAtTime(0.0001, now());
        songGain.gain.exponentialRampToValueAtTime(target, now() + fade / 1000);
      } catch (e) { songGain = null; }
    }
    if (!songGain) {
      song.volume = 0;
      const t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / fade);
        try { song.volume = target * k * k; } catch (e) {}
        if (k < 1) rampRaf = requestAnimationFrame(step);
      };
      rampRaf = requestAnimationFrame(step);
    }
    song.muted = muted;
    song.play().catch(() => {});
    btn.hidden = false;
    requestAnimationFrame(() => btn.classList.add("on"));
  }

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    muted = !muted;
    if (master) master.gain.setTargetAtTime(muted ? 0 : 1, now(), 0.05);
    if (song) song.muted = muted;
    btn.classList.toggle("muted", muted);
    btn.setAttribute("aria-label", muted ? "Play music" : "Mute music");
  });

  return { unlock, click, buzz, pop, tick, printLine, chime, scratch, thump, startSong,
           get playing() { return songStarted; }, get muted() { return muted; },
           get time() { return song ? song.currentTime : 0; } };
})();

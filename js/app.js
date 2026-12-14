/* The story engine. Every word comes from content.js. */
(function () {
  "use strict";

  const S = window.STORY;
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => Array.from(r.querySelectorAll(q));
  const rand = (a, b) => a + Math.random() * (b - a);
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const EXPO = "cubic-bezier(.16,1,.3,1)";
  const SPRING = "cubic-bezier(.3,1.45,.5,1)";
  const t = (s) => esc(s).replace(/[ঀ-৿]+/g, '<span class="bn">$&</span>');

  const PH = {
    field: ["photos/field-breeze.jpg", "557/612"],
    garden: ["photos/white-sari-garden.jpg", "557/612"],
    smile: ["photos/night-smile.jpg", "557/612"],
    shades: ["photos/red-sari-sunglasses.jpg", "557/612"],
    water: ["photos/night-water.jpg", "690/760"],
    sunset: ["photos/sunset-hair.jpg", "387/631"],
    soft: ["photos/soft-closeup.jpg", "477/638"],
  };
  // page 9: her Instagram avatar and the reel I sent her (a frame from it, caption drawn on top)
  const AV = "photos/avatar.jpg", REEL = "photos/reel-hamster.jpg";
  [...Object.values(PH).map((p) => p[0]), AV, REEL].forEach((src) => { const i = new Image(); i.src = src; });
  const ico = (d, cls = "") => '<svg class="ic ' + cls + '" viewBox="0 0 24 24" aria-hidden="true">' + d + "</svg>";
  const IC = {
    back: ico('<path d="M20.5 12H4M10.5 5.5 4 12l6.5 6.5"/>', "back"),
    vibe: ico('<circle cx="10" cy="13" r="7.5"/><path d="M14.6 5.6A7.5 7.5 0 0 1 21.4 12.4"/><circle cx="7.6" cy="11.6" r=".9" class="f"/><circle cx="12.4" cy="11.6" r=".9" class="f"/><path d="M7.3 15.2c1.5 1.6 3.9 1.6 5.4 0"/>'),
    video: ico('<rect x="2.5" y="6" width="13.5" height="12" rx="3.2"/><path d="M16 10.6 21.5 7.5v9L16 13.4"/>'),
    flag: ico('<path d="M5 21.5V3.5h13.5l-2.6 4.6 2.6 4.6H5"/>'),
    cam: ico('<path d="M4 8.5h3.2l1.6-2.5h6.4l1.6 2.5H20v10H4z"/><circle cx="12" cy="13.2" r="3.3"/>'),
    mic: ico('<rect x="8.6" y="3" width="6.8" height="11.4" rx="3.4"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>'),
    gal: ico('<rect x="3" y="3" width="18" height="18" rx="4.5"/><circle cx="8.6" cy="8.6" r="1.6"/><path d="m3.5 17.5 5.2-5.2 4.8 4.8 2.4-2.4 4.6 4.6"/>'),
    stk: ico('<path d="M21 12.5V7.5A4.5 4.5 0 0 0 16.5 3h-9A4.5 4.5 0 0 0 3 7.5v9A4.5 4.5 0 0 0 7.5 21h5z"/><path d="M21 12.5h-4a4.5 4.5 0 0 0-4.5 4.5v4"/><path d="M8 13.5c1.2 1.3 3.4 1.3 4.6 0"/><circle cx="8.8" cy="9" r=".9" class="f"/><circle cx="14.2" cy="9" r=".9" class="f"/>'),
    plus: ico('<circle cx="12" cy="12" r="9"/><path d="M12 7.8v8.4M7.8 12h8.4"/>'),
    send: ico('<path d="M21.5 2.8 2.6 9.9l7.7 3.4L21.5 2.8 13.9 21.2l-3.6-7.9"/>'),
    cut: ico('<circle cx="6.2" cy="17.6" r="2.7"/><circle cx="14.6" cy="17.6" r="2.7"/><path d="M7.8 15.4 14 5.5M13 15.4 9.6 9.9"/><path d="M18.6 3.2v4.6M16.3 5.5h4.6" class="th"/>'),
    reel: '<svg class="rico" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5.5" fill="#fff"/><path d="M9.6 7.6v8.8l7-4.4z" fill="#161618"/></svg>',
  };
  const frame = (k, extra = "") => '<div class="frame" style="--ar:' + PH[k][1] + '"><img src="' + PH[k][0] + '" alt="" decoding="async">' + extra + "</div>";

  /* ── timeline: everything a scene does on arrival can be finished with one tap ── */
  let running = [], pending = [], instant = false, intervals = [];
  function A(el, kf, opts) {
    if (!el) return null;
    const o = Object.assign({ fill: "both", easing: EXPO, duration: 800 }, opts);
    if (RM) { o.duration = Math.min(o.duration, 300); o.delay = Math.min(o.delay || 0, 200); }
    const a = el.animate(kf, o);
    running.push(a);
    if (instant && o.iterations !== Infinity) a.finish();
    return a;
  }
  function at(ms, fn) {
    if (instant) { fn(); return; }
    const item = { fn, done: false };
    item.id = setTimeout(() => { item.done = true; fn(); }, RM ? Math.min(ms, ms * 0.4) : ms);
    pending.push(item);
  }
  function every(ms, fn) { const id = setInterval(fn, ms); intervals.push(id); return id; }
  const finite = (a) => { try { return a.effect.getTiming().iterations !== Infinity; } catch (e) { return false; } };
  const busyRevealing = () => pending.some((p) => !p.done) || running.some((a) => a.playState === "running" && finite(a));
  function finishAll() {
    instant = true;
    let guard = 0;
    do {
      running.forEach((a) => { if (finite(a)) try { a.finish(); } catch (e) {} });
      const todo = pending.filter((p) => !p.done);
      if (!todo.length) break;
      todo.forEach((p) => { clearTimeout(p.id); p.done = true; p.fn(); });
    } while (guard++ < 50);
    instant = false;
  }
  function stopTimers() { pending.forEach((p) => clearTimeout(p.id)); pending = []; intervals.forEach(clearInterval); intervals = []; }

  /* ── small motion vocabulary ─────────────────────────────────────── */
  function split(el, chars) {
    const text = el.textContent;
    const parts = chars ? Array.from(text) : text.split(/(\s+)/);
    el.innerHTML = parts.map((p) => /^\s+$/.test(p) ? (p.includes("\n") ? "<br>" : " ") :
      '<span class="w"><span>' + (chars ? esc(p) : esc(p).replace(S.name, '<b class="nm">' + S.name + "</b>")) + "</span></span>").join("");
    return $$(".w > span", el);
  }
  function rise(el, delay = 0, stagger = 45, dur = 1000, chars = false) {
    if (!el) return delay;
    const spans = split(el, chars);
    el.style.opacity = 1;
    spans.forEach((s, i) => A(s, [{ transform: "translateY(110%)" }, { transform: "none" }], { duration: dur, delay: delay + i * stagger }));
    return delay + spans.length * stagger + dur;
  }
  function focus(el, delay = 0, dur = 1000, y = 10) {
    return A(el, [{ opacity: 0, transform: "translateY(" + y + "px)", filter: "blur(8px)" }, { opacity: 1, transform: "none", filter: "blur(0px)" }], { duration: dur, delay });
  }
  function fade(el, delay = 0, dur = 700) { return A(el, [{ opacity: 0 }, { opacity: 1 }], { duration: dur, delay, easing: "ease-out" }); }
  function pop(el, delay = 0, dur = 700) { return A(el, [{ opacity: 0, transform: "scale(.5)" }, { opacity: 1, transform: "none" }], { duration: dur, delay, easing: SPRING }); }
  // handwritten notes appear as if written, line by line
  function write(el, delay = 0) {
    if (!el) return delay;
    const lines = el.textContent.split("\n");
    el.innerHTML = lines.map((l) => '<span class="ln">' + esc(l) + "</span>").join("");
    el.style.opacity = 1;
    let tt = delay;
    $$(".ln", el).forEach((s) => {
      const d = Math.max(380, s.textContent.length * 28);
      A(s, [{ clipPath: "inset(-30% 100% -30% 0)" }, { clipPath: "inset(-30% -4% -30% 0)" }], { duration: d, delay: tt, easing: "linear" });
      tt += d + 110;
    });
    return tt;
  }
  // a loose hand-drawn loop around whatever holds this <svg class="ring">
  function ring(svg, dur = 750, px = 12, py = 10) {
    const host = svg.parentElement, path = $("path", svg);
    const W = host.offsetWidth + px * 2, H = host.offsetHeight + py * 2;
    Object.assign(svg.style, { left: -px + "px", top: -py + "px", width: W + "px", height: H + "px" });
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    const cx = W / 2, cy = H / 2, rx = W / 2 - 3, ry = H / 2 - 3;
    const pts = [], n = 64, tilt = rand(-0.06, 0.06);
    for (let i = 0; i <= n; i++) {
      const a = -0.5 + (i / n) * (Math.PI * 2 + 0.75);
      const c = Math.cos(a), s = Math.sin(a);
      const k = 1 + 0.03 * Math.sin(i * 0.7) - (i / n) * 0.05;
      const x = cx + Math.sign(c) * Math.pow(Math.abs(c), 0.62) * rx * k;
      const y = cy + Math.sign(s) * Math.pow(Math.abs(s), 0.62) * ry * k + tilt * (x - cx);
      pts.push(x.toFixed(1) + "," + y.toFixed(1));
    }
    path.setAttribute("d", "M" + pts.join("L"));
    const len = path.getTotalLength();
    path.style.strokeDasharray = len;
    A(path, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: dur, easing: "cubic-bezier(.5,0,.3,1)" });
  }

  /* ── the switch: one plain ON/OFF toggle, cartoon style ──────────── */
  function lever(on) {
    const m = (pts) => on ? pts.replace(/(\d+),(\d+)/g, (_, x, y) => x + "," + (312 - y)) : pts;
    const sh = on ? "103,134 159,134 197,82 197,64 141,64 103,116" : "103,190 159,190 197,242 197,260 141,260 103,208";
    return '<polygon class="sh" points="' + sh + '"/>' +
      '<polygon class="side" points="' + m("112,184 150,236 150,254 112,202") + '"/>' +
      '<polygon class="end" points="' + m("150,236 206,236 206,254 150,254") + '"/>' +
      '<polygon class="top" points="' + m("112,184 168,184 206,236 150,236") + '"/>' +
      '<path class="gl" d="' + (on ? "M124 120 L148 88" : "M124 192 L148 224") + '"/>';
  }
  function toggle(label) {
    const screw = (x, y, r) => '<g transform="translate(' + x + " " + y + ") rotate(" + r + ')"><circle class="scr" r="7.5"/><path class="slot" d="M-4.5 0 H4.5"/></g>';
    return '<button class="tgl" aria-label="' + esc(label) + '" aria-pressed="false"><svg viewBox="0 0 260 330" aria-hidden="true">' +
      '<rect class="pl3" x="30" y="24" width="192" height="288" rx="12"/>' +
      '<rect class="pl2" x="37" y="18" width="192" height="288" rx="12"/>' +
      '<rect class="pl1" x="44" y="12" width="192" height="288" rx="12"/>' +
      screw(66, 34, 35) + screw(214, 34, -20) + screw(66, 278, 70) + screw(214, 278, 10) +
      '<text class="lbl" x="140" y="84">ON</text><text class="lbl" x="140" y="266">OFF</text>' +
      '<g class="lv lv-off">' + lever(false) + "</g>" +
      '<g class="lv lv-on">' + lever(true) + "</g>" +
      '<rect class="pivot" x="112" y="128" width="56" height="56" rx="3"/>' +
      "</svg></button>";
  }
  function flip(tg) {
    tg.classList.add("is-on");
    tg.setAttribute("aria-pressed", "true");
    const off = $(".lv-off", tg), on = $(".lv-on", tg);
    off.animate([{ transform: "scaleY(1)" }, { transform: "scaleY(0)" }], { duration: RM ? 1 : 90, easing: "ease-in", fill: "forwards" });
    on.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1.14)", offset: 0.65 }, { transform: "scaleY(1)" }], { duration: RM ? 1 : 300, delay: RM ? 0 : 90, easing: "ease-out", fill: "both" });
    if (!RM) $("svg", tg).animate([{ transform: "none" }, { transform: "scale(.965)" }, { transform: "none" }], { duration: 260 });
  }
  function nudgeLever(tg) {
    if (!tg || tg.classList.contains("is-on") || RM) return;
    $(".lv-off", tg).animate([{ transform: "none" }, { transform: "scaleY(.86)" }, { transform: "scaleY(1.05)" }, { transform: "none" }], { duration: 520, easing: "ease-in-out" });
  }

  /* ── scenes ──────────────────────────────────────────────────────── */
  const tm = (min, mine) => '<small class="tm">11:' + String(min).padStart(2, "0") + " pm" + (mine ? ' <b class="ticks">✓✓</b>' : "") + "</small>";
  function steps(digits) {
    const out = [];
    let n = Array.from(digits).reduce((s, d) => s + +d, 0);
    out.push(n);
    while (n > 9) { n = Array.from(String(n)).reduce((s, d) => s + +d, 0); out.push(n); }
    return out;
  }
  function ncard(p, cls) {
    const st2 = steps(p.digits), fin = st2[st2.length - 1];
    let eq = "<em>=</em>";
    for (let k = 1; k < st2.length; k++) eq += " <b>" + st2[k - 1] + "</b> <em>→</em> " + Array.from(String(st2[k - 1])).join(" <em>+</em> ") + " <em>=</em>";
    return '<div class="ncard ' + cls + '">' +
      '<div class="nhead"><b>' + esc(p.who) + "</b><span>" + esc(p.date) + " → " + p.digits.slice(0, 2) + "." + p.digits.slice(2) + "</span></div>" +
      '<div class="row1">' + Array.from(p.digits).map((d) => "<i>" + d + "</i>").join("<em>+</em>") + "</div>" +
      '<div class="row2"><span class="eq2">' + eq + '</span><span class="num">' + fin + "</span></div>" +
      '<p class="mean"><b>' + fin + "</b> · " + esc(p.meaning) + "</p>" +
      '<p class="pen pw">' + esc(p.pen) + "</p></div>";
  }

  const SCENES = [
    { id: "switch", bg: "dark", ceiling: true, build: () =>
      '<div class="stage">' +
        '<h1 class="serif hello">' + esc(S.switch.hello) + "</h1>" +
        '<p class="ask">' + esc(S.switch.ask) + "</p>" +
        '<div class="tgl-wrap">' + toggle("light switch") + "</div>" +
        '<svg class="arrow" aria-hidden="true"><path class="a1"/><path class="a2"/></svg>' +
      "</div>" },

    { id: "hi", bg: "warm", ceiling: true, build: () =>
      '<div class="stage">' +
        '<h1 class="serif big">' + esc(S.hi.big) + "</h1>" +
        '<p class="line">' + esc(S.hi.line) + "</p>" +
        '<p class="pen pw">' + esc(S.hi.pen) + "</p></div>" },

    { id: "dictionary", bg: "paper", build: () => {
      const d = S.dictionary;
      return '<div class="stage"><div class="dict">' +
        '<p class="kicker">' + t(d.kicker) + "</p>" +
        '<h2 class="bn word">' + esc(d.word) + "</h2>" +
        '<p class="pron"><span class="serif">' + esc(d.latin) + '</span><span class="mono">' + esc(d.pos) + "</span></p>" +
        '<ol class="senses">' + d.senses.map((s, i) => "<li><span" + (i === 1 ? ' class="mark"' : "") + ">" + esc(s) + "</span></li>").join("") + "</ol>" +
        '<div class="sig"><p class="pen pw">' + esc(d.pen) + '</p><div class="grade"><span>' + esc(d.grade) + '</span><svg class="ring"><path/></svg></div></div>' +
        "</div></div>"; } },

    { id: "poster", bg: "cinema", build: () => {
      const p = S.poster;
      return '<div class="beams"><i></i><i></i></div><div class="stage"><div class="poster">' +
        '<div class="p-photo">' + frame("shades", '<button class="shades" aria-label="look closer"></button>') + "</div>" +
        '<div class="p-text">' +
          '<h2 class="p-title">' + esc(p.title) + "</h2>" +
          '<p class="tagline"><span class="tx">' + esc(p.tagline) + '</span><span class="pen pw">' + esc(p.taglinePen) + "</span></p>" +
          '<i class="rule"></i>' +
          '<p class="reaction">' + esc(p.reaction) + "</p>" +
        "</div>" +
        '<i class="shine"></i><p class="secret">' + esc(p.secret) + "</p>" +
        "</div></div>"; } },

    { id: "ammu", bg: "chat", build: () =>
      '<div class="stage"><p class="kicker">' + esc(S.ammu.kicker) + "</p>" +
        '<div class="phone wa"><header><span class="avatar">' + esc(S.ammu.contact[0]) + "</span><div><b>" + esc(S.ammu.contact) + '</b><small class="status">online</small></div></header>' +
        '<div class="thread"></div></div></div>' },

    { id: "hair", bg: "sunset", build: () =>
      '<div class="stage">' +
        '<div class="h-top"><p class="kicker">' + esc(S.hair.kicker) + '</p><h2 class="serif title">' + esc(S.hair.title) + "</h2></div>" +
        '<div class="hair-photo">' + frame("sunset") + "</div>" +
        '<div class="measure"><div class="strip"></div><div class="case"><span class="cm">0 cm</span></div></div>' +
        '<div class="h-bot"><p class="err">' + esc(S.hair.error) + '</p><p class="pen pw">' + esc(S.hair.pen) + "</p></div></div>" },

    { id: "roll", bg: "film", build: () =>
      '<div class="stage"><p class="kicker">' + esc(S.roll.label) + '</p><div class="roll"><div class="film">' +
        ["field", "smile", "water"].map((k) => '<figure class="cell">' + frame(k) + '<svg class="ring"><path/></svg></figure>').join("") +
        "</div>" + S.roll.notes.map((n) => '<div class="note-cell"><p class="pen">' + esc(n) + "</p></div>").join("") +
        "</div></div>" },

    { id: "serious", bg: "mono", build: () => {
      const s = S.serious;
      return '<div class="stage"><div class="serious-top"><p class="serif stitle">' + esc(s.kicker) + "</p>" +
          '<div class="timer"><svg viewBox="0 0 48 48"><circle class="trk" cx="24" cy="24" r="21"/><circle class="prog" cx="24" cy="24" r="21"/></svg><span>20</span></div></div>' +
        '<div class="split"><div class="bw">' + frame("soft") + "</div>" +
          '<ol class="points">' + s.lines.map((l, i) => '<li><span class="dot"></span>' + (i < s.lines.length - 1 ? '<i class="link"></i>' : "") + "<p>" + esc(l) + "</p></li>").join("") + "</ol></div>" +
        '<p class="pen overtime pw">' + esc(s.overtime) + "</p></div>"; } },

    { id: "insta", bg: "insta", build: () => {
      const g = S.insta;
      return '<div class="stage"><p class="kicker">' + esc(g.kicker) + "</p>" +
        '<div class="phone igd"><header>' + IC.back + '<img class="hav" src="' + AV + '" alt="">' +
          '<div class="who"><b>' + esc(g.name) + "</b><small>" + esc(g.handle) + "</small></div>" +
          '<span class="hic">' + IC.vibe + IC.video + IC.flag + "</span></header>" +
        '<div class="thread"><div class="flow"></div></div>' +
        '<div class="composer"><span class="cam">' + IC.cam + '</span><span class="ph">' + esc(g.placeholder) + '</span><span class="cic">' + IC.mic + IC.gal + IC.stk + IC.plus + "</span></div>" +
        "</div></div>"; } },

    { id: "verdict", bg: "verdict", build: () => {
      const v = S.verdict, last = v.items.length - 1;
      return '<div class="stage"><p class="kicker2">' + esc(v.kicker) + "</p>" +
        '<div class="test"><div class="test-head"><b>' + esc(v.title) + "</b><span>" + esc(v.candidate) + "</span></div><ul>" +
        v.items.map((it, i) => i < last
          ? '<li><span class="box"></span><span class="it">' + esc(it) + '<i class="strike"></i></span></li>'
          : '<li class="keep"><span class="box"><svg class="check" viewBox="0 0 24 24"><path pathLength="1" d="M4 13 L10 19 L21 4"/></svg></span><span class="it"><span class="hl">' + esc(it) + "</span></span></li>").join("") +
        '</ul><div class="stamp">' + esc(v.stamp) + "</div></div>" +
        '<p class="after">' + esc(v.after) + "</p></div>"; } },

    { id: "numbers", bg: "lab", build: () => {
      const n = S.numbers;
      return '<div class="stage"><p class="kicker">' + esc(n.kicker) + "</p>" +
        '<p class="intro">' + esc(n.intro) + "</p>" + ncard(n.her, "her") + ncard(n.me, "me") + "</div>"; } },

    { id: "match", bg: "match", build: () => {
      const m = S.match, a = steps(S.numbers.her.digits).pop(), b = steps(S.numbers.me.digits).pop();
      return '<div class="stage"><p class="kicker2">' + esc(m.kicker) + "</p>" +
        '<div class="orbs"><span class="orb oa">' + a + '</span><span class="orb ob">' + b + "</span></div>" +
        '<p class="explain">' + esc(m.explain) + "</p>" +
        '<div class="meter"><svg viewBox="0 0 200 200"><defs><linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF6FA5"/><stop offset="1" stop-color="#8C6CFF"/></linearGradient></defs>' +
          '<circle class="trk" cx="100" cy="100" r="84"/><circle class="val" cx="100" cy="100" r="84"/><circle class="gap" cx="100" cy="100" r="84"/></svg>' +
          '<div class="mv"><span class="pv"><b class="pct">0</b><em>%</em></span><small>' + esc(m.label) + "</small></div></div>" +
        '<p class="rest">' + esc(m.rest) + "</p>" +
        '<p class="fine">' + esc(m.fine) + "</p></div>"; } },

    { id: "confession", bg: "night", sky: 0.5, build: () => {
      const c = S.confession;
      return '<div class="stage">' + c.lines.map((l) => '<p class="soft">' + esc(l) + "</p>").join("") +
        '<h2 class="serif big">' + esc(c.big) + "</h2>" +
        '<p class="after">' + esc(c.after) + "</p></div>"; } },

    { id: "finale", bg: "night", sky: 0.5, land: true, build: () => {
      const f = S.finale;
      return '<div class="stage"><div class="ask-block">' +
          '<h2 class="serif lead">' + esc(f.lead) + "</h2>" +
          '<div class="tgl-wrap">' + toggle("star switch") + "</div></div></div>" +
        '<div class="after-block" hidden>' +
          '<div class="big-star"><i class="rays"></i><svg viewBox="-60 -60 120 120"><defs><radialGradient id="sg"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#E4ECFF"/><stop offset="1" stop-color="#8DB4FF"/></radialGradient></defs>' +
            '<path class="s2" fill="url(#sg)" d="M0 -34 C 3 -6 6 -3 34 0 C 6 3 3 6 0 34 C -3 6 -6 3 -34 0 C -6 -3 -3 -6 0 -34 Z" transform="rotate(45)"/>' +
            '<path fill="url(#sg)" d="M0 -58 C 6 -14 14 -6 58 0 C 14 6 6 14 0 58 C -6 14 -14 6 -58 0 C -14 -6 -6 -14 0 -58 Z"/></svg></div>' +
          '<p class="song-bn">' + esc(f.song) + "</p>" +
          '<p class="song-en">' + esc(f.songLatin) + "</p>" +
          '<p class="sign">' + esc(f.sign) + "</p>" +
          '<p class="star-hint">' + esc(f.hint) + "</p>" +
          '<button class="again">' + esc(f.again) + "</button></div>"; } },
  ];
  const N = SCENES.length;

  /* ── colours: each scene has its own soft, slowly moving light ──── */
  const PAL = {
    dark:    { base: "#0A0A0F", b: ["#1C1733", "#0C1A2D", "#26140F", "#15132A"] },
    warm:    { base: "#F8EADB", b: ["#FFCFA8", "#FFEFAA", "#FAC1D1", "#FFE0BC"] },
    paper:   { base: "#F6F0E7", b: ["#E3D5FB", "#FFEEA8", "#D2E8FF", "#FBD8E0"] },
    cinema:  { base: "#12080A", b: ["#5E0D1D", "#300B26", "#62300C", "#26090F"] },
    chat:    { base: "#F3EEE8", b: ["#C7EED8", "#FFD8C4", "#E2D6FF", "#FFEFBF"] },
    sunset:  { base: "#FCE2D1", b: ["#FFB98F", "#F79DB3", "#D4BAF2", "#FFDC98"] },
    film:    { base: "#141011", b: ["#47290F", "#2C1419", "#33260F", "#201A2A"] },
    mono:    { base: "#EEEDF3", b: ["#D5D8F6", "#F6DCE6", "#D7ECF1", "#F5EEDF"] },
    insta:   { base: "#FDEFF4", b: ["#FFC4D9", "#DDCAFF", "#FFD8B5", "#FFCACA"] },
    verdict: { base: "#FFF7E2", b: ["#FFE07E", "#FFCBAA", "#C6F0D0", "#FAD6EE"] },
    lab:     { base: "#EEF1FC", b: ["#CCDDFF", "#E2D0FF", "#C6F0E4", "#FFEDB8"] },
    match:   { base: "#FDEEF3", b: ["#FFC0D5", "#DACBFF", "#FFDCB8", "#CBE2FF"] },
    night:   { base: "#060A1A", b: ["#162764", "#371B5C", "#0A375E", "#10143C"] },
  };
  const hexRGB = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, k) => a + (b - a) * k;

  // big, blurry colour light that drifts (drawn tiny and stretched: smooth and cheap)
  const Aura = (function () {
    const cv = $("#aura"), g = cv.getContext("2d", { alpha: false });
    const SC = 7;
    let w = 0, h = 0, cur = null, tgt = null, settled = false;
    const ptr = { x: 0.5, y: 0.4, tx: 0.5, ty: 0.4 };
    const B = [
      { x: 0.16, y: 0.14, ax: 0.17, ay: 0.11, sx: 0.23, sy: 0.17, p: 0.0, r: 0.78 },
      { x: 0.86, y: 0.3, ax: 0.13, ay: 0.16, sx: 0.19, sy: 0.25, p: 1.7, r: 0.7 },
      { x: 0.22, y: 0.86, ax: 0.19, ay: 0.1, sx: 0.16, sy: 0.21, p: 3.1, r: 0.74 },
      { x: 0.84, y: 0.82, ax: 0.15, ay: 0.12, sx: 0.27, sy: 0.15, p: 4.4, r: 0.66 },
    ];
    function size() { w = Math.max(8, Math.ceil(innerWidth / SC)); h = Math.max(8, Math.ceil(innerHeight / SC)); cv.width = w; cv.height = h; settled = false; }
    function set(p) {
      tgt = { base: hexRGB(p.base), b: p.b.map(hexRGB) };
      if (!cur) cur = JSON.parse(JSON.stringify(tgt));
      settled = false;
    }
    function draw(tt, dt) {
      if (!tgt) return;
      if (!w) size();
      const k = 1 - Math.exp(-dt / 420);
      let moving = false;
      const lerp = (c, d) => { for (let j = 0; j < 3; j++) { c[j] = mix(c[j], d[j], k); if (Math.abs(c[j] - d[j]) > 0.5) moving = true; } };
      lerp(cur.base, tgt.base);
      cur.b.forEach((c, i) => lerp(c, tgt.b[i]));
      if (RM && settled && !moving) return;
      settled = !moving;
      const s = RM ? 0 : tt / 1000, M = Math.max(w, h);
      g.fillStyle = "rgb(" + (cur.base[0] | 0) + "," + (cur.base[1] | 0) + "," + (cur.base[2] | 0) + ")";
      g.fillRect(0, 0, w, h);
      const blob = (x, y, r, c, a) => {
        const col = (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0);
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, "rgba(" + col + "," + a + ")");
        gr.addColorStop(0.5, "rgba(" + col + "," + a * 0.48 + ")");
        gr.addColorStop(1, "rgba(" + col + ",0)");
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
      };
      B.forEach((b, i) => blob((b.x + b.ax * Math.sin(s * b.sx + b.p)) * w, (b.y + b.ay * Math.cos(s * b.sy + b.p * 1.3)) * h,
        b.r * M * (1 + 0.08 * Math.sin(s * 0.3 + b.p)), cur.b[i], 0.95));
      // a soft light that follows her finger (or the mouse)
      const kp = 1 - Math.exp(-dt / 900);
      ptr.x = mix(ptr.x, ptr.tx, kp); ptr.y = mix(ptr.y, ptr.ty, kp);
      blob(ptr.x * w, ptr.y * h, 0.42 * M, cur.b[1], 0.55);
    }
    return { set, draw, size, point(x, y) { ptr.tx = x / innerWidth; ptr.ty = y / innerHeight; } };
  })();

  // the night sky: stars, and on the last page a Milky Way over dark hills
  const Field = (function () {
    const cv = $("#sky"), g = cv.getContext("2d");
    let w = 0, h = 0, dpr = 1;
    let stars = [], mine = [], bursts = [];
    let starA = 0, starT = 0, mwA = 0, mwT = 0, landA = 0, landT = 0;
    let bloomAt = -1, nextShoot = 0, shoot = null;
    let mwc = null, landc = null, landY = 0, dirty = true;
    const cache = {};
    function glow(col) {
      if (cache[col]) return cache[col];
      const c = document.createElement("canvas"); c.width = c.height = 64;
      const x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      const [r, gg, b] = hexRGB(col), rgb = r + "," + gg + "," + b;
      gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.14, "rgba(" + rgb + ",.95)"); gr.addColorStop(0.4, "rgba(" + rgb + ",.28)"); gr.addColorStop(1, "rgba(" + rgb + ",0)");
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
      return (cache[col] = c);
    }
    function flare(col) {
      const key = col + "f";
      if (cache[key]) return cache[key];
      const c = document.createElement("canvas"); c.width = c.height = 128;
      const x = c.getContext("2d");
      x.drawImage(glow(col), 24, 24, 80, 80);
      x.globalCompositeOperation = "lighter";
      [true, false].forEach((hz) => {
        const gr = hz ? x.createLinearGradient(0, 0, 128, 0) : x.createLinearGradient(0, 0, 0, 128);
        gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,.95)"); gr.addColorStop(1, "rgba(255,255,255,0)");
        x.fillStyle = gr;
        if (hz) x.fillRect(0, 62.5, 128, 3); else x.fillRect(62.5, 0, 3, 128);
      });
      return (cache[key] = c);
    }
    const STARC = ["#DCE7FF", "#DCE7FF", "#FFFFFF", "#FFFFFF", "#9FC3FF", "#9FC3FF", "#FFD6EA", "#FFE6B0"];
    const MINEC = ["#BFD5FF", "#FFFFFF", "#FFD6EA", "#FFE6B0", "#9FC3FF"];
    const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.22;

    // painted once per screen size: the Milky Way band, and the hills with the horizon glow
    function paint() {
      dirty = false;
      const q = dpr, W = Math.round(w * q), H = Math.round(h * q);
      mwc = mwc || document.createElement("canvas");
      mwc.width = W; mwc.height = H;
      const m = mwc.getContext("2d");
      m.setTransform(q, 0, 0, q, 0, 0);
      const D = Math.hypot(w, h), sig = Math.max(70, D * 0.085);
      const ang = -Math.atan2(h * 0.95, w * 1.1), ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
      const cx = w * 0.5, cy = h * 0.46;
      const P = (t, o) => [cx + ux * t + nx * o, cy + uy * t + ny * o];
      const blob = (x, y, r, rgb, a, sx = 1) => {
        m.save(); m.translate(x, y); m.rotate(ang); m.scale(sx, 1);
        const gr = m.createRadialGradient(0, 0, 0, 0, 0, r);
        gr.addColorStop(0, "rgba(" + rgb + "," + a + ")"); gr.addColorStop(0.45, "rgba(" + rgb + "," + a * 0.45 + ")"); gr.addColorStop(1, "rgba(" + rgb + ",0)");
        m.fillStyle = gr; m.fillRect(-r, -r, r * 2, r * 2); m.restore();
      };
      m.globalCompositeOperation = "lighter";
      // soft glow along the band, blue and violet with a little pink
      const COLS = ["120,150,255", "150,120,255", "100,170,255", "255,140,205", "170,140,255"];
      for (let i = 0; i < 46; i++) {
        const t = (i / 45 - 0.5) * D * 1.25, [x, y] = P(t, gauss() * sig * 0.35);
        blob(x, y, sig * rand(1.1, 2), COLS[i % COLS.length], rand(0.05, 0.085), rand(1.4, 2.4));
      }
      // the brighter heart of the galaxy, low on one side
      const [bx, by] = P(-D * 0.2, sig * 0.1);
      blob(bx, by, sig * 2.6, "255,205,225", 0.12, 2.2);
      blob(bx, by, sig * 1.3, "255,232,240", 0.1, 1.8);
      // thousands of faint stars packed into the band
      const n = Math.round(Math.min(9000, (w * h) / 85));
      for (let i = 0; i < n; i++) {
        const t = (Math.random() - 0.5) * D * 1.3, o = gauss() * sig * (0.55 + 0.25 * Math.random());
        const [x, y] = P(t, o);
        if (x < -2 || y < -2 || x > w + 2 || y > h + 2) continue;
        const core = Math.exp(-((o / sig) ** 2));
        m.globalAlpha = rand(0.18, 0.75) * (0.45 + 0.55 * core);
        m.fillStyle = Math.random() < 0.8 ? "#E8EEFF" : Math.random() < 0.5 ? "#FFE2EE" : "#BFD3FF";
        const r = Math.random() < 0.94 ? rand(0.3, 0.7) : rand(0.7, 1.15);
        m.fillRect(x - r, y - r, r * 2, r * 2);
      }
      m.globalAlpha = 1;
      // dark dust lanes split the band, the way the real one looks
      m.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 30; i++) {
        const t = (i / 29 - 0.5) * D * 1.1, wob = Math.sin(i * 0.7) * sig * 0.22 + sig * 0.12;
        const [x, y] = P(t, wob + gauss() * sig * 0.08);
        blob(x, y, sig * rand(0.32, 0.6), "0,0,0", rand(0.35, 0.6), rand(2, 3.2));
      }
      m.globalCompositeOperation = "source-over";

      // hills: two dark ridges, a soft glow behind them, a few small pines
      landY = Math.round(h * 0.5);
      const LH = h - landY;
      landc = landc || document.createElement("canvas");
      landc.width = W; landc.height = Math.round(LH * q);
      const l = landc.getContext("2d");
      l.setTransform(q, 0, 0, q, 0, 0);
      const port = h > w, base = port ? h * 0.875 : h * 0.9;
      const amp = Math.min(h * 0.035, 34), top = base - amp * 2.6 - landY;
      // a soft pink-violet glow that sits on the ridge line and fades up into the sky
      const hz = l.createLinearGradient(0, top + amp * 1.6, 0, 0);
      hz.addColorStop(0, "rgba(255,150,200,.34)"); hz.addColorStop(0.18, "rgba(205,140,255,.2)"); hz.addColorStop(0.5, "rgba(120,130,255,.06)"); hz.addColorStop(1, "rgba(90,110,255,0)");
      l.fillStyle = hz; l.fillRect(0, 0, w, LH);
      const ridge = (y0, amp, f, ph, col) => {
        const pts = [];
        l.beginPath(); l.moveTo(0, LH);
        for (let x = 0; x <= w + 8; x += 6) {
          const y = y0 - landY + amp * (Math.sin(x * f + ph) * 0.6 + Math.sin(x * f * 2.3 + ph * 1.7) * 0.28 + Math.sin(x * f * 5.1 + ph * 0.3) * 0.12);
          pts.push([x, y]); l.lineTo(x, y);
        }
        l.lineTo(w + 8, LH); l.closePath(); l.fillStyle = col; l.fill();
        return pts;
      };
      ridge(base - amp * 1.4, amp * 1.15, 2.6 / Math.max(w, 400), 1.3, "#141B46");
      const front = ridge(base + amp * 0.5, amp, 3.7 / Math.max(w, 400), 4.1, "#060818");
      // pines along the near ridge, in one small group
      const gx = w * (port ? 0.78 : 0.8), k = Math.min(1, w / 500) * 0.4 + 0.6;
      l.fillStyle = "#060818";
      [[-34, 0.55], [-21, 0.8], [-9, 1], [3, 0.72], [14, 0.9], [27, 0.6], [44, 0.45]].forEach(([dx, s]) => {
        const x = gx + dx * k, p = front[Math.max(0, Math.min(front.length - 1, Math.round(x / 6)))], th = 30 * s * k, tw = th * 0.36;
        const y = p[1] + 2;
        l.beginPath(); l.moveTo(x, y - th);
        for (let j = 1; j <= 4; j++) { const yy = y - th + (th * j) / 4.3, ww = (tw * j) / 4; l.lineTo(x + ww, yy); l.lineTo(x + ww * 0.45, yy - th * 0.03); }
        l.lineTo(x + tw * 0.12, y); l.lineTo(x - tw * 0.12, y);
        for (let j = 4; j >= 1; j--) { const yy = y - th + (th * j) / 4.3, ww = (tw * j) / 4; l.lineTo(x - ww * 0.45, yy - th * 0.03); l.lineTo(x - ww, yy); }
        l.closePath(); l.fill();
      });
    }

    function size() {
      const nw = innerWidth, nh = innerHeight;
      const regen = !w || Math.abs(nw - w) > 80 || Math.abs(nh - h) > 160;
      dpr = Math.min(2, devicePixelRatio || 1);
      w = nw; h = nh;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!regen) return;
      dirty = true;
      const area = w * h;
      stars = Array.from({ length: Math.round(Math.min(380, area / 2300)) }, () => {
        const q = Math.random();
        return { x: Math.random() * w, y: Math.random() * h, r: q < 0.66 ? rand(0.45, 1.2) : q < 0.9 ? rand(1.2, 2) : rand(2, 3.4),
          a: rand(0.45, 1), tw: rand(0.5, 2), ph: rand(0, 6.28), d: rand(0, 2400), c: STARC[(Math.random() * STARC.length) | 0] };
      });
    }
    function draw(tt, dt) {
      if (!w) size();
      const e = 1 - Math.exp(-dt / 600);
      starA += (starT - starA) * e;
      mwA += (mwT - mwA) * (1 - Math.exp(-dt / (mwT > mwA ? 1400 : 500)));
      landA += (landT - landA) * (1 - Math.exp(-dt / 700));
      g.clearRect(0, 0, w, h);
      if (starA <= 0.01 && mwA <= 0.01 && landA <= 0.01) return;
      if ((mwA > 0.01 || landA > 0.01) && dirty) paint();
      const sec = tt / 1000, dts = RM ? 0 : dt / 1000;
      if (mwA > 0.01) {
        g.globalAlpha = Math.min(1, mwA) * (RM ? 1 : 0.93 + 0.07 * Math.sin(sec * 0.35));
        g.drawImage(mwc, 0, 0, w, h);
      }
      const bloomed = bloomAt >= 0;
      if (starA > 0.01) {
        for (const s of stars) {
          if (bloomed && !RM) { s.x -= dts * s.r * 2.4; if (s.x < -6) s.x = w + 6; }
          const k = bloomed ? 0.45 + 0.55 * Math.min(1, Math.max(0, (tt - bloomAt - s.d) / 900)) : 0.45;
          const a = starA * s.a * k * (RM ? 0.9 : 0.6 + 0.4 * Math.sin(sec * s.tw + s.ph));
          if (a <= 0.01) continue;
          if (s.r >= 2) { g.globalAlpha = a; const R = s.r * 7.5; g.drawImage(flare(s.c), s.x - R, s.y - R, R * 2, R * 2); }
          else if (s.r > 1.15) { g.globalAlpha = a * 0.65; const R = s.r * 6.5; g.drawImage(glow(s.c), s.x - R, s.y - R, R * 2, R * 2); }
          g.globalAlpha = a; g.fillStyle = s.c;
          g.beginPath(); g.arc(s.x, s.y, s.r * 0.8, 0, 6.283); g.fill();
        }
        // now and then, a shooting star
        if (bloomed && !RM) {
          if (!shoot && tt > nextShoot) shoot = { x: rand(w * 0.25, w * 1.05), y: rand(-10, h * 0.4), t: tt, L: rand(140, 220) };
          if (shoot) {
            const k = (tt - shoot.t) / 950;
            if (k >= 1) { shoot = null; nextShoot = tt + rand(2200, 5500); }
            else {
              const x = shoot.x - k * 340, y = shoot.y + k * 180, ux = 0.884, uy = -0.468;
              const gr = g.createLinearGradient(x, y, x + ux * shoot.L, y + uy * shoot.L);
              gr.addColorStop(0, "rgba(230,238,255," + (1 - k) + ")"); gr.addColorStop(1, "rgba(230,238,255,0)");
              g.globalAlpha = 1; g.strokeStyle = gr; g.lineWidth = 2;
              g.beginPath(); g.moveTo(x, y); g.lineTo(x + ux * shoot.L, y + uy * shoot.L); g.stroke();
              g.globalAlpha = 1 - k; g.drawImage(glow("#DCE7FF"), x - 9, y - 9, 18, 18);
            }
          }
        }
      }
      if (landA > 0.01) {
        g.globalAlpha = Math.min(1, landA);
        g.drawImage(landc, 0, landY, w, h - landY);
      }
      // her constellation, always on top
      g.lineWidth = 1.3;
      for (let i = 0; i < mine.length; i++) {
        const m = mine[i], age = Math.max(0, Math.min(1, (tt - m.t) / 600));
        if (i > 0) {
          const p = mine[i - 1];
          g.globalAlpha = 0.45 * age; g.strokeStyle = "#B9CFFF";
          g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + (m.x - p.x) * age, p.y + (m.y - p.y) * age); g.stroke();
        }
        const pulse = RM ? 1 : 1 + 0.14 * Math.sin(sec * 2 + i);
        const R = 46 * age * pulse;
        g.save(); g.translate(m.x, m.y); g.rotate(RM ? 0 : sec * 0.25 + i);
        g.globalAlpha = 1; g.drawImage(flare(m.c), -R, -R, R * 2, R * 2);
        g.restore();
        g.fillStyle = "#fff"; g.beginPath(); g.arc(m.x, m.y, 3 * age, 0, 6.283); g.fill();
      }
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i], k = (tt - b.t) / 900;
        if (k >= 1) { bursts.splice(i, 1); continue; }
        const ease = 1 - Math.pow(1 - k, 3);
        g.globalAlpha = (1 - k) * 0.7; g.strokeStyle = "#CFE0FF"; g.lineWidth = 1.6;
        g.beginPath(); g.arc(b.x, b.y, 6 + 74 * ease, 0, 6.283); g.stroke();
      }
      g.globalAlpha = 1;
    }
    return {
      size, draw,
      // op: how bright the stars are; land: hills + a faint Milky Way (the last page)
      stars(op, land) { starT = op; landT = land ? 1 : 0; mwT = land ? (bloomAt >= 0 ? 1 : 0.28) : 0; },
      bloom() { bloomAt = performance.now(); nextShoot = bloomAt + 2000; starT = 1; mwT = 1; },
      unbloom() { bloomAt = -1; mine = []; bursts = []; },
      add(x, y) {
        const now = performance.now();
        mine.push({ x, y, t: now, c: MINEC[(Math.random() * MINEC.length) | 0] });
        bursts.push({ x, y, t: now });
        if (mine.length > 28) mine.shift();
      },
    };
  })();

  let lastT = performance.now();
  function loop(tt) {
    const dt = Math.min(100, Math.max(0, tt - lastT));
    lastT = tt;
    Aura.draw(tt, dt);
    Field.draw(tt, dt);
    requestAnimationFrame(loop);
  }

  const deck = $("#deck");
  SCENES.forEach((sc) => {
    const el = document.createElement("section");
    el.className = "scene sc-" + sc.id;
    el.setAttribute("aria-label", sc.id);
    deck.appendChild(el);
    sc.el = el;
  });

  /* ── global state ───────────────────────────────────────────────── */
  let cur = 0, busy = false;
  const st = { lit: false, steady: false, finaleDone: false };

  /* ── what each scene does when it arrives ───────────────────────── */
  const enter = {
    switch(el) {
      rise($(".hello", el), 300, 75, 1100);
      focus($(".ask", el), 1000);
      const tg = $(".tgl", el);
      A($(".tgl-wrap", el), [{ opacity: 0, transform: "translateY(36px) scale(.9) rotate(-5deg)" }, { opacity: 1, transform: "none" }], { duration: 1100, delay: 1300, easing: SPRING });
      at(2400, () => drawArrow(el));
      tg.addEventListener("click", (e) => { e.stopPropagation(); lightsOn(el); });
      every(4200, () => { if (!st.lit) nudgeLever(tg); });
    },
    hi(el) {
      rise($(".big", el), 150, 80, 1200);
      focus($(".line", el), 900);
      at(1600, () => write($(".pen", el)));
    },
    dictionary(el) {
      fade($(".kicker", el), 0);
      A($(".word", el), [{ opacity: 0, transform: "translateY(30px)", filter: "blur(12px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], { duration: 1300, delay: 150 });
      focus($(".pron", el), 650);
      $$(".senses li", el).forEach((li, i) => focus(li, 1000 + i * 450));
      const mark = $(".mark", el);
      mark.style.background = "linear-gradient(#FFE45C, #FFE45C) no-repeat 0 85% / 0% 62%";
      mark.style.boxDecorationBreak = mark.style.webkitBoxDecorationBreak = "slice";
      A(mark, [{ backgroundSize: "0% 62%" }, { backgroundSize: "100% 62%" }], { duration: 1300, delay: 2200, easing: "cubic-bezier(.6,0,.4,1)" });
      at(3000, () => {
        const end = write($(".sig .pen", el));
        at(end + 150, () => {
          const gr = $(".grade", el);
          gr.style.opacity = 1;
          A($("span", gr), [{ opacity: 0, transform: "scale(2.2)" }, { opacity: 1, transform: "none" }], { duration: 360, easing: "cubic-bezier(.55,0,.75,.2)" });
          at(360, () => { Sound.thump(); ring($(".ring", gr), 650, 10, 8); });
        });
      });
    },
    poster(el) {
      const p = $(".poster", el);
      A(p, [{ opacity: 0, transform: "translateY(90px) rotateX(-30deg) scale(.9)" }, { opacity: 1, transform: "none" }], { duration: 1500, easing: "cubic-bezier(.2,.9,.25,1)" });
      A($(".frame img", el), [{ filter: "brightness(2.4) saturate(0) blur(6px)" }, { filter: "none" }], { duration: 1900, delay: 300, easing: "ease-out" });
      rise($(".p-title", el), 700, 80, 1100, true);
      focus($(".tagline .tx", el), 1400);
      at(2100, () => write($(".tagline .pen", el)));
      A($(".rule", el), [{ transform: "scaleX(0)" }, { transform: "none" }], { duration: 900, delay: 2700 });
      rise($(".reaction", el), 3000, 45, 900);
      if (!RM) A($(".shine", el), [{ transform: "translateX(-120%)", offset: 0 }, { transform: "translateX(120%)", offset: 0.3 }, { transform: "translateX(120%)", offset: 1 }], { duration: 5200, delay: 3600, iterations: Infinity, easing: "ease-in-out", fill: "none" });
      // the poster leans toward the pointer (laptop)
      el.onpointermove = (e) => {
        if (RM || e.pointerType !== "mouse") return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        p.style.transform = "rotateY(" + (x * 9) + "deg) rotateX(" + (-y * 7) + "deg)";
      };
      $(".shades", el).addEventListener("click", (e) => {
        e.stopPropagation();
        const s = $(".secret", el);
        Sound.chime(7);
        $(".shine", el).animate([{ transform: "translateX(-120%)" }, { transform: "translateX(120%)" }], { duration: 600, easing: "ease-in-out" });
        s.getAnimations().forEach((a) => a.cancel());
        s.animate([{ opacity: 0, transform: "translateY(10px) scale(.8) rotate(-4deg)" }, { opacity: 1, transform: "rotate(-2deg)", offset: 0.15 },
                   { opacity: 1, transform: "rotate(-2deg)", offset: 0.85 }, { opacity: 0, transform: "translateY(-6px) rotate(-2deg)" }],
                  { duration: 3200, easing: "ease-out" });
      });
    },
    ammu(el) {
      fade($(".kicker", el), 0);
      A($(".phone", el), [{ opacity: 0, transform: "translateY(40px) scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 1000, delay: 150 });
      chat(el, frame("garden") + tm(41, true), "photo", S.ammu.chat, 42);
    },
    hair(el) {
      fade($(".kicker", el), 0);
      rise($(".title", el), 150, 55, 1000);
      A($(".hair-photo", el), [{ opacity: 0, transform: "translateY(40px)" }, { opacity: 1, transform: "none" }], { duration: 1100, delay: 400 });
      const cs = $(".case", el), strip = $(".strip", el), cm = $(".cm", el);
      A(cs, [{ opacity: 0, transform: "scale(.4) rotate(-20deg)" }, { opacity: 1, transform: "none" }], { duration: 600, delay: 1300, easing: "cubic-bezier(.3,1.6,.5,1)" });
      let n = 0, counter = 0;
      at(1800, () => {
        A(strip, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 900, easing: "cubic-bezier(.3,.6,.3,1)" });
        if (!RM) A(strip, [{ backgroundPosition: "0 0, 0 0" }, { backgroundPosition: "-600px 0, -600px 0" }], { duration: 2300, delay: 700, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" });
        counter = every(45, () => {
          n += n < 60 ? 3 : n < 150 ? 4 : 2;
          cm.textContent = n + " cm";
          if (n % 8 === 0) Sound.tick(0.12, 3800);
          if (n >= 196) clearInterval(counter);
        });
      });
      at(4300, () => {
        clearInterval(counter);
        cm.textContent = "ERR";
        A(cs, [{ transform: "none" }, { transform: "rotate(-9deg)" }, { transform: "rotate(7deg)" }, { transform: "rotate(-4deg)" }, { transform: "none" }], { duration: 450, fill: "none" });
        A(strip, [{ transform: "scaleX(1)" }, { transform: "scaleX(.985)" }, { transform: "scaleX(1)" }], { duration: 300, fill: "none" });
        Sound.buzz(0.18, 0.09);
        A($(".err", el), [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 400 });
      });
      at(4900, () => write($(".h-bot .pen", el)));
    },
    roll(el) {
      fade($(".kicker", el), 0);
      A($(".film", el), [{ opacity: 0, transform: "translateY(60vh)" }, { opacity: 1, transform: "none" }], { duration: 1200, delay: 100, easing: "cubic-bezier(.2,.9,.2,1)" });
      $$(".cell img", el).forEach((im, i) => A(im, [{ filter: "brightness(3.2) contrast(.6)", opacity: 0.3 }, { filter: "brightness(1) contrast(1)", opacity: 1 }], { duration: 1200, delay: 700 + i * 220, easing: "ease-out" }));
      $$(".cell", el).forEach((cell, i) => {
        at(1700 + i * 1300, () => {
          ring($(".ring", cell), 750, 12, 10);
          write($$(".note-cell .pen", el)[i], 350);
          Sound.tick(0.08, 2200);
        });
      });
    },
    serious(el) {
      fade($(".serious-top", el), 0);
      A($(".bw", el), [{ opacity: 0, filter: "brightness(.1) blur(6px)", transform: "scale(.96)" }, { opacity: 1, filter: "none", transform: "none" }], { duration: 2400, delay: 200, easing: "ease-out" });
      $$(".points li", el).forEach((li, i) => {
        const T = 1200 + i * 1900;
        pop($(".dot", li), T, 700);
        at(T, () => { li.classList.add("on"); Sound.tick(0.12, 2400 + i * 400); });
        rise($("p", li), T + 150, 38, 900);
        const link = $(".link", li);
        if (link) A(link, [{ transform: "scaleY(0)" }, { transform: "none" }], { duration: 900, delay: T + 1000, easing: "cubic-bezier(.6,0,.3,1)" });
      });
      // the twenty seconds run on their own, so they never hold up a tap
      const C = 2 * Math.PI * 21, prog = $(".timer .prog", el), num = $(".timer span", el), timer = $(".timer", el);
      prog.style.strokeDasharray = C;
      prog.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: C }], { duration: 20000, easing: "linear", fill: "forwards" });
      let left = 20;
      const id = every(1000, () => {
        left--;
        num.textContent = Math.max(0, left);
        if (left <= 0) { clearInterval(id); timer.classList.add("done"); write($(".overtime", el)); }
      });
    },
    insta(el) {
      fade($(".kicker", el), 0);
      A($(".phone", el), [{ opacity: 0, transform: "translateY(40px) scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 1000, delay: 150 });
      inbox(el, S.insta);
    },
    verdict(el) {
      rise($(".kicker2", el), 0, 50, 900);
      const card = $(".test", el);
      A(card, [{ opacity: 0, transform: "translateY(40px) rotate(3deg)" }, { opacity: 1, transform: "none" }], { duration: 1000, delay: 300, easing: SPRING });
      const lis = $$(".test li", el);
      lis.forEach((li, i) => A(li, [{ opacity: 0, transform: "translateX(-14px)" }, { opacity: 1, transform: "none" }], { duration: 500, delay: 800 + i * 110 }));
      let T = 800 + lis.length * 110 + 700;
      lis.forEach((li) => {
        if (li.classList.contains("keep")) return;
        at(T, () => Sound.scratch());
        A($(".strike", li), [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 300, delay: T, easing: "cubic-bezier(.5,0,.2,1)" });
        A($(".it", li), [{ opacity: 1 }, { opacity: 0.42 }], { duration: 300, delay: T + 200 });
        T += 400;
      });
      T += 300;
      const keep = $(".keep", el);
      A($(".check path", keep), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 450, delay: T, easing: "ease-out" });
      const hl = $(".hl", keep);
      hl.style.background = "linear-gradient(#FFE45C, #FFE45C) no-repeat 0 85% / 0% 60%";
      A(hl, [{ backgroundSize: "0% 60%" }, { backgroundSize: "100% 60%" }], { duration: 800, delay: T + 250, easing: "cubic-bezier(.6,0,.4,1)" });
      at(T + 250, () => { keep.classList.add("on"); Sound.chime(4); });
      T += 1400;
      A($(".stamp", el), [{ opacity: 0, transform: "scale(2.6)" }, { opacity: 1, transform: "none" }], { duration: 360, delay: T, easing: "cubic-bezier(.55,0,.75,.2)" });
      at(T + 360, () => {
        Sound.thump();
        if (!RM) A(card, [{ transform: "none" }, { transform: "translate(-4px,3px)" }, { transform: "translate(3px,-2px)" }, { transform: "none" }], { duration: 240, fill: "none" });
      });
      rise($(".after", el), T + 1100, 70, 1100);
    },
    numbers(el) {
      fade($(".kicker", el), 0);
      focus($(".intro", el), 200, 1100);
      let T = 1500;
      $$(".ncard", el).forEach((card, ci) => {
        A(card, [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 800, delay: T });
        const tiles = $$(".row1 i", card);
        tiles.forEach((d, k) => { pop(d, T + 400 + k * 170, 520); at(T + 400 + k * 170, () => Sound.tick(0.1, 2600 + k * 350)); });
        $$(".row1 em", card).forEach((d, k) => fade(d, T + 480 + k * 170, 300));
        const t2 = T + 400 + tiles.length * 170 + 250;
        A($(".eq2", card), [{ opacity: 0, transform: "translateX(-10px)" }, { opacity: 1, transform: "none" }], { duration: 600, delay: t2 });
        const t3 = t2 + 750;
        pop($(".num", card), t3, 800);
        at(t3, () => Sound.chime(ci ? 2 : 7));
        focus($(".mean", card), t3 + 450, 900);
        at(t3 + 1000, () => write($(".pen", card)));
        T = t3 + 1900;
      });
    },
    match(el) {
      rise($(".kicker2", el), 0, 60, 900);
      A($(".oa", el), [{ opacity: 0, transform: "translateX(-110px) scale(.5)" }, { opacity: 1, transform: "none" }], { duration: 1300, delay: 400, easing: SPRING });
      A($(".ob", el), [{ opacity: 0, transform: "translateX(110px) scale(.5)" }, { opacity: 1, transform: "none" }], { duration: 1300, delay: 400, easing: SPRING });
      at(1250, () => { $(".orbs", el).classList.add("met"); Sound.chime(4); });
      focus($(".explain", el), 1500, 1100);
      A($(".meter", el), [{ opacity: 0, transform: "scale(.85)" }, { opacity: 1, transform: "none" }], { duration: 900, delay: 2700, easing: SPRING });
      const C = 2 * Math.PI * 84, pc = S.match.percent / 100;
      const val = $(".val", el), gap = $(".gap", el), pct = $(".pct", el);
      val.style.strokeDasharray = C;
      gap.style.strokeDasharray = (C * (1 - pc)) + " " + C;
      gap.style.strokeDashoffset = -C * pc;
      const ra = A(val, [{ strokeDashoffset: C }, { strokeDashoffset: C * (1 - pc) }], { duration: 2200, delay: 3100, easing: "cubic-bezier(.3,0,.2,1)" });
      const count = () => {
        if (!pct.isConnected) return;
        const done = ra.playState === "finished";
        pct.textContent = done ? S.match.percent : Math.round(S.match.percent * (ra.effect.getComputedTiming().progress || 0));
        if (!done) requestAnimationFrame(count);
      };
      requestAnimationFrame(count);
      at(5300, () => { $(".meter", el).classList.add("done"); Sound.chime(9); });
      focus($(".rest", el), 5600, 1000);
      fade($(".fine", el), 6500, 900);
    },
    confession(el) {
      $$(".soft", el).forEach((p, i) => focus(p, 500 + i * 1700, 1400));
      rise($(".big", el), 3900, 120, 1500);
      focus($(".after", el), 6300, 1600);
    },
    finale(el) {
      st.finaleDone = false;
      rise($(".lead", el), 200, 70, 1100);
      const tg = $(".tgl", el);
      A($(".tgl-wrap", el), [{ opacity: 0, transform: "translateY(30px) scale(.9) rotate(5deg)" }, { opacity: 1, transform: "none" }], { duration: 1100, delay: 700, easing: SPRING });
      tg.addEventListener("click", (e) => { e.stopPropagation(); starsOn(el); });
      $(".again", el).addEventListener("click", (e) => { e.stopPropagation(); go(1, -1); });
      every(4200, () => { if (!st.finaleDone) nudgeLever(tg); });
    },
  };

  /* two chat scenes share this: my first message, then replies with "typing…" */
  function chat(el, firstHTML, firstCls, msgs, min0) {
    const thread = $(".thread", el), status = $(".status", el);
    const bubble = (html, cls) => {
      const m = document.createElement("div");
      m.className = "msg " + cls;
      m.innerHTML = html;
      thread.appendChild(m);
      A(m, [{ opacity: 0, transform: "translateY(12px) scale(.9)" }, { opacity: 1, transform: "none" }], { duration: 460, easing: SPRING });
      return m;
    };
    at(800, () => { bubble(firstHTML, "me " + firstCls); Sound.pop(); });
    let T = 1800;
    msgs.forEach(([who, msg], i) => {
      if (who === "me") {
        T += 500;
        at(T, () => { bubble(esc(msg) + (min0 ? tm(min0 + i, true) : ""), "me"); Sound.pop(); });
        T += 800;
        return;
      }
      const typeFor = Math.min(2600, 800 + msg.length * 16);
      at(T, () => {
        status.textContent = "typing…"; status.classList.add("typing");
        bubble("<i></i><i></i><i></i>", "them typing").dataset.typing = "1";
      });
      T += typeFor;
      at(T, () => {
        $$("[data-typing]", thread).forEach((n) => n.remove());
        bubble(esc(msg) + (min0 ? tm(min0 + i, false) : ""), "them");
        Sound.pop();
        status.textContent = min0 ? "online" : " "; status.classList.remove("typing");
      });
      T += 550;
    });
  }

  /* page 9: her real Instagram inbox, replayed. New messages push the old ones up, like a real chat. */
  function inbox(el, g) {
    const flow = $(".flow", el);
    const thumb = (big) => '<div class="rthumb' + (big ? " big" : " mini") + '"><img src="' + REEL + '" alt="">' +
      '<p class="rcap">' + esc(g.reel) + "</p>" + (big ? '<span class="rplay"></span>' : "") + IC.reel + "</div>";
    let lastThem = null;
    // add (or swap in) a row and glide the thread up by exactly the height it gained
    const put = (html, cls, swap) => {
      const h0 = flow.offsetHeight;
      const row = document.createElement("div");
      row.className = "row " + cls;
      row.innerHTML = html;
      if (swap) swap.replaceWith(row); else flow.appendChild(row);
      const d = flow.offsetHeight - h0;
      if (d > 0) A(flow, [{ transform: "translateY(" + d + "px)" }, { transform: "none" }], { duration: 460, easing: EXPO, fill: "none" });
      A($(".col, .rthumb.big", row) || row, [{ opacity: 0, transform: "translateY(10px) scale(.92)" }, { opacity: 1, transform: "none" }], { duration: 480, easing: SPRING });
      return row;
    };
    // her rows: the avatar sits by the newest bubble of a run, like Instagram does it
    const them = (inner, extra, swap) => {
      if (lastThem && !swap && !lastThem.classList.contains("rx-row")) lastThem.classList.add("cont");
      const row = put('<img class="av" src="' + AV + '" alt=""><div class="col">' + inner + "</div>", "them " + extra, swap);
      lastThem = row;
      return row;
    };
    at(700, () => {
      const row = put('<div class="rbtns"><span>' + IC.send + "</span><span>" + IC.cut + "</span></div>" + thumb(true), "me");
      fade($(".rbtns", row), 350);
      Sound.pop();
    });
    let T = 1900;
    g.replies.forEach((m, i) => {
      let typing;
      at(T, () => { typing = them('<div class="bwrap"><div class="bub typing"><i></i><i></i><i></i></div></div>', ""); });
      T += Math.min(2200, 900 + m.text.length * 12);
      at(T, () => {
        const head = i === 0 ? '<div class="rep"><small>' + esc(g.replied) + '</small><div class="quote">' + thumb(false) + "</div></div>" : "";
        const row = them(head + '<div class="bwrap"><div class="bub">' + esc(m.text) + "</div>" + (m.react ? '<span class="rx">' + m.react + "</span>" : "") + "</div>",
          m.react ? "rx-row" : "", typing);
        Sound.pop();
        if (m.react) at(750, () => {
          A($(".rx", row), [{ opacity: 0, transform: "scale(0)" }, { opacity: 1, transform: "scale(1.25)", offset: 0.6 }, { opacity: 1, transform: "none" }], { duration: 520, easing: "ease-out" });
          Sound.tick(0.12, 2600);
        });
      });
      T += m.react ? 1900 : 1100;
    });
  }

  /* ── start: the arrow, the light switch, the bulb ────────────────── */
  function drawArrow(el, still) {
    const stage = $(".stage", el), svg = $(".arrow", el), ask = $(".ask", el), tgs = $(".tgl svg", el);
    if (!svg || !ask || !tgs || st.lit) return;
    const sr = stage.getBoundingClientRect();
    const rg = document.createRange();
    rg.selectNodeContents(ask);
    const rs = rg.getClientRects(), L = rs[rs.length - 1];
    const tr = tgs.getBoundingClientRect(), k = tr.width / 260;
    const sx = L.right + 8 - sr.left, sy = L.top + L.height * 0.62 - sr.top;
    const exA = tr.left + 240 * k + 12, ex = exA - sr.left, ey = tr.top + 150 * k - sr.top;
    const room = Math.max(22, Math.min(78, innerWidth - exA - 16));
    const c1x = Math.max(sx + 30, ex + room * 0.7), c1y = sy + 6, c2x = ex + room, c2y = ey - 24;
    Object.assign(svg.style, { width: sr.width + "px", height: sr.height + "px" });
    svg.setAttribute("viewBox", "0 0 " + sr.width + " " + sr.height);
    const a1 = $(".a1", svg), a2 = $(".a2", svg);
    a1.setAttribute("d", "M" + sx.toFixed(1) + " " + sy.toFixed(1) + " C" + c1x.toFixed(1) + " " + c1y.toFixed(1) + " " + c2x.toFixed(1) + " " + c2y.toFixed(1) + " " + ex.toFixed(1) + " " + ey.toFixed(1));
    const ang = Math.atan2(ey - c2y, ex - c2x), hl = 13;
    const p1 = [ex - hl * Math.cos(ang - 0.5), ey - hl * Math.sin(ang - 0.5)], p2 = [ex - hl * Math.cos(ang + 0.5), ey - hl * Math.sin(ang + 0.5)];
    a2.setAttribute("d", "M" + p1[0].toFixed(1) + " " + p1[1].toFixed(1) + " L" + ex.toFixed(1) + " " + ey.toFixed(1) + " L" + p2[0].toFixed(1) + " " + p2[1].toFixed(1));
    svg.style.opacity = 1;
    if (still) { a1.style.strokeDasharray = a2.style.strokeDasharray = "none"; return; }
    const l1 = a1.getTotalLength(), l2 = a2.getTotalLength();
    a1.style.strokeDasharray = l1; a2.style.strokeDasharray = l2;
    A(a1, [{ strokeDashoffset: l1 }, { strokeDashoffset: 0 }], { duration: 750, easing: "cubic-bezier(.5,0,.3,1)" });
    A(a2, [{ strokeDashoffset: l2 }, { strokeDashoffset: 0 }], { duration: 220, delay: 720, easing: "ease-out" });
  }
  function swingBulb(k = 1) {
    if (RM) return;
    const b = $("#ceiling .swing");
    b.getAnimations().forEach((a) => a.cancel());
    const a = 10 * k;
    b.animate([0, a, -a * 0.7, a * 0.45, -a * 0.25, a * 0.1, 0].map((d) => ({ transform: "rotate(" + d + "deg)" })), { duration: 2600 * Math.sqrt(k), easing: "ease-in-out" });
  }
  $(".bulb-hit").addEventListener("click", (e) => { e.stopPropagation(); swingBulb(1.4); Sound.unlock(); Sound.tick(0.14, 1700); });

  function lightsOn(el) {
    if (st.lit) return;
    st.lit = true;
    Sound.unlock();
    Sound.click();
    flip($(".tgl", el));
    Sound.startSong();
    const arrow = $(".arrow", el);
    if (arrow) arrow.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
    const wash = $("#wash");
    const lit = () => { st.steady = true; document.body.classList.add("lit"); setBg("warm"); swingBulb(1); };
    if (RM) {
      lit();
      wash.animate([{ opacity: 0.5 }, { opacity: 0 }], { duration: 600 });
    } else {
      // a real bulb on a tired wire: tik… tik… on. (two soft flickers, well under 3 flashes a second)
      const flash = (tt, peak, len) => setTimeout(() => {
        wash.animate([{ opacity: 0 }, { opacity: peak }, { opacity: 0 }], { duration: len, easing: "linear" });
        document.body.classList.add("lit");
        setTimeout(() => !st.steady && document.body.classList.remove("lit"), len * 0.7);
        Sound.buzz(len / 1000, 0.1);
      }, tt);
      flash(260, 0.45, 110);
      flash(720, 0.3, 140);
      setTimeout(() => {
        Sound.buzz(0.35, 0.07);
        lit();
        wash.animate([{ opacity: 0 }, { opacity: 0.85, offset: 0.25 }, { opacity: 0 }], { duration: 1300, easing: "ease-out" });
      }, 1200);
    }
    setTimeout(() => { if (cur === 0) go(1, 1); }, RM ? 1000 : 2800);
  }

  function starsOn(el) {
    if (st.finaleDone) return;
    st.finaleDone = true;
    finishAll();
    Sound.unlock(); Sound.click();
    flip($(".tgl", el));
    const ask = $(".ask-block", el), after = $(".after-block", el);
    A(ask, [{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: "scale(.96)", filter: "blur(6px)" }], { duration: 700, delay: 450, easing: "ease-in" });
    at(1150, () => {
      ask.style.visibility = "hidden";
      after.hidden = false;
      Field.bloom();
      Sound.chime(0);
      A($(".big-star", el), [{ opacity: 0, transform: "scale(0) rotate(-90deg)" }, { opacity: 1, transform: "scale(1.15) rotate(8deg)", offset: 0.7 }, { opacity: 1, transform: "none" }], { duration: 1600, delay: 300, easing: "cubic-bezier(.2,.8,.3,1)" });
      if (!RM) A($(".big-star svg", el), [{ transform: "scale(1)" }, { transform: "scale(1.08)" }], { duration: 2200, delay: 1900, iterations: Infinity, direction: "alternate", easing: "ease-in-out", fill: "none" });
      A($(".song-bn", el), [{ opacity: 0, filter: "blur(12px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 1800, delay: 1400, easing: "ease-out" });
      focus($(".song-en", el), 2500, 1200);
      fade($(".sign", el), 3300, 1000);
      fade($(".star-hint", el), 4500, 1000);
      fade($(".again", el), 5100, 1000);
    });
  }

  /* ── moving between scenes ──────────────────────────────────────── */
  function setBg(bg) {
    document.body.dataset.bg = bg;
    $('meta[name="theme-color"]').content = PAL[bg].base;
    Aura.set(PAL[bg]);
  }
  const count = $("#count"), hint = $("#hint");
  const label = (i) => String(i + 1).padStart(2, "0") + "/" + String(N).padStart(2, "0");
  let hintTimer = 0;
  async function go(i, dir = 1) {
    if (busy || i === cur || i < 0 || i >= N) return;
    busy = true;
    const from = SCENES[cur], to = SCENES[i];
    stopTimers();
    hint.classList.remove("show");

    // leaving: a soft focus-out (the confession gets the lights switched off instead)
    const lightsOff = to.id === "confession" && dir > 0;
    const wash = $("#wash");
    if (lightsOff && !RM) {
      Sound.click();
      wash.style.background = "#000";
      await wash.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 90, fill: "forwards" }).finished;
    } else {
      const outs = Array.from(from.el.children).filter((n) => !n.hidden).map((n) =>
        n.animate([{ opacity: 1, transform: "none", filter: "blur(0)" }, { opacity: 0, transform: "translateY(" + (-18 * dir) + "px)", filter: RM ? "blur(0)" : "blur(6px)" }],
          { duration: RM ? 200 : 420, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" }).finished);
      await Promise.all(outs);
    }
    running.forEach((a) => a.cancel()); running = [];
    from.el.classList.remove("on");
    from.el.innerHTML = "";
    from.el.onpointermove = null;

    cur = i;
    setBg(to.bg);
    document.body.classList.toggle("ceiling", !!to.ceiling);
    if (to.id !== "finale") Field.unbloom();
    Field.stars(to.sky || 0, to.land);
    to.el.innerHTML = to.build();
    to.el.classList.add("on");
    count.textContent = label(i);
    await document.fonts.ready;
    enter[to.id](to.el);
    if (lightsOff && !RM) {
      wash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1400, easing: "ease-out", fill: "forwards" })
        .finished.then(() => { wash.style.background = ""; wash.getAnimations().forEach((a) => a.cancel()); });
    }
    busy = false;
    clearTimeout(hintTimer);
    if (i >= 1 && i <= 3) hintTimer = setTimeout(() => cur === i && hint.classList.add("show"), i === 1 ? 5200 : 7000);
  }

  function forward() {
    if (busy) return;
    const id = SCENES[cur].id;
    if (id === "switch" && !st.lit) { nudge(); return; }
    if (id === "finale") { if (!st.finaleDone) nudge(); return; }
    if (busyRevealing()) { finishAll(); return; }
    go(cur + 1, 1);
  }
  function back() {
    if (busy || cur <= 1) return;          // the switch only happens once
    go(cur - 1, -1);
  }
  function nudge() {
    finishAll();
    const tg = $(".sc-" + SCENES[cur].id + " .tgl");
    if (tg && !RM) {
      $("svg", tg).animate([{ transform: "none" }, { transform: "rotate(-3deg)" }, { transform: "rotate(3deg)" }, { transform: "rotate(-1.5deg)" }, { transform: "none" }], { duration: 480 });
      nudgeLever(tg);
    }
  }

  /* ── input: tap, swipe, keys ────────────────────────────────────── */
  let down = null;
  addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY }; Sound.unlock(); Aura.point(e.clientX, e.clientY); }, { passive: true });
  addEventListener("pointermove", (e) => Aura.point(e.clientX, e.clientY), { passive: true });
  addEventListener("pointerup", (e) => {
    if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    down = null;
    if (e.target.closest("button")) return;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) { dx < 0 ? forward() : back(); return; }
    if (SCENES[cur].id === "finale" && st.finaleDone) {
      Field.add(e.clientX, e.clientY);
      Sound.chime([0, 2, 4, 7, 9, 12][Math.floor(Math.random() * 6)]);
      return;
    }
    if (e.clientX < innerWidth * 0.22 && cur > 1) back(); else forward();
  });
  addEventListener("keydown", (e) => {
    if (e.target.closest && e.target.closest("button") && (e.key === "Enter" || e.key === " ")) return;
    if (["ArrowRight", " ", "Enter", "PageDown"].includes(e.key)) { e.preventDefault(); forward(); }
    else if (["ArrowLeft", "PageUp", "Backspace"].includes(e.key)) { e.preventDefault(); back(); }
  });
  addEventListener("resize", () => {
    Aura.size(); Field.size();
    if (cur === 0 && !st.lit) drawArrow(SCENES[0].el, true);
  });

  // read-only peek for local testing; nothing is sent anywhere
  Object.defineProperty(window, "__story", { get: () => ({ i: cur, id: SCENES[cur].id, n: N, busy, revealing: busyRevealing(), lit: st.lit, done: st.finaleDone }) });

  /* ── begin (index.html#7 opens a single scene while editing) ─────── */
  const hs = decodeURIComponent(location.hash.slice(1));
  const j = /^\d+$/.test(hs) ? +hs - 1 : SCENES.findIndex((s) => s.id === hs);
  cur = j > 0 && j < N ? j : 0;
  if (cur > 0) { st.lit = st.steady = true; document.body.classList.add("lit"); }
  const first = SCENES[cur];
  setBg(first.bg);
  document.body.classList.toggle("ceiling", !!first.ceiling);
  Field.stars(first.sky || 0, first.land);
  first.el.innerHTML = first.build();
  first.el.classList.add("on");
  count.textContent = label(cur);
  requestAnimationFrame(loop);
  document.fonts.ready.then(() => enter[first.id](first.el));
})();

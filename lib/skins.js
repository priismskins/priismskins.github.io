/* Built-in animated skins. Each factory gets a 2D canvas context and returns
   { resize(w,h), frame(t,dt) }. t = seconds, dt = seconds since last frame.
   The whole module is one function of (window, document), so the chart can also run it inside a background worker
   (window = the worker, document = a stand-in whose createElement gives an OffscreenCanvas). See content.js. */
(function () {
function priismSkins(window, document) {
  const rnd = (a, b) => a + Math.random() * (b - a);

  const matrix = (ctx, o = {}) => {
    let w = 0, h = 0, cols = [], size = Math.round(16 * (o.size || 1));
    const chars = "01アイウエオカキクケコサシスセソ";
    return {
      resize(W, H) {
        w = W; h = H;
        cols = Array.from({ length: Math.ceil(w / size) }, () => rnd(-h / size, 0));
        ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h);
      },
      frame(t, dt) {
        ctx.fillStyle = "rgba(0,0,0,0.12)";
        ctx.fillRect(0, 0, w, h);
        ctx.font = `${size}px monospace`;
        cols.forEach((y, i) => {
          ctx.fillStyle = "#c8ffd4";
          ctx.fillText(chars[(Math.random() * chars.length) | 0], i * size, y * size);
          ctx.fillStyle = "#00ff55";
          ctx.fillText(chars[(Math.random() * chars.length) | 0], i * size, (y - 1) * size);
          cols[i] = y * size > h && Math.random() > 0.975 ? 0 : y + dt * 18;
        });
      },
    };
  };

  const nebula = (ctx) => {
    let w = 0, h = 0, stars = [];
    const clouds = [
      { x: 0.3, y: 0.4, r: 0.5, hue: 265 },
      { x: 0.7, y: 0.6, r: 0.45, hue: 320 },
      { x: 0.5, y: 0.3, r: 0.4, hue: 210 },
    ];
    return {
      resize(W, H) {
        w = W; h = H;
        stars = Array.from({ length: 160 }, () => ({ x: rnd(0, w), y: rnd(0, h), s: rnd(0.4, 1.6), p: rnd(0, 6) }));
      },
      frame(t) {
        ctx.fillStyle = "#04030d"; ctx.fillRect(0, 0, w, h);
        clouds.forEach((c, i) => {
          const cx = w * (c.x + Math.sin(t * 0.05 + i) * 0.05);
          const cy = h * (c.y + Math.cos(t * 0.04 + i * 2) * 0.05);
          const r = Math.max(w, h) * c.r;
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
          g.addColorStop(0, `hsla(${c.hue},80%,45%,0.35)`);
          g.addColorStop(1, `hsla(${c.hue},80%,30%,0)`);
          ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        });
        stars.forEach((s) => {
          ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 1.5 + s.p);
          ctx.fillStyle = "#fff";
          ctx.fillRect(s.x, s.y, s.s, s.s);
        });
        ctx.globalAlpha = 1;
      },
    };
  };

  const embers = (ctx) => {
    let w = 0, h = 0, ps = [];
    const spawn = (init) => ({
      x: rnd(0, w), y: init ? rnd(0, h) : h + 10,
      vy: rnd(20, 70), vx: rnd(-15, 15), r: rnd(1, 3), life: rnd(0.5, 1), ph: rnd(0, 6),
    });
    return {
      resize(W, H) { w = W; h = H; ps = Array.from({ length: 120 }, () => spawn(true)); },
      frame(t, dt) {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#0a0402"); g.addColorStop(1, "#2a0c02");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = "lighter";
        ps.forEach((p, i) => {
          p.y -= p.vy * dt; p.x += (p.vx + Math.sin(t + p.ph) * 12) * dt;
          const a = Math.max(0, (p.y / h)) * p.life;
          ctx.fillStyle = `rgba(255,${(120 + 100 * p.life) | 0},40,${a})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
          if (p.y < -10) ps[i] = spawn(false);
        });
        ctx.globalCompositeOperation = "source-over";
      },
    };
  };

  const synthwave = (ctx) => {
    let w = 0, h = 0;
    return {
      resize(W, H) { w = W; h = H; },
      frame(t) {
        const hor = h * 0.55;
        const sky = ctx.createLinearGradient(0, 0, 0, hor);
        sky.addColorStop(0, "#0b0222"); sky.addColorStop(1, "#5a1a7a");
        ctx.fillStyle = sky; ctx.fillRect(0, 0, w, hor);
        ctx.fillStyle = "#12011f"; ctx.fillRect(0, hor, w, h - hor);
        // sun
        const sg = ctx.createLinearGradient(0, hor - 160, 0, hor);
        sg.addColorStop(0, "#ffd34d"); sg.addColorStop(1, "#ff2e88");
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(w / 2, hor, Math.min(w, h) * 0.22, Math.PI, 0); ctx.fill();
        // grid
        ctx.strokeStyle = "rgba(255,60,200,0.7)"; ctx.lineWidth = 1;
        for (let i = -20; i <= 20; i++) {
          ctx.beginPath(); ctx.moveTo(w / 2 + i * 12, hor); ctx.lineTo(w / 2 + i * w * 0.12, h); ctx.stroke();
        }
        for (let i = 0; i < 14; i++) {
          const f = ((i + (t * 0.6) % 1) / 14) ** 2.2;
          const y = hor + f * (h - hor);
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }
      },
    };
  };

  const AMT = { k: "amount", label: "Amount", type: "range", min: 0.3, max: 2, step: 0.1, def: 1 };
  const starfield = (ctx, o = {}) => {
    let w = 0, h = 0, s = [];
    const mk = () => ({ x: rnd(-1, 1), y: rnd(-1, 1), z: rnd(0.1, 1) });
    return {
      resize(W, H) { w = W; h = H; s = Array.from({ length: Math.round(220 * (o.amount || 1)) }, mk); },
      frame(t, dt) {
        ctx.fillStyle = "#02030a"; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#fff";
        s.forEach((p, i) => {
          p.z -= dt * 0.18;
          if (p.z <= 0.02) { s[i] = mk(); s[i].z = 1; return; }
          const x = w / 2 + (p.x / p.z) * w * 0.25, y = h / 2 + (p.y / p.z) * h * 0.25;
          const r = (1 - p.z) * 2.2;
          ctx.globalAlpha = 1 - p.z;
          ctx.fillRect(x, y, r, r);
        });
        ctx.globalAlpha = 1;
      },
    };
  };

  const rain = (ctx, o = {}) => {
    let w = 0, h = 0, d = [];
    const mk = () => ({ x: rnd(0, w), y: rnd(-h, 0), l: rnd(10, 28), v: rnd(500, 900) });
    return {
      resize(W, H) { w = W; h = H; d = Array.from({ length: Math.round(140 * (o.amount || 1)) }, mk); },
      frame(t, dt) {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#0a1220"); g.addColorStop(1, "#16243a");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "rgba(160,190,230,0.35)"; ctx.lineWidth = 1;
        ctx.beginPath();
        d.forEach((p, i) => {
          p.y += p.v * dt; p.x -= p.v * dt * 0.1;
          ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.l * 0.1, p.y - p.l);
          if (p.y > h) d[i] = { ...mk(), y: -20 };
        });
        ctx.stroke();
      },
    };
  };

  const graphite = (ctx) => {
    let w = 0, h = 0;
    return {
      resize(W, H) { w = W; h = H; },
      frame(t) {
        const g = ctx.createRadialGradient(w * (0.5 + Math.sin(t * 0.1) * 0.1), h * 0.4, 0, w / 2, h / 2, Math.max(w, h) * 0.7);
        g.addColorStop(0, "#2a2d36"); g.addColorStop(1, "#0b0c10");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      },
    };
  };

  // ---------- more live wallpapers ----------
  const TAU = Math.PI * 2;

  const ocean = (ctx) => {
    let w = 0, h = 0;
    return {
      resize(W, H) { w = W; h = H; },
      frame(t) {
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#01121f"); sky.addColorStop(1, "#02324a");
        ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 6; i++) {
          const base = h * (0.35 + i * 0.12), amp = 8 + i * 6, sp = 0.4 + i * 0.15;
          ctx.fillStyle = `hsla(${195 + i * 4},80%,${18 + i * 5}%,0.55)`;
          ctx.beginPath(); ctx.moveTo(0, h);
          for (let x = 0; x <= w; x += 12) ctx.lineTo(x, base + Math.sin(x * 0.008 + t * sp + i) * amp + Math.sin(x * 0.021 - t * sp * 1.7) * amp * 0.4);
          ctx.lineTo(w, h); ctx.fill();
        }
      },
    };
  };

  const fireflies = (ctx, o = {}) => {
    let w = 0, h = 0, f = [];
    return {
      resize(W, H) { w = W; h = H; const k = Math.max(0.25, Math.min(w, h) / 600); f = Array.from({ length: Math.round(70 * (o.amount || 1)) }, () => ({ x: rnd(0, w), y: rnd(0, h), a: rnd(0, TAU), s: rnd(8, 25) * k, p: rnd(0, TAU), r: rnd(1.5, 3.5) * k })); },
      frame(t, dt) {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#020806"); g.addColorStop(1, "#0b1d10");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = "lighter";
        for (const p of f) {
          p.a += (Math.random() - 0.5) * dt * 2;
          p.x = (p.x + Math.cos(p.a) * p.s * dt + w) % w; p.y = (p.y + Math.sin(p.a) * p.s * dt + h) % h;
          const glow = 0.5 + 0.5 * Math.sin(t * 2 + p.p);
          const rg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6);
          rg.addColorStop(0, `rgba(220,255,120,${0.9 * glow})`); rg.addColorStop(1, "rgba(120,255,60,0)");
          ctx.fillStyle = rg; ctx.fillRect(p.x - p.r * 6, p.y - p.r * 6, p.r * 12, p.r * 12);
        }
        ctx.globalCompositeOperation = "source-over";
      },
    };
  };

  const snow = (ctx, o = {}) => {
    let w = 0, h = 0, s = [];
    const mk = (init) => ({ x: rnd(0, w), y: init ? rnd(0, h) : -5, r: rnd(0.8, 3), v: rnd(15, 50), p: rnd(0, TAU) });
    return {
      resize(W, H) { w = W; h = H; s = Array.from({ length: Math.round(220 * (o.amount || 1)) }, () => mk(true)); },
      frame(t, dt) {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#0d1626"); g.addColorStop(1, "#2a3a55");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.beginPath();
        s.forEach((p, i) => {
          p.y += p.v * dt * (p.r / 2); p.x += Math.sin(t * 0.8 + p.p) * 12 * dt;
          ctx.moveTo(p.x + p.r, p.y); ctx.arc(p.x, p.y, p.r, 0, TAU);
          if (p.y > h + 5) s[i] = mk(false);
        });
        ctx.fill();
      },
    };
  };

  const sakura = (ctx, o = {}) => {
    let w = 0, h = 0, p = [];
    const mk = (init) => ({ x: rnd(-50, w), y: init ? rnd(0, h) : -10, s: rnd(4, 9), r: rnd(0, TAU), vr: rnd(-2, 2), vx: rnd(10, 40), vy: rnd(20, 50), ph: rnd(0, TAU) });
    return {
      resize(W, H) { w = W; h = H; p = Array.from({ length: Math.round(90 * (o.amount || 1)) }, () => mk(true)); },
      frame(t, dt) {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, "#1a0a16"); g.addColorStop(1, "#3a1530");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "rgba(255,183,213,0.85)";
        p.forEach((q, i) => {
          q.x += (q.vx + Math.sin(t + q.ph) * 20) * dt; q.y += q.vy * dt; q.r += q.vr * dt;
          const c = Math.cos(q.r), sn = Math.sin(q.r), sy = 0.55 + 0.45 * Math.sin(t * 3 + q.ph);
          ctx.setTransform(c * q.s, sn * q.s, -sn * q.s * 0.6 * sy, c * q.s * 0.6 * sy, q.x, q.y); // rotate+squash, unit petal
          ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill();
          if (q.y > h + 10 || q.x > w + 50) p[i] = mk(false);
        });
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      },
    };
  };

  const lavalamp = (ctx) => {
    let w = 0, h = 0, b = [];
    return {
      resize(W, H) { w = W; h = H; b = Array.from({ length: 9 }, (_, i) => ({ x: rnd(0.15, 0.85), r: rnd(0.08, 0.16), sp: rnd(0.04, 0.09), ph: rnd(0, TAU), hue: [330, 15, 280][i % 3] })); },
      frame(t) {
        ctx.fillStyle = "#12020c"; ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = "lighter";
        for (const o of b) {
          const y = h * (0.5 + 0.42 * Math.sin(t * o.sp * TAU * 0.3 + o.ph));
          const x = w * (o.x + 0.05 * Math.sin(t * 0.3 + o.ph));
          const r = Math.min(w, h) * o.r * (1 + 0.15 * Math.sin(t + o.ph));
          const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2);
          g.addColorStop(0, `hsla(${o.hue},95%,60%,0.9)`); g.addColorStop(0.5, `hsla(${o.hue},95%,45%,0.35)`); g.addColorStop(1, `hsla(${o.hue},95%,40%,0)`);
          ctx.fillStyle = g; ctx.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
        }
        ctx.globalCompositeOperation = "source-over";
      },
    };
  };

  const plasma = (ctx) => {
    let w = 0, h = 0;
    const PW = 96, PH = 54, buf = document.createElement("canvas"); buf.width = PW; buf.height = PH;
    const bctx = buf.getContext("2d"), img = bctx.createImageData(PW, PH);
    return {
      resize(W, H) { w = W; h = H; },
      frame(t) {
        const d = img.data;
        for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
          const v = Math.sin(x * 0.09 + t) + Math.sin(y * 0.11 - t * 0.7) + Math.sin((x + y) * 0.06 + t * 0.5) + Math.sin(Math.hypot(x - PW / 2, y - PH / 2) * 0.12 - t);
          const i = (y * PW + x) * 4;
          d[i] = 128 + 100 * Math.sin(v * Math.PI); d[i + 1] = 40 + 40 * Math.sin(v * Math.PI + 2); d[i + 2] = 150 + 100 * Math.sin(v * Math.PI + 4); d[i + 3] = 255;
        }
        bctx.putImageData(img, 0, 0);
        ctx.imageSmoothingEnabled = true; ctx.drawImage(buf, 0, 0, w, h);
      },
    };
  };

  const hyperspace = (ctx) => {
    let w = 0, h = 0, s = [];
    const mk = () => ({ a: rnd(0, TAU), d: rnd(0.02, 0.3), v: rnd(0.4, 1.2), hue: rnd(190, 260) });
    return {
      resize(W, H) { w = W; h = H; s = Array.from({ length: 260 }, mk); ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h); },
      frame(t, dt) {
        ctx.fillStyle = "rgba(0,0,8,0.35)"; ctx.fillRect(0, 0, w, h);
        const cx = w / 2, cy = h / 2, R = Math.hypot(w, h) / 2;
        ctx.lineWidth = 1.4;
        s.forEach((p, i) => {
          const d0 = p.d; p.d *= 1 + p.v * dt * 2.2;
          if (p.d > 1.1) { s[i] = mk(); return; }
          ctx.strokeStyle = `hsla(${p.hue},90%,75%,${Math.min(1, p.d * 2)})`;
          ctx.beginPath(); ctx.moveTo(cx + Math.cos(p.a) * d0 * R, cy + Math.sin(p.a) * d0 * R); ctx.lineTo(cx + Math.cos(p.a) * p.d * R, cy + Math.sin(p.a) * p.d * R); ctx.stroke();
        });
      },
    };
  };

  const galaxy = (ctx) => {
    let w = 0, h = 0, st = [];
    const BUCKETS = ["hsla(40,90%,80%,0.95)", "hsla(210,80%,78%,0.85)", "hsla(235,80%,75%,0.75)", "hsla(260,80%,75%,0.65)", "hsla(280,80%,72%,0.55)", "hsla(300,80%,70%,0.45)"];
    return {
      resize(W, H) {
        w = W; h = H;
        st = Array.from({ length: 900 }, () => { const arm = (Math.random() * 3) | 0, r = Math.pow(Math.random(), 0.6);
          // bucket = colour group: warm core, then 5 blue→violet bands fading outwards
          const b = r < 0.25 ? 0 : 1 + Math.min(4, ((r - 0.25) / 0.15) | 0);
          return { r, a: arm * (TAU / 3) + r * 5 + rnd(-0.35, 0.35) * (1 - r * 0.5), s: rnd(0.5, 1.8), b }; });
      },
      frame(t) {
        ctx.fillStyle = "#02010a"; ctx.fillRect(0, 0, w, h);
        const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.55;
        const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.35);
        core.addColorStop(0, "rgba(255,220,170,0.55)"); core.addColorStop(1, "rgba(120,80,200,0)");
        ctx.fillStyle = core; ctx.fillRect(0, 0, w, h);
        for (let b = 0; b < BUCKETS.length; b++) {
          ctx.fillStyle = BUCKETS[b]; ctx.beginPath();
          for (const p of st) {
            if (p.b !== b) continue;
            const a = p.a + t * 0.05 * (1.2 - p.r);
            ctx.rect(cx + Math.cos(a) * p.r * R * 1.6, cy + Math.sin(a) * p.r * R * 0.75, p.s, p.s);
          }
          ctx.fill();
        }
      },
    };
  };

  const bokeh = (ctx, o = {}) => {
    let w = 0, h = 0, c = [];
    return {
      resize(W, H) { w = W; h = H; c = Array.from({ length: Math.round(28 * (o.amount || 1)) }, () => ({ x: rnd(0, 1), y: rnd(0, 1), r: rnd(0.03, 0.1), hue: rnd(20, 60) + (Math.random() < 0.4 ? 160 : 0), sp: rnd(0.01, 0.04), ph: rnd(0, TAU) })); },
      frame(t) {
        ctx.fillStyle = "#0a0806"; ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = "lighter";
        for (const o of c) {
          const x = w * ((o.x + t * o.sp) % 1.2 - 0.1), y = h * (o.y + 0.03 * Math.sin(t * 0.5 + o.ph)), r = Math.min(w, h) * o.r;
          const g = ctx.createRadialGradient(x, y, r * 0.6, x, y, r);
          g.addColorStop(0, `hsla(${o.hue},90%,60%,${0.18 + 0.1 * Math.sin(t + o.ph)})`); g.addColorStop(1, `hsla(${o.hue},90%,60%,0)`);
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = "source-over";
      },
    };
  };

  const cybergrid = (ctx) => {
    let w = 0, h = 0;
    return {
      resize(W, H) { w = W; h = H; },
      frame(t) {
        ctx.fillStyle = "#020611"; ctx.fillRect(0, 0, w, h);
        const hor = h * 0.42;
        const glow = ctx.createLinearGradient(0, hor - 80, 0, hor + 10);
        glow.addColorStop(0, "rgba(0,240,255,0)"); glow.addColorStop(1, "rgba(0,240,255,0.25)");
        ctx.fillStyle = glow; ctx.fillRect(0, hor - 80, w, 90);
        ctx.strokeStyle = "rgba(0,240,255,0.55)"; ctx.lineWidth = 1;
        for (let i = -24; i <= 24; i++) { ctx.beginPath(); ctx.moveTo(w / 2 + i * 10, hor); ctx.lineTo(w / 2 + i * w * 0.09, h); ctx.stroke(); }
        for (let i = 0; i < 16; i++) { const f = ((i + (t * 0.8) % 1) / 16) ** 2; const y = hor + f * (h - hor); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
        // mirrored grid on the ceiling
        ctx.strokeStyle = "rgba(255,0,200,0.25)";
        for (let i = 0; i < 10; i++) { const f = ((i + (t * 0.8) % 1) / 10) ** 2; const y = hor - 80 - f * (hor - 80); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      },
    };
  };

  const deepsea = (ctx) => {
    let w = 0, h = 0, bub = [];
    const mk = (init) => ({ x: rnd(0, w), y: init ? rnd(0, h) : h + 10, r: rnd(1, 4), v: rnd(15, 45), ph: rnd(0, TAU) });
    return {
      resize(W, H) { w = W; h = H; bub = Array.from({ length: 70 }, () => mk(true)); },
      frame(t, dt) {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#04324a"); g.addColorStop(1, "#000814");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < 6; i++) { // god rays
          const x = w * (0.15 + i * 0.15) + Math.sin(t * 0.2 + i) * 40;
          const rg = ctx.createLinearGradient(x, 0, x + 120, h);
          rg.addColorStop(0, "rgba(120,220,255,0.12)"); rg.addColorStop(1, "rgba(120,220,255,0)");
          ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(x - 20, 0); ctx.lineTo(x + 30, 0); ctx.lineTo(x + 200, h); ctx.lineTo(x + 60, h); ctx.fill();
        }
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = "rgba(180,240,255,0.5)";
        bub.forEach((b, i) => {
          b.y -= b.v * dt; b.x += Math.sin(t * 2 + b.ph) * 8 * dt;
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.stroke();
          if (b.y < -10) bub[i] = mk(false);
        });
      },
    };
  };

  const circuit = (ctx) => {
    let w = 0, h = 0, paths = [], G = 24;
    return {
      resize(W, H) {
        w = W; h = H; paths = [];
        for (let k = 0; k < 40; k++) {
          let x = Math.round(rnd(0, w) / G) * G, y = Math.round(rnd(0, h) / G) * G; const pts = [[x, y]];
          for (let s = 0; s < 8; s++) { if (Math.random() < 0.5) x += G * (Math.random() < 0.5 ? -1 : 1) * ((Math.random() * 4 + 1) | 0); else y += G * (Math.random() < 0.5 ? -1 : 1) * ((Math.random() * 3 + 1) | 0); pts.push([x, y]); }
          let len = 0; for (let i = 1; i < pts.length; i++) len += Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]);
          paths.push({ pts, len, sp: rnd(60, 160), off: rnd(0, 1000), hue: Math.random() < 0.5 ? 160 : 190 });
        }
      },
      frame(t) {
        ctx.fillStyle = "#02090a"; ctx.fillRect(0, 0, w, h);
        ctx.lineWidth = 1.2;
        for (const hue of [160, 190]) {
          ctx.strokeStyle = `hsla(${hue},70%,30%,0.6)`; ctx.beginPath();
          for (const p of paths) if (p.hue === hue) p.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          ctx.stroke();
        }
        for (const p of paths) {
          let d = (t * p.sp + p.off) % p.len;           // a pulse travelling along the trace
          for (let i = 1; i < p.pts.length; i++) {
            const [ax, ay] = p.pts[i - 1], [bx, by] = p.pts[i], seg = Math.abs(bx - ax) + Math.abs(by - ay);
            if (d <= seg) { const f = seg ? d / seg : 0, x = ax + (bx - ax) * f, y = ay + (by - ay) * f;
              ctx.fillStyle = `hsla(${p.hue},100%,60%,0.18)`; ctx.fillRect(x - 7, y - 7, 14, 14);
              ctx.fillStyle = `hsla(${p.hue},100%,70%,1)`; ctx.fillRect(x - 2, y - 2, 4, 4); break; }
            d -= seg;
          }
        }
      },
    };
  };

  const sunsetclouds = (ctx) => {
    let w = 0, h = 0, cl = [];
    return {
      resize(W, H) { w = W; h = H; cl = Array.from({ length: 14 }, () => ({ x: rnd(0, 1.3), y: rnd(0.08, 0.6), s: rnd(0.08, 0.2), v: rnd(0.004, 0.012) })); },
      frame(t) {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#1b1036"); g.addColorStop(0.55, "#a53f5b"); g.addColorStop(1, "#f6a35b");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        for (const c of cl) {
          const x = w * (((c.x + t * c.v) % 1.4) - 0.2), y = h * c.y, r = Math.min(w, h) * c.s;
          ctx.fillStyle = "rgba(255,190,200,0.12)";
          for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(x + k * r * 0.6, y + Math.sin(k) * r * 0.15, r, r * 0.38, 0, 0, TAU); ctx.fill(); }
        }
      },
    };
  };

  const tickertape = (ctx) => {
    let w = 0, h = 0, rows = [];
    const SYMS = ["BTC", "ETH", "SOL", "NQ", "ES", "AAPL", "TSLA", "NVDA", "EUR", "GOLD", "OIL", "SPX"];
    const item = () => ({ s: SYMS[(Math.random() * SYMS.length) | 0], up: Math.random() < 0.3 });
    return {
      resize(W, H) { w = W; h = H; rows = Array.from({ length: Math.ceil(h / 40) }, (_, i) => ({ y: 30 + i * 40, sp: rnd(20, 60) * (i % 2 ? -1 : 1), off: rnd(0, 400), items: Array.from({ length: 30 }, item) })); },
      frame(t) {
        ctx.fillStyle = "#04060a"; ctx.fillRect(0, 0, w, h);
        ctx.font = "600 16px ui-monospace, monospace";
        for (const r of rows) {
          let x = ((r.off + t * r.sp) % 140) - 140;
          for (let k = 0; x < w + 140; k++, x += 140) {
            const it = r.items[(k + Math.floor((r.off + t * r.sp) / 140) + 3000) % r.items.length];
            // symbols only: no made-up % changes that could be mistaken for real market data
            ctx.fillStyle = it.up ? "rgba(0,255,150,0.13)" : "rgba(200,210,230,0.10)"; ctx.fillText(it.s, x, r.y);
          }
        }
      },
    };
  };

  // ===================== Skin pack 2 =====================
  // Same contract as above: factory(ctx) -> { resize(w,h), frame(t,dt) }. Sizes scale with the canvas (k) because the
  // wallpaper canvas is rendered at a reduced resolution and stretched.
  const T2 = Math.PI * 2;
  const kOf = (w, h) => Math.max(0.3, Math.min(w, h) / 600);
  // A vertical gradient filling the canvas. Wallpapers call this every frame with the same colours, so it's drawn once
  // into a cached copy and then copied 1:1 (several times cheaper than re-filling a gradient, with no GPU).
  const skyCache = new WeakMap();
  const sky = (ctx, w, h, stops) => {
    const key = w + "x" + h + JSON.stringify(stops), tf = ctx.getTransform && ctx.getTransform();
    const plain = !tf || (tf.a === 1 && tf.b === 0 && tf.c === 0 && tf.d === 1 && tf.e === 0 && tf.f === 0);
    let c = plain && skyCache.get(ctx);
    if (plain && (!c || c.key !== key)) {
      const o = document.createElement("canvas"); o.width = Math.max(2, w | 0); o.height = Math.max(2, h | 0);
      const g0 = o.getContext("2d"), g = g0.createLinearGradient(0, 0, 0, h); for (const [p, col] of stops) g.addColorStop(p, col);
      g0.fillStyle = g; g0.fillRect(0, 0, w, h); c = { key, o }; skyCache.set(ctx, c);
    }
    if (c && c.o.width === Math.max(2, w | 0)) { const ga = ctx.globalAlpha, op = ctx.globalCompositeOperation; ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(c.o, 0, 0); ctx.globalAlpha = ga; ctx.globalCompositeOperation = op; return; }
    const g = ctx.createLinearGradient(0, 0, 0, h); for (const [o, col] of stops) g.addColorStop(o, col); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  };
  const glowDot = (ctx, x, y, r, rgb, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  const offscreen = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(2, w | 0); c.height = Math.max(2, h | 0); return c; };
  const starsOf = (w, h, n, k, maxY = 1) => Array.from({ length: n }, () => ({ x: rnd(0, w), y: rnd(0, h * maxY), r: rnd(0.5, 1.5) * k, p: rnd(0, T2) }));
  const drawStars = (ctx, st, t, a = 0.8) => { ctx.fillStyle = "#fff"; for (const s of st) { ctx.globalAlpha = a * (0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 1.3 + s.p))); ctx.fillRect(s.x, s.y, s.r, s.r); } ctx.globalAlpha = 1; };

  const comets = (ctx) => {
    let w = 0, h = 0, k = 1, m = [], st = [];
    const spawn = () => { const a = rnd(0.5, 0.85), sp = rnd(380, 760) * k; return { x: rnd(0.25 * w, 1.2 * w), y: -rnd(0, 0.1 * h), c: Math.cos(a), s: Math.sin(a), v: sp, L: rnd(120, 300) * k, lw: rnd(1.6, 3) * k, hue: rnd(190, 230) }; };
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); st = starsOf(w, h, 100, k); m = []; },
      frame(t, dt) {
        sky(ctx, w, h, [[0, "#070b1e"], [1, "#122145"]]);
        ctx.globalCompositeOperation = "lighter"; glowDot(ctx, w * 0.3, h * 0.35, Math.max(w, h) * 0.5, "60,90,200", 0.18); glowDot(ctx, w * 0.75, h * 0.7, Math.max(w, h) * 0.45, "150,70,180", 0.14); ctx.globalCompositeOperation = "source-over";
        drawStars(ctx, st, t, 0.9);
        if (Math.random() < dt * 2.8 && m.length < 12) m.push(spawn());
        ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
        for (let i = m.length - 1; i >= 0; i--) {
          const c = m[i]; c.x -= c.c * c.v * dt; c.y += c.s * c.v * dt;
          if (c.y - c.L * c.s > h || c.x + c.L * c.c < 0) { m.splice(i, 1); continue; }
          const tx = c.x + c.c * c.L, ty = c.y - c.s * c.L, g = ctx.createLinearGradient(tx, ty, c.x, c.y);
          g.addColorStop(0, `hsla(${c.hue},90%,70%,0)`); g.addColorStop(1, `hsla(${c.hue},90%,88%,0.9)`);
          ctx.strokeStyle = g; ctx.lineWidth = c.lw; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(c.x, c.y); ctx.stroke();
          glowDot(ctx, c.x, c.y, 7 * k, "190,225,255", 0.5);
        }
        ctx.globalCompositeOperation = "source-over";
      },
    };
  };

  const wormhole = (ctx) => {
    let w = 0, h = 0, k = 1;
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); },
      frame(t) {
        ctx.fillStyle = "#03030a"; ctx.fillRect(0, 0, w, h);
        const cx = w / 2, cy = h / 2, maxR = Math.hypot(w, h) * 0.6, N = 26, sides = 6;
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < N; i++) {
          const z = ((i / N) + t * 0.07) % 1, r = maxR * Math.pow(z, 2.4) + 2, a = Math.sin(Math.PI * z), rot = t * 0.25 + z * 2.6;
          ctx.strokeStyle = `hsla(${(t * 14 + z * 140 + 200) % 360},80%,${50 + 20 * z}%,${0.55 * a})`; ctx.lineWidth = (0.6 + 3.5 * z) * k; ctx.beginPath();
          for (let j = 0; j <= sides; j++) { const th = rot + (j / sides) * T2, x = cx + Math.cos(th) * r, y = cy + Math.sin(th) * r * 0.8; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
          ctx.stroke();
        }
        glowDot(ctx, cx, cy, maxR * 0.2, "150,130,255", 0.5); ctx.globalCompositeOperation = "source-over";
      },
    };
  };

  const pulsar = (ctx) => {
    let w = 0, h = 0, k = 1, st = [];
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); st = starsOf(w, h, 80, k); },
      frame(t) {
        sky(ctx, w, h, [[0, "#03040b"], [1, "#070a1a"]]); drawStars(ctx, st, t, 0.5);
        const cx = w * 0.5, cy = h * 0.48, maxR = Math.hypot(w, h) * 0.6;
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < 4; i++) { const z = (t * 0.16 + i / 4) % 1; ctx.strokeStyle = `rgba(120,200,255,${(1 - z) * 0.22})`; ctx.lineWidth = 1.5 * k; ctx.beginPath(); ctx.arc(cx, cy, z * maxR, 0, T2); ctx.stroke(); }
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.9);
        for (let d = 0; d < 2; d++) {
          ctx.save(); ctx.rotate(d * Math.PI); const L = maxR * 1.1, g = ctx.createLinearGradient(0, 0, L, 0);
          g.addColorStop(0, "rgba(210,238,255,0.55)"); g.addColorStop(0.5, "rgba(130,190,255,0.14)"); g.addColorStop(1, "rgba(120,180,255,0)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -4 * k); ctx.lineTo(L, -60 * k); ctx.lineTo(L, 60 * k); ctx.lineTo(0, 4 * k); ctx.fill(); ctx.restore();
        }
        ctx.restore();
        glowDot(ctx, cx, cy, 70 * k * (1 + 0.15 * Math.sin(t * 6)), "190,225,255", 0.65); ctx.globalCompositeOperation = "source-over";
      },
    };
  };

  const wildfire = (ctx) => {
    let w = 0, h = 0, k = 1, sp = [];
    const mk = () => ({ x: rnd(0, w), y: h + rnd(0, 20), vy: -rnd(40, 130) * k, vx: rnd(-14, 14) * k, life: rnd(0.6, 1), r: rnd(0.8, 2.2) * k });
    const L = [{ base: 0.74, amp: 0.2, hue: 12, al: 0.5, sp: 1.0 }, { base: 0.82, amp: 0.2, hue: 26, al: 0.46, sp: 1.4 }, { base: 0.92, amp: 0.18, hue: 42, al: 0.45, sp: 1.9 }];
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); sp = Array.from({ length: 55 }, () => { const s = mk(); s.y = rnd(0, h); return s; }); },
      frame(t, dt) {
        sky(ctx, w, h, [[0, "#070202"], [1, "#1c0703"]]); ctx.globalCompositeOperation = "lighter";
        L.forEach((l, i) => {
          const g = ctx.createLinearGradient(0, h * (l.base - l.amp * 2), 0, h);
          g.addColorStop(0, `hsla(${l.hue},100%,55%,0)`); g.addColorStop(0.5, `hsla(${l.hue},100%,50%,${l.al * 0.6})`); g.addColorStop(1, `hsla(${l.hue - 6},100%,46%,${l.al})`);
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, h);
          for (let x = 0; x <= w + 12; x += 12 * k + 2) ctx.lineTo(x, h * l.base - l.amp * h * (0.5 + 0.5 * Math.sin(x * 0.018 / k + t * l.sp * 2.2 + i)) * (0.55 + 0.45 * Math.sin(x * 0.007 / k - t * l.sp * 1.1)));
          ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
        });
        for (const s of sp) {
          s.x += s.vx * dt + Math.sin(t * 3 + s.y * 0.02) * 8 * dt; s.y += s.vy * dt; s.life -= dt * 0.35;
          if (s.life <= 0 || s.y < 0) Object.assign(s, mk());
          ctx.fillStyle = `rgba(255,${150 + s.life * 80 | 0},60,${s.life})`; ctx.fillRect(s.x, s.y, s.r, s.r);
        }
        ctx.globalCompositeOperation = "source-over";
      },
    };
  };

  const volcano = (ctx) => {
    let w = 0, h = 0, k = 1, sp = [], sm = [];
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); sp = []; sm = []; },
      frame(t, dt) {
        sky(ctx, w, h, [[0, "#050207"], [0.6, "#1a0a14"], [1, "#3b1209"]]);
        const cx = w * 0.5, cy = h * 0.6;
        ctx.globalCompositeOperation = "lighter"; glowDot(ctx, cx, cy, Math.max(w, h) * 0.55, "255,90,30", 0.3 + 0.06 * Math.sin(t * 2)); ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "#0a0405"; ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(w * 0.18, h * 0.86); ctx.lineTo(w * 0.4, h * 0.64); ctx.lineTo(w * 0.46, h * 0.6);
        ctx.lineTo(w * 0.54, h * 0.6); ctx.lineTo(w * 0.6, h * 0.64); ctx.lineTo(w * 0.82, h * 0.86); ctx.lineTo(w, h * 0.9); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
        ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
        for (const [dx, ex] of [[-0.02, -0.2], [0.01, 0.06], [0.03, 0.22]]) {
          const g = ctx.createLinearGradient(cx, cy, cx + ex * w, h); g.addColorStop(0, "rgba(255,150,60,0.9)"); g.addColorStop(1, "rgba(255,60,20,0)");
          ctx.strokeStyle = g; ctx.lineWidth = (2 + Math.sin(t * 2 + dx * 40)) * k; ctx.beginPath(); ctx.moveTo(cx + dx * w, cy + 4 * k); ctx.quadraticCurveTo(cx + ex * 0.4 * w, h * 0.78, cx + ex * w, h); ctx.stroke();
        }
        if (Math.random() < dt * 30 && sp.length < 90) { const a = -Math.PI / 2 + rnd(-0.55, 0.55), v = rnd(130, 320) * k; sp.push({ x: cx + rnd(-10, 10) * k, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, r: rnd(1.8, 3.6) * k }); }
        for (let i = sp.length - 1; i >= 0; i--) {
          const s = sp[i]; s.vy += 280 * k * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt * 0.55;
          if (s.life <= 0 || s.y > h) { sp.splice(i, 1); continue; }
          ctx.fillStyle = `rgba(255,${120 + s.life * 100 | 0},50,${s.life})`; ctx.fillRect(s.x, s.y, s.r, s.r);
        }
        ctx.globalCompositeOperation = "source-over";
        if (Math.random() < dt * 1.3 && sm.length < 26) sm.push({ x: cx + rnd(-8, 8) * k, y: cy, r: rnd(18, 30) * k, vy: -rnd(14, 30) * k, vx: rnd(-4, 10) * k, life: 1 });
        for (let i = sm.length - 1; i >= 0; i--) {
          const s = sm[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.r *= 1 + 0.25 * dt; s.life -= 0.12 * dt;
          if (s.life <= 0) { sm.splice(i, 1); continue; }
          glowDot(ctx, s.x, s.y, s.r, "70,50,52", 0.3 * s.life);
        }
      },
    };
  };

  const hexgrid = (ctx) => {
    let w = 0, h = 0, k = 1, s = 20, cells = [];
    const hex = (x, y, r) => { for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; i ? ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); };
    return {
      resize(W, H) {
        w = W; h = H; k = kOf(w, h); s = Math.max(14, 30 * k); let tries = 0;
        do { cells = []; const dx = s * Math.sqrt(3), dy = s * 1.5; for (let r = -1; r * dy < h + s; r++) for (let c = -1; c * dx < w + s; c++) cells.push({ x: c * dx + (r & 1 ? dx / 2 : 0), y: r * dy, e: 0 }); if (cells.length > 900) s *= 1.2; } while (cells.length > 900 && tries++ < 6);
      },
      frame(t, dt) {
        sky(ctx, w, h, [[0, "#02060d"], [1, "#041322"]]);
        if (Math.random() < dt * 16) cells[(Math.random() * cells.length) | 0].e = 1;
        ctx.lineWidth = Math.max(1, k); ctx.strokeStyle = "rgba(60,170,200,0.17)"; ctx.beginPath(); for (const c of cells) hex(c.x, c.y, s * 0.94); ctx.stroke();
        ctx.fillStyle = "rgba(60,230,255,1)";
        for (const c of cells) {
          const wv = Math.max(0, Math.sin((c.x + c.y) * 0.011 / k - t * 1.1) - 0.86) / 0.14 * 0.3, a = Math.max(c.e, wv);
          if (a > 0.03) { ctx.globalAlpha = a * 0.5; ctx.beginPath(); hex(c.x, c.y, s * 0.9); ctx.fill(); }
          c.e *= Math.exp(-dt * 1.4);
        }
        ctx.globalAlpha = 1;
      },
    };
  };

  const crt = (ctx) => {
    let w = 0, h = 0, k = 1, lh = 14, lines = [], scroll = 0;
    const WORDS = ["MOV", "ADD", "SUB", "JMP", "CMP", "PUSH", "POP", "CALL", "RET", "LOAD", "STORE", "BUY", "SELL", "FILL", "BID", "ASK", "TICK", "VWAP", "ORDER", "RISK"];
    const hex = () => (Math.random() * 65535 | 0).toString(16).toUpperCase().padStart(4, "0");
    const mkLine = () => { let s = hex() + "  "; const n = 2 + (Math.random() * 4 | 0); for (let i = 0; i < n; i++) s += WORDS[(Math.random() * WORDS.length) | 0] + " " + hex() + "   "; return s; };
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); lh = Math.max(11, 16 * k); lines = Array.from({ length: Math.ceil(h / lh) + 2 }, mkLine); },
      frame(t, dt) {
        sky(ctx, w, h, [[0, "#010503"], [1, "#04100a"]]);
        scroll += 20 * k * dt; while (scroll >= lh) { scroll -= lh; lines.shift(); lines.push(mkLine()); }
        ctx.font = `${Math.max(9, 12 * k)}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`; ctx.textBaseline = "top";
        for (let i = 0; i < lines.length; i++) { const f = i / lines.length; ctx.fillStyle = `rgba(70,255,150,${0.16 + 0.28 * f})`; ctx.fillText(lines[i], 16 * k, i * lh - scroll); }
        if (Math.sin(t * 5) > 0) { ctx.fillStyle = "rgba(120,255,180,0.7)"; ctx.fillRect(16 * k, h - lh * 1.6, 8 * k, lh * 0.8); }
        const fl = 0.9 + 0.1 * Math.sin(t * 37) + (Math.random() < 0.02 ? 0.06 : 0);
        ctx.globalAlpha = fl; glowDot(ctx, w / 2, h / 2, Math.max(w, h) * 0.7, "40,255,140", 0.1); ctx.globalAlpha = 1;
        const y = ((t * 0.12) % 1.4 - 0.2) * h, bg = ctx.createLinearGradient(0, y - 70 * k, 0, y + 70 * k);
        bg.addColorStop(0, "rgba(120,255,180,0)"); bg.addColorStop(0.5, "rgba(120,255,180,0.09)"); bg.addColorStop(1, "rgba(120,255,180,0)");
        ctx.fillStyle = bg; ctx.fillRect(0, y - 70 * k, w, 140 * k);
        ctx.fillStyle = "rgba(0,0,0,0.3)"; const step = Math.max(3, 3.2 * k), lw = Math.max(1, k); for (let yy = 0; yy < h; yy += step) ctx.fillRect(0, yy, w, lw);
        const v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) * 0.6); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.6)");
        ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
      },
    };
  };

  const laser = (ctx) => {
    let w = 0, h = 0, k = 1, b = [];
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); b = Array.from({ length: 8 }, (_, i) => ({ x: w * (0.08 + 0.84 * i / 7), s: rnd(0.25, 0.7), p: rnd(0, T2), a: rnd(0.35, 0.8), h: i * 45 })); },
      frame(t) {
        sky(ctx, w, h, [[0, "#04030c"], [1, "#0a0618"]]); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
        const L = Math.hypot(w, h) * 1.1;
        for (const q of b) {
          const ang = Math.PI / 2 + Math.sin(t * q.s + q.p) * q.a, x1 = q.x + Math.cos(ang) * L, y1 = Math.sin(ang) * L, col = `${(q.h + t * 12) % 360},100%,60%`;
          glowDot(ctx, q.x, 0, 60 * k, "200,150,255", 0.25);
          ctx.strokeStyle = `hsla(${col},0.09)`; ctx.lineWidth = 8 * k; ctx.beginPath(); ctx.moveTo(q.x, 0); ctx.lineTo(x1, y1); ctx.stroke();
          ctx.strokeStyle = `hsla(${col},0.9)`; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.moveTo(q.x, 0); ctx.lineTo(x1, y1); ctx.stroke();
        }
        ctx.globalCompositeOperation = "source-over";
      },
    };
  };

  const nightdrive = (ctx) => {
    let w = 0, h = 0, k = 1, str = [], dots = [];
    const mk = (init) => { const dir = Math.random() < 0.5 ? 1 : -1, y = rnd(0.62, 0.96) * h, m = (y / h - 0.6) / 0.4; return { y, dir, m, v: dir * rnd(120, 400) * k * (0.4 + m * 1.4), len: rnd(70, 240) * k * (0.5 + m * 1.3), x: init ? rnd(-w * 0.1, w * 1.1) : (dir > 0 ? -150 * k : w + 150 * k), col: dir > 0 ? "255,70,60" : "255,244,220" }; };
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); str = Array.from({ length: 44 }, () => mk(true)); dots = Array.from({ length: 34 }, () => ({ x: rnd(0, w), y: h * 0.6 - rnd(0, 18) * k, r: rnd(3, 11) * k, c: ["255,200,120", "120,200,255", "255,90,120"][(Math.random() * 3) | 0], p: rnd(0, T2) })); },
      frame(t, dt) {
        sky(ctx, w, h, [[0, "#05050f"], [0.45, "#1c0f35"], [0.6, "#6a2a6e"], [0.6, "#0c0a12"], [1, "#050508"]]);
        ctx.globalCompositeOperation = "lighter";
        for (const d of dots) glowDot(ctx, d.x, d.y, d.r * 2.6, d.c, 0.4 + 0.2 * Math.sin(t * 1.5 + d.p));
        ctx.lineCap = "round";
        for (const s of str) {
          s.x += s.v * dt;
          if ((s.dir > 0 && s.x - s.len > w) || (s.dir < 0 && s.x + s.len < 0)) Object.assign(s, mk(false));
          const g = ctx.createLinearGradient(s.x - s.dir * s.len, 0, s.x, 0); g.addColorStop(0, `rgba(${s.col},0)`); g.addColorStop(1, `rgba(${s.col},1)`);
          ctx.strokeStyle = g; ctx.lineWidth = (1.6 + 4 * s.m) * k; ctx.beginPath(); ctx.moveTo(s.x - s.dir * s.len, s.y); ctx.lineTo(s.x, s.y); ctx.stroke();
        }
        ctx.globalCompositeOperation = "source-over";
      },
    };
  };

  const towers = (ctx) => {
    let w = 0, h = 0, k = 1, bg = null, warm = [], cool = [];
    return {
      resize(W, H) {
        w = W; h = H; k = kOf(w, h); bg = offscreen(w, h); const g = bg.getContext("2d");
        sky(g, w, h, [[0, "#0b0b24"], [0.7, "#2a1450"], [1, "#6b2a63"]]); warm = []; cool = [];
        for (let layer = 0; layer < 3; layer++) {
          const fr = layer === 2, base = h, shade = ["#1a1540", "#120f30", "#07060f"][layer]; let x = -rnd(0, 20) * k;
          while (x < w) {
            const bw = rnd(36, 90) * k * (fr ? 1 : 0.8), bh = h * rnd(0.22, 0.5) * [0.8, 0.95, 1.15][layer] ;
            g.fillStyle = shade; g.fillRect(x, base - bh, bw, bh);
            if (fr) {
              const ws = Math.max(2, 4.5 * k), step = ws * 2.1;
              for (let yy = base - bh + step; yy < base - step; yy += step) for (let xx = x + step * 0.6; xx < x + bw - ws; xx += step) (Math.random() < 0.7 ? warm : cool).push({ x: xx, y: yy, s: ws, on: Math.random() < 0.3 });
            } else { g.fillStyle = "rgba(255,200,120,0.18)"; const ws = Math.max(1.5, 3 * k), step = ws * 2.6; for (let yy = base - bh + step; yy < base - step; yy += step) for (let xx = x + step; xx < x + bw - ws; xx += step) if (Math.random() < 0.18) g.fillRect(xx, yy, ws, ws); }
            x += bw + rnd(0, 6) * k;
          }
        }
      },
      frame(t, dt) {
        ctx.drawImage(bg, 0, 0, w, h);
        for (const list of [warm, cool]) { const n = Math.max(1, Math.round(dt * 7)); for (let i = 0; i < n; i++) { const q = list[(Math.random() * list.length) | 0]; if (q) q.on = !q.on; } }
        ctx.fillStyle = "rgba(255,214,120,0.9)"; ctx.beginPath(); for (const q of warm) if (q.on) ctx.rect(q.x, q.y, q.s, q.s); ctx.fill();
        ctx.fillStyle = "rgba(150,210,255,0.85)"; ctx.beginPath(); for (const q of cool) if (q.on) ctx.rect(q.x, q.y, q.s, q.s); ctx.fill();
      },
    };
  };

  const zenwaves = (ctx) => {
    let w = 0, h = 0, k = 1;
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); },
      frame(t) {
        sky(ctx, w, h, [[0, "#0a1a2e"], [1, "#123f52"]]);
        ctx.globalCompositeOperation = "lighter"; glowDot(ctx, w * 0.78, h * 0.24, Math.min(w, h) * 0.5, "200,230,255", 0.22); ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "rgba(235,246,255,0.85)"; ctx.beginPath(); ctx.arc(w * 0.78, h * 0.24, Math.min(w, h) * 0.05, 0, T2); ctx.fill();
        for (let i = 0; i < 5; i++) {
          const base = 0.5 + i * 0.1, amp = (14 + i * 6) * k, f1 = 0.006 / k * (1 + i * 0.25), s = 0.25 + i * 0.07;
          ctx.fillStyle = `hsla(${185 + i * 16},55%,${26 + i * 7}%,${0.3 + i * 0.1})`; ctx.beginPath(); ctx.moveTo(0, h);
          for (let x = 0; x <= w + 14; x += 14) ctx.lineTo(x, h * base + Math.sin(x * f1 + t * s + i) * amp + Math.sin(x * f1 * 2.1 - t * s * 0.7) * amp * 0.5);
          ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
        }
      },
    };
  };

  const mist = (ctx) => {
    let w = 0, h = 0, k = 1, bl = [];
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); const m = Math.min(w, h); bl = Array.from({ length: 14 }, () => ({ x: rnd(0, w), y: rnd(0, h), r: m * rnd(0.22, 0.5), vx: rnd(-9, 9) * k, vy: rnd(-3, 3) * k, c: ["90,170,200", "150,120,210", "80,190,170", "120,150,220"][(Math.random() * 4) | 0] })); },
      frame(t, dt) {
        sky(ctx, w, h, [[0, "#070b14"], [1, "#0f1826"]]); ctx.globalCompositeOperation = "lighter";
        for (const b of bl) { b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < -b.r) b.x = w + b.r; if (b.x > w + b.r) b.x = -b.r; if (b.y < -b.r) b.y = h + b.r; if (b.y > h + b.r) b.y = -b.r; glowDot(ctx, b.x, b.y, b.r, b.c, 0.17); }
        ctx.globalCompositeOperation = "source-over";
      },
    };
  };

  const bubbles = (ctx) => {
    let w = 0, h = 0, k = 1, bb = [];
    const mk = (init) => ({ x: rnd(0, w), y: init ? rnd(0, h) : h + 20 * k, r: rnd(4, 17) * k, vy: rnd(14, 46) * k, ph: rnd(0, T2) });
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); bb = Array.from({ length: 55 }, () => mk(true)); },
      frame(t, dt) {
        sky(ctx, w, h, [[0, "#04202c"], [0.55, "#06485a"], [1, "#021018"]]);
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < 4; i++) {
          const x0 = w * (0.12 + i * 0.25) + Math.sin(t * 0.2 + i) * 30 * k, wd = 60 * k, g = ctx.createLinearGradient(0, 0, 0, h * 0.9);
          g.addColorStop(0, `rgba(170,240,255,${0.07 + 0.03 * Math.sin(t * 0.5 + i)})`); g.addColorStop(1, "rgba(170,240,255,0)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + wd, 0); ctx.lineTo(x0 + wd * 2.2 - 90 * k, h * 0.9); ctx.lineTo(x0 - 90 * k, h * 0.9); ctx.closePath(); ctx.fill();
        }
        ctx.globalCompositeOperation = "source-over";
        for (const b of bb) {
          b.y -= b.vy * dt; b.x += Math.sin(t * 1.2 + b.ph) * 10 * k * dt; if (b.y < -b.r * 2) Object.assign(b, mk(false));
          ctx.fillStyle = "rgba(150,220,255,0.07)"; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, T2); ctx.fill();
          ctx.strokeStyle = "rgba(190,240,255,0.38)"; ctx.lineWidth = Math.max(1, k); ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.beginPath(); ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, Math.max(1, b.r * 0.2), 0, T2); ctx.fill();
        }
      },
    };
  };

  const leaves = (ctx) => {
    let w = 0, h = 0, k = 1, lv = [];
    const mk = (init) => ({ x: rnd(0, w), y: init ? rnd(0, h) : -20 * k, vy: rnd(24, 60) * k, s: rnd(10, 22) * k, rot: rnd(0, T2), vr: rnd(-1.4, 1.4), ph: rnd(0, T2), hue: rnd(8, 42), l: rnd(38, 54) });
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); lv = Array.from({ length: 38 }, () => mk(true)); },
      frame(t, dt) {
        sky(ctx, w, h, [[0, "#1a0f0a"], [0.6, "#3b1d0f"], [1, "#6b3414"]]);
        ctx.globalCompositeOperation = "lighter"; glowDot(ctx, w * 0.82, h * 0.7, Math.min(w, h) * 0.65, "255,170,70", 0.26); ctx.globalCompositeOperation = "source-over";
        for (const l of lv) {
          l.y += l.vy * dt; l.x += (Math.sin(t * 0.9 + l.ph) * 26 * k + 10 * k) * dt; l.rot += l.vr * dt;
          if (l.y > h + 20 * k || l.x > w + 30 * k) Object.assign(l, mk(false));
          ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.rot); ctx.fillStyle = `hsla(${l.hue},80%,${l.l}%,0.85)`;
          ctx.beginPath(); ctx.ellipse(0, 0, l.s, l.s * 0.45, 0, 0, T2); ctx.fill();
          ctx.strokeStyle = "rgba(60,20,0,0.4)"; ctx.lineWidth = Math.max(0.5, 0.7 * k); ctx.beginPath(); ctx.moveTo(-l.s, 0); ctx.lineTo(l.s, 0); ctx.stroke(); ctx.restore();
        }
      },
    };
  };

  const jellyfish = (ctx) => {
    let w = 0, h = 0, k = 1, jf = [];
    const mk = (init) => ({ x: rnd(0.05, 0.95) * w, y: init ? rnd(0, h) : h + 90 * k, s: rnd(38, 80) * k, vy: rnd(5, 14) * k, ph: rnd(0, T2), hue: [300, 190, 265, 330][(Math.random() * 4) | 0] });
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); jf = Array.from({ length: 6 }, () => mk(true)); },
      frame(t, dt) {
        sky(ctx, w, h, [[0, "#020816"], [0.5, "#041a33"], [1, "#031126"]]); ctx.globalCompositeOperation = "lighter";
        for (const j of jf) {
          j.y -= j.vy * dt; j.x += Math.sin(t * 0.3 + j.ph) * 6 * k * dt; if (j.y < -140 * k) Object.assign(j, mk(false));
          const pulse = Math.sin(t * 1.6 + j.ph), bw = j.s * (1 + 0.12 * pulse), bh = j.s * (0.8 - 0.15 * pulse);
          ctx.strokeStyle = `hsla(${j.hue},90%,72%,0.3)`; ctx.lineWidth = Math.max(1, k);
          for (let i = 0; i < 6; i++) { ctx.beginPath(); const x0 = j.x + (i - 2.5) * bw * 0.3; ctx.moveTo(x0, j.y); for (let q = 1; q <= 6; q++) ctx.lineTo(x0 + Math.sin(t * 2 + j.ph + i + q * 0.6) * bw * 0.16 * (q / 6), j.y + q * j.s * 0.24); ctx.stroke(); }
          ctx.save(); ctx.translate(j.x, j.y); ctx.scale(1, bh / bw);
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, bw); g.addColorStop(0, `hsla(${j.hue},90%,72%,0.55)`); g.addColorStop(0.7, `hsla(${j.hue},90%,60%,0.25)`); g.addColorStop(1, `hsla(${j.hue},90%,55%,0)`);
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, bw, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.restore();
        }
        ctx.globalCompositeOperation = "source-over";
      },
    };
  };

  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const mkSprite = (hue, size = 48, sat = 90, lig = 58) => {
    const c = offscreen(size, size), g = c.getContext("2d"), r = size / 2, gr = g.createRadialGradient(r, r, 0, r, r, r);
    gr.addColorStop(0, `hsla(${hue},${sat}%,${lig + 22}%,1)`); gr.addColorStop(0.3, `hsla(${hue},${sat}%,${lig}%,0.5)`); gr.addColorStop(1, `hsla(${hue},${sat}%,${lig}%,0)`);
    g.fillStyle = gr; g.fillRect(0, 0, size, size); return c;
  };

  const blackhole = (ctx) => {
    let w = 0, h = 0, k = 1, cx = 0, cy = 0, R = 0, st = [], P = [], sty = [];
    const TILT = -0.16, cT = Math.cos(TILT), sT = Math.sin(TILT);
    const COLS = ["255,248,230", "255,222,160", "255,180,90", "246,128,50", "210,84,32", "150,52,26"];
    const mk = () => { const r = 1.4 + Math.pow(Math.random(), 1.6) * 4.6; return { r, a: rnd(0, T2), w: 1.1 / Math.pow(r, 1.5), s: rnd(1.1, 2.6), ca: 1, sa: 0, ci: clampN(Math.floor((r - 1.4) / 4.6 * 6), 0, 5) }; };
    return {
      resize(W, H) {
        w = W; h = H; k = kOf(w, h); cx = w * 0.5; cy = h * 0.5; R = Math.min(w, h) * 0.15;
        st = starsOf(w, h, 130, k); P = Array.from({ length: 2100 }, mk);
        sty = COLS.map((c) => [0.3, 0.55, 0.8, 1].map((a) => `rgba(${c},${a})`));
      },
      frame(t, dt) {
        sky(ctx, w, h, [[0, "#010104"], [1, "#07040e"]]); drawStars(ctx, st, t, 0.5);
        ctx.globalCompositeOperation = "lighter"; glowDot(ctx, cx, cy, R * 6.5, "255,130,50", 0.13);
        for (const p of P) { p.a += p.w * dt * 2.6; p.ca = Math.cos(p.a); p.sa = Math.sin(p.a); }
        const lvl = (p, dim) => Math.max(0, Math.min(3, Math.floor((0.3 + 0.7 * (0.5 - 0.5 * p.ca)) * 4) - dim));
        for (const p of P) {   // back of the disk, hidden where it passes behind the hole
          if (p.sa >= 0) continue;
          const dx = p.ca * p.r * R, dy = p.sa * p.r * R * 0.17, X = cx + dx * cT - dy * sT, Y = cy + dx * sT + dy * cT;
          if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) < R * R) continue;
          ctx.fillStyle = sty[p.ci][lvl(p, 0)]; ctx.fillRect(X, Y, p.s * k, p.s * k);
        }
        for (const p of P) {   // lensing: the far side of the disk bends over and under the hole as a bright ring
          if (p.r > 3.2) continue;
          const RR = R * (1.08 + (p.r - 1.4) * 0.06), top = p.sa < 0;
          ctx.fillStyle = sty[Math.min(2, p.ci)][lvl(p, top ? 0 : 1)];
          ctx.fillRect(cx + p.ca * RR, cy + p.sa * RR * (top ? 1 : 0.9), p.s * k, p.s * k);
        }
        ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(cx, cy, R * 0.99, 0, T2); ctx.fill();
        ctx.globalCompositeOperation = "lighter";
        [[9, 0.06], [4.4, 0.18], [1.6, 0.85]].forEach(([lw, a]) => { ctx.strokeStyle = `rgba(255,228,190,${a})`; ctx.lineWidth = lw * k; ctx.beginPath(); ctx.arc(cx, cy, R * 1.03, 0, T2); ctx.stroke(); });
        for (const p of P) {   // near side passes in front
          if (p.sa < 0) continue;
          const dx = p.ca * p.r * R, dy = p.sa * p.r * R * 0.17;
          ctx.fillStyle = sty[p.ci][lvl(p, 0)]; ctx.fillRect(cx + dx * cT - dy * sT, cy + dx * sT + dy * cT, p.s * k, p.s * k);
        }
        ctx.globalCompositeOperation = "source-over";
      },
    };
  };

  const julia = (ctx) => {
    let w = 0, h = 0, sw = 0, sh = 0, off = null, og = null, img = null, px = null;
    // a dark, muted palette: deep indigo -> violet -> teal. The set itself stays near-black so candles read clearly.
    const PAL = new Uint8Array(256 * 3);
    for (let i = 0; i < 256; i++) { const u = i / 256; PAL[i * 3] = 255 * (0.34 + 0.34 * Math.cos(T2 * (u + 0.62))); PAL[i * 3 + 1] = 255 * (0.26 + 0.26 * Math.cos(T2 * (u + 0.80))); PAL[i * 3 + 2] = 255 * (0.5 + 0.42 * Math.cos(T2 * (u + 0.94))); }
    return {
      resize(W, H) { w = W; h = H; sw = clampN(Math.floor(w / 3), 96, 220); sh = Math.max(54, Math.round(sw * h / w)); off = offscreen(sw, sh); og = off.getContext("2d"); img = og.createImageData(sw, sh); px = new Uint32Array(img.data.buffer); },
      frame(t) {
        const a = t * 0.06, cr = -0.7269 + 0.028 * Math.cos(a), ci = 0.1889 + 0.028 * Math.sin(a * 1.3), span = 3.2 / (1 + 0.1 * Math.sin(t * 0.07)), asp = sh / sw;
        let i = 0;
        for (let y = 0; y < sh; y++) {
          const zy0 = (y / sh - 0.5) * span * asp;
          for (let x = 0; x < sw; x++) {
            let zx = (x / sw - 0.5) * span, zy = zy0, n = 0, m2 = 0;
            for (; n < 46; n++) { const x2 = zx * zx, y2 = zy * zy; m2 = x2 + y2; if (m2 > 256) break; zy = 2 * zx * zy + ci; zx = x2 - y2 + cr; }
            if (n >= 46) { px[i++] = 0xff0c0608; continue; }
            const mu = n + 1 - Math.log(0.5 * Math.log(m2)) / Math.LN2, idx = ((mu * 6 + t * 5) | 0) & 255, f = 0.06 + 0.5 * (1 - Math.exp(-mu / 9)), p3 = idx * 3;
            px[i++] = 0xff000000 | ((PAL[p3 + 2] * f) << 16) | ((PAL[p3 + 1] * f) << 8) | (PAL[p3] * f);
          }
        }
        og.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "low"; ctx.drawImage(off, 0, 0, w, h);
      },
    };
  };

  const inkflow = (ctx) => {
    let w = 0, h = 0, k = 1, P = [], bk = [];
    const NB = 12, COL = Array.from({ length: NB }, (_, i) => `hsla(${196 + i * 11},95%,62%,0.5)`);
    const ang = (x, y, t) => { const s = 0.0034 / k; return (Math.sin(x * s * 1.7 + t * 0.23) + Math.sin(y * s * 2.1 - t * 0.19) + Math.sin((x + y) * s * 1.2 + t * 0.11) + Math.sin(Math.hypot(x - w / 2, y - h / 2) * s * 1.5 - t * 0.2)) * 0.95; };
    const mk = (init) => ({ x: rnd(0, w), y: rnd(0, h), life: rnd(2, 7) * (init ? Math.random() : 1) });
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); P = Array.from({ length: 950 }, () => mk(true)); bk = Array.from({ length: NB }, () => []); ctx.fillStyle = "#04050c"; ctx.fillRect(0, 0, w, h); },
      frame(t, dt) {
        ctx.fillStyle = `rgba(4,5,12,${clampN(1 - Math.exp(-dt * 4.5), 0.03, 0.22)})`; ctx.fillRect(0, 0, w, h);
        for (const b of bk) b.length = 0;
        const sp = 75 * k * dt;
        for (const p of P) {
          const a = ang(p.x, p.y, t), nx = p.x + Math.cos(a) * sp, ny = p.y + Math.sin(a) * sp, c = clampN(Math.floor((0.5 + 0.5 * Math.sin(a * 0.8 + t * 0.12)) * NB), 0, NB - 1);
          bk[c].push(p.x, p.y, nx, ny); p.x = nx; p.y = ny; p.life -= dt;
          if (p.life <= 0 || nx < -10 || ny < -10 || nx > w + 10 || ny > h + 10) Object.assign(p, mk(false));
        }
        ctx.globalCompositeOperation = "lighter"; ctx.lineWidth = 1.5 * k; ctx.lineCap = "round";
        bk.forEach((b, i) => { if (!b.length) return; ctx.strokeStyle = COL[i]; ctx.beginPath(); for (let j = 0; j < b.length; j += 4) { ctx.moveTo(b[j], b[j + 1]); ctx.lineTo(b[j + 2], b[j + 3]); } ctx.stroke(); });
        ctx.globalCompositeOperation = "source-over";
      },
    };
  };

  const kaleido = (ctx) => {
    let w = 0, h = 0, k = 1, B = [], spr = [];
    const N = 8, TR = 15;
    return {
      resize(W, H) {
        w = W; h = H; k = kOf(w, h); spr = Array.from({ length: 8 }, (_, i) => mkSprite(i * 45 + 190, 56, 85, 55));
        B = Array.from({ length: 12 }, () => ({ rad: rnd(0.16, 0.68), sr: rnd(0.08, 0.3), sa: rnd(0.06, 0.24), p: rnd(0, T2), p2: rnd(0, T2), s: rnd(0.02, 0.05), h: rnd(0, 140) }));
      },
      frame(t) {
        ctx.fillStyle = "#04020c"; ctx.fillRect(0, 0, w, h);
        const cx = w / 2, cy = h / 2, M = Math.min(w, h), wedge = T2 / N;
        const at = (b, tt) => { const wa = (0.5 + 0.5 * Math.sin(tt * b.sa + b.p2)) * wedge, rad = M * b.rad * (0.62 + 0.38 * Math.sin(tt * b.sr + b.p)); return [Math.cos(wa) * rad, Math.sin(wa) * rad]; };
        ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round"; ctx.lineJoin = "round";
        for (let m = 0; m < N; m++) {
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(m * wedge + t * 0.025); if (m & 1) ctx.scale(1, -1);
          for (const b of B) {
            ctx.strokeStyle = `hsla(${(b.h + 190 + t * 3) % 360},85%,62%,0.4)`; ctx.lineWidth = 2 * k; ctx.beginPath();
            for (let s = 0; s < TR; s++) { const [x, y] = at(b, t - s * 0.35); s ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
            ctx.stroke();
            const [hx, hy] = at(b, t), sz = M * b.s; ctx.globalAlpha = 0.7; ctx.drawImage(spr[(((b.h + t * 3) / 45) | 0) & 7], hx - sz, hy - sz, sz * 2, sz * 2); ctx.globalAlpha = 1;
          }
          ctx.restore();
        }
        glowDot(ctx, cx, cy, M * 0.12, "180,200,255", 0.1); ctx.globalCompositeOperation = "source-over";
      },
    };
  };

  const oilslick = (ctx) => {
    let w = 0, h = 0, sw = 0, sh = 0, off = null, og = null, img = null, px = null, bl = [];
    return {
      resize(W, H) {
        w = W; h = H; sw = clampN(Math.floor(w / 4), 80, 176); sh = Math.max(45, Math.round(sw * h / w)); off = offscreen(sw, sh); og = off.getContext("2d"); img = og.createImageData(sw, sh); px = new Uint32Array(img.data.buffer);
        bl = Array.from({ length: 6 }, () => ({ fx: rnd(0.05, 0.16), fy: rnd(0.04, 0.14), px: rnd(0, T2), py: rnd(0, T2), r: rnd(0.1, 0.17) }));
      },
      frame(t) {
        const B = bl.map((b) => ({ x: (0.5 + 0.38 * Math.sin(t * b.fx + b.px)) * sw, y: (0.5 + 0.36 * Math.sin(t * b.fy + b.py)) * sh, r2: b.r * sh * b.r * sh }));
        let i = 0;
        for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
          let f = 0; for (let q = 0; q < B.length; q++) { const b = B[q], dx = x - b.x, dy = y - b.y; f += b.r2 / (dx * dx + dy * dy + 1); }
          let r, g, bb;
          if (f < 0.8) { const v = f / 0.8, e = v * v * v; r = 4 + e * 12; g = 6 + e * 18; bb = 14 + e * 42; }   // faint cool halo around the drops
          else {
            // a dark, glossy drop: near-black chrome inside, with a thin rainbow film only at the edge
            const u = Math.min(f - 0.8, 2.2), rim = Math.exp(-u * 5.5), band = 0.5 + 0.5 * Math.cos(u * 4.2 + t * 0.1), lum = 0.05 + 0.09 * band + 0.95 * rim, ph = u * 1.1 + t * 0.02;
            r = (0.35 + 0.35 * Math.cos(T2 * ph)) * lum * 255 + rim * 30; g = (0.35 + 0.35 * Math.cos(T2 * (ph + 0.33))) * lum * 255 + rim * 30; bb = (0.4 + 0.4 * Math.cos(T2 * (ph + 0.67))) * lum * 255 + rim * 34;
          }
          px[i++] = 0xff000000 | ((bb > 255 ? 255 : bb) << 16) | ((g > 255 ? 255 : g) << 8) | (r > 255 ? 255 : r);
        }
        og.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "low"; ctx.drawImage(off, 0, 0, w, h);
      },
    };
  };

  const tesseract = (ctx) => {
    let w = 0, h = 0, k = 1;
    const V = [], E = [];
    for (let i = 0; i < 16; i++) V.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
    for (let i = 0; i < 16; i++) for (let b = 0; b < 4; b++) { const j = i ^ (1 << b); if (j > i) E.push([i, j]); }
    const rot = (a, b, ang) => { const c = Math.cos(ang), s = Math.sin(ang); return [a * c - b * s, a * s + b * c]; };
    // project 4D -> 3D -> 2D with a far camera, then scale to a fixed size so the shape never flies off the screen
    const project = (t, target, cx, cy) => {
      const P = V.map((v) => {
        let [x, y, z, q] = v;
        [x, q] = rot(x, q, t * 0.2); [y, z] = rot(y, z, t * 0.15); [x, y] = rot(x, y, t * 0.07); [z, q] = rot(z, q, t * 0.11);
        const f4 = 1 / (4.4 - q); x *= f4; y *= f4; z *= f4; const f3 = 1 / (3.6 - z * 3);
        return { x: x * f3, y: y * f3, d: q };
      });
      const r = Math.max(...P.map((p) => Math.hypot(p.x, p.y))) || 1;
      return P.map((p) => ({ X: cx + (p.x / r) * target, Y: cy + (p.y / r) * target, d: p.d }));
    };
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); },
      frame(t) {
        sky(ctx, w, h, [[0, "#04060f"], [1, "#0a0820"]]);
        const cx = w / 2, cy = h / 2, M = Math.min(w, h);
        ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
        [[0.42, 0.9, 1.7, 0], [0.22, 0.32, 1.1, 2.3]].forEach(([sc, al, lw, ph]) => {
          const P = project(t + ph, M * sc, cx, cy);
          for (const [a, b] of E) {
            const A = P[a], Bp = P[b], hue = (205 + (A.d + Bp.d) * 30 + t * 4) % 360;
            ctx.strokeStyle = `hsla(${hue},90%,60%,${0.07 * al})`; ctx.lineWidth = lw * 6 * k; ctx.beginPath(); ctx.moveTo(A.X, A.Y); ctx.lineTo(Bp.X, Bp.Y); ctx.stroke();
            ctx.strokeStyle = `hsla(${hue},90%,70%,${al * 0.8})`; ctx.lineWidth = lw * k; ctx.beginPath(); ctx.moveTo(A.X, A.Y); ctx.lineTo(Bp.X, Bp.Y); ctx.stroke();
          }
          for (const p of P) glowDot(ctx, p.X, p.Y, (6 + p.d * 2) * k * (sc > 0.3 ? 1 : 0.65), "190,225,255", 0.5 * al);
        });
        ctx.globalCompositeOperation = "source-over";
      },
    };
  };

  const helix = (ctx) => {
    let w = 0, h = 0, k = 1;
    const LAYERS = [{ y: 0.3, A: 0.06, L: 0.62, sp: 0.5, a: 0.28, lw: 3.4, rung: 5 }, { y: 0.55, A: 0.1, L: 0.46, sp: 0.8, a: 0.55, lw: 2.2, rung: 4 }, { y: 0.78, A: 0.15, L: 0.34, sp: 1.15, a: 0.95, lw: 1.7, rung: 3 }];
    const BASE = ["#33d6ff", "#ff4fb8", "#ffc14a", "#6dff9c"];
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); },
      frame(t) {
        sky(ctx, w, h, [[0, "#04101c"], [1, "#071a2a"]]);
        ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
        LAYERS.forEach((L, li) => {
          const cy = h * L.y, A = h * L.A, Lw = w * L.L, step = Math.max(5, 7 * k), al = L.a;
          for (let strand = 0; strand < 2; strand++) {
            const sg = strand ? -1 : 1;
            for (let x = 0; x < w; x += step) {
              const ph1 = (x / Lw) * T2 + t * L.sp, ph2 = ph1 + step / Lw * T2, y1 = cy + Math.sin(ph1) * A * sg, y2 = cy + Math.sin(ph2) * A * sg, z = Math.cos(ph1) * sg;
              const depth = 0.4 + 0.6 * (0.5 + 0.5 * z);
              ctx.strokeStyle = strand ? `rgba(255,90,190,${al * depth})` : `rgba(60,210,255,${al * depth})`; ctx.lineWidth = L.lw * k * (0.6 + 0.6 * depth);
              ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x + step, y2); ctx.stroke();
            }
          }
          let n = 0;
          for (let x = 0; x < w; x += step * L.rung, n++) {
            const ph = (x / Lw) * T2 + t * L.sp, ya = cy + Math.sin(ph) * A, yb = cy - Math.sin(ph) * A, z = Math.cos(ph), depth = 0.35 + 0.65 * (0.5 + 0.5 * Math.abs(z));
            ctx.strokeStyle = `rgba(180,225,255,${al * 0.32 * depth})`; ctx.lineWidth = Math.max(1, k * (0.8 + li * 0.4)); ctx.beginPath(); ctx.moveTo(x, ya); ctx.lineTo(x, yb); ctx.stroke();
            glowDot(ctx, x, ya, (3.5 + li * 2) * k * (0.7 + 0.5 * (0.5 + 0.5 * z)), n % 2 ? "255,120,200" : "70,220,255", al * 0.75);
            glowDot(ctx, x, yb, (3.5 + li * 2) * k * (0.7 + 0.5 * (0.5 - 0.5 * z)), n % 2 ? "255,200,90" : "110,255,160", al * 0.75);
          }
        });
        ctx.globalCompositeOperation = "source-over";
      },
    };
  };

  const synapse = (ctx) => {
    let w = 0, h = 0, k = 1, N = [], pulses = [];
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); N = Array.from({ length: Math.round(clampN(w * h / 7500, 36, 78)) }, () => ({ x: rnd(0, w), y: rnd(0, h), vx: rnd(-14, 14) * k, vy: rnd(-14, 14) * k, p: rnd(0, T2) })); pulses = []; },
      frame(t, dt) {
        sky(ctx, w, h, [[0, "#050912"], [1, "#0a1020"]]);
        const D = Math.min(w, h) * 0.26, D2 = D * D, ed = [];
        for (const n of N) { n.x += n.vx * dt; n.y += n.vy * dt; if (n.x < 0 || n.x > w) n.vx *= -1; if (n.y < 0 || n.y > h) n.vy *= -1; }
        ctx.globalCompositeOperation = "lighter"; ctx.lineWidth = Math.max(1, k);
        for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
          const dx = N[i].x - N[j].x, dy = N[i].y - N[j].y, d2 = dx * dx + dy * dy;
          if (d2 < D2) { const a = 1 - d2 / D2; ed.push([i, j]); ctx.strokeStyle = `rgba(90,170,255,${a * 0.38})`; ctx.beginPath(); ctx.moveTo(N[i].x, N[i].y); ctx.lineTo(N[j].x, N[j].y); ctx.stroke(); }
        }
        if (ed.length && Math.random() < dt * 5 && pulses.length < 34) { const e = ed[(Math.random() * ed.length) | 0], f = Math.random() < 0.5; pulses.push({ a: f ? e[0] : e[1], b: f ? e[1] : e[0], u: 0, s: rnd(0.8, 1.6), hue: Math.random() < 0.6 ? "255,90,200" : "255,200,90" }); }
        for (let i = pulses.length - 1; i >= 0; i--) {
          const p = pulses[i]; p.u += dt * p.s;
          if (p.u >= 1) { // arrive: fire onward along another nearby edge, or stop
            const nx = ed.filter((e) => e[0] === p.b || e[1] === p.b);
            if (nx.length && Math.random() < 0.8 && pulses.length < 40) { const e = nx[(Math.random() * nx.length) | 0]; pulses[i] = { a: p.b, b: e[0] === p.b ? e[1] : e[0], u: 0, s: p.s, hue: p.hue }; } else pulses.splice(i, 1);
            continue;
          }
          const A = N[p.a], B = N[p.b], x = A.x + (B.x - A.x) * p.u, y = A.y + (B.y - A.y) * p.u;
          glowDot(ctx, x, y, 11 * k, p.hue, 0.9);
        }
        for (const n of N) glowDot(ctx, n.x, n.y, (5 + 1.6 * Math.sin(t * 1.4 + n.p)) * k, "150,210,255", 0.75);
        ctx.globalCompositeOperation = "source-over";
      },
    };
  };

  // Nebula: real gas clouds. The clouds are painted once into two small textures (seeded noise, so every preview
  // matches) and then only drift, turn and breathe — each frame is a few image draws plus stars, so it stays light.
  let nebTex = null;
  const nebTextures = () => {
    if (nebTex) return nebTex;
    const W = 384, H = 216, P = new Uint8Array(512);
    let seed = 1337; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 256; i++) P[i] = i;
    for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; const x = P[i]; P[i] = P[j]; P[j] = x; }
    for (let i = 0; i < 256; i++) P[i + 256] = P[i];
    const fade = (u) => u * u * (3 - 2 * u);
    const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
      const a = P[P[X] + Y], b = P[P[X + 1] + Y], c = P[P[X] + Y + 1], d = P[P[X + 1] + Y + 1], u = fade(xf), v = fade(yf);
      return ((a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v) / 255; };
    const fbm = (x, y, o) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * vn(x * f, y * f); f *= 2.03; a *= 0.5; } return s / (1 - Math.pow(0.5, o)); };
    const mk = (fn) => { const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"), im = g.createImageData(W, H), d = im.data;
      for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const [R, G, B, A] = fn(x / H, y / H, x / W, y / H); d[i] = R; d[i + 1] = G; d[i + 2] = B; d[i + 3] = A; }
      g.putImageData(im, 0, 0); return c; };
    const cl = (v) => Math.max(0, Math.min(1, v));
    // soft wide dust: deep blue into violet, with dark lanes
    const dust = mk((x, y, u) => {
      const q = fbm(x * 2.2 + 3.1, y * 2.2, 4), n = fbm(x * 1.6 + q * 1.8, y * 1.6 - q * 1.2, 5);
      const lane = cl((fbm(x * 3.4 - 7, y * 3.4 + q, 4) - 0.42) * 3.2);
      const m = cl((n - 0.36) * 2.1) * (1 - lane * 0.85), hue = cl(u * 0.8 + q * 0.5 - 0.2);
      return [30 + 110 * hue, 40 + 30 * (1 - hue), 120 + 90 * (1 - hue * 0.4), 235 * m * m]; });
    // bright filaments: magenta into a hot pink-orange heart, teal at the edges
    const glow = mk((x, y, u, v) => {
      const q = fbm(x * 2.8 - 5, y * 2.8 + 2, 4), n = fbm(x * 2.4 + q * 2.4, y * 2.4 + q * 1.6, 5);
      const fil = Math.pow(1 - Math.abs(n * 2 - 1), 4), dx = u - 0.55, dy = v - 0.5, core = cl(1 - Math.sqrt(dx * dx * 2.2 + dy * dy * 3.2) * 1.5);
      const m = cl(fil * (0.35 + core * 1.1)), hot = cl(core * 1.3 + fil * 0.2 - 0.25), edge = cl(q * 1.4 - 0.75);
      return [cl(0.55 + hot * 0.45 - edge * 0.5) * 255, cl(0.12 + hot * 0.5 + edge * 0.55) * 255, cl(0.62 - hot * 0.35 + edge * 0.2) * 255, 255 * m]; });
    return (nebTex = { dust, glow });
  };
  const nebulaCore = (ctx) => {
    let w = 0, h = 0, k = 1, st = [], big = [];
    const draw = (img, t, sp, rot, sc, ox, oy, a) => {
      const S = Math.max(w / img.width, h / img.height) * sc;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(w / 2 + Math.sin(t * sp) * w * ox, h / 2 + Math.cos(t * sp * 0.8) * h * oy);
      ctx.rotate(Math.sin(t * sp * 0.6) * rot); ctx.drawImage(img, -img.width * S / 2, -img.height * S / 2, img.width * S, img.height * S); ctx.restore();
    };
    return {
      resize(W, H) {
        w = W; h = H; k = kOf(w, h); nebTextures();
        st = starsOf(w, h, 220, k);
        big = Array.from({ length: 7 }, () => ({ x: rnd(0.08, 0.92) * w, y: rnd(0.1, 0.9) * h, r: rnd(2.5, 5) * k, p: rnd(0, T2), c: Math.random() < 0.5 ? "190,220,255" : "255,215,235" }));
      },
      frame(t) {
        sky(ctx, w, h, [[0, "#03020a"], [1, "#07041a"]]);
        drawStars(ctx, st, t, 0.55);
        const T = nebTextures(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "low";   // soft glow textures: "high" costs a lot (most of the frame without a GPU) and looks the same
        ctx.globalCompositeOperation = "lighter";
        // kept a little below full strength so price-scale numbers and candles stay readable on top
        draw(T.dust, t, 0.03, 0.05, 1.3, 0.03, 0.03, 0.68);
        draw(T.glow, t + 40, 0.022, -0.06, 1.22 + Math.sin(t * 0.05) * 0.03, 0.025, 0.02, 0.5 + 0.1 * Math.sin(t * 0.21));
        draw(T.glow, t + 90, 0.017, 0.08, 1.55, 0.04, 0.03, 0.18);   // a second, softer pass gives the gas depth
        for (const b of big) {
          const tw = 0.75 + 0.25 * Math.sin(t * 0.9 + b.p), L = b.r * 7 * tw;
          glowDot(ctx, b.x, b.y, b.r * 5, b.c, 0.5 * tw);
          ctx.strokeStyle = `rgba(${b.c},${0.35 * tw})`; ctx.lineWidth = Math.max(1, k * 0.8);
          ctx.beginPath(); ctx.moveTo(b.x - L, b.y); ctx.lineTo(b.x + L, b.y); ctx.moveTo(b.x, b.y - L); ctx.lineTo(b.x, b.y + L); ctx.stroke();
          ctx.fillStyle = "#fff"; ctx.fillRect(b.x - k, b.y - k, 2 * k, 2 * k);
        }
        ctx.globalCompositeOperation = "source-over";
      },
    };
  };


  // ===================== Seasonal drops =====================
  // Featured in their month by the panel (Christmas in December, Halloween in October), available all year under
  // Seasonal. Calm like the rest: slow snow, softly twinkling lights, a moon and drifting mist.

  // Christmas Eve: a deep blue night, snow falling in two depths, a string of warm lights in soft swags, snowy pines.
  const christmas = (ctx) => {
    let w = 0, h = 0, k = 1, st = [], flakes = [], lights = [], pines = null, bokeh = [];
    const LC = ["255,92,92", "96,224,150", "255,206,112", "255,242,220", "130,185,255"];
    return {
      resize(W, H) {
        w = W; h = H; k = kOf(w, h); st = starsOf(w, h, 70, k, 0.55);
        const n = Math.round(90 + 110 * Math.min(2, (w * h) / (1280 * 720)));
        flakes = Array.from({ length: n }, () => { const z = Math.random(); return { x: rnd(0, w), y: rnd(0, h), z, r: (0.6 + z * 1.9) * k, s: (9 + z * 26) * k, p: rnd(0, T2) }; });
        // a few big, soft out-of-focus lights drifting very slowly (like looking through a window)
        bokeh = Array.from({ length: 9 }, (_, i) => ({ x: rnd(0, w), y: rnd(h * 0.2, h * 0.75), r: rnd(40, 90) * k, c: LC[i % LC.length], p: rnd(0, T2), s: rnd(2, 5) * k }));
        // two soft swags of lights hanging across the top
        lights = []; const m = Math.max(16, Math.round(w / (64 * k)));
        for (let i = 0; i <= m; i++) { const u = i / m, f = (u * 2) % 1; lights.push({ x: u * w, y: h * 0.055 + h * 0.07 * Math.sin(Math.PI * f), c: LC[i % LC.length], p: rnd(0, T2) }); }
        // pines: drawn once (they don't move), with snow on their branches
        pines = offscreen(w, h); const g = pines.getContext("2d");
        const tree = (x, ht, col, snow) => {
          const base = h * 1.01, tiers = 4;
          for (let i = 0; i < tiers; i++) {
            const top = base - ht * (0.32 + i * 0.22), bot = base - ht * (i * 0.2), half = ht * (0.3 - i * 0.055);
            g.fillStyle = col; g.beginPath(); g.moveTo(x, top); g.lineTo(x + half, bot); g.lineTo(x - half, bot); g.closePath(); g.fill();
            g.fillStyle = snow; g.beginPath(); g.moveTo(x, top); g.lineTo(x + half * 0.42, top + (bot - top) * 0.42); g.quadraticCurveTo(x, top + (bot - top) * 0.32, x - half * 0.42, top + (bot - top) * 0.42); g.closePath(); g.fill();
          }
        };
        const row = (n, hMin, hMax, col, snow) => { for (let i = 0; i < n; i++) tree((i + 0.5 + rnd(-0.3, 0.3)) * (w / n), h * rnd(hMin, hMax), col, snow); };
        row(Math.max(6, Math.round(w / (120 * k))), 0.16, 0.26, "#0b1532", "rgba(200,220,255,0.18)");
        row(Math.max(4, Math.round(w / (210 * k))), 0.22, 0.36, "#060b1d", "rgba(225,238,255,0.32)");
        const gr = g.createLinearGradient(0, h * 0.9, 0, h); gr.addColorStop(0, "rgba(210,226,255,0)"); gr.addColorStop(1, "rgba(210,226,255,0.16)");
        g.fillStyle = gr; g.fillRect(0, h * 0.9, w, h * 0.1);                       // snow on the ground
      },
      frame(t, dt) {
        sky(ctx, w, h, [[0, "#050a1d"], [0.6, "#0b1636"], [1, "#16244f"]]);
        drawStars(ctx, st, t, 0.42);
        glowDot(ctx, w * 0.5, h * 1.08, h * 0.75, "255,170,95", 0.11);              // a warm glow from the village below
        ctx.globalCompositeOperation = "lighter";
        for (const b of bokeh) { b.x += b.s * dt; if (b.x > w + b.r) b.x = -b.r; glowDot(ctx, b.x, b.y + Math.sin(t * 0.2 + b.p) * 8 * k, b.r, b.c, 0.07 + 0.03 * Math.sin(t * 0.4 + b.p)); }
        ctx.globalCompositeOperation = "source-over";
        for (const f of flakes) if (f.z < 0.5) drawFlake(f, t, dt);                  // far snow behind the trees
        ctx.drawImage(pines, 0, 0);
        // the wire, then the bulbs (each twinkles slowly on its own)
        ctx.strokeStyle = "rgba(0,0,0,0.5)"; ctx.lineWidth = Math.max(1, 1.4 * k); ctx.beginPath();
        lights.forEach((l, i) => (i ? ctx.lineTo(l.x, l.y) : ctx.moveTo(l.x, l.y))); ctx.stroke();
        ctx.globalCompositeOperation = "lighter";
        for (const l of lights) { const tw = 0.62 + 0.38 * Math.sin(t * 0.9 + l.p); glowDot(ctx, l.x, l.y + 3 * k, 24 * k, l.c, 0.55 * tw); }
        ctx.globalCompositeOperation = "source-over";
        for (const l of lights) { ctx.fillStyle = `rgba(${l.c},0.95)`; ctx.beginPath(); ctx.ellipse(l.x, l.y + 3 * k, 2.4 * k, 3.4 * k, 0, 0, T2); ctx.fill(); }
        for (const f of flakes) if (f.z >= 0.5) drawFlake(f, t, dt);                 // near snow in front
      },
    };
    function drawFlake(f, t, dt) {
      f.y += f.s * dt; f.x += Math.sin(t * 0.5 + f.p) * (4 + f.z * 8) * k * dt;
      if (f.y > h + 4) { f.y = -4; f.x = rnd(0, w); } if (f.x < -4) f.x = w + 4; else if (f.x > w + 4) f.x = -4;
      ctx.fillStyle = `rgba(255,255,255,${0.35 + f.z * 0.55})`; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, T2); ctx.fill();
    }
  };

  // Hallows Night: a big harvest moon in a violet sky, mist drifting low, jack-o'-lanterns glowing softly, a bare tree
  // and a few bats gliding slowly past.
  const hallows = (ctx) => {
    let w = 0, h = 0, k = 1, st = [], bats = [], mist = [], lamps = [], land = null, mx = 0, my = 0, R = 0;
    const newBat = (init) => ({ x: init ? rnd(0, w) : -40 * k, y: h * rnd(0.12, 0.5), s: rnd(26, 46) * k, p: rnd(0, T2), z: rnd(0.6, 1.2), wait: init ? 0 : rnd(2, 9) });
    return {
      resize(W, H) {
        w = W; h = H; k = kOf(w, h); st = starsOf(w, h, 90, k, 0.6);
        mx = w * 0.72; my = h * 0.27; R = Math.min(w, h) * 0.13;
        bats = Array.from({ length: 3 }, () => newBat(true));
        mist = Array.from({ length: 7 }, (_, i) => ({ x: rnd(0, w), y: h * rnd(0.72, 0.92), r: Math.max(w, h) * rnd(0.18, 0.32), s: rnd(6, 14) * k * (i % 2 ? 1 : -1) }));
        lamps = [[0.14, 1], [0.235, 0.78], [0.84, 0.9]].map(([u, z], i) => ({ x: w * u, y: h * 0.935, r: 26 * k * z, p: i * 2.1 }));
        // hills + a bare tree, drawn once
        land = offscreen(w, h); const g = land.getContext("2d");
        g.fillStyle = "#07030c"; g.beginPath(); g.moveTo(0, h);
        for (let x = 0; x <= w; x += 8 * k) g.lineTo(x, h * 0.86 - Math.sin(x / w * 5.2 + 0.6) * h * 0.035 - Math.sin(x / w * 13) * h * 0.012);
        g.lineTo(w, h); g.closePath(); g.fill();
        g.strokeStyle = "#07030c"; g.lineCap = "round";
        const branch = (x, y, len, ang, wd, depth) => {
          if (depth === 0 || len < 3 * k) return;
          const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
          g.lineWidth = wd; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
          branch(x2, y2, len * 0.72, ang - rnd(0.25, 0.6), wd * 0.68, depth - 1);
          branch(x2, y2, len * 0.66, ang + rnd(0.2, 0.55), wd * 0.66, depth - 1);
        };
        branch(w * 0.06, h * 0.88, h * 0.2, -Math.PI / 2 + 0.08, 9 * k, 7);
      },
      frame(t, dt) {
        sky(ctx, w, h, [[0, "#0a0416"], [0.55, "#1b0b2c"], [1, "#2b1124"]]);
        drawStars(ctx, st, t, 0.5);
        // the moon: a warm glow, then the disc with a few soft craters
        glowDot(ctx, mx, my, R * 3.4, "255,168,82", 0.2);
        const mg = ctx.createRadialGradient(mx - R * 0.3, my - R * 0.3, R * 0.1, mx, my, R);
        mg.addColorStop(0, "#ffe2b0"); mg.addColorStop(1, "#eea04a"); ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, R, 0, T2); ctx.fill();
        for (const [a, b, c] of [[-0.28, -0.12, 0.22], [0.24, 0.22, 0.16], [0.02, 0.45, 0.1], [0.4, -0.3, 0.1]]) glowDot(ctx, mx + a * R, my + b * R, c * R, "170,92,40", 0.14);   // soft craters
        // bats glide slowly across, one at a time now and then
        ctx.fillStyle = "#0c0612";
        for (let i = 0; i < bats.length; i++) {
          const b = bats[i];
          if (b.wait > 0) { b.wait -= dt; continue; }
          b.x += b.s * dt; const y = b.y + Math.sin(t * 0.9 + b.p) * 10 * k, f = Math.sin(t * 6 + b.p), S = 15 * k * b.z;
          ctx.beginPath(); ctx.moveTo(b.x - S * 1.6, y - S * f * 0.7); ctx.quadraticCurveTo(b.x - S * 0.7, y + S * 0.15, b.x, y);
          ctx.quadraticCurveTo(b.x + S * 0.7, y + S * 0.15, b.x + S * 1.6, y - S * f * 0.7); ctx.quadraticCurveTo(b.x + S * 0.6, y - S * 0.1, b.x, y + S * 0.35);
          ctx.quadraticCurveTo(b.x - S * 0.6, y - S * 0.1, b.x - S * 1.6, y - S * f * 0.7); ctx.fill();
          if (b.x > w + 40 * k) bats[i] = newBat(false);
        }
        // low mist drifting
        for (const m of mist) { m.x += m.s * dt; if (m.x > w + m.r) m.x = -m.r; else if (m.x < -m.r) m.x = w + m.r; glowDot(ctx, m.x, m.y, m.r, "150,118,190", 0.07); }
        ctx.drawImage(land, 0, 0);
        // jack-o'-lanterns: a gentle candle flicker
        for (const l of lamps) {
          const fl = 0.78 + 0.22 * Math.sin(t * 2.3 + l.p) * Math.sin(t * 1.3 + l.p * 1.7);
          glowDot(ctx, l.x, l.y - l.r * 0.2, l.r * 3, "255,140,40", 0.22 * fl);
          const pg = ctx.createRadialGradient(l.x, l.y - l.r * 0.5, l.r * 0.1, l.x, l.y - l.r * 0.45, l.r);   // a pumpkin lit from inside
          pg.addColorStop(0, `rgba(${(200 + 40 * fl) | 0},96,24,1)`); pg.addColorStop(1, "#5a2408");
          ctx.fillStyle = pg; ctx.beginPath(); ctx.ellipse(l.x, l.y - l.r * 0.45, l.r, l.r * 0.78, 0, 0, T2); ctx.fill();
          ctx.strokeStyle = "rgba(60,22,4,0.55)"; ctx.lineWidth = Math.max(1, l.r * 0.05);
          for (const q of [-0.45, 0.45]) { ctx.beginPath(); ctx.ellipse(l.x + q * l.r * 0.55, l.y - l.r * 0.45, l.r * 0.32, l.r * 0.76, 0, 0, T2); ctx.stroke(); }   // ribs
          ctx.fillStyle = "#0d0603"; ctx.fillRect(l.x - l.r * 0.08, l.y - l.r * 1.38, l.r * 0.16, l.r * 0.3);
          ctx.fillStyle = `rgba(255,${(214 + 30 * fl) | 0},${(120 + 60 * fl) | 0},${0.95 * fl})`;   // the carved face, bright from the candle
          const e = l.r * 0.2, cy = l.y - l.r * 0.62;
          for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(l.x + sx * l.r * 0.42, cy + e); ctx.lineTo(l.x + sx * l.r * 0.2, cy + e); ctx.lineTo(l.x + sx * l.r * 0.31, cy - e * 0.7); ctx.closePath(); ctx.fill(); }
          ctx.beginPath(); ctx.moveTo(l.x - l.r * 0.5, l.y - l.r * 0.32); ctx.quadraticCurveTo(l.x, l.y - l.r * 0.02, l.x + l.r * 0.5, l.y - l.r * 0.32); ctx.quadraticCurveTo(l.x, l.y - l.r * 0.18, l.x - l.r * 0.5, l.y - l.r * 0.32); ctx.fill();
        }
      },
    };
  };

  // A soft, flat-ish disc with a slightly brighter rim: how a light looks when it's out of focus (camera bokeh).
  const bokehDisc = (ctx, x, y, r, rgb, a) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a * 0.6})`); g.addColorStop(0.62, `rgba(${rgb},${a * 0.52})`);
    g.addColorStop(0.86, `rgba(${rgb},${a * 0.62})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const snowOf = (w, h, k, n) => Array.from({ length: n }, () => { const z = Math.random(); return { x: rnd(0, w), y: rnd(0, h), z, r: (0.6 + z * 1.8) * k, s: (8 + z * 24) * k, p: rnd(0, T2) }; });
  function drawSnow(ctx, flakes, w, h, k, t, dt, front) {
    for (const f of flakes) {
      if (front !== undefined && (f.z >= 0.5) !== front) continue;
      f.y += f.s * dt; f.x += Math.sin(t * 0.5 + f.p) * (4 + f.z * 8) * k * dt;
      if (f.y > h + 4) { f.y = -4; f.x = rnd(0, w); } if (f.x < -4) f.x = w + 4; else if (f.x > w + 4) f.x = -4;
      ctx.fillStyle = `rgba(255,255,255,${0.32 + f.z * 0.55})`; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, T2); ctx.fill();
    }
  }

  // Tree Lights: Christmas-tree lights out of focus, glowing softly in the dark, with a few sharp twinkles.
  const treeLights = (ctx) => {
    let w = 0, h = 0, k = 1, orbs = [], sparks = [];
    const C = ["255,196,92", "255,96,88", "112,226,150", "255,236,206", "255,150,70", "120,170,255"];
    return {
      resize(W, H) {
        w = W; h = H; k = kOf(w, h);
        const n = Math.round(26 + 18 * Math.min(2, (w * h) / (1280 * 720)));
        orbs = Array.from({ length: n }, (_, i) => ({ x: rnd(-0.05, 1.05) * w, y: rnd(-0.05, 1.05) * h, r: rnd(28, 92) * k, c: C[i % C.length], p: rnd(0, T2), vx: rnd(-3, 3) * k, vy: rnd(-4, -1) * k }));
        sparks = Array.from({ length: 40 }, () => ({ x: rnd(0, w), y: rnd(0, h), p: rnd(0, T2), s: rnd(0.4, 1) }));
      },
      frame(t, dt) {
        sky(ctx, w, h, [[0, "#050906"], [0.6, "#08110c"], [1, "#100b06"]]);
        ctx.globalCompositeOperation = "lighter";
        for (const o of orbs) {
          o.x += o.vx * dt; o.y += o.vy * dt;
          if (o.y < -o.r) { o.y = h + o.r; o.x = rnd(0, w); } if (o.x < -o.r) o.x = w + o.r; else if (o.x > w + o.r) o.x = -o.r;
          bokehDisc(ctx, o.x, o.y, o.r * (0.96 + 0.04 * Math.sin(t * 0.5 + o.p)), o.c, 0.26 + 0.08 * Math.sin(t * 0.6 + o.p));
        }
        for (const s of sparks) { const a = Math.max(0, Math.sin(t * s.s + s.p)) ** 6; if (a > 0.02) glowDot(ctx, s.x, s.y, 6 * k, "255,240,210", 0.8 * a); }
        ctx.globalCompositeOperation = "source-over";
      },
    };
  };

  // Winter Village: snowy rooftops at night, warm windows, chimney smoke drifting up, snow and a crescent moon.
  const winterVillage = (ctx) => {
    let w = 0, h = 0, k = 1, st = [], flakes = [], town = null, glow = null, moon = null, windows = [], chimneys = [], puffs = [];
    return {
      resize(W, H) {
        w = W; h = H; k = kOf(w, h); st = starsOf(w, h, 80, k, 0.5); flakes = snowOf(w, h, k, Math.round(80 + 80 * Math.min(2, (w * h) / (1280 * 720))));
        windows = []; chimneys = []; puffs = [];
        town = offscreen(w, h); const g = town.getContext("2d");
        const row = (baseY, hMin, hMax, col, roofSnow, lit) => {
          let x = -20 * k;
          while (x < w + 20 * k) {
            const bw = rnd(70, 130) * k, bh = rnd(hMin, hMax) * h, top = baseY - bh, roof = bw * rnd(0.35, 0.5);
            g.fillStyle = col; g.fillRect(x, top, bw, bh + h);
            g.beginPath(); g.moveTo(x - 6 * k, top); g.lineTo(x + bw / 2, top - roof); g.lineTo(x + bw + 6 * k, top); g.closePath(); g.fill();
            g.fillStyle = roofSnow; g.beginPath(); g.moveTo(x - 6 * k, top); g.lineTo(x + bw / 2, top - roof); g.lineTo(x + bw + 6 * k, top);
            g.lineTo(x + bw + 2 * k, top + 4 * k); g.lineTo(x + bw / 2, top - roof + 6 * k); g.lineTo(x - 2 * k, top + 4 * k); g.closePath(); g.fill();
            if (lit) {
              if (Math.random() < 0.6) { const cx = x + bw * rnd(0.6, 0.8), cy = top - roof * 0.45; g.fillStyle = col; g.fillRect(cx, cy - 16 * k, 10 * k, 20 * k); chimneys.push({ x: cx + 5 * k, y: cy - 16 * k }); }
              const cols = Math.max(1, Math.floor(bw / (34 * k))), rows = Math.max(1, Math.floor(bh / (38 * k)));
              for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if (Math.random() < 0.55)
                windows.push({ x: x + (i + 0.5) * (bw / cols) - 6 * k, y: top + 16 * k + j * 36 * k, w: 12 * k, h: 15 * k, p: rnd(0, T2), c: Math.random() < 0.8 ? "255,196,110" : "255,150,90" });
            }
            x += bw + rnd(4, 18) * k;
          }
        };
        row(h * 0.82, 0.12, 0.2, "#152044", "rgba(200,218,250,0.3)", false);
        row(h * 0.97, 0.13, 0.24, "#070b1a", "rgba(230,240,255,0.55)", true);
        const gr = g.createLinearGradient(0, h * 0.94, 0, h); gr.addColorStop(0, "rgba(220,232,255,0)"); gr.addColorStop(1, "rgba(220,232,255,0.22)"); g.fillStyle = gr; g.fillRect(0, h * 0.94, w, h * 0.06);
        for (const c of chimneys) for (let i = 0; i < 4; i++) puffs.push({ c, a: i / 4 });
        // the windows' warm glow is drawn once; each frame it's added on top (cheap), with one slow shared breathing
        // a crescent moon: a disc with a second disc cut out of it (drawn once)
        const R = Math.min(w, h) * 0.06; moon = offscreen(R * 2 + 4, R * 2 + 4); const mg = moon.getContext("2d");
        mg.fillStyle = "#eef2ff"; mg.beginPath(); mg.arc(R + 2, R + 2, R, 0, T2); mg.fill();
        mg.globalCompositeOperation = "destination-out"; mg.beginPath(); mg.arc(R + 2 + R * 0.42, R + 2 - R * 0.18, R * 0.92, 0, T2); mg.fill();
        glow = offscreen(w, h); const gg = glow.getContext("2d");
        for (const o of windows) glowDot(gg, o.x + o.w / 2, o.y + o.h / 2, o.w * 2.2, o.c, 0.2);
      },
      frame(t, dt) {
        sky(ctx, w, h, [[0, "#040818"], [0.65, "#0b1533"], [1, "#16224a"]]);
        drawStars(ctx, st, t, 0.45);
        // crescent moon: a soft disc with a sky-coloured disc cut out of it
        const mx = w * 0.18, my = h * 0.2, R = Math.min(w, h) * 0.06;
        glowDot(ctx, mx, my, R * 4, "200,215,255", 0.14);
        ctx.drawImage(moon, mx - moon.width / 2, my - moon.height / 2);
        drawSnow(ctx, flakes, w, h, k, t, dt, false);
        // chimney smoke: soft puffs rising and fading
        for (const p of puffs) { p.a += dt * 0.08; if (p.a > 1) p.a -= 1;
          glowDot(ctx, p.c.x + Math.sin(t * 0.4 + p.a * 6) * 8 * k + p.a * 26 * k, p.c.y - p.a * 70 * k, (6 + p.a * 18) * k, "170,180,205", 0.14 * (1 - p.a)); }
        ctx.drawImage(town, 0, 0);
        // warm windows, each with a soft glow and a gentle flicker
        ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 0.5);
        ctx.drawImage(glow, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
        for (const o of windows) { const f = 0.85 + 0.15 * Math.sin(t * 0.7 + o.p); ctx.fillStyle = `rgba(${o.c},${0.85 * f})`; ctx.fillRect(o.x, o.y, o.w, o.h);
          ctx.fillStyle = "rgba(20,14,10,0.55)"; ctx.fillRect(o.x + o.w / 2 - 0.6 * k, o.y, 1.2 * k, o.h); ctx.fillRect(o.x, o.y + o.h / 2 - 0.6 * k, o.w, 1.2 * k); }
        drawSnow(ctx, flakes, w, h, k, t, dt, true);
      },
    };
  };

  // Northern Noel: northern lights rippling over snowy hills, pines and a small cabin with a warm window.
  const northernNoel = (ctx) => {
    let w = 0, h = 0, k = 1, st = [], flakes = [], land = null, win = null, sky4 = null;
    const BANDS = [{ y: 0.3, a: 0.09, sp: 0.05, c0: "60,255,170", c1: "60,200,255", hh: 0.26 }, { y: 0.4, a: 0.07, sp: -0.035, c0: "90,255,200", c1: "150,110,255", hh: 0.2 }, { y: 0.22, a: 0.06, sp: 0.025, c0: "150,255,210", c1: "60,160,255", hh: 0.16 }];
    return {
      resize(W, H) {
        w = W; h = H; k = kOf(w, h); st = starsOf(w, h, 110, k, 0.7); flakes = snowOf(w, h, k, Math.round(40 + 40 * Math.min(2, (w * h) / (1280 * 720))));
        land = offscreen(w, h); const g = land.getContext("2d");
        const hill = (base, amp, f, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 6 * k) g.lineTo(x, h * base - Math.sin(x / w * f + base * 9) * h * amp - Math.sin(x / w * f * 2.7) * h * amp * 0.3); g.lineTo(w, h); g.closePath(); g.fill(); };
        hill(0.8, 0.04, 4, "#cfdaf0"); hill(0.86, 0.035, 6, "#b4c3e0");
        const pine = (x, y, ht) => { g.fillStyle = "#0a1428"; for (let i = 0; i < 3; i++) { const top = y - ht * (0.45 + i * 0.27), bot = y - ht * i * 0.25, half = ht * (0.26 - i * 0.06); g.beginPath(); g.moveTo(x, top); g.lineTo(x + half, bot); g.lineTo(x - half, bot); g.closePath(); g.fill(); } };
        for (let i = 0; i < Math.max(8, Math.round(w / (80 * k))); i++) { const x = rnd(0, w); if (Math.abs(x - w * 0.62) < 60 * k) continue; pine(x, h * rnd(0.84, 0.9), h * rnd(0.08, 0.15)); }
        // the cabin
        const cx = w * 0.62, cy = h * 0.86, cw = 70 * k, ch = 42 * k;
        g.fillStyle = "#1a1220"; g.fillRect(cx - cw / 2, cy - ch, cw, ch);
        g.beginPath(); g.moveTo(cx - cw / 2 - 8 * k, cy - ch); g.lineTo(cx, cy - ch - 30 * k); g.lineTo(cx + cw / 2 + 8 * k, cy - ch); g.closePath(); g.fill();
        g.fillStyle = "rgba(235,242,255,0.9)"; g.beginPath(); g.moveTo(cx - cw / 2 - 8 * k, cy - ch); g.lineTo(cx, cy - ch - 30 * k); g.lineTo(cx + cw / 2 + 8 * k, cy - ch); g.lineTo(cx + cw / 2 + 4 * k, cy - ch + 5 * k); g.lineTo(cx, cy - ch - 24 * k); g.lineTo(cx - cw / 2 - 4 * k, cy - ch + 5 * k); g.closePath(); g.fill();
        win = { x: cx - 12 * k, y: cy - ch + 12 * k, w: 24 * k, h: 16 * k };
        sky4 = offscreen(w / 12, h / 12);       // the aurora is soft: drawn very small and enlarged, which softens its edges (cheaper than a blur)
      },
      frame(t, dt) {
        sky(ctx, w, h, [[0, "#02050f"], [0.6, "#061127"], [1, "#0c1d3a"]]);
        drawStars(ctx, st, t, 0.55);
        // aurora: each band is one soft ribbon (a filled wave with a vertical fade), slowly rippling
        const a4 = sky4.getContext("2d"); a4.setTransform(1, 0, 0, 1, 0, 0); a4.clearRect(0, 0, sky4.width, sky4.height); a4.setTransform(sky4.width / w, 0, 0, sky4.height / h, 0, 0);
        a4.globalCompositeOperation = "lighter";   // soft edges come from drawing it small and enlarging (a blur filter here cost most of the frame without a GPU)
        for (const b of BANDS) {
          const top = (x) => h * b.y + Math.sin(x / w * 5 + t * b.sp * 6) * h * b.a + Math.sin(x / w * 13 - t * b.sp * 9) * h * b.a * 0.35;
          const gr = a4.createLinearGradient(0, h * (b.y - b.a - 0.05), 0, h * (b.y + b.hh));
          gr.addColorStop(0, `rgba(${b.c1},0)`); gr.addColorStop(0.3, `rgba(${b.c1},0.16)`); gr.addColorStop(0.7, `rgba(${b.c0},0.22)`); gr.addColorStop(1, `rgba(${b.c0},0)`);
          a4.fillStyle = gr; a4.beginPath(); a4.moveTo(-w * 0.08, top(-w * 0.08));    // a little past both edges: no seams
          for (let x = -w * 0.08; x <= w * 1.08; x += 16 * k) a4.lineTo(x, top(x));
          for (let x = w * 1.08; x >= -w * 0.08; x -= 16 * k) a4.lineTo(x, top(x) + h * b.hh * (0.75 + 0.25 * Math.sin(x / w * 7 + t * 0.3)));
          a4.closePath(); a4.fill();
        }
        ctx.globalCompositeOperation = "lighter"; ctx.imageSmoothingEnabled = true; ctx.drawImage(sky4, 0, 0, w, h); ctx.globalCompositeOperation = "source-over";
        ctx.drawImage(land, 0, 0);
        if (win) { const f = 0.88 + 0.12 * Math.sin(t * 0.8); glowDot(ctx, win.x + win.w / 2, win.y + win.h / 2, 42 * k, "255,180,90", 0.3 * f);
          ctx.fillStyle = `rgba(255,200,120,${0.92 * f})`; ctx.fillRect(win.x, win.y, win.w, win.h); ctx.fillStyle = "rgba(30,18,10,0.6)"; ctx.fillRect(win.x + win.w / 2 - k, win.y, 2 * k, win.h); }
        drawSnow(ctx, flakes, w, h, k, t, dt);
      },
    };
  };

  // ===================== Pack 4: detailed showpieces =====================

  // Koi Pond: looking down into a dark pond. Koi glide slowly (bodies that bend and follow the head, fins, waving
  // tails, patterned scales), light ripples across the water, lily pads float on top.
  const koiPond = (ctx) => {
    let w = 0, h = 0, k = 1, fish = [], pads = null, caust = null, base = null, ripples = [], nextRipple = 3;
    const PAL = [["#f3efe6", "#ff6328"], ["#ffb42e", "#ff7a1a"], ["#f3efe6", "#17161b"], ["#ff5a1f", "#f3efe6"], ["#ece5d4", "#ffcf3a"], ["#f3efe6", "#ff6328"]];
    const newFish = (i) => {
      const L = rnd(95, 150) * k, x = rnd(0.15, 0.85) * w, y = rnd(0.15, 0.85) * h, a = rnd(0, T2);
      const f = { x, y, a, sp: rnd(18, 30) * k, L, pal: PAL[i % PAL.length], ph: rnd(0, T2), trail: [], spots: [] };
      for (let j = 0; j < 5; j++) f.spots.push({ u: rnd(0.12, 0.75), side: rnd(-0.6, 0.6), r: rnd(0.12, 0.26) });
      for (let j = 0; j < 80; j++) f.trail.push([x - Math.cos(a) * j * 2.2 * k, y - Math.sin(a) * j * 2.2 * k]);
      return f;
    };
    // a point a given distance back along the fish's trail (its body follows where its head has been)
    const along = (tr, d) => { let acc = 0; for (let i = 1; i < tr.length; i++) { const dx = tr[i][0] - tr[i - 1][0], dy = tr[i][1] - tr[i - 1][1], s = Math.hypot(dx, dy); if (acc + s >= d) { const u = s ? (d - acc) / s : 0; return [tr[i - 1][0] + dx * u, tr[i - 1][1] + dy * u]; } acc += s; } return tr[tr.length - 1]; };
    return {
      resize(W, H) {
        w = W; h = H; k = kOf(w, h); fish = Array.from({ length: 6 }, (_, i) => newFish(i)); ripples = [];
        // light on the water: soft bright patches, drawn small and blurred, then scrolled over the pond
        base = offscreen(w, h); const bgx = base.getContext("2d"), bg = bgx.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
        bg.addColorStop(0, "#0d3c3f"); bg.addColorStop(1, "#03141a"); bgx.fillStyle = bg; bgx.fillRect(0, 0, w, h);
        const small = offscreen(w / 4, h / 4), cg = small.getContext("2d");
        for (let i = 0; i < 70; i++) glowDot(cg, rnd(0, small.width), rnd(0, small.height), rnd(4, 12), "160,240,220", rnd(0.12, 0.3));
        // drawn small (soft), stretched to full size once here, so each frame is a plain copy instead of a stretch
        caust = offscreen(w, h); { const fg = caust.getContext("2d"); fg.imageSmoothingEnabled = true; fg.drawImage(small, 0, 0, w, h); }
        // lily pads + a few flowers (they don't move)
        pads = offscreen(w, h); const g = pads.getContext("2d");
        const pad = (x, y, r, rot) => {
          g.save(); g.translate(x, y); g.rotate(rot);
          g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(5 * k, 8 * k, r, r, 0, 0.18, T2 - 0.18); g.lineTo(5 * k, 8 * k); g.fill();
          const pg = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); pg.addColorStop(0, "#5d9a4a"); pg.addColorStop(1, "#24502c");
          g.fillStyle = pg; g.beginPath(); g.arc(0, 0, r, 0.18, T2 - 0.18); g.lineTo(0, 0); g.closePath(); g.fill();
          g.strokeStyle = "rgba(170,220,140,0.25)"; g.lineWidth = Math.max(1, k * 0.8);
          for (let i = 0; i < 9; i++) { const an = 0.4 + i * (T2 - 0.8) / 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an) * r * 0.92, Math.sin(an) * r * 0.92); g.stroke(); }
          g.restore();
        };
        const flower = (x, y, r) => {
          for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 8; i++) {
            const an = i * T2 / 8 + ring * 0.4, rr = r * (ring ? 0.62 : 1);
            g.save(); g.translate(x, y); g.rotate(an); const fg = g.createLinearGradient(0, 0, rr, 0); fg.addColorStop(0, "#fff4f8"); fg.addColorStop(1, ring ? "#ff9cc0" : "#ffc4d8");
            g.fillStyle = fg; g.beginPath(); g.ellipse(rr * 0.5, 0, rr * 0.55, rr * 0.22, 0, 0, T2); g.fill(); g.restore();
          }
          glowDot(g, x, y, r * 0.35, "255,220,90", 0.95);
        };
        const spots = [[0.08, 0.15], [0.16, 0.24], [0.9, 0.12], [0.85, 0.82], [0.12, 0.85], [0.7, 0.92], [0.95, 0.5], [0.04, 0.55]];
        for (const [u, v] of spots) pad(u * w, v * h, rnd(34, 58) * k, rnd(0, T2));
        flower(0.16 * w + 10 * k, 0.24 * h - 6 * k, 15 * k); flower(0.85 * w - 8 * k, 0.82 * h + 4 * k, 13 * k);
      },
      frame(t, dt) {
        ctx.drawImage(base, 0, 0);
        ctx.globalCompositeOperation = "lighter"; ctx.imageSmoothingEnabled = true;
        const o1 = (t * 5 * k) % w, o2 = (t * 3.5 * k) % h;
        const r1 = Math.round(o1), r2 = Math.round(o2);
        ctx.globalAlpha = 0.22; ctx.drawImage(caust, r1, 0); ctx.drawImage(caust, r1 - caust.width, 0);
        ctx.globalAlpha = 0.14; ctx.drawImage(caust, 0, -r2); ctx.drawImage(caust, 0, caust.height - r2);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
        // ripples now and then, where a fish nears the surface
        nextRipple -= dt;
        if (nextRipple <= 0) { const f = fish[(Math.random() * fish.length) | 0]; ripples.push({ x: f.x, y: f.y, r: 4 * k, a: 0.35 }); nextRipple = rnd(4, 9); }
        for (let i = ripples.length - 1; i >= 0; i--) { const r = ripples[i]; r.r += 22 * k * dt; r.a -= 0.06 * dt;
          if (r.a <= 0) { ripples.splice(i, 1); continue; }
          ctx.strokeStyle = `rgba(200,255,240,${r.a})`; ctx.lineWidth = 1.2 * k; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, T2); ctx.stroke();
          ctx.strokeStyle = `rgba(200,255,240,${r.a * 0.5})`; ctx.beginPath(); ctx.arc(r.x, r.y, r.r * 0.7, 0, T2); ctx.stroke(); }
        for (const f of fish) {
          // swim: wander gently, turn back towards the middle near the edges
          const cx = w / 2 - f.x, cy = h / 2 - f.y, edge = Math.min(f.x, w - f.x, f.y, h - f.y) < 0.12 * Math.min(w, h);
          let turn = Math.sin(t * 0.25 + f.ph) * 0.35 + Math.sin(t * 0.61 + f.ph * 2) * 0.2;
          if (edge) { const want = Math.atan2(cy, cx); let d = want - f.a; d = Math.atan2(Math.sin(d), Math.cos(d)); turn += d * 1.2; }
          f.a += turn * dt; f.x += Math.cos(f.a) * f.sp * dt; f.y += Math.sin(f.a) * f.sp * dt;
          f.trail.unshift([f.x, f.y]); if (f.trail.length > 120) f.trail.length = 120;
          drawKoi(f, t);
        }
        ctx.drawImage(pads, 0, 0);
      },
    };
    function drawKoi(f, t) {
      const N = 14, P = [], W = f.L * 0.17;
      for (let i = 0; i <= N; i++) P.push(along(f.trail, (i / N) * f.L * 0.82));
      const prof = (u) => W * (u < 0.25 ? 0.62 + u * 1.5 : 1.0 - (u - 0.25) * 1.18) * (u > 0.9 ? 0.6 : 1);
      const side = (s) => P.map((p, i) => { const q = P[Math.min(N, i + 1)], r = P[Math.max(0, i - 1)], ang = Math.atan2(r[1] - q[1], r[0] - q[0]) + Math.PI / 2, wd = prof(i / N) * s;
        return [p[0] + Math.cos(ang) * wd, p[1] + Math.sin(ang) * wd]; });
      const L = side(1), R = side(-1);
      const hd = Math.atan2(P[0][1] - P[1][1], P[0][0] - P[1][0]), nx = P[0][0] + Math.cos(hd) * W * 0.75, ny = P[0][1] + Math.sin(hd) * W * 0.75;
      const body = (g, dx = 0, dy = 0) => { g.beginPath(); g.moveTo(R[0][0] + dx, R[0][1] + dy); g.quadraticCurveTo(nx + (R[0][0] - P[0][0]) * 0.9 + dx, ny + (R[0][1] - P[0][1]) * 0.9 + dy, nx + dx, ny + dy);
        g.quadraticCurveTo(nx + (L[0][0] - P[0][0]) * 0.9 + dx, ny + (L[0][1] - P[0][1]) * 0.9 + dy, L[0][0] + dx, L[0][1] + dy);
        for (let i = 1; i <= N; i++) g.lineTo(L[i][0] + dx, L[i][1] + dy); for (let i = N; i >= 0; i--) g.lineTo(R[i][0] + dx, R[i][1] + dy); g.closePath(); };
      // tail fan, waving
      const tip = P[N], pre = P[N - 2], ta = Math.atan2(tip[1] - pre[1], tip[0] - pre[0]) + Math.sin(t * 3 + f.ph) * 0.35, tl = f.L * 0.22;
      const tail = (g, dx = 0, dy = 0) => { g.beginPath(); g.moveTo(tip[0] + dx, tip[1] + dy);
        g.quadraticCurveTo(tip[0] + Math.cos(ta - 0.5) * tl * 0.7 + dx, tip[1] + Math.sin(ta - 0.5) * tl * 0.7 + dy, tip[0] + Math.cos(ta - 0.45) * tl + dx, tip[1] + Math.sin(ta - 0.45) * tl + dy);
        g.quadraticCurveTo(tip[0] + Math.cos(ta) * tl * 0.75 + dx, tip[1] + Math.sin(ta) * tl * 0.75 + dy, tip[0] + Math.cos(ta + 0.45) * tl + dx, tip[1] + Math.sin(ta + 0.45) * tl + dy);
        g.quadraticCurveTo(tip[0] + Math.cos(ta + 0.5) * tl * 0.7 + dx, tip[1] + Math.sin(ta + 0.5) * tl * 0.7 + dy, tip[0] + dx, tip[1] + dy); g.closePath(); };
      // shadow on the pond floor
      ctx.fillStyle = "rgba(0,0,0,0.28)"; body(ctx, 7 * k, 10 * k); ctx.fill(); tail(ctx, 7 * k, 10 * k); ctx.fill();
      // fins (pectorals, translucent)
      const hp = P[3], hq = P[5], ha = Math.atan2(hp[1] - hq[1], hp[0] - hq[0]), flap = Math.sin(t * 2.2 + f.ph) * 0.25;
      ctx.fillStyle = "rgba(255,240,225,0.4)";
      for (const sgn of [1, -1]) { ctx.save(); ctx.translate(hp[0], hp[1]); ctx.rotate(ha + sgn * (1.9 + flap)); ctx.beginPath(); ctx.ellipse(W * 0.9, 0, W * 0.9, W * 0.38, 0, 0, T2); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = "rgba(255,230,210,0.55)"; tail(ctx); ctx.fill();
      // body with its pattern
      ctx.fillStyle = f.pal[0]; body(ctx); ctx.fill();
      ctx.save(); body(ctx); ctx.clip(); ctx.fillStyle = f.pal[1];
      for (const sp of f.spots) { const p = P[Math.round(sp.u * N)], q = P[Math.min(N, Math.round(sp.u * N) + 1)], an = Math.atan2(p[1] - q[1], p[0] - q[0]) + Math.PI / 2, ww = prof(sp.u);
        ctx.beginPath(); ctx.ellipse(p[0] + Math.cos(an) * ww * sp.side, p[1] + Math.sin(an) * ww * sp.side, ww * sp.r * 4.2, ww * sp.r * 3, an, 0, T2); ctx.fill(); }
      const sh = ctx.createLinearGradient(L[4][0], L[4][1], R[4][0], R[4][1]); sh.addColorStop(0, "rgba(255,255,255,0.25)"); sh.addColorStop(0.5, "rgba(255,255,255,0)"); sh.addColorStop(1, "rgba(0,0,0,0.25)");
      ctx.fillStyle = sh; body(ctx); ctx.fill(); ctx.restore();
      // eyes
      const e = P[1], ea = Math.atan2(P[0][1] - P[2][1], P[0][0] - P[2][0]) + Math.PI / 2;
      ctx.fillStyle = "#101014"; for (const sgn of [1, -1]) { ctx.beginPath(); ctx.arc(e[0] + Math.cos(ea) * W * 0.45 * sgn, e[1] + Math.sin(ea) * W * 0.45 * sgn, Math.max(1, 1.4 * k), 0, T2); ctx.fill(); }
    }
  };

  // Rain on Glass: a rainy window over a blurred city at night. Drops slide down in little runs, leaving a trail, and
  // each big drop shows the city upside down inside it, like a real one.
  const rainGlass = (ctx) => {
    let w = 0, h = 0, k = 1, city = null, sharp = null, fine = null, trails = null, comp = null, beads = [], drops = [];
    const C = ["255,170,80", "255,90,80", "90,200,255", "255,230,190", "170,120,255", "255,140,60"];
    const newDrop = (init) => ({ x: rnd(0, w), y: init ? rnd(0, h) : rnd(-0.1, 0.4) * h, r: rnd(4, 10) * k, vy: 0, wait: rnd(0.5, 6), wob: rnd(0, T2) });
    return {
      resize(W, H) {
        w = W; h = H; k = kOf(w, h);
        // the city behind the glass: lights, out of focus (drawn once)
        city = offscreen(w, h); const g = city.getContext("2d");
        const sg = g.createLinearGradient(0, 0, 0, h); sg.addColorStop(0, "#070b1c"); sg.addColorStop(0.55, "#121434"); sg.addColorStop(1, "#24132a"); g.fillStyle = sg; g.fillRect(0, 0, w, h);
        g.filter = `blur(${Math.round(6 * k)}px)`;
        for (let i = 0; i < 110; i++) { const y = h * (0.35 + Math.pow(Math.random(), 0.7) * 0.65), r = rnd(10, 46) * k; bokehDisc(g, rnd(-0.05, 1.05) * w, y, r, C[i % C.length], rnd(0.25, 0.55)); }
        for (let i = 0; i < 18; i++) { const x = rnd(0, w), y = rnd(0.55, 0.95) * h; g.fillStyle = `rgba(${C[i % C.length]},0.06)`; g.fillRect(x - 30 * k, y, 60 * k, h); }   // light spill on wet streets
        g.filter = "none";
        // the same city through clear glass (where a drop has wiped a path): less blur, a touch brighter
        sharp = offscreen(w, h); const sx = sharp.getContext("2d"); sx.filter = `blur(${Math.max(1, Math.round(1.5 * k))}px) brightness(1.12)`; sx.drawImage(city, 0, 0); sx.filter = "none";
        sx.globalCompositeOperation = "lighter"; for (let i = 0; i < 60; i++) { const y = h * (0.4 + Math.random() * 0.6); glowDot(sx, rnd(0, w), y, rnd(2, 6) * k, C[i % C.length], 0.5); } sx.globalCompositeOperation = "source-over";
        // fine droplets all over the glass (drawn once)
        fine = offscreen(w, h); const f = fine.getContext("2d");
        f.fillStyle = "rgba(150,160,195,0.09)"; f.fillRect(0, 0, w, h);   // mist on the glass
        const n = Math.round(900 * Math.min(2.2, (w * h) / (1280 * 720)));
        for (let i = 0; i < n; i++) {
          const x = rnd(0, w), y = rnd(0, h), r = rnd(0.6, 2.4) * k;
          f.fillStyle = "rgba(255,255,255,0.07)"; f.beginPath(); f.ellipse(x, y, r, r * 1.1, 0, 0, T2); f.fill();
          f.fillStyle = "rgba(0,0,0,0.22)"; f.beginPath(); f.ellipse(x, y + r * 0.35, r * 0.9, r * 0.7, 0, 0, Math.PI); f.fill();
          f.fillStyle = "rgba(255,255,255,0.45)"; f.fillRect(x - r * 0.35, y - r * 0.45, Math.max(0.7, r * 0.3), Math.max(0.7, r * 0.3));
        }
        trails = offscreen(w, h); comp = offscreen(w, h); beads = [];
        drops = Array.from({ length: Math.round(16 + 10 * Math.min(2, (w * h) / (1280 * 720))) }, () => newDrop(true));
      },
      frame(t, dt) {
        ctx.drawImage(city, 0, 0);
        // the trails fade slowly (the glass beads up again)
        const tg = trails.getContext("2d"); tg.globalCompositeOperation = "destination-out"; tg.fillStyle = `rgba(0,0,0,${Math.min(1, 0.12 * dt)})`; tg.fillRect(0, 0, w, h); tg.globalCompositeOperation = "source-over";
        for (let i = 0; i < drops.length; i++) {
          const d = drops[i];
          if (d.vy === 0) { d.wait -= dt; if (d.wait <= 0) d.vy = rnd(50, 140) * k; }
          else {
            d.y += d.vy * dt; d.x += Math.sin(t * 3 + d.wob) * 6 * k * dt; d.vy *= 1 - 0.6 * dt;
            tg.fillStyle = "rgba(255,255,255,0.9)"; tg.beginPath(); tg.ellipse(d.x, d.y - d.r * 0.6, d.r * 0.72, d.r * 1.1, 0, 0, T2); tg.fill();   // the clear path it wipes
            if (Math.random() < 5 * dt && beads.length < 260) beads.push({ x: d.x + rnd(-0.5, 0.5) * d.r, y: d.y - d.r * 2, r: d.r * rnd(0.18, 0.34), life: 1 });   // tiny beads left behind
            if (d.vy < 12 * k) { d.vy = 0; d.wait = rnd(1, 5); }
          }
          if (d.y - d.r > h) drops[i] = newDrop(false);
        }
        // the wiped paths show the city sharper; the misted glass (fine droplets) only where it hasn't been wiped
        const cg = comp.getContext("2d"); cg.globalCompositeOperation = "copy"; cg.drawImage(trails, 0, 0); cg.globalCompositeOperation = "source-in"; cg.drawImage(sharp, 0, 0);
        ctx.drawImage(fine, 0, 0); cg.globalCompositeOperation = "source-over"; ctx.drawImage(comp, 0, 0);
        for (let i = beads.length - 1; i >= 0; i--) { const b = beads[i]; b.life -= dt * 0.1; if (b.life <= 0) { beads.splice(i, 1); continue; }
          ctx.fillStyle = `rgba(0,0,0,${0.3 * b.life})`; ctx.beginPath(); ctx.arc(b.x, b.y + b.r * 0.3, b.r, 0, T2); ctx.fill();
          ctx.fillStyle = `rgba(255,255,255,${0.5 * b.life})`; ctx.beginPath(); ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.4, 0, T2); ctx.fill(); }
        // the big drops: a tiny upside-down city inside each, a dark rim at the bottom, a bright glint at the top
        for (const d of drops) {
          const rx = d.r, ry = d.r * (d.vy > 0 ? 1.25 : 1.1);
          ctx.save(); ctx.beginPath(); ctx.ellipse(d.x, d.y, rx, ry, 0, 0, T2); ctx.clip();
          const S = d.r * 7; ctx.translate(d.x, d.y); ctx.scale(1, -1);
          ctx.drawImage(city, Math.max(0, d.x - S), Math.max(0, d.y - S), S * 2, S * 2, -rx * 1.15, -ry * 1.15, rx * 2.3, ry * 2.3);
          ctx.restore();
          ctx.strokeStyle = "rgba(0,0,0,0.38)"; ctx.lineWidth = Math.max(1, d.r * 0.22); ctx.beginPath(); ctx.ellipse(d.x, d.y, rx, ry, 0, 0.15, Math.PI - 0.15); ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.beginPath(); ctx.ellipse(d.x - rx * 0.35, d.y - ry * 0.45, rx * 0.22, ry * 0.16, -0.6, 0, T2); ctx.fill();
        }
      },
    };
  };

  // Ringed Giant: a huge ringed planet rising in the corner of deep space: banded clouds, the rings' shadow on the
  // planet, a soft atmosphere, stars, a faint nebula, and a small moon drifting across very slowly.
  const ringedGiant = (ctx) => {
    let w = 0, h = 0, k = 1, st = [], planet = null, px = 0, py = 0, neb = [], back = null;
    return {
      resize(W, H) {
        w = W; h = H; k = kOf(w, h); st = starsOf(w, h, 260, k);
        neb = Array.from({ length: 5 }, (_, i) => ({ x: rnd(0, 0.6) * w, y: rnd(0, 0.6) * h, r: rnd(0.2, 0.4) * Math.max(w, h), c: ["80,60,160", "40,90,170", "120,50,130"][i % 3] }));
        // deep space + the faint nebula don't move: drawn once
        back = offscreen(w, h); { const g = back.getContext("2d"); sky(g, w, h, [[0, "#02030a"], [1, "#070815"]]); for (const n of neb) glowDot(g, n.x, n.y, n.r, n.c, 0.07); }
        const R = Math.min(w, h) * 0.42, S = Math.ceil(R * 5.2);
        planet = offscreen(S, S); const g = planet.getContext("2d"), c = S / 2; px = w * 0.8 - c; py = h * 0.7 - c;
        const TILT = -0.3, RY = 0.3;
        const ringsAt = (gg) => {   // the rings: many thin bands with gaps, in the planet's colours
          gg.save(); gg.translate(c, c); gg.rotate(TILT); gg.scale(1, RY);
          for (let r = R * 1.22; r < R * 2.35; r += R * 0.012) {
            const u = (r - R * 1.22) / (R * 1.13), gap = Math.abs(u - 0.58) < 0.035 || Math.abs(u - 0.86) < 0.012;
            if (gap) continue;
            const a = (0.22 + 0.5 * Math.abs(Math.sin(u * 31) * Math.sin(u * 7.3))) * (u < 0.1 ? u * 10 : 1) * (u > 0.94 ? (1 - u) * 16 : 1);
            gg.strokeStyle = `rgba(${(220 + 20 * Math.sin(u * 9)) | 0},${(196 + 22 * Math.sin(u * 13)) | 0},${(158 + 20 * Math.sin(u * 5)) | 0},${a})`;
            gg.lineWidth = R * 0.014; gg.beginPath(); gg.arc(0, 0, r, 0, T2); gg.stroke();
          }
          gg.restore();
        };
        ringsAt(g);                                            // the rings behind the planet
        // the planet: cloud bands, then night side, then atmosphere
        g.save(); g.beginPath(); g.arc(c, c, R, 0, T2); g.clip(); g.translate(c, c); g.rotate(TILT);
        for (let y = -R; y < R; y += R * 0.02) {
          const u = (y + R) / (2 * R), n = Math.sin(u * 37) * 0.5 + Math.sin(u * 91) * 0.25 + Math.sin(u * 13) * 0.35;
          g.fillStyle = `rgb(${(204 + 30 * n) | 0},${(168 + 26 * n) | 0},${(120 + 24 * n) | 0})`; g.fillRect(-R * 1.5, y, R * 3, R * 0.022);
        }
        g.fillStyle = "rgba(160,110,70,0.35)"; g.beginPath(); g.ellipse(R * 0.25, -R * 0.42, R * 0.16, R * 0.06, 0, 0, T2); g.fill();   // a storm
        g.fillStyle = "rgba(20,14,10,0.42)"; g.save(); g.scale(1, RY); g.beginPath(); g.arc(0, R * 0.9 / RY * 0.12, R * 1.9, Math.PI * 1.02, Math.PI * 1.98); g.lineWidth = R * 0.32 / RY * 0.25; g.strokeStyle = "rgba(20,14,10,0.35)"; g.stroke(); g.restore();   // the rings' shadow
        g.restore();
        const sh = g.createLinearGradient(c + R * 0.7, c - R * 0.7, c - R * 0.8, c + R * 0.8); sh.addColorStop(0, "rgba(0,0,0,0)"); sh.addColorStop(0.45, "rgba(0,0,0,0.25)"); sh.addColorStop(0.75, "rgba(2,3,10,0.88)"); sh.addColorStop(1, "rgba(2,3,10,0.97)");
        g.fillStyle = sh; g.beginPath(); g.arc(c, c, R, 0, T2); g.fill();
        const at = g.createRadialGradient(c, c, R * 0.96, c, c, R * 1.06); at.addColorStop(0, "rgba(255,220,170,0)"); at.addColorStop(0.5, "rgba(255,214,160,0.3)"); at.addColorStop(1, "rgba(255,214,160,0)");
        g.fillStyle = at; g.beginPath(); g.arc(c, c, R * 1.06, 0, T2); g.fill();
        // the front half of the rings, over the planet
        // clipped to the planet disc so the rings outside it are not drawn twice
        g.save(); g.beginPath(); g.arc(c, c, R * 1.01, 0, T2); g.clip(); g.translate(c, c); g.rotate(TILT); g.beginPath(); g.rect(-S, 0, S * 2, S); g.setTransform(1, 0, 0, 1, 0, 0); g.clip(); ringsAt(g); g.restore();
      },
      frame(t) {
        ctx.drawImage(back, 0, 0);
        drawStars(ctx, st, t, 0.7);
        // a small moon crossing very slowly (about four minutes)
        const mu = (t * 0.004) % 1, mx = w * (-0.05 + mu * 1.1), my = h * (0.18 + 0.08 * Math.sin(mu * Math.PI)), mr = Math.min(w, h) * 0.018;
        ctx.fillStyle = "#cfcac2"; ctx.beginPath(); ctx.arc(mx, my, mr, 0, T2); ctx.fill();
        ctx.fillStyle = "rgba(2,3,10,0.82)"; ctx.beginPath(); ctx.arc(mx - mr * 0.45, my + mr * 0.45, mr * 1.05, 0, T2); ctx.fill();
        ctx.drawImage(planet, px + Math.sin(t * 0.02) * 6 * k, py + Math.cos(t * 0.017) * 4 * k);
      },
    };
  };

  // Deep Blue: a giant manta ray gliding slowly through the deep ocean, under shifting sunbeams, with marine snow
  // drifting down and the odd stream of bubbles.
  const deepBlue = (ctx) => {
    let w = 0, h = 0, k = 1, snow = [], bubbles = [], beams = null, sea = null;
    return {
      resize(W, H) {
        w = W; h = H; k = kOf(w, h);
        snow = Array.from({ length: 160 }, () => ({ x: rnd(0, w), y: rnd(0, h), r: rnd(0.5, 1.8) * k, s: rnd(3, 10) * k, p: rnd(0, T2), a: rnd(0.15, 0.5) }));
        bubbles = [];
        // the sea itself (gradient + the shimmer of the surface) doesn't move: drawn once
        sea = offscreen(w, h); { const g = sea.getContext("2d"); sky(g, w, h, [[0, "#0b5f8e"], [0.45, "#063758"], [1, "#010c1c"]]);
          const sg = g.createLinearGradient(0, 0, 0, h * 0.08); sg.addColorStop(0, "rgba(200,245,255,0.18)"); sg.addColorStop(1, "rgba(200,245,255,0)"); g.fillStyle = sg; g.fillRect(0, 0, w, h * 0.08); }
        // sunbeams, drawn once at half size and blurred so their edges are soft; they drift gently each frame
        beams = [0, 1].map((layer) => { const B = offscreen(Math.ceil(w * 0.75), Math.ceil(h / 2)), g = B.getContext("2d"), bw = B.width, bh = B.height;
          g.filter = `blur(${Math.round(10 * k)}px)`;
          for (let i = 0; i < 6; i++) { const x = rnd(0, bw), top = rnd(6, 20) * k, bot = rnd(30, 80) * k, a = rnd(0.12, 0.24) * (layer ? 0.7 : 1);
            const gr = g.createLinearGradient(0, 0, 0, bh); gr.addColorStop(0, `rgba(170,230,255,${a})`); gr.addColorStop(0.7, `rgba(170,230,255,${a * 0.25})`); gr.addColorStop(1, "rgba(170,230,255,0)");
            g.fillStyle = gr; g.beginPath(); g.moveTo(x - top, -10); g.lineTo(x + top, -10); g.lineTo(x + bot + bh * 0.15, bh); g.lineTo(x - bot + bh * 0.15, bh); g.closePath(); g.fill(); }
          g.filter = "none";
          // shown 1.3x wider than the screen: stretch it once here, so each frame is a plain (cheap) copy
          const F = offscreen(Math.ceil(w * 1.3), Math.ceil(h)), fg = F.getContext("2d"); fg.imageSmoothingEnabled = true; fg.drawImage(B, 0, 0, F.width, F.height); return F; });
      },
      frame(t, dt) {
        ctx.drawImage(sea, 0, 0);
        // sunbeams from the surface, drifting (a plain shift: a slanted transform was slow to draw without a GPU)
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < 2; i++) {
          const sx = Math.sin(t * (0.09 + i * 0.05) + i * 2) * w * 0.05, x0 = -w * 0.15 + (i ? w * 0.12 : 0);
          ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t * (0.3 + i * 0.17) + i);
          ctx.drawImage(beams[i], Math.round(x0 + sx), 0);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
        // marine snow
        for (const s of snow) { s.y += s.s * dt; s.x += Math.sin(t * 0.3 + s.p) * 3 * k * dt; if (s.y > h) { s.y = -2; s.x = rnd(0, w); }
          ctx.fillStyle = `rgba(210,240,255,${s.a})`; ctx.fillRect(s.x, s.y, s.r, s.r); }
        // the manta: a long slow loop across the scene, gently banking, wings beating slowly
        const u = t * 0.035 + 0.6, x = w * 0.5 + Math.cos(u) * w * 0.4, y = h * 0.52 + Math.sin(u * 2) * h * 0.14;
        const vx = -Math.sin(u) * w * 0.4, vy = Math.cos(u * 2) * h * 0.28, head = Math.atan2(vy, vx), depth = 0.82 + 0.18 * Math.sin(u + 1.3);
        drawManta(x, y, head, depth, t);
        // bubbles: a stream now and then from below
        if (Math.random() < dt * 0.25) { const bx = rnd(0.1, 0.9) * w; for (let i = 0; i < 6; i++) bubbles.push({ x: bx + rnd(-8, 8) * k, y: h + i * 18 * k, r: rnd(1.5, 4) * k, s: rnd(28, 46) * k, p: rnd(0, T2) }); }
        for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.y -= b.s * dt; b.x += Math.sin(t * 2 + b.p) * 10 * k * dt; if (b.y < -10) { bubbles.splice(i, 1); continue; }
          ctx.strokeStyle = "rgba(210,245,255,0.5)"; ctx.lineWidth = Math.max(1, 0.8 * k); ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, T2); ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fillRect(b.x - b.r * 0.4, b.y - b.r * 0.5, Math.max(1, b.r * 0.35), Math.max(1, b.r * 0.35)); }
      },
    };
    function drawManta(x, y, a, depth, t) {
      const L = Math.min(w, h) * 0.27 * depth, W = L * 2.1, flap = Math.sin(t * 0.9), tipY = W * 0.5 * (0.86 + 0.14 * flap), tipX = -L * 0.3 + flap * L * 0.06;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      const body = () => { ctx.beginPath(); ctx.moveTo(L * 0.42, 0);
        ctx.bezierCurveTo(L * 0.38, -W * 0.18, L * 0.1, -tipY * 0.8, tipX, -tipY);
        ctx.bezierCurveTo(-L * 0.12, -tipY * 0.7, -L * 0.3, -W * 0.16, -L * 0.36, 0);
        ctx.bezierCurveTo(-L * 0.3, W * 0.16, -L * 0.12, tipY * 0.7, tipX, tipY);
        ctx.bezierCurveTo(L * 0.1, tipY * 0.8, L * 0.38, W * 0.18, L * 0.42, 0); ctx.closePath(); };
      // a soft dark halo (a plain radial gradient: a live blurred shadow cost most of the frame without a GPU), then
      // the body: dark on top, lit along its leading edges
      ctx.save(); ctx.scale(1, W / L * 0.62); glowDot(ctx, -L * 0.02, 0, L * 0.78, "0,8,20", 0.55); ctx.restore();
      const g = ctx.createLinearGradient(L * 0.4, 0, -L * 0.4, 0); g.addColorStop(0, "#1a3d5e"); g.addColorStop(0.5, "#0d243c"); g.addColorStop(1, "#08182a");
      ctx.fillStyle = g; body(); ctx.fill();
      ctx.strokeStyle = "rgba(150,210,240,0.22)"; ctx.lineWidth = Math.max(1, 1.4 * k); body(); ctx.stroke();
      // the raised body down the middle, lit from above
      const bg = ctx.createLinearGradient(0, -W * 0.12, 0, W * 0.12); bg.addColorStop(0, "rgba(120,180,220,0.10)"); bg.addColorStop(0.5, "rgba(40,80,120,0.18)"); bg.addColorStop(1, "rgba(0,0,0,0.25)");
      ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(-L * 0.02, 0, L * 0.4, W * 0.11, 0, 0, T2); ctx.fill();
      // cephalic fins: two horns pointing forward from the wide head
      ctx.fillStyle = "#0f2a44";
      for (const s of [1, -1]) { ctx.beginPath(); ctx.moveTo(L * 0.36, s * L * 0.06); ctx.quadraticCurveTo(L * 0.56, s * L * 0.08, L * 0.6, s * L * 0.14); ctx.quadraticCurveTo(L * 0.5, s * L * 0.17, L * 0.34, s * L * 0.13); ctx.closePath(); ctx.fill(); }
      ctx.strokeStyle = "#0b2036"; ctx.lineWidth = Math.max(1, 2 * k * depth); ctx.beginPath(); ctx.moveTo(-L * 0.34, 0);
      ctx.quadraticCurveTo(-L * 0.7, Math.sin(t * 1.2) * L * 0.08, -L * 1.05, Math.sin(t * 1.2 + 1) * L * 0.12); ctx.stroke();
      // faint pale markings on the back
      ctx.fillStyle = "rgba(190,225,245,0.08)"; for (const s of [1, -1]) { ctx.beginPath(); ctx.moveTo(L * 0.22, s * W * 0.1); ctx.quadraticCurveTo(L * 0.02, s * W * 0.17, -L * 0.14, s * W * 0.3); ctx.quadraticCurveTo(L * 0.0, s * W * 0.2, L * 0.12, s * W * 0.1); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
  };
  // Cozy Room: a dark, warm room at night. A big window shows a rainy city, rain runs down the glass, a lamp glows,
  // a mug steams on the sill and a cat sleeps there, breathing slowly (its tail flicks now and then).
  const cozyRoom = (ctx) => {
    let w = 0, h = 0, k = 1, back = null, front = null, W = null, drops = [], lights = [], steam = [], cat = null;
    return {
      resize(Wd, Hd) {
        w = Wd; h = Hd; k = kOf(w, h);
        W = { x0: w * 0.2, x1: w * 0.95, y0: h * 0.07, y1: h * 0.7 };
        const vw = W.x1 - W.x0, vh = W.y1 - W.y0;
        back = offscreen(w, h); const g = back.getContext("2d");
        // the wall, faintly warm
        const wall = g.createLinearGradient(0, 0, w, h); wall.addColorStop(0, "#1a1012"); wall.addColorStop(1, "#08070a"); g.fillStyle = wall; g.fillRect(0, 0, w, h);
        // the city through the window: dusky sky, blurred buildings with lit windows, out-of-focus lights
        g.save(); g.beginPath(); g.rect(W.x0, W.y0, vw, vh); g.clip();
        const s = g.createLinearGradient(0, W.y0, 0, W.y1); s.addColorStop(0, "#0b1230"); s.addColorStop(0.6, "#1d1838"); s.addColorStop(1, "#33203a"); g.fillStyle = s; g.fillRect(W.x0, W.y0, vw, vh);
        g.filter = `blur(${Math.max(1, Math.round(1.6 * k))}px)`;
        for (let layer = 0; layer < 3; layer++) {
          const base = W.y1 - vh * (0.18 + layer * 0.12), col = ["#1b1830", "#141226", "#0d0c1b"][layer];
          for (let x = W.x0 - 20 * k; x < W.x1; ) {
            const bw = rnd(30, 80) * k * (1 + layer * 0.3), bh = rnd(0.15, 0.5) * vh * (1 - layer * 0.18);
            g.fillStyle = col; g.fillRect(x, base - bh + layer * vh * 0.12, bw, vh);
            for (let wy = base - bh + layer * vh * 0.12 + 6 * k; wy < W.y1; wy += 9 * k) for (let wx = x + 5 * k; wx < x + bw - 5 * k; wx += 8 * k)
              if (Math.random() < 0.22) { g.fillStyle = Math.random() < 0.7 ? "rgba(255,196,120,0.55)" : "rgba(150,200,255,0.5)"; g.fillRect(wx, wy, 3 * k, 4 * k); }
            x += bw + rnd(2, 10) * k;
          }
        }
        g.filter = `blur(${Math.round(5 * k)}px)`;
        const C = ["255,170,90", "255,110,90", "120,190,255", "255,220,160", "200,140,255"];
        for (let i = 0; i < 46; i++) bokehDisc(g, rnd(W.x0, W.x1), W.y0 + vh * rnd(0.45, 1), rnd(6, 20) * k, C[i % C.length], rnd(0.2, 0.45));
        g.filter = "none";
        // fine droplets beaded on the glass
        for (let i = 0; i < Math.round(500 * Math.min(2, (w * h) / (1280 * 720))); i++) { const x = rnd(W.x0, W.x1), y = rnd(W.y0, W.y1), r = rnd(0.5, 1.8) * k;
          g.fillStyle = "rgba(255,255,255,0.08)"; g.beginPath(); g.arc(x, y, r, 0, T2); g.fill(); g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(x - r * 0.3, y - r * 0.4, Math.max(0.6, r * 0.3), Math.max(0.6, r * 0.3)); }
        g.restore();
        // a few city windows that switch on and off, slowly
        lights = Array.from({ length: 14 }, () => ({ x: rnd(W.x0, W.x1), y: W.y0 + vh * rnd(0.55, 0.95), p: rnd(0, T2), s: rnd(0.05, 0.15) }));
        // in front of the glass: the lamp's warm light, the frame, curtain, sill, a plant and a mug
        front = offscreen(w, h); const f = front.getContext("2d");
        glowDot(f, w * 0.05, h * 0.6, Math.max(w, h) * 0.55, "255,160,80", 0.22);
        glowDot(f, W.x0 + vw * 0.08, W.y0 + vh * 0.6, vh * 0.45, "255,170,100", 0.08);        // the lamp reflected in the glass
        const fc = "#1c1416", t = Math.max(6, 10 * k);
        f.fillStyle = fc; f.fillRect(W.x0 - t, W.y0 - t, vw + t * 2, t); f.fillRect(W.x0 - t, W.y0, t, vh); f.fillRect(W.x1, W.y0, t, vh);
        f.fillRect(W.x0 + vw / 2 - t / 2, W.y0, t, vh); f.fillRect(W.x0, W.y0 + vh * 0.42, vw, t * 0.8);
        f.fillStyle = "rgba(255,180,120,0.12)"; f.fillRect(W.x0 - t, W.y0, 2 * k, vh); f.fillRect(W.x0 + vw / 2 - t / 2, W.y0, 1.5 * k, vh);   // lamp-lit edges
        // curtain on the left, in soft folds
        const cx0 = W.x0 - w * 0.09, cx1 = W.x0 + w * 0.035;
        for (let x = cx0; x < cx1; x += 6 * k) { const u = (x - cx0) / (cx1 - cx0), v = 0.5 + 0.5 * Math.sin(u * 22);
          f.fillStyle = `rgb(${(58 + 40 * v) | 0},${(30 + 20 * v) | 0},${(32 + 16 * v) | 0})`; f.fillRect(x, W.y0 - t * 2, 6.5 * k, h * 0.82); }
        const cs = f.createLinearGradient(cx0, 0, cx1, 0); cs.addColorStop(0, "rgba(0,0,0,0.5)"); cs.addColorStop(1, "rgba(0,0,0,0)"); f.fillStyle = cs; f.fillRect(cx0, W.y0 - t * 2, cx1 - cx0, h * 0.82);
        // the sill
        const sy = W.y1, sh = h * 0.04, sg = f.createLinearGradient(0, sy, 0, sy + sh); sg.addColorStop(0, "#3a2820"); sg.addColorStop(1, "#1a110e");
        f.fillStyle = sg; f.fillRect(W.x0 - t * 2.2, sy, vw + t * 4.4, sh); f.fillStyle = "rgba(255,200,150,0.18)"; f.fillRect(W.x0 - t * 2.2, sy, vw + t * 4.4, 1.5 * k);
        f.fillStyle = "rgba(0,0,0,0.45)"; f.fillRect(W.x0 - t * 2.2, sy + sh, vw + t * 4.4, 6 * k);
        // a plant on the right of the sill
        const px = W.x1 - vw * 0.06, py = sy;
        f.fillStyle = "#2a1a14"; f.beginPath(); f.moveTo(px - 18 * k, py); f.lineTo(px + 18 * k, py); f.lineTo(px + 14 * k, py - 30 * k); f.lineTo(px - 14 * k, py - 30 * k); f.closePath(); f.fill();
        for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.28, L = rnd(55, 95) * k;
          f.save(); f.translate(px, py - 30 * k); f.rotate(a); f.fillStyle = i % 2 ? "#0f1a12" : "#14231a"; f.beginPath(); f.ellipse(L * 0.5, 0, L * 0.5, L * 0.13, 0, 0, T2); f.fill(); f.restore(); }
        // a mug
        const mx = W.x0 + vw * 0.2, mw = 22 * k, mh = 26 * k;
        f.fillStyle = "#c9b8a8"; f.fillRect(mx - mw / 2, sy - mh, mw, mh); f.fillStyle = "rgba(0,0,0,0.35)"; f.fillRect(mx, sy - mh, mw / 2, mh);
        f.strokeStyle = "#c9b8a8"; f.lineWidth = 3 * k; f.beginPath(); f.arc(mx + mw / 2 + 3 * k, sy - mh / 2, 6 * k, -1.2, 1.2); f.stroke();
        steam = Array.from({ length: 12 }, (_, i) => ({ p: i / 12, x: rnd(-4, 4) * k }));
        // the cat: curled up asleep on the sill
        cat = { x: W.x0 + vw * 0.64, y: sy, s: Math.min(w, h) * 0.105, flick: 6 };
        drops = Array.from({ length: 12 }, () => ({ x: rnd(W.x0, W.x1), y: rnd(W.y0, W.y1), r: rnd(2.5, 5) * k, v: 0, wait: rnd(0, 6) }));
      },
      frame(t, dt) {
        ctx.drawImage(back, 0, 0);
        // city windows fading on and off
        for (const l of lights) { const a = Math.max(0, Math.sin(t * l.s + l.p)) * 0.6; if (a > 0.02) { ctx.fillStyle = `rgba(255,200,130,${a})`; ctx.fillRect(l.x, l.y, 3 * k, 4 * k); } }
        // rain running down the glass
        ctx.save(); ctx.beginPath(); ctx.rect(W.x0, W.y0, W.x1 - W.x0, W.y1 - W.y0); ctx.clip();
        for (const d of drops) {
          if (d.v === 0) { d.wait -= dt; if (d.wait <= 0) d.v = rnd(40, 110) * k; }
          else { d.y += d.v * dt; d.v *= 1 - 0.5 * dt; if (d.v < 10 * k) { d.v = 0; d.wait = rnd(1, 5); } }
          if (d.y > W.y1 + 10) { d.y = W.y0 + rnd(0, 0.3) * (W.y1 - W.y0); d.x = rnd(W.x0, W.x1); }
          if (d.v > 0) { const tr = ctx.createLinearGradient(0, d.y - d.r * 12, 0, d.y); tr.addColorStop(0, "rgba(255,255,255,0)"); tr.addColorStop(1, "rgba(255,255,255,0.12)");
            ctx.fillStyle = tr; ctx.fillRect(d.x - d.r * 0.4, d.y - d.r * 12, d.r * 0.8, d.r * 12); }
          ctx.fillStyle = "rgba(10,10,20,0.35)"; ctx.beginPath(); ctx.arc(d.x, d.y + d.r * 0.2, d.r, 0, T2); ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.beginPath(); ctx.arc(d.x - d.r * 0.3, d.y - d.r * 0.3, d.r * 0.35, 0, T2); ctx.fill();
        }
        ctx.restore();
        ctx.drawImage(front, 0, 0);
        // steam from the mug
        const mx = W.x0 + (W.x1 - W.x0) * 0.2, sy = W.y1 - 26 * k;
        for (const s of steam) { const u = (s.p + t * 0.08) % 1, y = sy - u * 70 * k, x = mx + s.x + Math.sin(t * 0.9 + u * 6) * 6 * k * u;
          glowDot(ctx, x, y, (5 + u * 12) * k, "235,225,215", 0.12 * Math.sin(u * Math.PI)); }
        drawCat(t, dt);
      },
    };
    function drawCat(t, dt) {
      const { x, y, s } = cat, br = 1 + 0.035 * Math.sin(t * 1.5);         // breathing
      cat.flick -= dt; let fl = 0; if (cat.flick < 0) { fl = Math.sin(-cat.flick * 6) * 0.5; if (cat.flick < -1) cat.flick = rnd(6, 14); }
      ctx.save(); ctx.translate(x, y);
      ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.beginPath(); ctx.ellipse(0, 2 * k, s * 1.15, s * 0.12, 0, 0, T2); ctx.fill();
      // tail curling round the front
      ctx.strokeStyle = "#0e0a0c"; ctx.lineWidth = s * 0.16; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(s * 0.85, -s * 0.12);
      ctx.quadraticCurveTo(s * 0.7, s * 0.02, 0, -s * 0.02); ctx.quadraticCurveTo(-s * 0.5, -s * 0.04, -s * (0.75 + fl * 0.1), -s * (0.12 + fl * 0.25)); ctx.stroke();
      // body (a soft loaf) and head
      ctx.fillStyle = "#0e0a0c"; ctx.beginPath(); ctx.ellipse(s * 0.1, -s * 0.36 * br, s, s * 0.38 * br, 0, Math.PI, T2); ctx.lineTo(s * 1.1, 0); ctx.lineTo(-s * 0.9, 0); ctx.closePath(); ctx.fill();
      // the head resting on its paws, a little above the body line, ears up
      const hx = -s * 0.8, hy = -s * 0.44 - s * 0.02 * Math.sin(t * 1.5);
      const head = () => { ctx.beginPath(); ctx.ellipse(hx, hy, s * 0.32, s * 0.27, -0.15, 0, T2);
        for (const [a, b, c] of [[-0.3, -0.1, -0.26], [0.04, 0.22, 0.06]]) { ctx.moveTo(hx + s * a, hy - s * 0.16); ctx.lineTo(hx + s * (a + b) / 2 - s * 0.02, hy - s * 0.48); ctx.lineTo(hx + s * b, hy - s * 0.2); }
        ctx.moveTo(hx + s * 0.3, hy + s * 0.2); ctx.ellipse(hx + s * 0.05, hy + s * 0.24, s * 0.26, s * 0.08, 0, 0, T2); };   // paws
      head(); ctx.fill();
      ctx.fillStyle = "rgba(60,40,60,0.9)"; for (const a of [-0.24, 0.12]) { ctx.beginPath(); ctx.moveTo(hx + s * a, hy - s * 0.18); ctx.lineTo(hx + s * (a + 0.07), hy - s * 0.38); ctx.lineTo(hx + s * (a + 0.13), hy - s * 0.2); ctx.fill(); }   // inner ears
      // closed eyes: two little curves catching the light
      ctx.strokeStyle = "rgba(200,190,240,0.45)"; ctx.lineWidth = Math.max(1, 1.1 * k);
      for (const a of [-0.16, 0.08]) { ctx.beginPath(); ctx.arc(hx + s * a, hy - s * 0.02, s * 0.05, 0.2, Math.PI - 0.2); ctx.stroke(); }
      // rim light from the city behind
      ctx.strokeStyle = "rgba(180,170,245,0.6)"; ctx.lineWidth = Math.max(1.2, 1.6 * k);
      ctx.beginPath(); ctx.ellipse(s * 0.1, -s * 0.36 * br, s, s * 0.38 * br, 0, Math.PI * 1.15, Math.PI * 1.95); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(hx, hy, s * 0.32, s * 0.27, -0.15, Math.PI * 1.1, Math.PI * 1.8); ctx.stroke();
      ctx.restore();
    }
  };

  // Tokyo Rooftop: a rainy neon city at night from a rooftop. Layers of towers with lit windows, glowing signs (one
  // flickers now and then), a red lattice tower with a blinking light, a train gliding along the elevated line, and
  // the wet roof reflecting it all.
  const tokyoRooftop = (ctx) => {
    let w = 0, h = 0, k = 1, back = null, front = null, flick = null, fl = null, rain = [], trainT = 3, horizon = 0, trackY = 0, tower = null;
    const NEON = ["255,63,164", "46,230,255", "255,179,71", "190,120,255", "120,255,170"];
    const sign = (g, x, y, sw, sh, c) => {          // a glowing sign: lit panel, bright rim, a few abstract "letters"
      g.save(); g.shadowColor = `rgba(${c},0.9)`; g.shadowBlur = 14 * k;
      g.fillStyle = `rgba(${c},0.22)`; g.fillRect(x, y, sw, sh); g.strokeStyle = `rgba(${c},0.95)`; g.lineWidth = Math.max(1, 1.6 * k); g.strokeRect(x, y, sw, sh);
      g.fillStyle = `rgba(${c},0.95)`; const vert = sh > sw;
      for (let i = 0; i < 4; i++) { if (vert) { const yy = y + sh * (0.1 + i * 0.22); g.fillRect(x + sw * 0.25, yy, sw * 0.5, sh * 0.1); g.fillRect(x + sw * 0.45, yy - sh * 0.03, sw * 0.1, sh * 0.16); }
        else { const xx = x + sw * (0.1 + i * 0.22); g.fillRect(xx, y + sh * 0.3, sw * 0.12, sh * 0.4); } }
      g.restore();
    };
    return {
      resize(Wd, Hd) {
        w = Wd; h = Hd; k = kOf(w, h); horizon = h * 0.6; trackY = h * 0.6;
        back = offscreen(w, h); const g = back.getContext("2d");
        sky(g, w, h, [[0, "#07061a"], [0.35, "#170c2c"], [0.6, "#3a1440"], [1, "#12081c"]]);
        glowDot(g, w * 0.5, horizon, Math.max(w, h) * 0.6, "255,80,160", 0.16);           // the city's glow in the low cloud
        // the lattice tower, far away
        const tx = w * 0.74, top = h * 0.16, base = horizon, tw = h * 0.07;
        g.strokeStyle = "rgba(255,90,70,0.75)"; g.lineWidth = Math.max(1, 1.4 * k); g.beginPath();
        g.moveTo(tx - tw, base); g.lineTo(tx, top); g.lineTo(tx + tw, base);
        for (let i = 1; i < 12; i++) { const u = i / 12, yy = base - (base - top) * u, hw = tw * (1 - u); g.moveTo(tx - hw, yy); g.lineTo(tx + hw, yy); if (i % 2) { g.moveTo(tx - hw, yy); g.lineTo(tx + tw * (1 - (i + 1) / 12), yy - (base - top) / 12); } }
        g.stroke(); g.fillStyle = "rgba(255,240,220,0.8)"; g.fillRect(tx - tw * 0.3, base - (base - top) * 0.62, tw * 0.6, 3 * k);   // the deck
        glowDot(g, tx, base - (base - top) * 0.4, tw * 2.2, "255,90,70", 0.12);
        tower = { x: tx, y: top };
        // skylines, far to near; the elevated railway sits between the middle and near rows
        const row = (gg, baseY, minH, maxH, col, winA, neon) => {
          for (let x = -20 * k; x < w + 20 * k; ) {
            const bw = rnd(40, 110) * k, bh = rnd(minH, maxH);
            gg.fillStyle = col; gg.fillRect(x, baseY - bh, bw, h - baseY + bh);
            for (let wy = baseY - bh + 7 * k; wy < baseY + h * 0.3; wy += 10 * k) for (let wx = x + 5 * k; wx < x + bw - 6 * k; wx += 9 * k)
              if (Math.random() < winA) { gg.fillStyle = Math.random() < 0.6 ? "rgba(255,210,150,0.6)" : "rgba(160,220,255,0.55)"; gg.fillRect(wx, wy, 4 * k, 5 * k); }
            if (neon && Math.random() < 0.55) { const c = NEON[(Math.random() * NEON.length) | 0], vert = Math.random() < 0.6;
              const sw = vert ? rnd(14, 22) * k : rnd(50, 90) * k, sh = vert ? rnd(60, 110) * k : rnd(14, 22) * k;
              sign(gg, x + rnd(4, Math.max(5, bw - sw - 4)), baseY - bh + rnd(8, 40) * k, sw, sh, c); }
            x += bw + rnd(0, 8) * k;
          }
        };
        row(g, horizon, h * 0.04, h * 0.16, "#1d1230", 0.12, false);
        row(g, horizon + h * 0.05, h * 0.08, h * 0.26, "#140c24", 0.18, true);
        // the elevated line
        g.fillStyle = "#0b0715"; g.fillRect(0, trackY, w, 7 * k);
        for (let x = 20 * k; x < w; x += 120 * k) g.fillRect(x, trackY, 8 * k, h - trackY);
        g.fillStyle = "rgba(255,120,200,0.25)"; g.fillRect(0, trackY, w, 1.2 * k);
        // the near row + the rooftop, drawn over the train
        front = offscreen(w, h); const f = front.getContext("2d");
        row(f, h * 0.83, h * 0.04, h * 0.17, "#0a0612", 0.22, true);
        // the flickering sign gets its own layer
        fl = { x: w * 0.12, y: h * 0.38, sw: 20 * k, sh: 110 * k, c: NEON[0] };
        flick = offscreen(fl.sw + 60 * k, fl.sh + 60 * k); sign(flick.getContext("2d"), 30 * k, 30 * k, fl.sw, fl.sh, fl.c);
        f.fillStyle = "#0a0612"; f.fillRect(fl.x - 20 * k, fl.y - 10 * k, 60 * k, h);         // the building it hangs on
        // the roof: wet concrete reflecting the neon, a railing, a water tank
        const ry = h * 0.86, rg = f.createLinearGradient(0, ry, 0, h); rg.addColorStop(0, "#120c1c"); rg.addColorStop(1, "#06040a"); f.fillStyle = rg; f.fillRect(0, ry, w, h - ry);
        f.save(); f.globalCompositeOperation = "lighter"; f.filter = `blur(${Math.round(4 * k)}px)`;
        for (let i = 0; i < 26; i++) { const c = NEON[i % NEON.length], x = rnd(0, w); f.fillStyle = `rgba(${c},${rnd(0.05, 0.14)})`; f.fillRect(x, ry + 4 * k, rnd(6, 30) * k, (h - ry) * rnd(0.4, 1)); }
        f.restore();
        f.fillStyle = "#05030a"; f.fillRect(0, ry - 4 * k, w, 6 * k); f.fillRect(0, ry - 46 * k, w, 3 * k); f.fillRect(0, ry - 24 * k, w, 2 * k);
        for (let x = 10 * k; x < w; x += 70 * k) f.fillRect(x, ry - 46 * k, 4 * k, 44 * k);
        const wx = w * 0.86, wtw = w * 0.07;
        f.fillRect(wx - wtw * 0.4, ry - h * 0.1, 4 * k, h * 0.1); f.fillRect(wx + wtw * 0.4, ry - h * 0.1, 4 * k, h * 0.1);
        f.beginPath(); f.ellipse(wx, ry - h * 0.1, wtw * 0.55, wtw * 0.12, 0, 0, T2); f.fill(); f.fillRect(wx - wtw * 0.55, ry - h * 0.24, wtw * 1.1, h * 0.14);
        f.beginPath(); f.moveTo(wx - wtw * 0.6, ry - h * 0.24); f.lineTo(wx, ry - h * 0.29); f.lineTo(wx + wtw * 0.6, ry - h * 0.24); f.fill();
        f.fillStyle = "rgba(255,90,170,0.25)"; f.fillRect(wx - wtw * 0.55, ry - h * 0.24, 1.5 * k, h * 0.14);   // neon catching its edge
        rain = Array.from({ length: Math.round(150 * Math.min(2, (w * h) / (1280 * 720))) }, () => ({ x: rnd(0, w), y: rnd(0, h), s: rnd(0.7, 1.3) }));
      },
      frame(t, dt) {
        ctx.drawImage(back, 0, 0);
        // the train: every half-minute or so, gliding left to right
        trainT -= dt;
        if (trainT < 0) {
          const dur = 16, u = -trainT / dur, L = w * 0.42, x = -L + u * (w + L * 2), ty = trackY - 16 * k;
          ctx.fillStyle = "#0d0918"; ctx.fillRect(x, ty, L, 15 * k);
          ctx.fillStyle = "rgba(255,226,170,0.85)"; for (let cx = x + 6 * k; cx < x + L - 8 * k; cx += 14 * k) ctx.fillRect(cx, ty + 4 * k, 8 * k, 5 * k);
          ctx.fillStyle = "rgba(46,230,255,0.7)"; ctx.fillRect(x, ty + 12 * k, L, 1.5 * k);
          glowDot(ctx, x + L, ty + 8 * k, 40 * k, "255,240,200", 0.35);
          if (u > 1) trainT = rnd(20, 40);
        }
        ctx.drawImage(front, 0, 0);
        // the sign that flickers: mostly on, with a stutter every so often
        const ph = (t * 0.13) % 1, on = ph < 0.9 || (Math.sin(t * 40) > 0.3);
        ctx.globalAlpha = on ? 0.85 + 0.15 * Math.sin(t * 2) : 0.15; ctx.drawImage(flick, fl.x - 30 * k, fl.y - 30 * k); ctx.globalAlpha = 1;
        // the tower's light blinks
        if (Math.sin(t * 2.2) > 0.6) glowDot(ctx, tower.x, tower.y, 9 * k, "255,60,60", 0.9);
        // drizzle, slanting slightly
        ctx.strokeStyle = "rgba(190,205,255,0.16)"; ctx.lineWidth = Math.max(1, 0.9 * k); ctx.beginPath();
        for (const r of rain) { r.y += 520 * k * r.s * dt; r.x += 60 * k * r.s * dt; if (r.y > h) { r.y = -20; r.x = rnd(-0.1, 1) * w; } if (r.x > w) r.x -= w;
          ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - 3 * k * r.s, r.y - 22 * k * r.s); }
        ctx.stroke();
      },
    };
  };

  // ---------- a wallpaper's colours ----------
  // From RGBA pixel data: the strongest hue (accent) and a readable up / down candle pair. Used by the chart (auto
  // contrast, Skin colour, Auto-match) and by the panel's "Match everything".
  function paletteFromData(d, loose) {   // loose: also find sparse colour (the panel's Match everything)
    const bins = new Array(24).fill(null).map(() => ({ n: 0, r: 0, g: 0, b: 0, sat: 0 }));
    let colourful = 0, total = 0, lit = 0;
    for (let i = 0; i < d.length; i += 4) {
      const a = d[i + 3] / 255; if (a < 0.4) continue;
      const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
      const sat = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1));
      total++; if (l >= 0.08) lit++;
      if (sat < 0.18 || l < 0.08 || l > 0.95) continue;        // skip greys / near-black / near-white
      colourful++;
      let hue = 0;
      if (mx !== mn) { const dd = mx - mn;
        hue = mx === r ? (g - b) / dd + (g < b ? 6 : 0) : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; hue *= 60; }
      const bi = Math.floor(hue / 15) % 24, wt = sat * (0.4 + 0.6 * (1 - Math.abs(l - 0.5) * 2));
      const bn = bins[bi]; bn.n += wt; bn.r += r * wt; bn.g += g * wt; bn.b += b * wt; bn.sat += sat * wt;
    }
    // mostly grey: nothing to match. Measured against the lit part, so sparse colour on black (Code Rain) still counts
    if (colourful < (loose ? Math.max(total * 0.0012, 12) : Math.max(total * 0.004, lit * 0.12))) return null;
    const avg = (bi) => { const bn = bins[bi]; return bn.n > 0 ? [bn.r / bn.n, bn.g / bn.n, bn.b / bn.n] : null; };
    const ranked = bins.map((b, i) => ({ i, n: b.n })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
    if (!ranked.length) return null;
    const top = ranked[0].i, accent = punch(avg(top));
    // Second colour = the strongest hue cluster that's clearly different from the first (>= ~90° away on the wheel).
    const far = (a, b) => { const d = Math.abs(a - b) * 15; return Math.min(d, 360 - d) >= 90; };
    let second = ranked.find((x) => far(x.i, top));
    const c1 = avg(top), c2 = second ? avg(second.i) : null;
    // Two distinct wallpaper colours → use both (greener one becomes "up"). One dominant colour → derive a
    // complementary pair around it so up/down stay clearly different and readable.
    let upRgb, downRgb;
    if (c2) {
      // "up" = the colour nearer green / teal / blue, "down" = the warmer one (red, orange, pink): traders read red as down
      const hueOfRgb = (c) => { const [r, g, b] = c, mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx === mn) return 0; const d = mx - mn;
        return ((mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60) % 360; };
      const toCool = (c) => { const d = Math.abs(hueOfRgb(c) - 165); return Math.min(d, 360 - d); };
      [upRgb, downRgb] = toCool(c1) <= toCool(c2) ? [c1, c2] : [c2, c1];
      upRgb = punch(upRgb); downRgb = punch(downRgb);
    } else {
      const accHue = top * 15;
      upRgb = punch(hslRgb(nearestNice(accHue, true)));
      downRgb = punch(hslRgb(nearestNice((accHue + 150) % 360, false)));
    }
    // colors: up to 5 of the wallpaper's own colours, strongest first, each at least ~40 deg apart on the colour wheel
    // and a real part of the picture (>= 6% of the strongest). Indicators and zones take these (Indicators: Wallpaper).
    const colors = [], pickedHues = [];
    for (const x of ranked) {
      if (colors.length >= 5 || x.n < ranked[0].n * 0.06) break;
      if (pickedHues.some((h) => { const d = Math.abs(h - x.i) * 15; return Math.min(d, 360 - d) < 40; })) continue;
      pickedHues.push(x.i); colors.push(hex(punch(avg(x.i))));
    }
    return { up: hex(upRgb), down: hex(downRgb), accent: hex(accent), colors };
  }
  const clampc = (v) => Math.max(0, Math.min(255, Math.round(v)));
  // rgb channels are 0..1 floats
  const hex = (rgb) => "#" + rgb.map((v) => clampc(v * 255).toString(16).padStart(2, "0")).join("");
  // boost saturation + set a readable lightness so candles pop on any art
  function punch(rgb) {
    if (!rgb) return [0, 0.88, 0.64];
    let [r, g, b] = rgb; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let l = (mx + mn) / 2;
    let h = 0, s = 0;
    if (mx !== mn) { const dd = mx - mn; s = l > 0.5 ? dd / (2 - mx - mn) : dd / (mx + mn);
      h = mx === r ? (g - b) / dd + (g < b ? 6 : 0) : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; h /= 6; }
    s = Math.min(1, s * 1.5 + 0.35); l = Math.min(0.72, Math.max(0.5, l));
    return hslRgb([h * 360, s, l]);
  }
  // pick an "up" (green-leaning) or "down" (warm-leaning) hue near the accent but in a readable zone
  function nearestNice(hue, up) {
    const s = 0.85, l = 0.6;
    if (up) { const h = hue > 60 && hue < 200 ? hue : 150; return [h, s, l]; }
    const h = hue > 300 || hue < 60 ? hue : 340; return [h, s, l];
  }
  function hslRgb(hsl) {
    let [h, s, l] = hsl; h = ((h % 360) + 360) % 360 / 360;
    const f = (n) => { const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    return [f(0), f(8), f(4)];
  }
  // ===================== Pack: night + trading =====================
  // Midnight: a quiet city at midnight. Deep night-blue sky, a thin crescent moon with a soft halo, faint clouds
  // drifting very slowly, and a dark skyline along the bottom where a window lights up or goes out now and then.
  // The chart area stays dark and even; everything is drawn once, a frame only copies and shifts it.
  const midnight = (ctx, o = {}) => {
    let w = 0, h = 0, k = 1, back = null, sky2 = null, clouds = null, glow = null, wins = [], city = null, cityY = 0;
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); back = offscreen(w, h); const g = back.getContext("2d");
        const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#020309"); s.addColorStop(0.6, "#060b20"); s.addColorStop(1, "#0d1634"); g.fillStyle = s; g.fillRect(0, 0, w, h);
        glowDot(g, w * 0.5, h * 1.2, Math.max(w, h) * 0.75, "50,80,170", 0.2);          // the city's glow on the low sky
        for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(200,215,255,${rnd(0.06, 0.32).toFixed(2)})`; const r = rnd(0.6, 1.4) * k; g.fillRect(rnd(0, w), rnd(0, h * 0.62), r, r); }
        // the moon: a crescent (a disc with a sky-coloured disc over it), upper right, with a soft halo
        const mx = w * 0.8, my = h * 0.2, mr = Math.max(9, 26 * k);
        if (o.moon !== false) {
        glowDot(g, mx, my, mr * 7, "150,170,230", 0.10); glowDot(g, mx, my, mr * 2.4, "200,210,245", 0.12);
        const mc = offscreen(mr * 3, mr * 3), m = mc.getContext("2d");
        m.fillStyle = "#dfe6f7"; m.beginPath(); m.arc(mr * 1.5, mr * 1.5, mr, 0, T2); m.fill();
        m.globalCompositeOperation = "destination-out"; m.beginPath(); m.arc(mr * 1.5 + mr * 0.42, mr * 1.5 - mr * 0.18, mr * 0.9, 0, T2); m.fill();
        g.globalAlpha = 0.6; g.drawImage(mc, mx - mr * 1.5, my - mr * 1.5); g.globalAlpha = 1;   // soft, so prices read over it
        }
        // the skyline, drawn into its own layer (the windows twinkle on top of it)
        cityY = h * 0.8; city = offscreen(w, h - cityY + 2); const c = city.getContext("2d"); wins = [];
        for (let layer = 0; layer < 2; layer++) {
          const far = layer === 0; c.fillStyle = far ? "#0a1028" : "#04060f";
          for (let x = 0; x < w;) {
            const bw = rnd(26, 70) * k * (far ? 0.8 : 1), bh = (far ? rnd(0.25, 0.6) : rnd(0.15, 0.85)) * city.height;
            c.fillRect(x, city.height - bh, bw + 1, bh);
            if (!far) for (let wy = city.height - bh + 6 * k; wy < city.height - 4 * k; wy += 7 * k)
              for (let wx = x + 4 * k; wx < x + bw - 5 * k; wx += 7 * k) if (Math.random() < 0.16)
                wins.push({ x: wx, y: cityY + wy, warm: Math.random() < 0.8, on: Math.random() < 0.7, p: rnd(0, 400), sp: rnd(0.004, 0.012) });
            x += bw + (far ? rnd(-6, 4) : rnd(2, 10)) * k;
          }
        }
        // two faint cloud bands, drawn once twice as wide so they loop
        clouds = offscreen(w * 2, h * 0.5); const cl = clouds.getContext("2d");
        for (let i = 0; i < 26; i++) { const x = rnd(0, w), y = rnd(h * 0.05, h * 0.42), r = rnd(0.08, 0.2) * w;
          for (const dx of [0, w]) { cl.save(); cl.translate(x + dx, y); cl.scale(1, 0.18); glowDot(cl, 0, 0, r, "120,140,200", 0.05); cl.restore(); } }
        // a soft drifting glow, as a sprite (no gradient is built per frame)
        glow = offscreen(128, 128); glowDot(glow.getContext("2d"), 64, 64, 64, "70,60,190", 1);
      },
      frame(t) {
        ctx.drawImage(back, 0, 0);
        ctx.globalCompositeOperation = "lighter";
        const R = Math.max(w, h) * 0.42; ctx.globalAlpha = 0.07;
        ctx.drawImage(glow, w * (0.3 + 0.08 * Math.sin(t * 0.03)) - R, h * (0.45 + 0.06 * Math.cos(t * 0.025)) - R, R * 2, R * 2); ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
        if (o.clouds !== false) { const off = (t * 3 * k) % w; ctx.drawImage(clouds, -off, 0); ctx.drawImage(clouds, -off + w * 2, 0); }
        if (o.skyline === false) return;
        ctx.drawImage(city, 0, cityY);
        // windows: each one switches on or off every few minutes (slow, never blinking)
        for (const q of wins) { const on = Math.sin(t * q.sp + q.p) > (q.on ? -0.4 : 0.4); if (!on) continue;
          ctx.fillStyle = q.warm ? "rgba(255,200,120,0.55)" : "rgba(170,210,255,0.45)"; ctx.fillRect(q.x, q.y, 2.4 * k, 3 * k); }
      },
    };
  };

  // Twinkle: true black (OLED pixels stay off) with stars that twinkle gently. The whole sky turns very slowly, so no
  // bright point ever stays in one place.
  const twinkle = (ctx, o = {}) => {
    let w = 0, h = 0, k = 1, st = [];
    const COL = ["255,255,255", "200,220,255", "255,236,210", "210,200,255"];
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h);
        const n = Math.round((420 * Math.min(2, (w * h) / (1280 * 720)) + 60) * (o.amount || 1));
        st = Array.from({ length: n }, () => ({ a: rnd(0, T2), d: Math.sqrt(Math.random()) * Math.hypot(w, h) * 0.62, r: (Math.random() < 0.08 ? rnd(1.6, 2.4) : rnd(0.6, 1.4)) * k,
          p: rnd(0, T2), s: rnd(0.6, 1.8), c: COL[(Math.random() * COL.length) | 0], b: rnd(0.35, 1) })); },
      frame(t) {
        ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h);
        const cx = w * 0.5, cy = h * 1.1, rot = t * 0.004;   // one turn every ~26 minutes
        for (const s of st) {
          const a = s.a + rot, x = cx + Math.cos(a) * s.d, y = cy + Math.sin(a) * s.d * 0.95 - h * 0.35;
          if (x < -4 || x > w + 4 || y < -4 || y > h + 4) continue;
          const tw = 0.5 + 0.5 * Math.sin(t * s.s + s.p), al = s.b * (0.25 + 0.75 * tw * tw);
          ctx.fillStyle = `rgba(${s.c},${al.toFixed(3)})`; ctx.fillRect(x - s.r / 2, y - s.r / 2, s.r, s.r);
          if (o.sparkle !== false && s.r > 1.5 * k && tw > 0.8) {   // the brightest stars: a small soft sparkle at their peak
            const L = s.r * 3.2 * (tw - 0.8) * 5; ctx.fillStyle = `rgba(${s.c},${(al * 0.35).toFixed(3)})`;
            ctx.fillRect(x - L, y - 0.35 * k, L * 2, 0.7 * k); ctx.fillRect(x - 0.35 * k, y - L, 0.7 * k, L * 2); }
        }
      },
    };
  };

  // A small candle chart drawn into a screen (for the trading wallpapers): soft, low-contrast, never real data.
  // loop = true: the chart ends where it starts (drawn twice side by side it scrolls with no seam)
  const miniChart = (g, x, y, w, h, hue, n, seed, loop) => {
    let q = (Math.floor(seed * 1000) % 2147483646) + 1; const R = () => ((q = (q * 16807) % 2147483647) / 2147483647);
    const ph = [R() * T2, R() * T2, R() * T2], wave = (i) => 0.5 + 0.17 * Math.sin(T2 * i / n + ph[0]) + 0.09 * Math.sin(T2 * 2 * i / n + ph[1]) + 0.035 * Math.sin(T2 * 3 * i / n + ph[2]);
    let v = loop ? wave(n - 1) : 0.5 + 0.2 * Math.sin(seed), prev = v; const bw = w / n;
    for (let i = 0; i < n; i++) {
      v = loop ? wave(i) + (R() - 0.5) * 0.03 : Math.max(0.12, Math.min(0.88, v + (Math.sin(seed * 7 + i * 0.7) * 0.06 + (R() - 0.48) * 0.08)));
      const o = prev, c = v, hi = Math.max(o, c) + R() * 0.05, lo = Math.min(o, c) - R() * 0.05, up = c >= o;
      g.fillStyle = up ? `hsla(${hue},80%,60%,0.75)` : `hsla(${(hue + 190) % 360},75%,62%,0.7)`;
      const cx = x + i * bw + bw / 2; g.fillRect(cx - 0.5, y + h * (1 - hi), 1, h * (hi - lo));
      g.fillRect(cx - bw * 0.3, y + h * (1 - Math.max(o, c)), bw * 0.6, Math.max(1, h * Math.abs(c - o))); prev = c;
    }
  };

  // Trading Floor: a dark exchange floor in perspective. Rows of desks with glowing monitors fade into the haze, a
  // long quote board scrolls slowly overhead (symbols only, never made-up prices), a few screens refresh now and then.
  const tradingFloor = (ctx, o = {}) => {
    let w = 0, h = 0, k = 1, back = null, mons = [], board = null, bY = 0, bH = 0;
    const SYMS = ["NQ", "ES", "YM", "RTY", "CL", "GC", "SI", "BTC", "ETH", "EUR", "GBP", "JPY", "AAPL", "NVDA", "TSLA", "MSFT", "AMZN", "META", "SPY", "QQQ", "VIX", "ZN", "HG", "NG"];
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); back = offscreen(w, h); const g = back.getContext("2d"); mons = [];
        const hz = h * 0.42, vx = w * 0.5;   // horizon + vanishing point
        const room = g.createLinearGradient(0, 0, 0, h); room.addColorStop(0, "#04060c"); room.addColorStop(0.42, "#0a1322"); room.addColorStop(1, "#05070d"); g.fillStyle = room; g.fillRect(0, 0, w, h);
        // ceiling light strips converging on the vanishing point
        for (let i = -6; i <= 6; i++) { const x0 = vx + i * w * 0.16; g.strokeStyle = `rgba(150,190,255,${0.05 + 0.02 * (6 - Math.abs(i)) / 6})`; g.lineWidth = Math.max(1, 3 * k * (1 - Math.abs(i) / 9));
          g.beginPath(); g.moveTo(x0, 0); g.lineTo(vx + i * w * 0.012, hz * 0.62); g.stroke(); }
        // desk rows, far to near: each row a band of monitors on a dark desk
        const rows = 9;
        for (let r = 0; r < rows; r++) {
          const z = r / (rows - 1), y = hz + (h - hz) * Math.pow(z, 1.65) * 0.92 + 6 * k, sc = 0.18 + z * 1.05, half = w * (0.12 + z * 0.62);
          const fog = 1 - z * 0.75;
          // desk
          g.fillStyle = `rgba(14,18,28,${0.6 + z * 0.4})`; g.fillRect(vx - half, y, half * 2, 10 * k * sc + 2);
          // monitors along the row, with a gap down the middle aisle
          const mw = 46 * k * sc, mh = 28 * k * sc, step = mw * 1.12;
          for (let x = vx - half; x < vx + half - mw; x += step) {
            if (Math.abs(x + mw / 2 - vx) < w * 0.03 * (0.3 + z)) continue;   // the aisle
            const hue = [150, 160, 195, 205, 40][(Math.random() * 5) | 0], scr = { x, y: y - mh - 2 * k * sc, w: mw, h: mh, hue, fog, p: rnd(0, 60) };
            g.fillStyle = "#06080e"; g.fillRect(scr.x - 1, scr.y - 1, mw + 2, mh + 2);
            g.fillStyle = `hsla(${hue},60%,${8 + 6 * fog}%,1)`; g.fillRect(scr.x, scr.y, mw, mh);
            if (mw > 9) miniChart(g, scr.x + mw * 0.08, scr.y + mh * 0.12, mw * 0.84, mh * 0.76, hue, Math.max(5, Math.round(mw / 3.5)), rnd(0, 100));
            glowDot(g, scr.x + mw / 2, scr.y + mh / 2, mw * 1.1, hue === 40 ? "255,190,110" : "90,200,230", 0.05 * fog);
            if (z > 0.35) mons.push(scr);
          }
          // haze over the far rows
          g.fillStyle = `rgba(10,19,34,${0.55 * (1 - z)})`; g.fillRect(0, y - mh - 6 * k, w, mh + 18 * k * sc);
        }
        // the floor's reflection of the light, and a vignette
        glowDot(g, vx, hz + h * 0.05, w * 0.55, "70,120,200", 0.08);
        const vg = g.createRadialGradient(vx, h * 0.55, h * 0.2, vx, h * 0.55, Math.max(w, h) * 0.8); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.6)"); g.fillStyle = vg; g.fillRect(0, 0, w, h);
        // the quote board overhead: a dark band with LED symbols, drawn once wide, then scrolled
        bH = Math.max(14, 22 * k); bY = h * 0.08;
        const font = `700 ${Math.round(bH * 0.62)}px ui-monospace, Menlo, Consolas, monospace`, mc = offscreen(4, 4).getContext("2d"); mc.font = font;
        const loop = SYMS.reduce((a, s) => a + mc.measureText(s).width + bH * 1.6, 0);
        board = offscreen(Math.ceil(loop), bH); const b = board.getContext("2d");
        b.fillStyle = "#03050a"; b.fillRect(0, 0, board.width, bH); b.font = font; b.textBaseline = "middle";
        for (let x = bH * 0.8, i = 0; i < SYMS.length; i++) { const s = SYMS[i], up = Math.random() < 0.55;
          b.fillStyle = up ? "rgba(70,240,170,0.55)" : "rgba(255,120,120,0.45)"; b.fillText(s, x, bH / 2); x += b.measureText(s).width + bH * 1.6;
          b.fillStyle = "rgba(255,255,255,0.12)"; b.fillRect(x - bH * 0.8, bH * 0.3, 1, bH * 0.4); }
      },
      frame(t) {
        ctx.drawImage(back, 0, 0);
        // the quote board, scrolling slowly
        if (o.board !== false) {
        const off = (t * 18 * k) % board.width;
        ctx.globalAlpha = 0.9; for (let x = -off; x < w; x += board.width) ctx.drawImage(board, Math.round(x), bY); ctx.globalAlpha = 1;
        ctx.fillStyle = "rgba(120,170,255,0.12)"; ctx.fillRect(0, bY - 1, w, 1); ctx.fillRect(0, bY + bH, w, 1);
        }
        if (o.refresh === false) return;
        // a few screens gently brighten and fade, as if they refreshed
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < mons.length; i += 7) { const m = mons[i], a = Math.max(0, Math.sin(t * 0.25 + m.p)) * 0.12 * m.fog;
          if (a > 0.01) { ctx.fillStyle = `hsla(${m.hue},70%,60%,${a.toFixed(3)})`; ctx.fillRect(m.x, m.y, m.w, m.h); } }
        ctx.globalCompositeOperation = "source-over";
      },
    };
  };

  // Market Wall: a wall of trading screens, softly out of focus, their charts drifting slowly to the left.
  const marketWall = (ctx, o = {}) => {
    let w = 0, h = 0, k = 1, back = null, cells = [];
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); back = offscreen(w, h); const g = back.getContext("2d"); cells = [];
        g.fillStyle = "#020306"; g.fillRect(0, 0, w, h);
        const cols = 5, rows = 3, gap = 10 * k, cw = (w - gap * (cols + 1)) / cols, ch = (h * 0.86 - gap * (rows + 1)) / rows, y0 = h * 0.07;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const x = gap + c * (cw + gap), y = y0 + gap + r * (ch + gap), hue = [150, 190, 210, 160, 30, 200, 145][(r * cols + c) % 7];
          // each screen's chart, drawn twice as wide and pre-blurred, so a frame only copies and shifts it
          const strip = offscreen(cw * 2, ch), sg = strip.getContext("2d");
          sg.fillStyle = `hsla(${hue},40%,7%,1)`; sg.fillRect(0, 0, strip.width, ch);
          sg.strokeStyle = "rgba(255,255,255,0.05)"; sg.lineWidth = 1; for (let gy = ch / 5; gy < ch; gy += ch / 5) { sg.beginPath(); sg.moveTo(0, gy); sg.lineTo(strip.width, gy); sg.stroke(); }
          const seed = rnd(0, 100); miniChart(sg, 0, ch * 0.12, cw, ch * 0.76, hue, 24, seed, true); miniChart(sg, cw, ch * 0.12, cw, ch * 0.76, hue, 24, seed, true);   // seamless loop
          const blurred = offscreen(cw * 2, ch), bg = blurred.getContext("2d"); const fb = (o.focus === undefined ? 1 : +o.focus) * Math.max(0.8, 1.3 * k); if (fb > 0.05) bg.filter = `blur(${fb.toFixed(1)}px)`; bg.drawImage(strip, 0, 0); bg.filter = "none";
          cells.push({ x, y, w: cw, h: ch, img: blurred, sp: rnd(3, 7) * k, p: rnd(0, cw), hue });
          // bezel + the screen's glow on the wall
          g.fillStyle = "#07090f"; g.fillRect(x - 2, y - 2, cw + 4, ch + 4);
          glowDot(g, x + cw / 2, y + ch / 2, Math.max(cw, ch) * 0.9, hue === 30 ? "255,170,90" : "80,190,230", 0.05);
        }
        // the vignette, drawn once at a small size and stretched each frame (a full-screen gradient per frame is slow)
        const vc = offscreen(160, 90), v = vc.getContext("2d"), vg = v.createRadialGradient(80, 45, 90 * 0.25, 80, 45, 160 * 0.75);
        vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.55)"); v.fillStyle = vg; v.fillRect(0, 0, 160, 90); cells.vg = vc;
      },
      frame(t) {
        ctx.drawImage(back, 0, 0);
        for (const c of cells) { const off = (c.p + (o.drift === false ? 0 : t) * c.sp) % c.w; ctx.drawImage(c.img, off, 0, c.w, c.h, c.x, c.y, c.w, c.h); }
        ctx.drawImage(cells.vg, 0, 0, w, h);
      },
    };
  };

  window.PriismPalette = { fromData: paletteFromData, hex };

  // ---------- wallpaper labels: quality (resolution) and OLED ----------
  // OLED screens turn true-black pixels off: a wallpaper suits them when most of it is true black, it's dark overall,
  // and no bright part stays in one place (that can burn in). Built-in wallpapers carry oled: true (measured with the
  // same rule, pwtest/oledscan.js); uploads and Workshop wallpapers are measured with measure().
  const qualityOf = (w, h) => { if (!w || !h) return ""; const sh = Math.min(w, h); return sh >= 2000 ? "4K" : sh >= 1400 ? "1440p" : sh >= 1000 ? "1080p" : sh >= 700 ? "720p" : "Low res"; };
  function oledFrom(frames) {   // frames: RGBA byte arrays of the same small size (one for a picture, a few for a video)
    if (!frames.length) return false; const n = frames[0].length / 4; let black = 0, lum = 0, stat = 0;
    for (let p = 0; p < n; p++) { let allBright = true;
      for (const d of frames) { const i = p * 4, mx = Math.max(d[i], d[i + 1], d[i + 2]), L = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
        if (mx <= 14) black++; lum += L; if (L < 0.45) allBright = false; }
      if (allBright) stat++; }
    const S = frames.length; return black / n / S >= 0.6 && lum / n / S <= 0.09 && stat / n <= 0.01;
  }
  // measure a picture / video (a Blob or a URL): { w, h, quality, oled }
  async function measureWall(src, type) {
    const url = typeof src === "string" ? src : URL.createObjectURL(src), c = document.createElement("canvas"); c.width = 192; c.height = 108;
    const g = c.getContext("2d", { willReadFrequently: true }), grab = (el) => { g.clearRect(0, 0, 192, 108); g.drawImage(el, 0, 0, 192, 108); return g.getImageData(0, 0, 192, 108).data.slice(); };
    try {
      if (type === "video" || (src && src.type && src.type.startsWith("video/"))) {
        const v = document.createElement("video"); v.muted = true; v.preload = "auto"; v.crossOrigin = "anonymous"; v.src = url;
        await new Promise((r, j) => { v.onloadeddata = r; v.onerror = () => j(new Error("can't read the video")); setTimeout(r, 8000); });
        const frames = [];
        for (const f of [0.15, 0.5, 0.85]) { if (!v.duration || !isFinite(v.duration)) break; v.currentTime = v.duration * f; await new Promise((r) => { v.onseeked = r; setTimeout(r, 2500); }); try { frames.push(grab(v)); } catch {} }
        if (!frames.length) try { frames.push(grab(v)); } catch {}
        return { w: v.videoWidth, h: v.videoHeight, quality: qualityOf(v.videoWidth, v.videoHeight), oled: oledFrom(frames) };
      }
      const im = new Image(); im.crossOrigin = "anonymous"; im.src = url; await im.decode();
      let fr = []; try { fr = [grab(im)]; } catch {}
      return { w: im.naturalWidth, h: im.naturalHeight, quality: qualityOf(im.naturalWidth, im.naturalHeight), oled: oledFrom(fr) };
    } finally { if (typeof src !== "string") URL.revokeObjectURL(url); }
  }
  window.PriismWallInfo = { qualityOf, oledFrom, measure: measureWall };
  // ---------- Live mood looks (shared by the chart and the panel's preview) ----------
  // look: glow (soft light around the edges) | horizon (a light rising from the bottom when up, the top when down;
  // no frame) | frame (a fine lit outline). col = #rrggbb, k = 0..1 how strong, dir = +1 up / -1 down.
  window.PriismMood = {
    LOOKS: ["glow", "horizon", "frame"],
    css(look, col, k, dir) {
      const a = (x) => col + Math.round(Math.max(0, Math.min(1, x)) * 255).toString(16).padStart(2, "0"), at = dir >= 0 ? "106%" : "-6%";
      if (look === "horizon") return { shadow: "none", bg: `radial-gradient(ellipse 130% ${45 + 35 * k}% at 50% ${at}, ${a(0.42)}, ${a(0.14)} 45%, transparent 78%)`, op: 0.25 + 0.75 * k };
      if (look === "frame") return { shadow: `inset 0 0 0 1.5px ${a(0.9)}, inset 0 0 ${10 + 22 * k}px 1px ${a(0.55)}`, bg: "none", op: 0.3 + 0.7 * k };
      return { shadow: `inset 0 0 ${40 + 110 * k}px ${2 + 10 * k}px ${a(0.6)}`, bg: `radial-gradient(ellipse 90% 60% at 50% ${at}, ${a(0.25)}, transparent 70%)`, op: 0.18 + 0.82 * k };
    },
  };
  // ---------- pattern skins (the chart frame + TradingView's bars) ----------
  // Small repeating tiles, drawn here (Priism's own art), in white on transparent: used as a MASK over a colour (one
  // colour, a gradient, rainbow, the Live mood colour), so any pattern takes any colours. [id, label, tile w, h, svg]
  const PAT = [
    ["carbon", "Carbon", 8, 8, '<rect width="4" height="4" opacity=".9"/><rect x="4" y="4" width="4" height="4" opacity=".9"/><rect x="4" width="4" height="4" opacity=".32"/><rect y="4" width="4" height="4" opacity=".32"/>'],
    ["hex", "Hex", 28, 48, '<path d="M0 8L14 0L28 8V24L14 32L0 24Z M14 32V48" fill="none" stroke="#fff" stroke-width="1.4"/>'],
    ["circuit", "Circuit", 32, 32, '<path d="M0 8H10L16 14V32 M16 0V4 M22 0V10L28 16H32 M4 24H10 M26 26H32" fill="none" stroke="#fff" stroke-width="1.3"/><circle cx="10" cy="24" r="1.8"/><circle cx="16" cy="4" r="1.8"/><circle cx="26" cy="26" r="1.8"/>'],
    ["stripes", "Stripes", 10, 10, '<path d="M-2 2L2 -2 M0 10L10 0 M8 12L12 8" stroke="#fff" stroke-width="2.2"/>'],
    ["dots", "Dots", 10, 10, '<circle cx="5" cy="5" r="1.5"/>'],
    ["grid", "Grid", 14, 14, '<path d="M14 0V14H0" fill="none" stroke="#fff" stroke-width="1"/>'],
    ["waves", "Waves", 24, 12, '<path d="M0 6Q6 0 12 6T24 6" fill="none" stroke="#fff" stroke-width="1.5"/>'],
    ["chevron", "Chevron", 16, 10, '<path d="M0 8L8 2L16 8" fill="none" stroke="#fff" stroke-width="1.7"/>'],
    ["diamond", "Diamond", 16, 16, '<path d="M8 1L15 8L8 15L1 8Z" fill="none" stroke="#fff" stroke-width="1.2"/>'],
    ["scales", "Scales", 20, 10, '<path d="M0 10A10 10 0 0 1 20 10 M-10 0A10 10 0 0 1 10 0 M10 0A10 10 0 0 1 30 0" fill="none" stroke="#fff" stroke-width="1.2"/>'],
    // textures (organic, made to tile seamlessly: what leaves one edge comes back on the other)
    ["zebra", "Zebra", 48, 48, '<path d="M0 6C12 0 20 12 32 6S44 2 48 6V12C40 10 30 18 18 13S6 10 0 12Z"/><path d="M0 22C10 18 22 27 34 21S44 19 48 22V27C38 26 30 33 20 29S8 25 0 28Z"/><path d="M0 38C14 33 20 44 30 39S42 35 48 38V43C40 42 34 47 24 45S10 41 0 44Z"/><path d="M30 13C34 16 38 15 40 18C36 18 33 17 30 13Z"/><path d="M8 29C12 32 15 31 17 34C13 34 10 33 8 29Z"/>'],
    ["camo", "Camo", 64, 64, '<path d="M6 8C14 2 24 6 22 14S10 22 6 18S0 12 6 8Z" opacity=".9"/><path d="M34 4C44 2 52 8 48 16S36 20 32 14S28 6 34 4Z" opacity=".5"/><path d="M40 30C50 26 60 32 58 40S46 50 40 46S32 34 40 30Z" opacity=".9"/><path d="M10 34C18 30 26 36 24 44S12 52 8 48S2 38 10 34Z" opacity=".5"/><path d="M26 50C32 48 38 52 36 58S28 62 24 58S20 52 26 50Z" opacity=".9"/><path d="M26 22C30 20 36 24 34 28S28 32 26 30S22 24 26 22Z" opacity=".3"/>'],
    ["leopard", "Leopard", 40, 40, '<g fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M6 8A5 5 0 0 1 14 6M15 10A5 5 0 0 1 9 15"/><path d="M26 20A5 5 0 0 1 34 19M34 24A5 5 0 0 1 27 27"/><path d="M8 28A4 4 0 0 1 15 29M14 33A4 4 0 0 1 8 33"/><path d="M27 4A3 3 0 0 1 32 6"/></g><circle cx="10" cy="11" r="1.6" opacity=".5"/><circle cx="30" cy="23" r="1.6" opacity=".5"/>'],
    ["topo", "Topo", 60, 60, '<g fill="none" stroke="#fff" stroke-width="1.1"><path d="M18 14C26 8 38 12 38 22S26 34 18 30S10 20 18 14Z"/><path d="M20 18C25 15 33 17 33 23S25 30 20 27S15 21 20 18Z"/><path d="M23 21C26 20 29 21 29 23S26 26 24 25S21 22 23 21Z"/><path d="M40 40C48 36 56 42 54 50S42 58 38 52S34 44 40 40Z"/><path d="M42 44C46 42 51 45 50 49S44 53 42 50S39 46 42 44Z"/><path d="M4 44C10 42 14 48 10 52S2 52 2 48S2 45 4 44Z"/></g>'],
    ["stars", "Stars", 64, 64, '<circle cx="6" cy="9" r="1.1"/><circle cx="23" cy="4" r=".7" opacity=".7"/><circle cx="40" cy="14" r="1.6"/><circle cx="57" cy="7" r=".8" opacity=".6"/><circle cx="12" cy="30" r=".6" opacity=".5"/><circle cx="31" cy="26" r="1" opacity=".85"/><circle cx="50" cy="36" r=".7" opacity=".6"/><circle cx="8" cy="50" r="1.4"/><circle cx="26" cy="46" r=".7" opacity=".6"/><circle cx="44" cy="56" r="1.1" opacity=".9"/><circle cx="60" cy="52" r=".6" opacity=".5"/><circle cx="36" cy="40" r=".5" opacity=".4"/>'],
    ["twinkle", "Twinkle", 48, 48, '<path d="M12 6Q12.6 11.4 18 12Q12.6 12.6 12 18Q11.4 12.6 6 12Q11.4 11.4 12 6Z"/><path d="M36 28Q36.4 31.6 40 32Q36.4 32.4 36 36Q35.6 32.4 32 32Q35.6 31.6 36 28Z" opacity=".8"/><circle cx="34" cy="10" r="1"/><circle cx="10" cy="38" r=".9" opacity=".7"/><circle cx="24" cy="24" r=".6" opacity=".6"/><circle cx="44" cy="44" r=".7" opacity=".6"/>'],
    ["solid", "Solid", 0, 0, ""],
  ];
  const PMETA = Object.fromEntries(PAT.map(([id, name, w, h, body]) => [id, { id, name, w, h, body }]));
  const svgOf = (p) => `<svg xmlns="http://www.w3.org/2000/svg" width="${p.w}" height="${p.h}" fill="#fff">${p.body}</svg>`;
  const urlOf = (id) => { const p = PMETA[id]; return p && p.w ? `url("data:image/svg+xml,${encodeURIComponent(svgOf(p))}")` : "none"; };
  const RAINBOW = ["#ff4d6d", "#ffb84d", "#f9f871", "#4dff9a", "#4dd8ff", "#7c6cff", "#ff4df0"];
  const GALAXY_CSS = ["radial-gradient(1.2px 1.2px at 12% 22%, #fff 60%, transparent 62%)", "radial-gradient(1px 1px at 37% 71%, #fff 60%, transparent 62%)",
    "radial-gradient(1.6px 1.6px at 61% 35%, #ffffffee 60%, transparent 62%)", "radial-gradient(1px 1px at 82% 64%, #dfe8ff 60%, transparent 62%)",
    "radial-gradient(1.3px 1.3px at 90% 15%, #fff 60%, transparent 62%)", "radial-gradient(.9px .9px at 24% 88%, #fff 60%, transparent 62%)",
    "radial-gradient(60% 80% at 20% 30%, #6a3cff99, transparent 70%)", "radial-gradient(50% 70% at 80% 70%, #ff3dae88, transparent 70%)",
    "radial-gradient(40% 60% at 55% 40%, #3dc8ff66, transparent 70%)", "linear-gradient(135deg, #0b0630, #1a0b4a 40%, #071a3a)"].join(", ");
  const imgs = {};
  window.PriismPatterns = {
    LIST: PAT.map(([id, name]) => [id, name]), META: PMETA, RAINBOW,
    // CSS: the mask image + its tile size (scale 0.5..2) for a pattern
    mask(id, scale) { const p = PMETA[id] || PMETA.carbon, s = Math.max(0.5, Math.min(2.5, +scale || 1));
      return { image: urlOf(p.id), size: p.w ? `${(p.w * s).toFixed(1)}px ${(p.h * s).toFixed(1)}px` : "auto", w: p.w * s, h: p.h * s }; },
    // CSS background for a colour choice. o = { mode, color, color2, up, down, accent, mood, round }
    // mode: accent | candles (up → down) | gradient (your two colours) | rainbow | custom | mood (the Live mood colour)
    //       | aurora (soft colours that slowly flow; the moving part is CSS, class bd-aurora)
    paint(o) {
      const ok = (c) => /^#[0-9a-f]{6}$/i.test(c || ""), A = ok(o.accent) ? o.accent : "#7c6cff";
      if (o.mode === "candles") return `linear-gradient(135deg, ${ok(o.up) ? o.up : "#26a69a"}, ${ok(o.down) ? o.down : "#ef5350"})`;
      if (o.mode === "gradient") return `linear-gradient(135deg, ${ok(o.color) ? o.color : A}, ${ok(o.color2) ? o.color2 : "#ff4df0"})`;
      if (o.mode === "rainbow") return o.round ? `conic-gradient(from 200deg, ${RAINBOW.join(", ")}, ${RAINBOW[0]})` : `linear-gradient(90deg, ${RAINBOW.join(", ")})`;
      if (o.mode === "custom") return ok(o.color) ? o.color : A;
      if (o.mode === "mood") return `var(--bd-mood-col, ${A})`;
      if (o.mode === "aurora") return `linear-gradient(120deg, ${A}, #4dd8ff, #7c6cff, #ff4df0, #4dffb4, ${A})`;   // slowly flowing (bd-aurora)
      // a night sky: tiny stars over a purple / blue / pink nebula (best with the Solid pattern)
      if (o.mode === "galaxy") return GALAXY_CSS;
      // holographic foil: shifting pastel rainbow with a sheen
      if (o.mode === "holo") return `linear-gradient(115deg, rgba(255,255,255,.0) 30%, rgba(255,255,255,.55) 45%, rgba(255,255,255,0) 60%), conic-gradient(from 30deg, #ffb3f0, #b3c7ff, #b3fff1, #f9ffb3, #ffcfb3, #ffb3f0)`;
      return A;
    },
    // the same colours for a canvas (snapshots, clips, panel previews), over a box
    canvasPaint(g, o, x, y, w, h) {
      const ok = (c) => /^#[0-9a-f]{6}$/i.test(c || ""), A = ok(o.accent) ? o.accent : "#7c6cff";
      const lin = (cols) => { const gr = g.createLinearGradient(x, y, x + w, y + h); cols.forEach((c, i) => gr.addColorStop(i / Math.max(1, cols.length - 1), c)); return gr; };
      if (o.mode === "candles") return lin([ok(o.up) ? o.up : "#26a69a", ok(o.down) ? o.down : "#ef5350"]);
      if (o.mode === "gradient") return lin([ok(o.color) ? o.color : A, ok(o.color2) ? o.color2 : "#ff4df0"]);
      if (o.mode === "rainbow") { if (o.round && g.createConicGradient) { const gr = g.createConicGradient((200 - 90) * Math.PI / 180, x + w / 2, y + h / 2); [...RAINBOW, RAINBOW[0]].forEach((c, i, a) => gr.addColorStop(i / (a.length - 1), c)); return gr; }
        const gr = g.createLinearGradient(x, 0, x + w, 0); RAINBOW.forEach((c, i) => gr.addColorStop(i / (RAINBOW.length - 1), c)); return gr; }
      if (o.mode === "custom") return ok(o.color) ? o.color : A;
      if (o.mode === "mood") return ok(o.mood) ? o.mood : A;
      if (o.mode === "aurora") return lin([A, "#4dd8ff", "#7c6cff", "#ff4df0", "#4dffb4"]);
      if (o.mode === "holo") return lin(["#ffb3f0", "#b3c7ff", "#b3fff1", "#f9ffb3", "#ffcfb3", "#ffb3f0"]);
      if (o.mode === "galaxy") { const t = document.createElement("canvas"); t.width = Math.max(8, Math.ceil(w)); t.height = Math.max(8, Math.ceil(h)); const q = t.getContext("2d");
        const bg = q.createLinearGradient(0, 0, t.width, t.height); bg.addColorStop(0, "#0b0630"); bg.addColorStop(0.4, "#1a0b4a"); bg.addColorStop(1, "#071a3a"); q.fillStyle = bg; q.fillRect(0, 0, t.width, t.height);
        for (const [cx, cy, r, c] of [[0.2, 0.3, 0.6, "106,60,255,0.6"], [0.8, 0.7, 0.5, "255,61,174,0.55"], [0.55, 0.4, 0.4, "61,200,255,0.4"]]) {
          const R = r * Math.max(t.width, t.height), gr = q.createRadialGradient(cx * t.width, cy * t.height, 0, cx * t.width, cy * t.height, R); gr.addColorStop(0, `rgba(${c})`); gr.addColorStop(1, "rgba(0,0,0,0)"); q.fillStyle = gr; q.fillRect(0, 0, t.width, t.height); }
        q.fillStyle = "#fff"; let seed = 11; const rr = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
        for (let i = 0; i < (t.width * t.height) / 900; i++) { q.globalAlpha = 0.4 + rr() * 0.6; q.beginPath(); q.arc(rr() * t.width, rr() * t.height, 0.4 + rr() * 1.1, 0, Math.PI * 2); q.fill(); }
        q.globalAlpha = 1; return g.createPattern(t, "no-repeat"); }
      return A;
    },
    // the tile as an image (loaded once) for canvas drawing; null until it has loaded
    image(id) { const p = PMETA[id]; if (!p || !p.w) return null; let im = imgs[id];
      if (!im) { im = imgs[id] = new Image(); im.src = "data:image/svg+xml," + encodeURIComponent(svgOf(p)); } return im.complete && im.naturalWidth ? im : null; },
    // Draw a patterned band (a frame of width bw inside the box x,y,w,h; bw = 0: fill the whole box) on a canvas.
    // o = paint options + { pattern, scale, alpha, radius, edge, dpr }
    band(g, x, y, w, h, bw, o) {
      if (w < 4 || h < 4 || typeof document === "undefined") return;
      const dpr = o.dpr || 1, oc = document.createElement("canvas"); oc.width = Math.ceil(w); oc.height = Math.ceil(h);
      const q = oc.getContext("2d"), r = Math.max(0, +o.radius || 0) * dpr, B = bw * dpr;
      const rr = (X, Y, W, H, R) => { q.beginPath(); if (q.roundRect && R > 0) q.roundRect(X, Y, W, H, Math.max(0, Math.min(R, W / 2, H / 2))); else q.rect(X, Y, W, H); };
      q.fillStyle = this.canvasPaint(q, o, 0, 0, w, h); q.fillRect(0, 0, w, h);
      const im = o.pattern === "solid" ? null : this.image(o.pattern || "carbon");
      if (im) {                                     // keep the colour only where the pattern is
        const s = Math.max(0.5, Math.min(2.5, +o.scale || 1)) * dpr, t = document.createElement("canvas"), p = PMETA[o.pattern] || PMETA.carbon;
        t.width = Math.max(1, Math.round(p.w * s)); t.height = Math.max(1, Math.round(p.h * s)); t.getContext("2d").drawImage(im, 0, 0, t.width, t.height);
        q.globalCompositeOperation = "destination-in"; q.fillStyle = q.createPattern(t, "repeat"); q.fillRect(0, 0, w, h);
      } else if (o.pattern !== "solid") return;     // the tile isn't loaded yet
      q.globalCompositeOperation = "destination-in"; rr(0, 0, w, h, r); q.fillStyle = "#000"; q.fill();
      if (B > 0) { q.globalCompositeOperation = "destination-out"; rr(B, B, w - 2 * B, h - 2 * B, Math.max(0, r - B)); q.fill(); }
      if (o.edge && B > 0) {                         // a fine line along the inside edge
        q.globalCompositeOperation = "source-over"; q.strokeStyle = this.canvasPaint(q, o, 0, 0, w, h); q.lineWidth = 1.2 * dpr; q.globalAlpha = 0.9;
        rr(B - 0.6 * dpr, B - 0.6 * dpr, w - 2 * B + 1.2 * dpr, h - 2 * B + 1.2 * dpr, Math.max(0, r - B)); q.stroke(); }
      const pa = g.globalAlpha; g.globalAlpha = pa * Math.max(0, Math.min(1, +o.alpha || 0.5)); g.drawImage(oc, x, y); g.globalAlpha = pa;
    },
  };
  // ---------- trade panel: TradingView's Buy / Sell buttons (shared by the chart and the panel's preview) ----------
  // o = { buy, sell (#hex), shape: rounded | pill | square, style: solid | glass | outline | neon }. Returns the CSS
  // declarations for a Buy button and a Sell button (only how they look; what they do is TradingView's own).
  window.PriismTradeLook = (o) => {
    const ok = (c) => /^#[0-9a-f]{6}$/i.test(c || ""), rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const lum = (c) => rgb(c).reduce((a, v, i) => a + (v / 255) * [0.2126, 0.7152, 0.0722][i], 0);
    const a = (c, x) => `rgba(${rgb(c).join(",")},${x})`;
    const rad = o.shape === "pill" ? "999px" : o.shape === "square" ? "2px" : "8px";
    const one = (c) => {
      const s = o.style || "solid", txt = lum(c) > 0.6 ? "#0b0e14" : "#ffffff";
      if (s === "glass") return { background: a(c, 0.28), color: "#ffffff", border: `1px solid ${a(c, 0.75)}`, "border-radius": rad, "backdrop-filter": "blur(10px) saturate(1.3)", "box-shadow": `inset 0 1px 0 rgba(255,255,255,.25)` };
      if (s === "outline") return { background: a(c, 0.08), color: c, border: `1.5px solid ${c}`, "border-radius": rad, "box-shadow": "none" };
      if (s === "neon") return { background: a(c, 0.14), color: "#ffffff", border: `1.5px solid ${c}`, "border-radius": rad, "box-shadow": `0 0 12px ${a(c, 0.7)}, inset 0 0 8px ${a(c, 0.35)}`, "text-shadow": `0 0 6px ${a(c, 0.9)}` };
      return { background: c, color: txt, border: `1px solid ${c}`, "border-radius": rad, "box-shadow": "none" };
    };
    return { buy: one(ok(o.buy) ? o.buy : "#2962ff"), sell: one(ok(o.sell) ? o.sell : "#f23645"), rad };
  };
  // ---------- fonts for the price scale, the ticker and TradingView's panels ----------
  // [id, label, bundled file in src/fonts (null = the computer's own), CSS family]. Bundled fonts are all SIL Open Font
  // Licence (see src/fonts/LICENSES.md) and load from Priism itself, never from the internet.
  const fam = (file, fallback) => `"Priism ${file}", ${fallback}`, SANS = "system-ui, sans-serif", MONO = 'ui-monospace, Menlo, Consolas, monospace';
  window.PriismFonts = [
    ["default", "Default", null, ""],
    ["inter", "Inter", "inter", fam("inter", SANS)], ["outfit", "Outfit", "outfit", fam("outfit", SANS)], ["grotesk", "Grotesk", "grotesk", fam("grotesk", SANS)],
    ["sora", "Sora", "sora", fam("sora", SANS)], ["rounded", "Rounded", "nunito", fam("nunito", '"SF Pro Rounded", ui-rounded, ' + SANS)],
    ["mono", "Mono", null, 'ui-monospace, "SF Mono", "Cascadia Mono", Menlo, Consolas, monospace'], ["jetbrains", "JetBrains", "jetbrains", fam("jetbrains", MONO)],
    ["plexmono", "Plex Mono", "plexmono", fam("plexmono", MONO)], ["sharetech", "Digital", "sharetech", fam("sharetech", MONO)],
    ["rajdhani", "Rajdhani", "rajdhani", fam("rajdhani", SANS)], ["chakra", "Chakra", "chakra", fam("chakra", SANS)],
    ["exo", "Exo", "exo", fam("exo", SANS)], ["orbitron", "Orbitron", "orbitron", fam("orbitron", SANS)],
  ];

  // ---------- Effects: weather and particles over ANY wallpaper (built-in or your own upload) ----------
  // Each effect draws on its own see-through layer above the wallpaper (cleared every frame), so it works the same
  // over a video, a picture or a live wallpaper, and never smears into wallpapers that build up over time.
  // o.amount 0.3..2. Calm by design: soft alphas, slow movement, lightning rare and gentle (never strobing).
  const area = (w, h) => Math.max(0.25, Math.min(2.5, (w * h) / (1280 * 720)));
  const fxRain = (ctx, o = {}, heavy) => {
    let w = 0, h = 0, k = 1, d = [];
    const mk = (init) => ({ x: rnd(-0.1, 1.1), y: init ? rnd(0, 1) : rnd(-0.2, 0), l: rnd(12, 26), v: rnd(0.9, 1.4), a: rnd(0.12, 0.3) });
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); d = Array.from({ length: Math.round((heavy ? 320 : 190) * (o.amount || 1) * area(w, h)) }, () => mk(true)); },
      frame(t, dt) {
        const wind = heavy ? 0.22 : 0.12;
        ctx.lineWidth = Math.max(1, 1.1 * k); ctx.lineCap = "round";
        for (let band = 0; band < 3; band++) {          // three alpha bands = three strokes per frame, not hundreds
          ctx.strokeStyle = `rgba(190,210,235,${[0.18, 0.28, 0.4][band]})`; ctx.beginPath();
          for (let i = band; i < d.length; i += 3) { const p = d[i];
            p.y += p.v * dt * (heavy ? 1.25 : 1); p.x -= p.v * dt * wind;
            if (p.y > 1.05 || p.x < -0.15) { d[i] = mk(false); continue; }
            const x = p.x * w, y = p.y * h, L = p.l * k; ctx.moveTo(x, y); ctx.lineTo(x + L * wind, y - L); }
          ctx.stroke();
        }
      },
    };
  };
  const fxStorm = (ctx, o = {}) => {
    const rain = fxRain(ctx, o, true);
    let w = 0, h = 0, k = 1, next = rnd(4, 9), flash = null;
    const bolt = () => { const pts = [[rnd(0.15, 0.85) * w, 0]]; let x = pts[0][0], y = 0; const end = rnd(0.35, 0.65) * h;
      while (y < end) { y += rnd(0.03, 0.07) * h; x += rnd(-0.04, 0.04) * w; pts.push([x, y]); } return pts; };
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); rain.resize(W, H); },
      frame(t, dt) {
        rain.frame(t, dt);
        if (o.lightning === false) return;
        next -= dt;
        if (!flash && next <= 0) { flash = { t: 0, pts: bolt() }; next = rnd(9, 22) / Math.max(0.5, o.amount || 1); }
        if (!flash) return;
        flash.t += dt; const f = flash.t;
        // two soft pulses in ~0.45 s (well under 3 flashes a second), then gone
        const a = f < 0.12 ? f / 0.12 : f < 0.2 ? 1 - (f - 0.12) / 0.08 * 0.7 : f < 0.3 ? 0.3 + (f - 0.2) / 0.1 * 0.4 : Math.max(0, 0.7 - (f - 0.3) / 0.15 * 0.7);
        if (f > 0.45) { flash = null; return; }
        ctx.fillStyle = `rgba(200,215,255,${(0.13 * a).toFixed(3)})`; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = `rgba(235,240,255,${(0.75 * a).toFixed(3)})`; ctx.lineWidth = Math.max(1, 1.6 * k); ctx.lineJoin = "round";
        ctx.shadowColor = "rgba(170,190,255,0.9)"; ctx.shadowBlur = 14 * k;
        ctx.beginPath(); flash.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
        ctx.shadowBlur = 0;
      },
    };
  };
  const fxSnow = (ctx, o = {}) => {
    let w = 0, h = 0, k = 1, s = [];
    const mk = (init) => ({ x: rnd(0, 1), y: init ? rnd(0, 1) : -0.02, r: rnd(0.7, 2.6), v: rnd(0.02, 0.06), p: rnd(0, T2) });
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); s = Array.from({ length: Math.round(200 * (o.amount || 1) * area(w, h)) }, () => mk(true)); },
      frame(t, dt) {
        ctx.fillStyle = "rgba(240,245,255,0.75)"; ctx.beginPath();
        for (let i = 0; i < s.length; i++) { const p = s[i];
          p.y += p.v * dt * (0.6 + p.r / 3); p.x += Math.sin(t * 0.6 + p.p) * 0.012 * dt;
          if (p.y > 1.02) { s[i] = mk(false); continue; }
          const x = ((p.x % 1) + 1) % 1 * w, y = p.y * h, r = p.r * k; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, T2); }
        ctx.fill();
      },
    };
  };
  const fxFog = (ctx, o = {}) => {
    let w = 0, h = 0, spr = null, b = [];
    return {
      resize(W, H) { w = W; h = H; spr = offscreen(128, 128); glowDot(spr.getContext("2d"), 64, 64, 64, "170,185,205", 1);
        b = Array.from({ length: Math.round(9 * (o.amount || 1)) + 3 }, () => ({ x: rnd(-0.2, 1.2), y: rnd(0.25, 1.05), r: rnd(0.25, 0.5), v: rnd(0.004, 0.012), a: rnd(0.05, 0.11) })); },
      frame(t, dt) {
        for (const q of b) { q.x += q.v * dt; if (q.x > 1.4) q.x = -0.4;
          const R = q.r * Math.max(w, h); ctx.globalAlpha = q.a * Math.min(1.4, o.amount || 1); ctx.drawImage(spr, q.x * w - R, q.y * h - R * 0.45, R * 2, R * 0.9); }
        ctx.globalAlpha = 1;
      },
    };
  };
  const fxMotes = (ctx, o = {}, embers) => {
    let w = 0, h = 0, k = 1, spr = null, m = [];
    const mk = (init) => ({ x: rnd(0, 1), y: init ? rnd(0, 1) : 1.03, r: rnd(0.6, 1.8), v: rnd(0.01, 0.04) * (embers ? 2.2 : 1), p: rnd(0, T2), s: rnd(0.4, 1.2) });
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); spr = offscreen(32, 32); glowDot(spr.getContext("2d"), 16, 16, 16, embers ? "255,150,60" : "255,240,210", 1);
        m = Array.from({ length: Math.round((embers ? 60 : 45) * (o.amount || 1) * area(w, h)) }, () => mk(true)); },
      frame(t, dt) {
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < m.length; i++) { const p = m[i];
          p.y -= p.v * dt * (embers ? 1 : 0.4); p.x += Math.sin(t * 0.3 * p.s + p.p) * 0.01 * dt;
          if (p.y < -0.03) { m[i] = mk(false); continue; }
          const tw = 0.5 + 0.5 * Math.sin(t * (embers ? 3 : 1.1) * p.s + p.p), R = p.r * k * (embers ? 5 : 6);
          ctx.globalAlpha = (embers ? 0.25 + 0.55 * tw : 0.12 + 0.3 * tw) * (embers ? Math.min(1, (p.y + 0.05) * 1.6) : 1);
          ctx.drawImage(spr, p.x * w - R, p.y * h - R, R * 2, R * 2); }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      },
    };
  };
  // the music right now (set by content.js every frame while Music is on): effects can swell with it. 0 when silent.
  const beatNow = () => { const b = typeof window !== "undefined" && window.PriismBeat; return b && b.on ? b : null; };
  const fxFireflies = (ctx, o = {}) => {
    let w = 0, h = 0, k = 1, spr = null, f = [];
    const mk = () => ({ x: rnd(0, 1), y: rnd(0.15, 1), vx: rnd(-0.02, 0.02), vy: rnd(-0.015, 0.015), p: rnd(0, T2), s: rnd(0.5, 1.4), r: rnd(0.8, 1.6) });
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); spr = offscreen(32, 32); glowDot(spr.getContext("2d"), 16, 16, 16, "200,255,140", 1);
        f = Array.from({ length: Math.round(34 * (o.amount || 1) * area(w, h)) + 6 }, mk); },
      frame(t, dt) {
        const b = beatNow(), boost = b ? 1 + b.kick * 0.8 : 1;
        ctx.globalCompositeOperation = "lighter";
        for (const p of f) {
          p.vx += Math.sin(t * 0.4 * p.s + p.p) * 0.004 * dt; p.vy += Math.cos(t * 0.33 * p.s + p.p * 2) * 0.004 * dt;
          p.vx = Math.max(-0.03, Math.min(0.03, p.vx)); p.vy = Math.max(-0.025, Math.min(0.025, p.vy));
          p.x = ((p.x + p.vx * dt) % 1 + 1) % 1; p.y = Math.max(0.05, Math.min(1, p.y + p.vy * dt));
          const blink = Math.max(0, Math.sin(t * 1.3 * p.s + p.p)) ** 2, R = p.r * k * 11 * (0.7 + 0.3 * boost);
          ctx.globalAlpha = Math.min(1, (0.12 + 0.88 * blink) * boost); ctx.drawImage(spr, p.x * w - R, p.y * h - R, R * 2, R * 2); }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      },
    };
  };
  const fxBokeh = (ctx, o = {}) => {
    let w = 0, h = 0, k = 1, sp = [], b = [];
    const COLS = ["255,190,120", "120,200,255", "255,120,200", "180,140,255", "140,255,210"];
    const mk = (init) => ({ x: rnd(0, 1), y: init ? rnd(0, 1) : 1.15, r: rnd(18, 60), v: rnd(0.004, 0.014), c: (Math.random() * COLS.length) | 0, a: rnd(0.12, 0.3), p: rnd(0, T2) });
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h);
        sp = COLS.map((c) => { const s = offscreen(96, 96), g = s.getContext("2d"), gr = g.createRadialGradient(48, 48, 0, 48, 48, 48);
          gr.addColorStop(0, `rgba(${c},0.55)`); gr.addColorStop(0.7, `rgba(${c},0.35)`); gr.addColorStop(0.86, `rgba(${c},0.6)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, 0, 96, 96); return s; });
        b = Array.from({ length: Math.round(16 * (o.amount || 1) * area(w, h)) + 4 }, () => mk(true)); },
      frame(t, dt) {
        const bt = beatNow(), boost = bt ? 1 + bt.level * 0.9 : 1;
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < b.length; i++) { const q = b[i]; q.y -= q.v * dt; q.x += Math.sin(t * 0.15 + q.p) * 0.003 * dt;
          if (q.y < -0.15) { b[i] = mk(false); continue; }
          const R = q.r * k * (0.9 + 0.1 * Math.sin(t * 0.5 + q.p)); ctx.globalAlpha = Math.min(1, q.a * boost * (0.7 + 0.3 * Math.sin(t * 0.4 + q.p)));
          ctx.drawImage(sp[q.c], q.x * w - R, q.y * h - R, R * 2, R * 2); }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      },
    };
  };
  const fxRays = (ctx, o = {}) => {
    let w = 0, h = 0;
    return {
      resize(W, H) { w = W; h = H; },
      frame(t) {
        const b = beatNow(), boost = b ? 1 + b.level * 0.7 : 1, n = Math.round(5 + 3 * (o.amount || 1)), ox = w * 0.18, oy = -h * 0.08;
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < n; i++) {
          const ang = 0.35 + i * (0.9 / n) + Math.sin(t * 0.07 + i * 1.7) * 0.05, spread = 0.035 + 0.02 * Math.sin(t * 0.11 + i), L = Math.hypot(w, h) * 1.2;
          const a = (0.035 + 0.03 * Math.sin(t * 0.2 + i * 2.3)) * boost * Math.min(1.5, o.amount || 1);
          const gr = ctx.createLinearGradient(ox, oy, ox + Math.cos(ang) * L, oy + Math.sin(ang) * L); gr.addColorStop(0, `rgba(255,236,200,${a.toFixed(3)})`); gr.addColorStop(1, "rgba(255,236,200,0)");
          ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + Math.cos(ang - spread) * L, oy + Math.sin(ang - spread) * L); ctx.lineTo(ox + Math.cos(ang + spread) * L, oy + Math.sin(ang + spread) * L); ctx.closePath(); ctx.fill(); }
        ctx.globalCompositeOperation = "source-over";
      },
    };
  };
  const fxGrain = (ctx, o = {}) => {
    let w = 0, h = 0, tiles = [], f = 0, acc = 0;
    return {
      resize(W, H) { w = W; h = H; tiles = [0, 1, 2, 3].map(() => { const s = offscreen(128, 128), g = s.getContext("2d"), im = g.createImageData(128, 128);
        for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); return s; }); },
      frame(t, dt) {
        acc += dt; if (acc > 1 / 24) { acc = 0; f = (f + 1) % tiles.length; }                // film runs at 24 frames a second
        ctx.globalCompositeOperation = "overlay"; ctx.globalAlpha = 0.06 + 0.06 * Math.min(2, o.amount || 1);
        const pat = ctx.createPattern(tiles[f], "repeat"); ctx.fillStyle = pat; ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      },
    };
  };
  const fxScan = (ctx, o = {}) => {
    let w = 0, h = 0, k = 1, lines = null;
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); lines = offscreen(4, 4); const g = lines.getContext("2d"); g.fillStyle = "rgba(0,0,0,0.5)"; g.fillRect(0, 2, 4, 2); },
      frame(t) {
        ctx.globalAlpha = 0.18 + 0.14 * Math.min(1.5, o.amount || 1); ctx.fillStyle = ctx.createPattern(lines, "repeat"); ctx.fillRect(0, 0, w, h);
        const y = ((t * 0.08) % 1.2 - 0.1) * h, gr = ctx.createLinearGradient(0, y - 60 * k, 0, y + 60 * k);   // a slow bright band rolls down
        gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,0.05)"); gr.addColorStop(1, "rgba(255,255,255,0)");
        ctx.globalAlpha = 1; ctx.fillStyle = gr; ctx.fillRect(0, y - 60 * k, w, 120 * k);
        const v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.35)");
        ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
      },
    };
  };
  const fxStars = (ctx, o = {}) => {
    let w = 0, h = 0, k = 1, s = [];
    const mk = () => ({ x: rnd(-1, 1), y: rnd(-1, 1), z: rnd(0.15, 1) });
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); s = Array.from({ length: Math.round(260 * (o.amount || 1) * area(w, h)) + 40 }, mk); },
      frame(t, dt) {
        const b = beatNow(), sp = 0.07 * (b ? 1 + b.kick * 3 : 1);
        ctx.strokeStyle = "rgba(225,235,255,0.95)"; ctx.lineCap = "round";
        for (let i = 0; i < s.length; i++) { const p = s[i], z0 = p.z; p.z -= sp * dt; if (p.z < 0.05) { s[i] = mk(); s[i].z = 1; continue; }
          const X = w / 2 + (p.x / p.z) * w * 0.4, Y = h / 2 + (p.y / p.z) * h * 0.4; if (X < 0 || X > w || Y < 0 || Y > h) { s[i] = mk(); s[i].z = 1; continue; }
          const zt = Math.min(1, z0 + sp * 0.12), X0 = w / 2 + (p.x / zt) * w * 0.4, Y0 = h / 2 + (p.y / zt) * h * 0.4;   // a short streak behind it
          ctx.lineWidth = Math.max(0.8, (1 - p.z) * 3) * k; ctx.globalAlpha = Math.min(1, (1 - p.z) * 1.5); ctx.beginPath(); ctx.moveTo(X0, Y0); ctx.lineTo(X + 0.01, Y); ctx.stroke(); }
        ctx.globalAlpha = 1;
      },
    };
  };
  const fxPetals = (ctx, o = {}) => {
    let w = 0, h = 0, k = 1, p = [];
    const mk = (init) => ({ x: rnd(-0.1, 1), y: init ? rnd(0, 1) : -0.05, v: rnd(0.025, 0.06), r: rnd(0, T2), vr: rnd(-1.2, 1.2), s: rnd(6, 12), sw: rnd(0, T2), c: Math.random() < 0.5 ? "255,183,206" : "255,214,226" });
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); p = Array.from({ length: Math.round(40 * (o.amount || 1) * area(w, h)) + 6 }, () => mk(true)); },
      frame(t, dt) {
        for (let i = 0; i < p.length; i++) { const q = p[i]; q.y += q.v * dt; q.x += (0.015 + Math.sin(t * 0.7 + q.sw) * 0.02) * dt; q.r += q.vr * dt;
          if (q.y > 1.06 || q.x > 1.1) { p[i] = mk(false); continue; }
          const S = q.s * k; ctx.save(); ctx.translate(q.x * w, q.y * h); ctx.rotate(q.r); ctx.scale(1, 0.55 + 0.45 * Math.sin(t * 2 + q.sw));
          ctx.fillStyle = `rgba(${q.c},0.75)`; ctx.beginPath(); ctx.moveTo(0, -S); ctx.quadraticCurveTo(S, 0, 0, S); ctx.quadraticCurveTo(-S, 0, 0, -S); ctx.fill(); ctx.restore(); }
      },
    };
  };
  const fxBubbles = (ctx, o = {}) => {
    let w = 0, h = 0, k = 1, b = [];
    const mk = (init) => ({ x: rnd(0, 1), y: init ? rnd(0, 1) : 1.05, r: rnd(3, 13), v: rnd(0.02, 0.06), p: rnd(0, T2) });
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); b = Array.from({ length: Math.round(36 * (o.amount || 1) * area(w, h)) + 6 }, () => mk(true)); },
      frame(t, dt) {
        const bt = beatNow(), lift = bt ? 1 + bt.kick * 1.5 : 1;
        ctx.lineWidth = Math.max(1, 1.1 * k);
        for (let i = 0; i < b.length; i++) { const q = b[i]; q.y -= q.v * dt * lift; q.x += Math.sin(t * 1.2 + q.p) * 0.006 * dt;
          if (q.y < -0.05) { b[i] = mk(false); continue; }
          const R = q.r * k, X = q.x * w, Y = q.y * h; ctx.strokeStyle = "rgba(200,235,255,0.45)"; ctx.beginPath(); ctx.arc(X, Y, R, 0, T2); ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.beginPath(); ctx.arc(X - R * 0.35, Y - R * 0.35, Math.max(0.6, R * 0.22), 0, T2); ctx.fill(); }
      },
    };
  };
  const fxSparkle = (ctx, o = {}) => {
    let w = 0, h = 0, k = 1, s = [];
    const mk = () => ({ x: rnd(0, 1), y: rnd(0, 1), p: rnd(0, T2), sp: rnd(0.6, 1.6), r: rnd(4, 10) });
    let spr = null;
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); spr = offscreen(32, 32); glowDot(spr.getContext("2d"), 16, 16, 16, "255,240,210", 1); s = Array.from({ length: Math.round(60 * (o.amount || 1) * area(w, h)) + 10 }, mk); },
      frame(t) {
        const b = beatNow(), boost = b ? 1 + b.hat * 1.2 + b.kick * 0.5 : 1;
        ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = "rgb(255,248,225)";
        for (let i = 0; i < s.length; i++) { const q = s[i], a = Math.max(0, Math.sin(t * q.sp + q.p)) ** 3 * boost; if (a < 0.02) { if (Math.sin(t * q.sp + q.p) < -0.99) s[i] = mk(); continue; }
          const R = q.r * k * (0.6 + 0.6 * Math.min(1.4, a)), X = q.x * w, Y = q.y * h; ctx.globalAlpha = Math.min(1, a) * 0.5; ctx.drawImage(spr, X - R * 1.6, Y - R * 1.6, R * 3.2, R * 3.2); ctx.globalAlpha = Math.min(1, a);
          ctx.beginPath(); ctx.moveTo(X, Y - R); ctx.quadraticCurveTo(X, Y, X + R, Y); ctx.quadraticCurveTo(X, Y, X, Y + R); ctx.quadraticCurveTo(X, Y, X - R, Y); ctx.quadraticCurveTo(X, Y, X, Y - R); ctx.fill(); }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      },
    };
  };
  const fxAurora = (ctx, o = {}) => {
    let w = 0, h = 0;
    const RIB = [["80,255,190", 0.2, 0], ["120,150,255", 0.3, 2.1], ["220,120,255", 0.4, 4.2]];
    return {
      resize(W, H) { w = W; h = H; },
      frame(t) {
        const b = beatNow(), boost = b ? 1 + b.level * 0.8 : 1, A = Math.min(1.6, o.amount || 1), cols = Math.max(48, Math.min(120, Math.round(w / 12))), dx = w / cols;
        ctx.globalCompositeOperation = "lighter";
        for (const [c, y0, ph] of RIB) {
          for (let i = 0; i < cols; i++) { const x = Math.round(i * dx), x2 = Math.round((i + 1) * dx), u = (x + x2) / 2 / w;   // whole-pixel columns: no seams
            const yc = h * (y0 + 0.07 * Math.sin(u * 5 + t * 0.25 + ph) + 0.04 * Math.sin(u * 11 - t * 0.17 + ph)), th = h * (0.09 + 0.05 * Math.sin(u * 3 + t * 0.3 + ph));
            const a = (0.09 + 0.06 * Math.sin(u * 7 + t * 0.4 + ph)) * A * boost;
            const gr = ctx.createLinearGradient(0, yc - th * 2.2, 0, yc + th); gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(0.7, `rgba(${c},${a.toFixed(3)})`); gr.addColorStop(1, `rgba(${c},0)`);
            ctx.fillStyle = gr; ctx.fillRect(x, yc - th * 2.2, x2 - x, th * 3.2); }
        }
        ctx.globalCompositeOperation = "source-over";
      },
    };
  };
  window.PriismEffects = {
    rain:   { name: "Rain",         create: (c, o) => fxRain(c, o, false) },
    storm:  { name: "Thunderstorm", create: fxStorm, opts: [{ k: "lightning", label: "Lightning", type: "toggle", def: true }] },
    snow:   { name: "Snow",         create: fxSnow },
    fog:    { name: "Fog",          create: fxFog },
    dust:   { name: "Dust",         create: (c, o) => fxMotes(c, o, false) },
    embers: { name: "Embers",       create: (c, o) => fxMotes(c, o, true) },
    // the cool ones (the starred ones also swell with your music when Live mood follows Music)
    fireflies: { name: "Fireflies",   create: fxFireflies, music: true },
    bokeh:   { name: "Bokeh",         create: fxBokeh, music: true },
    rays:    { name: "Light rays",    create: fxRays, music: true },
    aurora:  { name: "Aurora",        create: fxAurora, music: true },
    stars:   { name: "Warp stars",    create: fxStars, music: true },
    sparkle: { name: "Sparkles",      create: fxSparkle, music: true },
    bubbles: { name: "Bubbles",       create: fxBubbles, music: true },
    petals:  { name: "Petals",        create: fxPetals },
    grain:   { name: "Film grain",    create: fxGrain },
    retro:   { name: "Retro screen",  create: fxScan },
  };

  // ---------- each wallpaper's own settings + Recolour ----------
  // A wallpaper can list settings (opts: [{ k, label, type: "range"|"toggle", min, max, step, def }]); its create(ctx, o)
  // gets the values, checked and with defaults filled in. Any wallpaper can also be Recoloured to your 2-3 colours:
  // after each frame a "color" layer gives every pixel your colours' hue while keeping its brightness (black stays
  // black, so OLED wallpapers stay OLED). saved = { amount: 1.4, rc: { c: ["#hex", ...], s: 0..1 } }.
  const optsOf = (def, saved) => { const r = {};
    for (const d of def.opts || []) { const v = saved ? saved[d.k] : undefined;
      r[d.k] = d.type === "toggle" ? (typeof v === "boolean" ? v : d.def) : (v !== undefined && v !== null && v !== "" && Number.isFinite(+v) ? Math.max(d.min, Math.min(d.max, +v)) : d.def); }
    return r; };
  const recolourOf = (saved) => { const rc = saved && saved.rc; if (!rc || !Array.isArray(rc.c)) return null;
    const c = rc.c.filter((x) => /^#[0-9a-f]{6}$/i.test(x)).slice(0, 3), st = rc.s === undefined ? 0.85 : Math.max(0, Math.min(1, +rc.s || 0));
    return c.length && st > 0.01 ? { c, s: st } : null; };
  const recolourSprite = (cols) => { const c = offscreen(64, 36), g = c.getContext("2d");
    if (cols.length === 1) { g.fillStyle = cols[0]; g.fillRect(0, 0, 64, 36); return c; }
    const gr = g.createLinearGradient(0, 36, 64, 0); cols.forEach((x, i) => gr.addColorStop(i / (cols.length - 1), x)); g.fillStyle = gr; g.fillRect(0, 0, 64, 36); return c; };

  // =====================================================================================================================
  // Signature wallpapers (Imperial, Eclipse, Orion, Glacier, Void, Aurora, Neon City, Obsidian, Storm, Blood Moon).
  // Painted, not drawn from shapes: each one paints its scene once per size (per-pixel light, noise and shading, at
  // half size for the soft parts, full size for the fine detail), then every frame only places that painting and a
  // little light on top. The same seed is used at every size, so a thumbnail is the same picture as the wallpaper.
  // The middle of each picture is kept calm and a little darker, where price action sits.
  // =====================================================================================================================
  const SIG = (() => {
    // ---- seeded random + noise ----
    const rng = (seed) => { let s = seed >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const sm = (t) => t * t * (3 - 2 * t);
    function noise(x, y, s) {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = sm(xf), v = sm(yf);
      const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    }
    const fbm = (x, y, s, o = 5, lac = 2, g = 0.5) => { let a = 0, f = 1, amp = 0.5, n = 0; for (let i = 0; i < o; i++) { a += amp * noise(x * f, y * f, s + i * 17); n += amp; f *= lac; amp *= g; } return a / n; };
    const ridge = (x, y, s, o = 5) => { let a = 0, f = 1, amp = 0.5, n = 0, w = 1; for (let i = 0; i < o; i++) { let v = 1 - Math.abs(noise(x * f, y * f, s + i * 31) * 2 - 1); v *= v * w; w = Math.min(1, v * 2); a += v * amp; n += amp; f *= 2.03; amp *= 0.5; } return a / n; };
    const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
    const mix = (a, b, t) => a + (b - a) * t;
    // palette: luminance-like t (0..1) -> colour between stops [[t, r, g, b], ...]
    const ramp = (stops) => (t) => { t = clamp(t); let i = 1; while (i < stops.length - 1 && stops[i][0] < t) i++; const A = stops[i - 1], B = stops[i], f = clamp((t - A[0]) / (B[0] - A[0] || 1));
      return [mix(A[1], B[1], f), mix(A[2], B[2], f), mix(A[3], B[3], f)]; };
    // paint a canvas pixel by pixel: fn(u, v) -> [r, g, b, a?] with u, v in 0..1 (the same picture at any size)
    function paint(w, h, fn) {
      const c = offscreen(w, h), g = c.getContext("2d"), im = g.createImageData(c.width, c.height), d = im.data, W = c.width, H = c.height;
      for (let y = 0; y < H; y++) { const v = (y + 0.5) / H; for (let x = 0; x < W; x++) { const p = fn((x + 0.5) / W, v, x, y), i = (y * W + x) * 4;
        d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = p.length > 3 ? p[3] : 255; } }
      g.putImageData(im, 0, 0); return c;
    }
    // soft parts are painted at a fraction of the size and smoothed up (q = how many px per painted px)
    // (never painted wider than 1280 px: past that it is smoothed up, so a 4K wallpaper sets up as fast as a 1080p one)
    const soft = (w, h, q, fn) => { q = Math.max(q, Math.max(w, h) / 1280); return paint(Math.max(8, Math.round(w / q)), Math.max(8, Math.round(h / q)), fn); };
    const up = (g, c, w, h) => { g.imageSmoothingEnabled = true; if ("imageSmoothingQuality" in g) g.imageSmoothingQuality = "high"; g.drawImage(c, 0, 0, w, h); };
    // fine grain, so gradients never band and the picture reads like a photograph (one tile, repeated)
    let grainTile = null;
    const grain = (g, w, h, a) => { if (!grainTile) { grainTile = paint(128, 128, (u, v, x, y) => { const n = hash(x, y, 9) * 255; return [n, n, n, 255]; }); }
      const p = g.createPattern(grainTile, "repeat"); g.save(); g.globalAlpha = a; g.globalCompositeOperation = "overlay"; g.fillStyle = p; g.fillRect(0, 0, w, h); g.restore(); };
    // the calm middle: a soft darker ellipse where the candles are, and a gentle vignette at the corners
    const calm = (g, w, h, a, vig) => {
      g.save(); g.translate(w * 0.5, h * 0.52); g.scale(w * 0.42, h * 0.34);
      let r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, `rgba(0,0,0,${a})`); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(-1.5, -1.5, 3, 3); g.restore();
      g.save(); g.translate(w / 2, h / 2); g.scale(w * 0.75, h * 0.75); r = g.createRadialGradient(0, 0, 0.55, 0, 0, 1.05); r.addColorStop(0, "rgba(0,0,0,0)"); r.addColorStop(1, `rgba(0,0,0,${vig})`); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore();
    };
    const stars = (g, w, h, n, seed, maxV = 1, k = 1) => { const R = rng(seed); for (let i = 0; i < n; i++) { const x = R() * w, y = Math.pow(R(), 1.2) * h * maxV, b = R(), s = (0.4 + b * 1.1) * k;
      g.fillStyle = `rgba(${200 + b * 55 | 0},${210 + b * 45 | 0},255,${0.25 + b * 0.65})`; g.fillRect(x, y, s, s); if (b > 0.93) { g.globalAlpha = 0.25; g.fillRect(x - 2 * s, y + s / 2 - 0.5, 5 * s, 1); g.fillRect(x + s / 2 - 0.5, y - 2 * s, 1, 5 * s); g.globalAlpha = 1; } } };
    // a mountain range's top edge (ridged), for a band of the sky: returns ys per column (0..1 of the height)
    // (normalised, so every range has real peaks and saddles, whatever the noise gives)
    const range = (n, seed, base, amp, sc) => { const out = new Float32Array(n + 1); let lo = 1e9, hi = -1e9;
      for (let i = 0; i <= n; i++) { const u = i / n, v = 0.62 * Math.pow(ridge(u * sc, 0.3, seed, 6), 1.4) + 0.38 * ridge(u * sc * 2.7, 1.7, seed + 5, 5); out[i] = v; if (v < lo) lo = v; if (v > hi) hi = v; }
      for (let i = 0; i <= n; i++) out[i] = base - amp * ((out[i] - lo) / (hi - lo || 1)); return out; };
    // a lightning bolt: a jagged path with branches (midpoint displacement), in 0..1 units
    function bolt(R, x0, y0, x1, y1, rough, depth, out) {
      const pts = [[x0, y0], [x1, y1]];
      for (let it = 0; it < 7; it++) { const nx = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
        nx.push(a, [(a[0] + b[0]) / 2 + (R() - 0.5) * rough * L * (-dy / (L || 1)) * 2, (a[1] + b[1]) / 2 + (R() - 0.5) * rough * L * (dx / (L || 1)) * 2]); } nx.push(pts[pts.length - 1]); pts.splice(0, pts.length, ...nx); }
      out.push({ pts, w: depth ? 0.45 : 1 });
      if (depth < 2) for (let i = 8; i < pts.length - 8; i += 8 + Math.floor(R() * 14)) if (R() < 0.42) { const p = pts[i], ang = Math.atan2(y1 - y0, x1 - x0) + (R() < 0.5 ? -1 : 1) * (0.35 + R() * 0.6), L = Math.hypot(x1 - x0, y1 - y0) * (0.18 + R() * 0.3);
        bolt(R, p[0], p[1], p[0] + Math.cos(ang) * L, p[1] + Math.sin(ang) * L, rough * 1.1, depth + 1, out); }
      return out;
    }
    function drawBolts(g, list, w, h, k, col, a) {
      g.save(); g.globalCompositeOperation = "lighter"; g.lineJoin = "round"; g.lineCap = "round";
      for (const pass of [[14, 0.06], [6, 0.16], [2.2, 0.5], [1, 1]]) for (const b of list) { g.strokeStyle = pass[1] === 1 ? `rgba(255,255,255,${a * b.w})` : `rgba(${col},${a * pass[1] * b.w})`; g.lineWidth = pass[0] * k * (b.w > 0.5 ? 1 : 0.55);
        g.beginPath(); b.pts.forEach((p, i) => (i ? g.lineTo(p[0] * w, p[1] * h) : g.moveTo(p[0] * w, p[1] * h))); g.stroke(); }
      g.restore();
    }
    // Slow drifting layers move in steps the size of one 1080p pixel (2 px at 4K): just as smooth to the eye, and a
    // frame where nothing reached its next step isn't drawn at all (frame() returns false). Without a graphics card a
    // full-screen blended layer costs ~25 ms at 4K, so this is what keeps 4K as light as 1080p. dt = 0 always draws
    // (first paint, a new size, new settings).
    const stepOf = (h) => Math.max(1, Math.round(h / 1080));
    const snap = (x, h) => { const st = stepOf(h); return Math.round(x / st) * st; };
    return { rng, noise, fbm, ridge, clamp, mix, ramp, paint, soft, up, grain, calm, stars, range, bolt, drawBolts, hash, snap, stepOf };
  })();

  // ---- Silk (Imperial): black silk folds with a metallic gold sheen ----
  // A height field of long, soft folds; each pixel is lit like satin: a dark base, a broad sheen across each fold and
  // a sharp highlight on its crest. A slow band of light slides across now and then.
  const sigSilk = (ctx) => {
    let w = 0, h = 0, base = null, k = 1;
    const tone = SIG.ramp([[0, 2, 2, 2], [0.2, 16, 11, 5], [0.42, 70, 46, 16], [0.62, 150, 104, 40], [0.8, 220, 172, 92], [0.93, 250, 222, 160], [1, 255, 248, 228]]);
    // long diagonal folds (a flowing sheet): the fold phase bends with a slow warp, so folds swell, twist and part
    const H = (u, v) => { const wa = SIG.fbm(u * 1.4 + 2, v * 1.4, 41, 4) * 3.2, a = u * 3.1 + v * 1.9 + wa;
      return Math.sin(a * 2.2) * 0.6 + Math.sin(a * 4.6 + v * 3 + 1.3) * 0.22 + Math.sin(a * 1.1 - v * 2.4) * 0.35; };
    return {
      resize(W, Hh) { w = W; h = Hh; k = kOf(w, h); const e = 0.0015;
        const tex = SIG.soft(w, h, 1.4, (u, v) => {
          const z = H(u, v), dx = (H(u + e, v) - z) / e, dy = (H(u, v + e) - z) / e, s0 = 0.085, L = Math.hypot(dx * s0, dy * s0, 1), nx = -dx * s0 / L, ny = -dy * s0 / L, nz = 1 / L;
          const lx = -0.5, ly = -0.55, lz = 0.67, diff = SIG.clamp(nx * lx + ny * ly + nz * lz);
          const hx = lx, hy = ly, hz = lz + 1, hl = Math.hypot(hx, hy, hz), spec = Math.pow(SIG.clamp((nx * hx + ny * hy + nz * hz) / hl), 70);
          const shadow = SIG.clamp(0.15 + 0.85 * SIG.fbm(u * 1.8 + 5, v * 1.8, 77, 3) * 1.25);   // whole folds fall into deep shadow
          const mid = SIG.clamp(Math.hypot((u - 0.5) * 1.3, (v - 0.52) * 1.7) * 1.6);             // calmer, darker in the middle
          const t = (Math.pow(diff, 4) * 0.5 + spec * 0.95) * shadow * (0.45 + 0.55 * mid);
          const c = tone(t); return [c[0], c[1], c[2]]; });
        base = offscreen(w, h); const g = base.getContext("2d"); SIG.up(g, tex, w, h); SIG.calm(g, w, h, 0.25, 0.5); SIG.grain(g, w, h, 0.045); },
      frame(t) { ctx.drawImage(base, 0, 0, w, h);
        const p = ((t * 0.018) % 1.6) - 0.3, x = p * w * 1.4 - w * 0.2;   // a slow sweep of light, every ~90 s
        if (x < -w * 0.25 || x > w * 1.25) return;   // (off screen most of the time)
        ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createLinearGradient(x - w * 0.2, 0, x + w * 0.2, 0);
        g.addColorStop(0, "rgba(255,210,140,0)"); g.addColorStop(0.5, "rgba(255,210,140,0.05)"); g.addColorStop(1, "rgba(255,210,140,0)"); ctx.fillStyle = g; ctx.fillRect(Math.max(0, x - w * 0.2), 0, w * 0.4, h); ctx.restore(); },
    };
  };

  // ---- Totality (Eclipse): a solar eclipse with a golden corona ----
  const sigEclipse = (ctx) => {
    let w = 0, h = 0, base = null, k = 1, cx = 0, cy = 0, R = 0, beads = [];
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); cx = w * 0.68; cy = h * 0.27; R = Math.min(w, h) * 0.12;
        const tone = SIG.ramp([[0, 0, 0, 0], [0.12, 40, 16, 4], [0.32, 140, 70, 18], [0.55, 236, 160, 64], [0.78, 255, 222, 150], [1, 255, 250, 236]]);
        const ar = w / h, cu = cx / w, cv = cy / h, Rn = R / h;
        const cor = SIG.soft(w, h, 1.5, (u, v) => { const dx = (u - cu) * ar, dy = v - cv, r = Math.hypot(dx, dy) / Rn, a = Math.atan2(dy, dx);
          if (r < 0.99) return [0, 0, 0];
          const streak = SIG.fbm(Math.cos(a) * 2.2 + 9, Math.sin(a) * 2.2 + 9, 13, 4) * 0.6 + SIG.fbm(a * 9.5, r * 0.25, 29, 3) * 0.55;   // long streamers
          const fall = Math.pow(1 / Math.max(1, r), 2.6), inner = Math.exp(-(r - 1) * 9);
          const sky = 0.02 + 0.05 * SIG.fbm(u * 3, v * 3, 5, 3);
          const t = SIG.clamp(inner * 0.95 + fall * (0.55 + streak * 1.15) + sky);
          const c = tone(t); return [c[0], c[1], c[2]]; });
        base = offscreen(w, h); const g = base.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
        SIG.stars(g, w, h, Math.round(260 * (w * h) / (1600 * 900) + 40), 314, 1, k);
        g.globalCompositeOperation = "lighter"; SIG.up(g, cor, w, h); g.globalCompositeOperation = "source-over";
        // the chromosphere: a thin rose-red rim, then the moon
        const rim = g.createRadialGradient(cx, cy, R * 0.985, cx, cy, R * 1.05); rim.addColorStop(0, "rgba(255,120,150,0.95)"); rim.addColorStop(0.4, "rgba(255,90,90,0.35)"); rim.addColorStop(1, "rgba(255,80,80,0)");
        g.fillStyle = rim; g.beginPath(); g.arc(cx, cy, R * 1.06, 0, T2); g.fill();
        const moon = g.createRadialGradient(cx - R * 0.25, cy - R * 0.25, R * 0.1, cx, cy, R); moon.addColorStop(0, "#0a0908"); moon.addColorStop(1, "#000");   // faint earthshine
        g.fillStyle = moon; g.beginPath(); g.arc(cx, cy, R, 0, T2); g.fill();
        SIG.calm(g, w, h, 0.18, 0.5); SIG.grain(g, w, h, 0.045);
        const Rr = SIG.rng(77); beads = Array.from({ length: 4 }, () => ({ a: -0.6 + Rr() * 1.1 + Math.PI * (Rr() < 0.5 ? 0 : 1), p: Rr() * T2, s: 0.6 + Rr() * 0.8 })); },
      frame(t) { ctx.drawImage(base, 0, 0, w, h);
        // Baily's beads: a few points of sunlight glinting at the moon's edge
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        for (const b of beads) { const x = cx + Math.cos(b.a) * R, y = cy + Math.sin(b.a) * R, a = 0.35 + 0.35 * Math.sin(t * 0.7 * b.s + b.p);
          glowDot(ctx, x, y, R * 0.22, "255,236,200", a * 0.5); glowDot(ctx, x, y, R * 0.05, "255,255,245", a); }
        ctx.restore(); },
    };
  };

  // ---- Obsidian: black faceted metal with gold edges ----
  // A low-poly surface; each facet is lit by a slow-moving light like polished black metal, and the creases that
  // catch the light get a thin gold line. Dense and bright at the edges, smooth and dark in the middle.
  const sigObsidian = (ctx) => {
    let w = 0, h = 0, k = 1, tris = [], base = null;
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); const R = SIG.rng(2024), cols = Math.round(14 * Math.max(1, w / h) * 1.2), rows = 13, P = [];
        for (let j = 0; j <= rows; j++) { const row = []; for (let i = 0; i <= cols; i++) { const u = i / cols, v = j / rows, edge = i === 0 || j === 0 || i === cols || j === rows;
          const jit = edge ? 0 : 0.42, x = (u + (R() - 0.5) * jit / cols) * w, y = (v + (R() - 0.5) * jit / rows) * h;
          const d = Math.hypot((u - 0.5) * 1.6, (v - 0.52) * 1.9), z = (SIG.fbm(u * 3.1, v * 3.1, 61, 4) - 0.5) * (40 + 180 * SIG.clamp(d)) * k;   // flatter in the middle
          row.push([x, y, z]); } P.push(row); }
        tris = [];
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = P[j][i], b = P[j][i + 1], c = P[j + 1][i], d = P[j + 1][i + 1];
          const f = (p, q, r) => { const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2];
            let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz) || 1; if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
            const cxp = (p[0] + q[0] + r[0]) / 3, cyp = (p[1] + q[1] + r[1]) / 3; tris.push({ p, q, r, n: [nx / L, ny / L, nz / L], d: Math.hypot((cxp / w - 0.5) * 1.6, (cyp / h - 0.52) * 1.9) }); };
          if ((i + j) % 2) { f(a, b, d); f(a, d, c); } else { f(a, b, c); f(b, d, c); } }
        // the fixed part: a dark sheen under the facets (smooth fall-off), painted once
        base = offscreen(w, h); const g = base.getContext("2d"); const bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, "#0c0b0a"); bg.addColorStop(1, "#030303"); g.fillStyle = bg; g.fillRect(0, 0, w, h); },
      frame(t) {
        const la = Math.round(t * 0.05 / 0.025) * 0.025;   // the light moves slowly: re-lit only when it has moved a little (every 0.5 s)
        if (!this._lit || this._la !== la || this._lit.width !== Math.round(w)) {
          if (!this._lit || this._lit.width !== Math.round(w)) this._lit = offscreen(w, h);
          this._la = la; const g = this._lit.getContext("2d"); g.drawImage(base, 0, 0, w, h);
          const lx = Math.cos(la) * 0.55, ly = -0.5 + Math.sin(la) * 0.25, lz = 0.66, L = Math.hypot(lx, ly, lz), Lx = lx / L, Ly = ly / L, Lz = lz / L, hz = Lz + 1, hl = Math.hypot(Lx, Ly, hz);
          for (const T of tris) { const [nx, ny, nz] = T.n, dif = Math.max(0, nx * Lx + ny * Ly + nz * Lz), spec = Math.pow(Math.max(0, (nx * Lx + ny * Ly + nz * hz) / hl), 90);
            const v = 6 + dif * 16 * (0.4 + 0.6 * T.d) + spec * 46 * T.d;   // black metal: only a dull sheen, a little brighter at the edges
            g.fillStyle = `rgb(${v + spec * 8 | 0},${v + spec * 4 | 0},${v * 0.95 | 0})`; g.beginPath(); g.moveTo(T.p[0], T.p[1]); g.lineTo(T.q[0], T.q[1]); g.lineTo(T.r[0], T.r[1]); g.closePath(); g.fill();
            g.strokeStyle = g.fillStyle; g.lineWidth = 0.8; g.stroke();
            if (T.d > 0.3) { const e = Math.pow(Math.max(0, (nx * Lx + ny * Ly + nz * hz) / hl), 24) * T.d; if (e > 0.04) {   // gold on the creases that catch the light
              g.strokeStyle = `rgba(226,176,88,${Math.min(0.9, e * 1.8)})`; g.lineWidth = Math.max(0.8, 1.1 * k); g.beginPath(); g.moveTo(T.p[0], T.p[1]); g.lineTo(T.q[0], T.q[1]); g.stroke();
              if (e > 0.5) { g.save(); g.globalCompositeOperation = "lighter"; g.strokeStyle = `rgba(255,200,110,${(e - 0.5) * 0.4})`; g.lineWidth = 4 * k; g.stroke(); g.restore(); } } } }
          SIG.calm(g, w, h, 0.4, 0.6); SIG.grain(g, w, h, 0.04);
        }
        ctx.drawImage(this._lit, 0, 0, w, h);
      },
    };
  };

  const sigStorm = (ctx, o) => {
    let w = 0, h = 0, k = 1, base = null, lit = null, ridge = null, next = 1.5, flash = null, R = SIG.rng(99), dirty = true;
    const ground = !!(o && o.ground), strikes = !(o && o.lightning === false);
    const cloud = (u, v, s) => { const wx = SIG.fbm(u * 2.2 + 3, v * 2.2, s + 3, 4), wy = SIG.fbm(u * 2.2, v * 2.2 + 7, s + 4, 4);
      return SIG.fbm(u * 3.4 + wx * 1.6, v * 2.4 + wy * 1.2, s, 6); };
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); dirty = true;
        const dark = SIG.ramp([[0, 5, 6, 11], [0.25, 18, 21, 32], [0.5, 50, 56, 76], [0.72, 104, 112, 140], [0.9, 160, 168, 194], [1, 210, 216, 232]]);
        const glow = SIG.ramp([[0, 0, 0, 0], [0.4, 30, 40, 90], [0.7, 120, 140, 230], [1, 235, 240, 255]]);
        const fieldC = (u, v) => { const c = cloud(u, v, 11), top = SIG.clamp(1 - v * 1.15), shade = SIG.clamp(c - SIG.fbm(u * 3.4 + 0.02, v * 2.4 - 0.03, 11, 5) + 0.5);   // lit from above
          return { d: SIG.clamp((c - 0.28) * 2.6) * (0.5 + 0.5 * top), s: shade }; };
        base = offscreen(w, h); lit = offscreen(w, h);
        const B = SIG.soft(w, h, 2, (u, v) => { const f = fieldC(u, v), t = f.d * (0.6 + 0.7 * f.s) * (0.62 + 0.38 * SIG.clamp(Math.abs(u - 0.5) * 2 + (0.6 - v))); const c = dark(t); return [c[0], c[1], c[2]]; });
        const Lg = SIG.soft(w, h, 2, (u, v) => { const f = fieldC(u, v), c = glow(f.d * (0.7 + 0.5 * f.s)); return [c[0], c[1], c[2]]; });
        let g = base.getContext("2d"); SIG.up(g, B, w, h);
        g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.16; SIG.up(g, Lg, w, h); g.restore();   // a faint glow inside, as if lightning is far off
        g = lit.getContext("2d"); SIG.up(g, Lg, w, h);
        if (ground) { ridge = [SIG.range(220, 7, 0.83, 0.2, 2.2), SIG.range(220, 9, 0.92, 0.17, 3.4)];
          const bg = base.getContext("2d");
          ridge.forEach((rr, li) => { bg.fillStyle = li ? "#030305" : "#0a0b12"; bg.beginPath(); bg.moveTo(0, h); rr.forEach((y, i) => bg.lineTo((i / (rr.length - 1)) * w, y * h)); bg.lineTo(w, h); bg.closePath(); bg.fill(); }); }
        g = base.getContext("2d"); SIG.calm(g, w, h, 0.25, 0.55); SIG.grain(g, w, h, 0.05); },
      // a still picture between strikes: drawn only while a strike is on screen (and once after, to clear it)
      frame(t, dt) {
        if (strikes) next -= dt || 0.016;
        const striking = strikes && (flash || next <= 0);
        if (dt && !striking && !dirty) return false;
        ctx.drawImage(base, 0, 0, w, h); dirty = false;
        if (!strikes) return;
        if (next <= 0 && !flash) { const x0 = 0.12 + R() * 0.76, y1 = ground ? 0.78 + R() * 0.1 : 0.55 + R() * 0.35;   // a strike, away from the very middle
          const x = Math.abs(x0 - 0.5) < 0.14 ? (x0 < 0.5 ? x0 - 0.16 : x0 + 0.16) : x0;
          flash = { t: 0, bolts: SIG.bolt(R, x, -0.02, x + (R() - 0.5) * 0.18, y1, 0.22, 0, []), x }; next = 4 + R() * 7; }
        if (flash) { flash.t += dt || 0.016; const ft = flash.t, a = ft < 0.06 ? 1 : ft < 0.12 ? 0.35 : ft < 0.2 ? 0.85 : Math.max(0, 1 - (ft - 0.2) / 0.55);
          ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = a * 0.5; ctx.drawImage(lit, 0, 0, w, h); ctx.restore();   // the clouds light up from inside
          SIG.drawBolts(ctx, flash.bolts, w, h, k, "150,170,255", a);
          dirty = true; if (ft > 0.8) flash = null; }
      },
    };
  };

  // ---- Moonlit Ridge (with Moon off and Fog up: Glacier): lit icy peaks in layers of mist ----
  const sigRidge = (ctx, o) => {
    let w = 0, h = 0, k = 1, base = null, fog = null, lastX = null;
    const moon = !(o && o.moon === false), fogAmt = o && o.fog !== undefined ? +o.fog : 0.6;
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h);
        base = offscreen(w, h); const g = base.getContext("2d");
        const sg = g.createLinearGradient(0, 0, 0, h); sg.addColorStop(0, "#050a16"); sg.addColorStop(0.5, "#122440"); sg.addColorStop(1, "#33506e"); g.fillStyle = sg; g.fillRect(0, 0, w, h);
        if (moon) { SIG.stars(g, w, h * 0.5, Math.round(160 * w * h / 1.44e6) + 30, 21, 1, k); const mx = w * 0.78, my = h * 0.16, mr = Math.min(w, h) * 0.042; glowDot(g, mx, my, mr * 10, "170,200,255", 0.2);
          const md = g.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, 0, mx, my, mr); md.addColorStop(0, "#fbfdff"); md.addColorStop(1, "#c3d1e6"); g.fillStyle = md; g.beginPath(); g.arc(mx, my, mr, 0, T2); g.fill(); }
        // four ranges, far to near. Each: a ridged silhouette; inside, light faces (facing the upper left) vs shadow
        // faces from a 2-D ridged field, snow near the peaks; farther ranges are paler and lost in the haze.
        const L = [[0.6, 0.28, 1.6, 101], [0.7, 0.28, 2.3, 103], [0.8, 0.26, 3.1, 107], [0.92, 0.22, 4.4, 109]];
        L.forEach(([b, a, sc, sd], li) => {
          const N = 500, tops = SIG.range(N, sd, b, a, sc), far = 1 - li / (L.length - 1);
          const rock = [[14, 22, 36], [10, 16, 28], [7, 11, 20], [4, 7, 13]][li], air = [58 + 34 * far, 80 + 36 * far, 112 + 34 * far];
          // each face is lit by the slope of its own ridge (light from the upper left), with vertical gullies below
          const slope = new Float32Array(N + 1); for (let i = 0; i <= N; i++) { let sm = 0; for (let d = 3; d <= 23; d += 5) sm += (tops[Math.min(N, i + d)] - tops[Math.max(0, i - d)]) * N / (2 * d); slope[i] = sm / 5; }
          const ph = Math.max(8, Math.round(h / Math.max(1.4, Math.max(w, h) / 1280)));
          const m = SIG.soft(w, h, 1.4, (u, v) => {
            const fi = u * N, i0 = Math.min(N - 1, Math.floor(fi)), i = Math.round(fi), top = SIG.mix(tops[i0], tops[i0 + 1], fi - i0);
            const edgeA = SIG.clamp((v - top) * ph + 0.5); if (edgeA <= 0) return [0, 0, 0, 0];
            const depth = SIG.clamp((v - top) / a), gul = SIG.ridge(u * sc * 5 + v * 2.2, v * sc * 3.2, sd + 50, 4), face = SIG.clamp(0.5 - slope[i] * 1.2);
            const lit = SIG.clamp(SIG.mix(face, 0.35, SIG.clamp(depth * 1.6)) + (gul - 0.5) * 0.24);
            const snow = SIG.clamp((lit - 0.55) * 3.5) * SIG.clamp(1 - depth * 4.5) * SIG.clamp(gul * 1.3);
            let r = rock[0] + lit * 26, gg = rock[1] + lit * 34, bb = rock[2] + lit * 46;
            r = mix3(r, 226, snow); gg = mix3(gg, 236, snow); bb = mix3(bb, 250, snow);
            const haze = 0.08 + far * 0.5 - depth * 0.1; return [mix3(r, air[0], haze), mix3(gg, air[1], haze), mix3(bb, air[2], haze), 255 * edgeA]; });
          SIG.up(g, m, w, h);
          if (fogAmt > 0) { const fy = (b + 0.04) * h, fg = g.createLinearGradient(0, fy - h * 0.14, 0, fy + h * 0.06); fg.addColorStop(0, "rgba(160,190,222,0)"); fg.addColorStop(0.72, `rgba(160,190,222,${0.3 * fogAmt})`); fg.addColorStop(1, "rgba(160,190,222,0)"); g.fillStyle = fg; g.fillRect(0, fy - h * 0.14, w, h * 0.2); }
        });
        SIG.calm(g, w, h, 0.5, 0.5); SIG.grain(g, w, h, 0.045);
        fog = fogAmt > 0 ? SIG.soft(w * 2, h, 4, (u, v) => { const f = SIG.fbm(u * 6, v * 5, 71, 5), band = Math.exp(-Math.pow((v - 0.72) * 4.5, 2)); return [200, 220, 240, SIG.clamp((f - 0.42) * 2.2) * band * 150 * fogAmt]; }) : null; },
      frame(t, dt) { const x = fog ? SIG.snap(-((t * 6 * k) % (w * 2)), h) : 0; if (dt && x === lastX) return false; lastX = x;   // (no mist: a still picture)
        ctx.drawImage(base, 0, 0, w, h);
        if (fog) { ctx.drawImage(fog, x, 0, w * 2, h); ctx.drawImage(fog, x + w * 2, 0, w * 2, h); } },
    };
  };
  const mix3 = (a, b, t) => a + (b - a) * t;

  // ---- Polar Lights (Aurora): aurora curtains over dark mountains, reflected in a still lake ----
  const sigAurora = (ctx) => {
    let w = 0, h = 0, k = 1, sky = null, cur = null, land = null, lastKey = "";
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); lastKey = "";
        sky = offscreen(w, h); let g = sky.getContext("2d"); const sg = g.createLinearGradient(0, 0, 0, h); sg.addColorStop(0, "#02040a"); sg.addColorStop(0.7, "#071425"); sg.addColorStop(1, "#0a1a2a"); g.fillStyle = sg; g.fillRect(0, 0, w, h);
        SIG.stars(g, w, h * 0.7, Math.round(300 * w * h / 1.44e6) + 40, 55, 1, k);
        // the curtains, painted 1.5x as wide so they can drift
        const green = [60, 255, 160], teal = [40, 210, 220], violet = [160, 90, 255];
        cur = SIG.soft(w * 1.5, h, 1.8, (u, v) => { const x = u * 1.5;
          const yb = 0.42 + 0.12 * Math.sin(x * 4.1 + 1) + 0.06 * Math.sin(x * 9.3) + 0.05 * (SIG.fbm(x * 2, 0.3, 5, 3) - 0.5);   // the curtain's lower edge
          const d = yb - v; if (d < -0.03 || v > 0.62) return [0, 0, 0, 0];
          const rays = Math.pow(SIG.fbm(x * 38, v * 1.6, 9, 3), 2.2) * 1.8, body = Math.exp(-Math.max(0, d) * 5) * (d < 0 ? Math.exp(d * 60) : 1);
          const fold = 0.55 + 0.45 * SIG.fbm(x * 3.5, 0.5, 15, 3), I = SIG.clamp(body * rays * fold);
          const tt = SIG.clamp(d * 3.2), c = tt < 0.5 ? teal.map((q, i) => mix3(green[i], q, tt * 2)) : teal.map((q, i) => mix3(q, violet[i], (tt - 0.5) * 2));
          return [c[0], c[1], c[2], I * 235]; });
        { const big = offscreen(w * 1.5, h); SIG.up(big.getContext("2d"), cur, w * 1.5, h); cur = big; }   // upscaled once, not every frame
        land = offscreen(w, h); g = land.getContext("2d");
        const tops = SIG.range(300, 33, 0.72, 0.16, 2.6), lake = 0.78;
        g.fillStyle = "rgba(2,6,12,0.45)"; g.fillRect(0, lake * h, w, h - lake * h);   // the lake's darker water (over its reflection)
        g.fillStyle = "#030608"; g.beginPath(); g.moveTo(0, lake * h); tops.forEach((y, i) => g.lineTo((i / 300) * w, Math.min(y, lake) * h)); g.lineTo(w, lake * h); g.closePath(); g.fill();
        // rim light on the ridgeline from the aurora
        g.strokeStyle = "rgba(90,255,190,0.25)"; g.lineWidth = 1.2 * k; g.beginPath(); tops.forEach((y, i) => (i ? g.lineTo((i / 300) * w, Math.min(y, lake) * h) : g.moveTo(0, Math.min(y, lake) * h))); g.stroke();
        SIG.calm(g, w, h, 0.22, 0.5);
        this._lake = lake; },
      frame(t, dt) {
        // the curtains drift less than a pixel a frame: the picture is composed again only when they've moved a step
        // (one 1080p pixel), otherwise the last frame stays
        const off = SIG.snap((t * 4 * k) % (w * 0.5), h), a = Math.round((0.85 + 0.15 * Math.sin(t * 0.25)) * 40) / 40, key = off + "|" + a;
        if (dt && key === lastKey) return false; lastKey = key;
        const g = ctx;
        g.save(); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.drawImage(sky, 0, 0, w, h);
        g.globalCompositeOperation = "lighter"; g.globalAlpha = a; g.drawImage(cur, -off, 0, w * 1.5, h);
        const L = this._lake * h;   // the lake: the sky above it, upside down, a little darker
        g.save(); g.globalAlpha = 0.35; g.translate(0, 2 * L); g.scale(1, -1); g.beginPath(); g.rect(0, L - h * 0.4, w, h * 0.4); g.clip(); g.drawImage(cur, -off, 0, w * 1.5, h); g.restore();
        g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.drawImage(land, 0, 0, w, h); g.restore(); },
    };
  };

  // ---- Skyline (Neon City): a city at night in three depths, neon on the edges, a wet street reflecting it ----
  const sigCity = (ctx) => {
    let w = 0, h = 0, k = 1, base = null, signs = [];
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); const R = SIG.rng(808), street = 0.8;
        base = offscreen(w, h); const g = base.getContext("2d");
        const sg = g.createLinearGradient(0, 0, 0, street * h); sg.addColorStop(0, "#04030c"); sg.addColorStop(0.6, "#120a2a"); sg.addColorStop(1, "#2a1240"); g.fillStyle = sg; g.fillRect(0, 0, w, h);
        const haze = SIG.soft(w, h, 4, (u, v) => { const c = SIG.fbm(u * 3, v * 5, 4, 4); return [80, 40, 140, SIG.clamp((c - 0.45) * 2) * 60 * SIG.clamp(1 - Math.abs(v - 0.55) * 2.5)]; }); SIG.up(g, haze, w, h);
        const layers = [[0.35, 0.22, "#0d0a1c", 0.12, 26], [0.5, 0.32, "#090717", 0.35, 18], [0.62, 0.42, "#050410", 0.75, 12]];
        signs = [];
        layers.forEach(([minH, maxH, col, wins, n], li) => {
          let x = -R() * w * 0.05;
          while (x < w) { const bw = (w / n) * (0.6 + R() * 0.9), bh = (minH + R() * (maxH - minH)) * h * (Math.abs(x / w - 0.5) < 0.18 ? 0.75 : 1), y = street * h - bh;   // lower in the middle
            g.fillStyle = col; g.fillRect(x, y, bw, bh + 1);
            if (wins > 0) { const cw = Math.max(2, 3 * k), ch = Math.max(2, 4 * k), gx = cw * 2.2, gy = ch * 2.1;
              for (let yy = y + ch * 2; yy < street * h - ch; yy += gy) for (let xx = x + cw; xx < x + bw - cw; xx += gx) if (R() < wins * 0.35) {
                const warm = R() < 0.55; g.fillStyle = warm ? `rgba(255,${180 + R() * 50 | 0},120,${0.25 + R() * 0.5})` : `rgba(${120 + R() * 60 | 0},200,255,${0.2 + R() * 0.45})`; g.fillRect(xx, yy, cw, ch); } }
            if (li === 2 && R() < 0.5) { const nc = R() < 0.5 ? "0,230,255" : "255,60,200"; g.strokeStyle = `rgba(${nc},0.85)`; g.lineWidth = 1.5 * k; g.strokeRect(x + 0.5, y + 0.5, bw - 1, bh);
              g.save(); g.globalCompositeOperation = "lighter"; g.strokeStyle = `rgba(${nc},0.18)`; g.lineWidth = 7 * k; g.strokeRect(x, y, bw, bh); g.restore();
              if (R() < 0.6) signs.push({ x: x + bw * 0.5, y: y + bh * (0.2 + R() * 0.3), c: nc, p: R() * T2, s: (8 + R() * 10) * k }); }
            x += bw + R() * w * 0.008; } });
        // the wet street: everything above, upside down, darker and smeared
        const L = street * h; g.save(); g.globalAlpha = 0.42; g.translate(0, 2 * L); g.scale(1, -1); g.drawImage(base, 0, 0, w, h); g.restore();
        const wet = g.createLinearGradient(0, L, 0, h); wet.addColorStop(0, "rgba(10,6,20,0.35)"); wet.addColorStop(1, "rgba(4,3,8,0.92)"); g.fillStyle = wet; g.fillRect(0, L, w, h - L);
        g.fillStyle = "rgba(255,60,200,0.35)"; g.fillRect(0, L, w, Math.max(1, k));
        SIG.calm(g, w, h, 0.28, 0.55); SIG.grain(g, w, h, 0.05); },
      frame(t) { ctx.drawImage(base, 0, 0, w, h);
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        for (const s of signs) { const a = 0.55 + 0.25 * Math.sin(t * 1.3 + s.p) + (Math.sin(t * 9 + s.p * 7) > 0.995 ? -0.4 : 0); glowDot(ctx, s.x, s.y, s.s * 3, s.c, a * 0.35); ctx.fillStyle = `rgba(${s.c},${a})`; ctx.fillRect(s.x - s.s, s.y - s.s * 0.18, s.s * 2, s.s * 0.36); }
        ctx.restore(); },
    };
  };

  // ---- Void: deep purple energy waves on black ----
  // Many thin luminous ribbons that flow across the picture, a soft glow under them; they breathe slowly.
  const sigVoid = (ctx) => {
    let w = 0, h = 0, k = 1, glow = null, lines = null, lastKey = "";
    const draw = (g, W, H, kk, ph, wide) => { g.save(); g.globalCompositeOperation = "lighter"; g.lineCap = "round";
      for (let i = 0; i < 46; i++) { const f = i / 45, band = Math.sin(f * Math.PI), y0 = 0.5 + (f - 0.5) * 0.9;
        const hue = 268 + 40 * Math.sin(f * 5.1), a = wide ? 0.05 + band * 0.06 : 0.1 + band * 0.42;
        g.strokeStyle = `hsla(${hue},95%,${wide ? 55 : 70}%,${a})`; g.lineWidth = (wide ? 18 : 0.9 + band * 0.9) * kk; g.beginPath();
        for (let s = 0; s <= 140; s++) { const u = s / 140, x = u * W, curve = 0.18 * Math.sin(u * 3.2 + f * 2.4 + ph) + 0.07 * Math.sin(u * 7.1 - f * 4 + ph * 1.3) + 0.04 * Math.sin(u * 13 + f * 9);
          const pinch = 0.55 + 0.45 * Math.abs(Math.sin(u * 2.6 + 0.6)), y = (0.5 + (y0 - 0.5) * pinch + curve) * H; s ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke(); }
      g.restore(); };
    return {
      resize(W, H) { w = W; h = H; k = Math.min(w, h) / 600; lastKey = "";   // (true scale, so a thumbnail has the same thin ribbons)
        const gl = offscreen(w / 4, h / 4), gg = gl.getContext("2d"); gg.fillStyle = "#000"; gg.fillRect(0, 0, w, h); draw(gg, w / 4, h / 4, k / 4, 0, true);
        glow = offscreen(w, h); const g = glow.getContext("2d"); g.fillStyle = "#020104"; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "lighter"; SIG.up(g, gl, w, h); g.globalCompositeOperation = "source-over"; SIG.calm(g, w, h, 0.34, 0.55);
        // the ribbons, once per size (1.1x wide, so they can sway), already softened in the middle
        lines = offscreen(w * 1.1, h); const lg = lines.getContext("2d"); draw(lg, w * 1.1, h, k, 0.4, false);
        lg.globalCompositeOperation = "destination-out"; lg.translate(w * 0.55, h * 0.52); lg.scale(w * 0.42, h * 0.34);
        const r = lg.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, "rgba(0,0,0,0.4)"); r.addColorStop(1, "rgba(0,0,0,0)"); lg.fillStyle = r; lg.fillRect(-1.5, -1.5, 3, 3); },
      frame(t, dt) {
        const sway = SIG.snap(Math.sin(t * 0.05) * w * 0.045, h), breathe = Math.round((0.82 + 0.18 * Math.sin(t * 0.21)) * 60) / 60, key = sway + "|" + breathe;
        if (dt && key === lastKey) return false; lastKey = key;   // nothing moved a step: keep the frame
        ctx.drawImage(glow, 0, 0, w, h);
        ctx.save(); ctx.globalAlpha = breathe; ctx.drawImage(lines, -w * 0.05 + sway, 0, w * 1.1, h); ctx.restore(); },
    };
  };

  // ---- Blood Moon: a huge red moon behind dark drifting clouds ----
  const sigBlood = (ctx) => {
    let w = 0, h = 0, k = 1, base = null, cl = null, mx = 0, my = 0, mr = 0, lastX = null;
    return {
      resize(W, H) { w = W; h = H; k = kOf(w, h); mx = w * 0.7; my = h * 0.3; mr = Math.min(w, h) * 0.2; lastX = null;
        base = offscreen(w, h); const g = base.getContext("2d"); const sg = g.createLinearGradient(0, 0, 0, h); sg.addColorStop(0, "#020001"); sg.addColorStop(0.7, "#0a0103"); sg.addColorStop(1, "#160306"); g.fillStyle = sg; g.fillRect(0, 0, w, h);
        SIG.stars(g, w, h * 0.8, Math.round(120 * w * h / 1.44e6) + 20, 66, 1, k * 0.8);
        glowDot(g, mx, my, mr * 5, "150,14,8", 0.28); glowDot(g, mx, my, mr * 1.7, "255,70,30", 0.3);
        const tone = SIG.ramp([[0, 52, 6, 3], [0.35, 140, 26, 10], [0.65, 214, 66, 28], [0.88, 250, 120, 62], [1, 255, 170, 110]]), d = Math.ceil(mr * 2);
        const moon = SIG.paint(d, d, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y); if (r > 1) return [0, 0, 0, 0];
          const z = Math.sqrt(1 - r * r), shade = SIG.clamp(0.25 + 0.75 * (z * 0.7 - x * 0.25 - y * 0.2));
          const maria = SIG.fbm(x * 2.2 + 4, y * 2.2, 12, 5), crat = Math.pow(SIG.ridge(x * 5, y * 5, 19, 3), 3) * 0.25;
          const t = SIG.clamp((0.62 - (maria - 0.5) * 0.9 + crat) * shade), c = tone(t), edge = SIG.clamp((1 - r) * mr * 0.9); return [c[0], c[1], c[2], 255 * edge]; });
        g.drawImage(moon, mx - mr, my - mr, d, d);
        const hz = SIG.soft(w, h, 3, (u, v) => { const f = SIG.fbm(u * 2, v * 6, 8, 4); return [12, 2, 3, SIG.clamp((v - 0.72) * 3.5) * (180 + f * 75)]; }); SIG.up(g, hz, w, h);   // low dark hills of cloud
        SIG.calm(g, w, h, 0.22, 0.55); SIG.grain(g, w, h, 0.05);
        cl = SIG.soft(w * 2, h, 2.5, (u, v) => { const x = u * 2; const c = SIG.fbm(x * 2.6 + SIG.fbm(x, v, 3, 3), v * 4.2, 31, 6), band = SIG.clamp(1 - Math.abs(v - 0.33) * 2.6);
          const a = SIG.clamp((c - 0.47) * 3) * band, rim = SIG.clamp((c - 0.47) * 6) - SIG.clamp((c - 0.55) * 6);
          const lit = SIG.clamp(1 - Math.hypot((x / 2 - 0.35) * 1.8, (v - 0.3) * 2.4) * 1.6);   // edges facing the moon glow red
          return [mix3(10, 235, rim * (0.25 + 0.75 * lit)), mix3(2, 58, rim * (0.25 + 0.75 * lit)), mix3(3, 34, rim * (0.25 + 0.75 * lit)), a * 245]; }); },
      frame(t, dt) { const x = SIG.snap(-((t * 5 * k) % (w * 2)), h); if (dt && x === lastX) return false; lastX = x;   // the clouds haven't reached their next step
        ctx.drawImage(base, 0, 0, w, h); ctx.drawImage(cl, x, 0, w * 2, h); ctx.drawImage(cl, x + w * 2, 0, w * 2, h); },
    };
  };

  function makeSkin(id, ctx, saved) {
    // "fx:<effect>": an effect layer (see-through, cleared every frame). saved = { amount, lightning... }
    if (typeof id === "string" && id.startsWith("fx:")) {
      const e = window.PriismEffects[id.slice(3)] || window.PriismEffects.rain, o = { ...(saved || {}) };
      o.amount = Math.max(0.3, Math.min(2, +o.amount || 1));
      const fx = e.create(ctx, o); let W = 0, H = 0;
      return { resize(w, h) { W = w; H = h; fx.resize(w, h); }, frame(t, dt) { const cv = ctx.canvas; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); fx.frame(t, dt); } };
    }
    const def = window.WickedSkins[id] || window.WickedSkins.aurora, sk = def.create(ctx, optsOf(def, saved)), rc = recolourOf(saved);
    if (!rc) return sk;
    let spr = null;
    const paint = () => { if (!spr) return; const cv = ctx.canvas; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "color"; ctx.globalAlpha = rc.s;
      ctx.drawImage(spr, 0, 0, cv.width, cv.height); ctx.restore(); };
    // (a wallpaper that kept its last frame, frame() === false, is already recoloured: painting again would double it)
    return { resize(W, H) { spr = spr || recolourSprite(rc.c); sk.resize(W, H); }, frame(t, dt) { if (sk.frame(t, dt) === false && dt) return false; paint(); } };
  }
  window.PriismMakeSkin = makeSkin;
  window.PriismSkinOpts = { optsOf, recolourOf };

  // Studio backgrounds keep high contrast details along the edges.
  const studio = kind => ctx => {
    let w,h;
    const palettes = [
      ['#050b19','#142c47','#82d9ff'],
      ['#100d18','#392338','#ffb888'],
      ['#040e10','#0d3032','#60f4c7']
    ];
    const [base,edge,ink]=palettes[kind];
    return {
      resize(W,H){w=W;h=H;},
      frame(t) {
        if (!w || !h) return;
        ctx.save();
        const glow = ctx.createRadialGradient(.18*w,h,0,.18*w,h,Math.max(w,h)*.88);
        glow.addColorStop(0,edge); glow.addColorStop(1,base);
        ctx.fillStyle=glow; ctx.fillRect(0,0,w,h);
        ctx.strokeStyle=ink; ctx.lineWidth=Math.max(.7,w/1850);
        if (kind===0) {
          // Fine contour lines around two opposing corners.
          for(let side=0;side<2;side++){
            ctx.save();
            if(side){ctx.translate(w,h);ctx.rotate(Math.PI);}
            for(let i=0;i<24;i++){
              ctx.beginPath();ctx.globalAlpha=.04+.16*(1-i/24);
              for(let j=0;j<=100;j++){
                const u=j/100;
                const y=.93+i*.009-.18*Math.cos(u*4+i*.025+t*.06)+.046*Math.sin(u*12+t*.12)+u*u*.5;
                ctx.lineTo(w*u,h*y);
              }
              ctx.stroke();
            }
            ctx.restore();
          }
        } else if(kind===1) {
          // A copper sun beyond staggered mountain silhouettes.
          const r=Math.min(w,h)*.075, x=w*.18, y=h*.79;
          const haze=ctx.createRadialGradient(x,y,0,x,y,r*3.8);
          haze.addColorStop(0,'#ff965944'); haze.addColorStop(1,'#ff965900');
          ctx.fillStyle=haze;ctx.fillRect(0,0,w,h);
          ctx.fillStyle=ink;ctx.globalAlpha=.46;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
          for(let i=0;i<5;i++){
            ctx.globalAlpha=.65;ctx.fillStyle=['#562f40','#40263e','#2b1e33','#1a1528','#0c0c18'][i];
            ctx.beginPath();ctx.moveTo(0,h);
            for(let j=0;j<=320;j++){
              const u=j/320+i*.31+.005*Math.sin(t*.08+i);
              ctx.lineTo(w*j/320,h*(.78+i*.05+.064*Math.sin(u*11)+.024*Math.cos(u*29)+.009*Math.sin(u*78)+.004*Math.cos(u*182)));
            }
            ctx.lineTo(w,h);ctx.fill();
          }
        } else {
          // A slowly twisting silk ribbon.
          for(let i=0;i<44;i++){
            const f=i/43;
            ctx.globalAlpha=.04+.16*Math.pow(Math.cos(f*3.14),4);
            ctx.beginPath();ctx.moveTo(-w*.05,h*(.7+f*.29));
            ctx.bezierCurveTo(w*.32,h*(1.25-f*.5),w*.68,h*(.48+f*.73+.1*Math.sin(t*.12)),1.05*w,h*(.89-f*.28));
            ctx.stroke();
          }
        }
        ctx.restore();
      }
    };
  };
  const cinematic = scene => g => {
    let w,h;
    const noise = n => { const v=Math.sin(n*71.47+53)*43758.545; return v-Math.floor(v); };
    function gradient(fill,colors) { colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c)); return fill; }
    function disc(x,y,r,c) {g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill();}
    function light(x,y,r,c) {disc(x,y,r,gradient(g.createRadialGradient(x,y,0,x,y,r),[c,c.slice(0,7)+'00']));}
    return {
      resize(W,H){w=W;h=H;},
      frame(t) {
        if (!w || !h) return;
        const u=Math.min(w,h),tau=2*Math.PI;
        g.save();
        const sky=[['#030610','#0b1425','#163962'],['#090612','#25101e','#873137'],['#09071b','#30204b','#c37765']][scene];
        g.fillStyle=gradient(g.createLinearGradient(0,0,0,h),sky);g.fillRect(0,0,w,h);
        for(let i=0;i<115;i++){
          g.globalAlpha=(.22+.14*Math.sin(t*.65+i))*(1-noise(i+200)*.8);
          disc(w*noise(i),h*noise(i+200)*.81,Math.max(.45,u*.0012*noise(i+400)),'#ffebdd');
        }
        g.globalAlpha=1;
        if(scene===0){
          // A thin blue atmosphere above the curved night side.
          const R=Math.max(w*1.32,h*1.4), cy=h*.73+R, cx=w*.57;
          const x=cx-w*(.27+.025*Math.sin(t*.08)), y=cy-Math.sqrt(R*R-(x-cx)**2);
          light(x,y,u*.42,'#398fffaa'); light(x,y,u*.13,'#fafaffcc');
          const rim=g.createRadialGradient(cx,cy,R-u*.2,cx,cy,R+u*.035);
          for(const [p,c] of [[0,'#030712'],[.68,'#0b2246'],[.82,'#1667a5'],[.85,'#b7eeff'],[.88,'#398ef777'],[1,'#318fff00']])rim.addColorStop(p,c);
          disc(cx,cy,R+u*.035,rim);
          for(let i=0;i<170;i++){
            const a=(noise(i+5)-.5)*.72+.015*Math.sin(t*.035),r=R-u*(.035+.12*noise(i+71));
            g.globalAlpha=.6*noise(i+13);disc(cx+Math.sin(a)*r,cy-Math.cos(a)*r,u*.0013,'#ffbe74');
          }
        } else if(scene===1){
          const x=w*.77,y=h*.69;
          light(x,y,u*.27,'#ff513477');disc(x,y,u*.085,'#ff926e');
          g.fillStyle=gradient(g.createLinearGradient(0,h*.8,0,h),['#461626','#080613']);g.fillRect(0,h*.8,w,h*.2);
          for(let i=0;i<95;i++){
            g.globalAlpha=.34*noise(i+81);g.fillStyle='#ff9479';
            g.fillRect(x+u*((noise(i)-.5)*.14+.014*Math.sin(t+i)),h*(.802+.19*noise(i+23)),u*noise(i+90)*.048,Math.max(.6,u*.0014));
          }
          g.globalAlpha=1;g.translate(x,h*.82);g.scale(u,u);g.fillStyle='#110919';
          for(const k of [-1,1])g.fillRect(k*.054-.005,-.175,.01,.19);
          g.fillRect(-.082,-.132,.164,.009);g.fillRect(-.005,-.163,.01,.031);
          g.beginPath();g.moveTo(-.105,-.188);g.quadraticCurveTo(0,-.16,.105,-.188);
          g.lineTo(.095,-.17);g.quadraticCurveTo(0,-.149,-.095,-.17);g.fill();
        } else {
          const x=w*.2,y=h*.68;
          light(x,y,u*.36,'#fd986d77');disc(x,y,u*.1,'#ffc38e');
          for(let j=0;j<5;j++){
            const top=.71+j*.067;
            g.fillStyle=gradient(g.createLinearGradient(0,h*(top-.08),0,h*(top+.09)),[['#b86066','#663451'],['#a65256','#432440'],['#77405b','#251935'],['#482941','#180e26'],['#241331','#090817']][j]);
            g.beginPath();g.moveTo(0,h);
            for(let i=0;i<=100;i++){
              const f=i/100;
              g.lineTo(f*w,h*(top+.061*Math.sin(f*7+j*2.4+.07*Math.sin(t*.12+j))+.017*Math.sin(f*15+j)));
            }
            g.lineTo(w,h);g.fill();
          }
        }
        g.restore();
      }
    };
  };
  // Motion collection. All positions derive from elapsed time, including previews.
  const motionScene = mode => (g,options={}) => {
    let w,h,u;
    const tau=2*Math.PI, sin=Math.sin, cos=Math.cos;
    const rand=i=>{const n=sin(i*74.127+39)*16278;return n-Math.floor(n);};
    const cycle=v=>v-Math.floor(v);
    function ramp(gr,colors){ colors.forEach((c,i)=>gr.addColorStop(i/(colors.length-1),c)); return gr; }
    function sky(a,b,c){g.fillStyle=ramp(g.createLinearGradient(0,0,0,h),[a,b,c]);g.fillRect(0,0,w,h);}
    function orb(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill();}
    function aura(x,y,r,c){orb(x,y,r,ramp(g.createRadialGradient(x,y,0,x,y,r),[c,c.slice(0,7)+'00']));}
    function stroke(color,thickness){g.strokeStyle=color;g.lineWidth=thickness;g.stroke();}
    function ocean(t){
      sky('#020610','#052036','#073845');
      for(let j=0;j<8;j++){
        const x=w*(j/7+.06*sin(t*.35+j));
        const beam=ramp(g.createLinearGradient(0,0,0,h*.72),['#36ffd516','#1bdafe00']);
        g.fillStyle=beam;g.beginPath();g.moveTo(x,0);g.lineTo(x+w*.044,0);g.lineTo(x-w*.04,h*.73);g.lineTo(x-w*.21,h*.73);g.fill();
      }
      for(let j=0;j<15;j++){
        g.beginPath();
        for(let i=0;i<=110;i++){
          const f=i/110,y=h*(.785+j*.015+.049*sin(f*8+t*.8+j*.16)+.024*sin(f*17-t*.64+j*.2));
          g.lineTo(w*f,y);
        }
        stroke('#54efdb34',Math.max(.55,u*.001));
      }
      for(let j=0;j<42;j++){
        const f=cycle(rand(j)+t*(.018+rand(j+43)*.04)),x=w*cycle(rand(j+87)+.022*sin(t+j)),y=h*(1-f);
        g.globalAlpha=(.64+.34*sin(j+t*1.7))*sin(f*Math.PI);
        aura(x,y,u*.014,'#49fcdd70');orb(x,y,u*.002,'#91fff0');
      }
      g.globalAlpha=1;
      for(let j=0;j<6;j++){
        const p=cycle(t*.041+j*.173),x=w*(1.18-1.36*p),y=h*(.69+.12*sin(p*5+j*.72)+.035*sin(t*.64+j));
        g.save();g.translate(x,y);g.scale(u*(.055+.034*rand(j)),u*.058);
        const flap=sin(t*2.4+j)*.32;
        g.beginPath();g.moveTo(-.83,0);g.quadraticCurveTo(-.6,-.25,1,-.72+flap);
        g.quadraticCurveTo(.43,-.1,.64,0);g.quadraticCurveTo(.43,.1,1,.72-flap);
        g.quadraticCurveTo(-.6,.25,-.83,0);g.fillStyle='#031c2e';g.fill();stroke('#50fae693',.018);
        g.beginPath();g.moveTo(.52,0);g.quadraticCurveTo(1,.02,1.8,.11*sin(t*3+j));stroke('#63e5d2aa',.018);g.restore();
      }
    }
    function lanterns(t){
      sky('#10091e','#28132a','#73312c');
      aura(w*.78,h*.88,u*.56,'#ff8b3c66');
      for(let i=0;i<34;i++){
        const p=cycle(rand(i)+t*(.014+.026*rand(i+65))),x=w*cycle(rand(i+148)+.024*sin(t*.51+i)+p*.07),y=h*(1.13-p*1.3);
        const s=u*(.006+.022*Math.pow(rand(i+19),3));
        g.save();g.translate(x,y);g.rotate(.15*sin(i+t*1.1));
        g.globalAlpha=Math.min(1,p*8,(1-p)*7)*(.76+.12*sin(i+t*4));
        aura(0,0,s*3.4,'#ff6f2855');
        g.fillStyle=ramp(g.createLinearGradient(0,-s,0,s),['#cf4030','#ff8b39','#ffe29a']);
        g.beginPath();g.moveTo(-.44*s,.88*s);g.quadraticCurveTo(-s,-s,-.46*s,-s);
        g.lineTo(.46*s,-s);g.quadraticCurveTo(s,-s,.44*s,.88*s);g.fill();
        g.fillStyle='#713125';g.fillRect(-s*.45,s*.84,s*.9,s*.13);
        orb(0,s*.69,s*.16,'#fff5ae');g.restore();
      }
    }
    function gold(t){
      sky('#090807','#100e0e','#211710');
      aura(w*.82,h*.97,u*.6,'#cc741938');
      for(let j=0;j<36;j++){
        const f=j/35;
        g.beginPath();
        for(let k=0;k<=100;k++){
          const x=k/100,a=x*6+t*.48;
          g.lineTo(w*x,h*(.79+.105*sin(a+f*2)+.065*sin(x*10-t*.61+f)+.12*(f-.5)));
        }
        stroke(j%9===0?'#ffcd7488':'#da9f4633',Math.max(.6,u*.001));
      }
      for(let i=0;i<95;i++){
        const p=cycle(rand(i)+t*(.025+.03*rand(i+40))),x=cycle(rand(i+113)+.05*sin(t*.52+i))*w,y=h*(.95-p*.85);
        g.globalAlpha=sin(p*Math.PI)*(.5+.46*sin(t*2.3+i));
        const r=u*(.001+.002*rand(i+70));
        if(i%4===0)aura(x,y,r*6,'#ffb52166');
        orb(x,y,r,'#ffda88');
      }
    }
    function fjord(t){
      sky('#050915','#0b1526','#35516b');
      const x=w*.81,y=h*.73;
      aura(x,y,u*.24,'#90bded42');orb(x,y,u*.039,'#94a9bf');
      for(let j=0;j<3;j++){
        g.fillStyle=['#1b3046','#102337','#081423'][j];
        g.beginPath();g.moveTo(0,h);
        for(let i=0;i<=180;i++){
          const f=i/180, ridge=.83+j*.036-.23*Math.pow(Math.abs(f*2-1),3)+.027*sin(17*f+j*2)+.012*sin(41*f+j)+rand(i+j)*.007;
          g.lineTo(w*f,h*ridge);
        }
        g.lineTo(w,h);g.fill();
        aura(w*(.28+.09*sin(.09*t+j)),h*.86,u*.23,'#88b8e81a');
      }
      g.fillStyle=ramp(g.createLinearGradient(0,h*.875,0,h),['#192e45','#060e1b']);g.fillRect(0,h*.875,w,h*.125);
      for(let j=0;j<46;j++){
        const f=j/46;
        g.fillStyle='#b0d5f11a';
        g.fillRect(x+u*(.055*(rand(j)-.5)+.009*sin(t*.36+j)),h*(.876+.124*f),u*(.009+rand(j+81)*.043),Math.max(.6,u*.001));
      }
    }
    function pines(t){
      sky('#030d11','#081a1c','#27504a');
      for(let j=0;j<3;j++){
        for(let i=0;i<6;i++)aura(w*(i*.22+.06*sin(t*.085+j+i)),h*(.82+j*.05),u*.25,'#9cd5c41c');
        g.fillStyle=['#173632','#0b2424','#041315'][j];
        g.beginPath();
        for(let i=0;i<105;i++){
          const f=i/104,x=f*w,b=h*(.89+j*.065+.032*sin(f*9+j*2)),r=u*(.026+rand(i+104*j)*.074+.13*Math.pow(Math.abs(2*f-1),5));
          g.moveTo(x,b-r);
          for(let k=1;k<=4;k++){
            g.lineTo(x+r*k*.055,b-r+k*r*.25);
            g.lineTo(x+r*k*.025,b-r+k*r*.25);
          }
          g.lineTo(x+w*.01,h);g.lineTo(x-w*.01,h);
          for(let k=4;k>0;k--){
            g.lineTo(x-r*k*.055,b-r+k*r*.25);
            g.lineTo(x-r*(k-1)*.025,b-r+(k-1)*r*.25);
          }
        }
        g.fill();
      }
    }
    function harbour(t){
      sky('#090913','#191326','#58334a');
      aura(w*.24,h*.87,u*.38,'#ff985a38');
      for(let j=0;j<2;j++){
        for(let i=0;i<68;i++){
          const x=i*w/67,high=h*(.021+rand(i+71*j)*.092+.075*Math.pow(Math.abs(i/33.5-1),5))*(1-.27*j);
          g.fillStyle=j?'#100e1b':'#271c32';g.fillRect(x,h*.875-high,w/67+1,high+2);
          for(let k=0;k<4;k++){
            if(rand(i*7+k+j)<.48)continue;
            g.fillStyle='#efae7466';g.fillRect(x+w*(.002+.006*(k%2)),h*.875-high*(.75-.28*Math.floor(k/2)),w*.0025,Math.max(1,u*.0016));
          }
        }
      }
      g.fillStyle=ramp(g.createLinearGradient(0,h*.875,0,h),['#301e32','#0c0a14']);g.fillRect(0,h*.875,w,h*.125);
      for(let i=0;i<20;i++){
        const x=w*rand(i+8);
        for(let k=0;k<13;k++){
          g.fillStyle=i%3?'#d6938430':'#a696ed30';
          g.fillRect(x+u*.006*sin(k*2+t*.45+i),h*(.88+.008*k),u*.018*rand(i+k),Math.max(.6,u*.001));
        }
      }
    }
    // Silver Tide. Near-side lunar texture derived from NASA's CGI Moon Kit, LROC color map (NASA/GSFC/Arizona State University), https://svs.gsfc.nasa.gov/4720/
    let moonCache;
    function silver(t){
      const x=w*.668,y=h*.334,r=u*.145,H=Math.round(h*.635),D=h-H;
      const clamp=v=>Math.min(1,Math.max(0,v));
      const smooth=v=>v*v*(3-2*v);
      const surface=(a,b)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return c;};
      if(!moonCache || moonCache.w!==w || moonCache.h!==h){
        const skyLayer=surface(w,H+2),q=skyLayer.getContext('2d');
        const randTable=new Float32Array(65536);
        for(let i=0;i<65536;i++)randTable[i]=rand(i+705);
        function noise(a,b){
          const i=Math.floor(a),j=Math.floor(b),k=i+7919*j,p=smooth(a-i),l=smooth(b-j);
          return (randTable[k&65535]*(1-p)+randTable[(k+1)&65535]*p)*(1-l)+(randTable[(k+7919)&65535]*(1-p)+randTable[(k+7920)&65535]*p)*l;
        }
        function fbm(a,b){
          let v=0,amp=.51;
          for(let k=0;k<8;k++){v+=amp*noise(a,b);amp*=.51;const n=a*1.66-b*1.17;b=b*1.66+a*1.17+13;a=n+12;}
          return v;
        }
        q.fillStyle=ramp(q.createLinearGradient(0,0,0,H),['#020407','#0a1018','#1a222e','#606876']);q.fillRect(0,0,w,H+2);
        for(let i=0;i<240;i++){
          q.fillStyle='rgba(221,237,255,'+(.04+.46*rand(i+240)**4)+')';
          q.fillRect(w*rand(i),H*rand(i+400),Math.max(.6,u*.001),Math.max(.6,u*.001));
        }
        const halo=q.createRadialGradient(x,y,r*.94,x,y,r*4.6);
        for(const [p,c] of [[0,'#f5faffca'],[.022,'#e2efff85'],[.09,'#d7e6ff57'],[.3,'#c3d6f029'],[.67,'#bed8ff08'],[1,'#ffffff00']])halo.addColorStop(p,c);
        q.fillStyle=halo;q.fillRect(0,0,w,H+2);
        const moon=atob('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMvJyc7OzcXb09LW0tTOx8XEycHHy9Pg2tjR1dsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAydndz8vLzczK0dDMztLOz87JysjK0c7M0dLMxsvN0MzN0M7X1NPTzM3Q0dDJxs/FAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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rpiRjqGQe31/eHt3gH2Be3x5eXx1c3Z0hnR1c3h2en51d3R5e393enZ3eX12dnR2c4V/en+Bi46Mh46ZnaaooZWom5KWn6iwjpSIioKAf4OHh4yQo46HkpGYoqOfqKmvsquhoq+rq6+up7C9ubXVxtbGvsvNzs3XvrGoo6mpoqCgnpiloqCemZ2fmZSSmpiZlZaVmZKTlI+JioqIhoWGhYKAgXR+eG+CiICIgIaFiIyOkpOlnKSanKOXop+UjIB7doaFgYF7e3RwbWpteHRyeISFfoKJjISIfqqmn6Gcm5uhpquwnrCWoq+MnpKTfnV1c3Z1cYSAc21xc3Z0c3VwdHFtb21+eoeDiYCDho+KenR0eXRyb3BydXd0dXKAcHdzdnNycnF4dnR6cXJ8eZZzcXd3dXVweY5+gIKfoJGnprC+u8fKtsC2rLnCtKirxbKagIiCmYO1noGCqKKQqqWvp6KvpbK6v6K4wsavsLaznKOeAAAAAAAAw7m6s83It522rpuEkaOXf36Ee3x5e355e3x7ent4dnmKbXNweHd1eoBzcHV7eH5+gHl4dIB+e3R2d4d9eYOtlpuPi4qWqa6ropytoJSXoKKgkIiRi4h/gYKNjpWbzp2KlKSlp6Wqp6eprrSnpKutsrGqqqqttrrQzNnEw8vTw8nJv7ito6Ghm5mamZagnZuhmZqXlpubpaKZlpiVl5KRk42Ih4eGhYSGgoB9gXWBfXyFjoOKiYqHjY2LlJidmLGdnZqbnZWbkoeBd4OGgoN8e3NxcnFsdnV0eH6EgoGHiYh/cp2lnqKhmpeko6mmh4aWcqqWn4WMjHp0e3pxcnl0cmtuc3N0cnJxc3FwbHt8dYOBhnuDho6EeHZwdnNycXBzd3l1d3J8cXNzdHVzcnR4dnZ8dnp6eH+WfHF5d4h2epd7ipyvmpKmpbK9xMe4u8Kyu8PExbu8sK6qf4SIj4G3o6KUnaW5kqy+q7Cturmu74q1u86xs72zos6jAAAAAAAAwsq4xs29sbSkmrOan6Kmhn2Aen57fH18dHV/fn11fnhycXV1d3d3eXp2eXR/eXmCeHl3dXV8eIZ8foJ3fImFg5KTnJCWqrGzrqi5p6OrmJ+lsJ+GiZaMhpGHjY2Wp6WZiZ+TqaumqKmnraWgm62qsa6wqLK+27vP58fQzs/V0dHX0r2hnZ+doKWmpaCbpKKkpJygnqCam5aSnKWknJWRjYuIiIaCgYGIeoOCe3t1fJ2HlI2QmpGUkJ6Ym5yZlJmgm56SmJeSmZKNeXyIgoN+gX54dnNte3F7gYCNj4qNiYeNfY61pKOen6Skp6yHiXWvqJWxi4mNgZN7fYBydnBtdXdwcm90cXBxbnZyd4F4b3V4e4iBd3l5dnxxc254co1xenJ5eHVwcnp6dnSDcnd3c3V5jKt3eXp3enl3gZq3jpKQoKKzi5KctcKot8nCwbyzrabHq8Slq8a1tJ+yopuoora0m7GdpcbSm7GxurawtJOes7SmqLiyprKXAAAAAAAAv6TOv7jEwKSjwK6cr6J9fX95eHh9fX94fnpygHt8d3Vzc3d+fHx6end0fHODdntyeHl2g3d7dnx4f4eMi4aLhoeinKKjqK65qaiwsamPl5ymn5iPhYaGj7aIgpGTkpiPhKSJl5agmpqnq7CrrLCpq6qrsrm9zc/Kys7R2MzJxsLKvMK0sqqkpqOnp5+XnJ6toJ+opqKgnZiblpaVlJKMhoqLhIGBhIGEiIuKhIJ9hIOTiIyTk5mZlZuZppqXn66knZ2YlZGblZCUjnp7eYR9goeAfX17h3R0hYaLiYmQjYuYhIabr62upKGwr52WiouImpqamZGXgHyNfnBybW5wcXF2cmx4cG5xbnN2bXRxbnZ+dXR5eXl8dnlxdXZ0cnl7dX14dnV0cXp7fnpzc3d4eHlzjKJ/enh6enl0fo++nZGRopmfppWMqLPAtbbDsLvBt66jtqifmaqwwMKHwsKqn7K5yrK7p5+Yu5+jqaakt7WLuq+5r7y1pLKVAAAAAAC+vr3KvLrHvLK3tKOmhZuCi399enh/hn56eHZ5f399fYt1fYiAend6e3hygHh2gXx7eHt5cXdzhHx9g4iEj5WXno6LoqadoamtpKWkq6qlnqmsnp+LjI+Mi5yUhoqRjJGFj56Qf4WVlKKnoqimop6rraW0qbSvrrPTx8fHzM7ItsO2t6akpaytqaignp+jlZ2fp6ajqKWkl5WQjZKRjZiUioiFgYKCfo+QjZaHg4GAgYeLm52Vn5qTn8vnm6Kfma2enp+dn5qWl5WTkI6EgZWOj4eJgoCBfoqJfoKMj5GOj5WusMGsuK+lpZyuqaKjn5qbmZmWnJiJhXx2d3ZscW9vcm5wcW51cHV3dXZ8cnRycHF3dXd4dXh9dndzcnl0dnh6fnV4dHd5cXl0d3NxcXFzcXl7ent/fHp/e4GGhI+lo5CUlZ6ZnpqurLGxsre7uba/vLfBq7a4tLK7nLe+rqGeo8Wfq6emtKi3lLesn6eIt5uQvdeyrbmtq6SRqgAAAAC2vb7JubrDwb7BtLKknJp8koB7e3qXfnx5eXl9fX99d356e4B+enV6fXl6ind+fXd8fXt3dnpxenV4hnyFkIyfm5iToK6hnqCooKynsKqtqaiyrKCVjZCPj4GSjJGOiI6KhKGfhY2goKifnqamqqevsKqyrba0tLjGy7vDwsjBvcatsKahqqKeoaqopKWilZ6dnaOmoqGhnJiXj5SWlI2OjYuMhoaEfI+NipCTj4yLh4WNma6gm5eTmb7VlaOkl6edoqeZl5qVk5uYkI6OiJWUipCUhoiEgIaHjYuPio+Nko2apayvua6wo56ssZqko6CrmZeVnJeLgX+EdnJtb3Fxcm9tcnBybXV4e3yAeXdzcnF2dXZ2dXx5dHZ0cnp0d3dzmHp5dXh5d3l2eHFyc3NycHl8doGBgHl2eIqEcZHAp5+Wm6GZmJavlaKoucLTv8DBtM20r8DOq6u0qqmmpaTClqmqy6Og2qi1mLWap6KGp4m7mNK5sLOrqq6SmAAAAACvubrI2cDHxbOrsaizu5ONgpZ7en2AfYCBfnt8fIV8d3B1eXyEf3h5d4V4fHh7eYV3e3t4dnVxfnN2fYyGgZCLi5mgpaGmpp7F1LGur6+rrKqrqJaJiZCMhI6FlIOHl5+XlqGho6KbmJqXn6isr66rqqauraSkr6ylsr2+urq/yrSYopynlaamq5uanKGhqp2ZmZOVoZ2hpJ+emp+Ti5OKk5GDen2BgH+Np5WPjpCZlpKdmJqmqJeinKKYpp2boaSlrrqllo+UlpyWkIiJkY+RqpCFjI6IjYqOkI+Rj5CRm46MsKaktaiepKOjqqicoaComJeSmZF/hnx+cHVwcHF1cXNwc3N0cXt4eHh7en2BdW9vb3F1dnp8bnp3c3p3dXd2eXZ3dnh8cnRyd3RzcnByd3x1e3KCdoSGfqKPdIacsaGPkY+RlpuSjJOLlafMtrCtw7PNtLmxvaqvs7eWsLesqLK0ocKHpa+Xqq2oqZmCgZ7Bk5SrsK3CoaihnwAAAAC8vNXR5cO5rr2+t8O2r5iQhpt5gH96f4GDfXp/hJZ/hHZ5fX+UgHt+eHt5fHl5g3t8eXJ0dXZ3dXN7h4yEhoKIiZCYnqyooLDBv7Gpoqyjpqesp5qXk5GFkIyPkpaSlZGUipSRhY2Yl5OgqaCToaOnsqebo5+ssKilqam4tL26urefnJWUmqeenp6XnZiZk5CNjJSZm5ydnqKWkJaanImJg39udHx6do2Ge4aLio2FjZCUmJajoJ6bmJmYl5ycoKerrrWYpZuympWajpWTk6Sam6GPjpSamJSIi5iMh4OPkI2QnKW7rKmuqKmnrbCyn6OllpiclpqBeXx7d3JxdHR1dnVvb3FydHZ1fXl/g32Je3JvcnNzdHd7dnV2dnd0enl4d3h3dnV2e3V2d3Vxc3Z5enp1fX6Bf3x4e3h2eaykr6WNjoqJkIaOi46UlZajq7m3rbjAt7Onq6e0qrW5srqhraqwqbOjkrW7sbqxp5Z5hq/Lhoa9xbOyn6+yhQAAAAC1vc3E38m/t7zHv7WlmZWMh5J5fnt7fISCfoOBho56gHl1d4OSgn6Cent4e3h6fXZ4c3JydX18d3aEh5CFiYGFiJuZnq2ombS2wL+wrbClpbGnoJ+SlZuQlIyPlIuLjo+PiouLhI2ZkZCbop2SmZ2nrqCZpZ6io6Kgp6iypaytpKaknZeSoKOinJ6Zl42Oj42KhYmaoJ2amJ6ZmZKYl5KBdnd4gH59dIGAgoSNjIJ/h42TnpmhnqGcl56cl52bpKudqrmsm5Ksm5mek5aWmqGblZ6MhZaXkZCRjqGQiIiMkIqMlqGxraeqpqemq66xp6qrn6GclZSKdnR7e3ZwdHV3d3dzcnN0dnl2fICAgYOGfXdxdXNydXt6dnV2dndzfHZ2dXV0enN1endzc3Zydnl7eXh3fHl+enZ7hZ+Ol6imn6CMl5CJjI+IiY2Pk5aXn6G3sbS6u6qpsquptbeqsa2zuqPGu6WUfrO3oaTFpIWUfpy4ma28w6iwprO7iAAAAAC0utXM0M6vxLiwrqebp4+Uhod5eYZ5dn2AgKOns52EenR2eICAfXuAf31/fHh4e3h2d3R3en58doCDfoeKjZicoZampqaqtZnFu6+xra2zrrOtpZCgopKRj5B+gISEg5GbhoOAiYuPjIyWlZecn6iapqGgpJ2kkqGeoaWZmpuenZadn56do6CfmpiXmZWMiYWGh4aMkpeWlJqYl42SlpGLhYmQgnRwf32Ad4GLh4qTkpaVoJufpqKdnJOZnJegn6ahwJzHk6emoZuYl56blqmjoJSUlpaWmpCKoJWgmZmakpWdnZ2sq6appaanq761saqwmpiYlpGGkIl2fnd2dHR4dXZ5eHd3en12e4aBfoqCf391dH9ydHlwdXN1d3t2eXN1dnV0fHh5eXp+coZ3enl9eHR1d4B5eIBzjoeSqJqCjJ6Vm6KaioiJhoqMkJaTnZa7sbKusLSwsLTFpaOqqrGznqa6pJ+OkX58vLixyYF0jZeqsLK1wrqwtbCihQAAAADFysnLzM6ptLGqrbCpp42HiIh/e3t/foF3nJWmgIOCgnqNj3h+f4WHiYSCgIWAh4KBeHt6foOGfYGTk5COlZyWnp6jqaipqq6wrbWqusC2sKinqKCfmIaGgImLlI2MiYqGgYmRkpaLiZSYk5mmopytrq2iq6iVjJihnqWWmpeimJqglZqYmaCfoJ+YlZOQk4+LjY6Tmp6ajpKcoqWVhpGDfYV9iIB5enh2end5io2OmJSUn6qoqqGhqqWioqKhoaW8qMKqq6qdpamtsaajoKWdnZaTl5CRpKqumZymnZignZebnaGcqbWhpKWnqrHPuae0l5qeo5WSlIxvc3h5d3V6dXh3enp4eH13eX59gIWBfYB9dnVwcXZwc3J2ent4gXlzd3d3c3d1gHp3cXF0enh7dnJyc3hxc3Z0jYmTkH58kY+XkJSVjo2MiYeLjZKOkdelrqmvsMq2ubzAr6afuqOqoqqypqSrrIJ6sqqwpHuFjoCTiaWkubims7+xqwAAAK23x9DQx9Hop7u3obS2poqQiJ55gn58fYKEf6t/goZ6fHWLemx3fn99fXR8dX+Aiop9e4F9fIyGi42CjKGfkJGblJigrKOoqKutsrO4tcO1t6+kp5WpoZuTioKIgn2Pi4iCjI6pramck5OTmqCbprCvr7Gjrqudnp2kqp2hl5mWo5qVjZScmqOfmJKHkZyDhouRjpKalpmVlpaRkYqKb3yDenRubXVzeH2GfH10g4WVk5iao6apzb21qaWol5+zrbqtrJ2wnZ+lqZqonqOwqKOfjpiakqCemJmcmqeinJ2kn6SepqWqr7itndGpwaapo6OblZqXmpaSjIl0d3p0fHh4e3h9gXl7gHx7fH18eoZ/dnl3d2lzd3N1b3R/fIF6g3J2d3V3eoB0gHR6d3Bzg3l0enZ0fXN3e3Z3iZqGk4F6ipGOjY6dlZaRiY2WjJOSjZuWr6C4rrKruru6rqygna2iqd2zraiyspB9kaiqioCBeaN/kquOn7S3wL2kqa4AAL631dbOwcXmsrq0lbXBrIiQjIOGd3h6gYB+eZd+g4F8cnZ8j3t+fX5+f3V0dX2ChoV/f3t3fYeBgnuBhI6UioqTkZ+bqKqtoqyptrG2t7K4qrOnqZ+cnI6KhoKCgZmTnZiJi5entaWSlpqgqp2jpqmnsLKopZ2koKahnJydm5qTnZaWiJegnJebnJOMj5eUkY6NkZKVlpmajY+QkY9/c3x9c21pb3hxdXGBfn2FhoqOjZWepqmhwtGyramqnaKjqqagq7WbnqmvpZylpqSqoaKdkJySlp6XlJd7maWfn6KonaCbpp6wr7ywqLeurb6kpaydl5KHnpiSkY53dnt3end3eHuAgX1/fHx9f32AfoV3c3d2eG9zd3FucHR/gX9/gYF9f3t5eX50eXZ4dG91eXd6c3R0gHd3eHl7p56Ej3uDiYuTkouQk5afmY+NnZKOjpeVtKyzo66nqaqztabDsraoqLbHq6u3sbCQsaOfgH+DepyIibefl9+5v7vVq5gAAMnHxNPSxMS9vamhpLa/rJyMh4qIh3p8eICBgXp/fYB+f3+OdYF4fXuAenx9g4B4fICIe3V+e39/goOHfYSKgoKHjIyXpaSgpKqhrKuurquprKCZhZaYmp2krJmWqKetqqSTlJap0KyeoZ+hqKWwrK+mrqenlpuYo6iroqOTopmSlpWXpZ2UmpaZiY6JeniLmJCak5aUhYuNkY6TkIuCcnR1cm9ubm9wend1dYB/jIiQmJCyvKisyKerqaeZnZ2ipqWopp62oa+ZoqWmpqesqKSdqqaQmpSWk4GClqado6Omp6qmq6OuvLPIqaitvsSipaeiqbSaj5KNkYmBfHl3en1+e4CQlY2Ae32BgX+Fh4eBdHZ1ent2b3R7eXd3c3l6g3h1dnZ2end2fG9zdXaOe3h1gX18end6e3uIkol2hoWEhYmRj4+OkJOnop6clIqQlJGanLWvtK2xsbfcosOzwq/JtqeitbrAxbGpqrKBfoWqfJ6Fj5rSm7rNvr29oKAAAMa41dK+tr/Eta2stLGxrqSXmol/goJ9iHeDdn6Be313fHyBfHmHfnx/g3qIeHx3e3h5g4N5hH9+gYF4gIWEg42IjI6QlqOhnaato6+tqLannaCakZOTkpSQjJWTmpiOk6Cqoq+ip6CTlpqXn6Gkn6CgpKCYlZWYnZ6mnpemqJCYmZeTj5ealZCMkoSFd359mo2GkouUm4aKjIyTkoWFc3B0c2xsbHJscX9/fICAiomDkJSjqKOopruxrp6spKSfo6ewrKmcoJihop+so7q4t6KftZ+fnJual5mkrKChqqiqsKqnrbKmqrriqKSks6mrpaujn5qbmpKSkomMjn5zdH9+fH+MiJCAeICBfYCEgHh3c3l7en92cnRtbXJ1c3R4hIOFgoB+dXp3fHZ1dXaTfX+Hh4CCfn19fn6NgoJ/fYGBhYyLkY+as46dqqCsloaIiY2Qj6Cpq7G4taWktqqzmbCysrS/qqutsbCfnqKPd3uhhoysgI+8oqnDubq4waIAAL/AyMSxtb+5vMyvtsaxtqqgnZCDg35/j31/eoB+e314b3yDe4CAf3x9hXh+gH97f3t5jHp9hnp6gH98fYKBjo+JjJCQpZmilqWvn6ystq6xoJ+Vj42LjoOPiouSkZWLmZ+np6qgpJyWlqeboaianpqkoZ2WlpeZoKKfnJiqqZablZiSipKYk5OFkoGHanRvh459hISGmo6Oi4yOl5CFcmprbGZqaHRucHt7fYJ+homIjoqUpZ6pra6qqZulnaCfqKmrpqmUmZinqaGrq7y6tqWmrKOen5qWk5y9p6KpsKqsrbGvrLGyrbq6qaanrqaspaeipZuek5SVk5GIiHx4dYF+fH+FkYuBfH6BfX+EgXt4dHl+e4F4bXJyb3d0dXZ6gYSBfHx5dHp4eXR0e3qRgH+Gh4iIhYB9fXeEeHl6iXmCgZKQkZKhtaiJnai8oIqUko+RjZaen7O7rcGyuaioqaq5tLDDrbiyvaqiraaaenipgqyvgZizs6q7vsnDw7gAALPEzdXAqbKusrK7ssLIuLislIySen2Jhnx0cXyBgH94e3V9fX+CgXx7eIB3f3Z8d3Z3jnh+eIKAeoF3f36XipiSipV4jJaOoKWZpK+lsamfmaKKjI+Kk4KYm4yPiYqQlp+OnqGXm6KclpaqkJukoKewp5mVoZympp+TnJqjoqWRlZqMh5aplZaQgH13i3NzeYl/k31/f4+Lh5eTkJGHb3FgdHNtbGl4fol6c32Pi42fioyZnKKtqaScsKKompWPmq+voaOYhJW1qbCtuby8tLe1o7Cin52Vpqi7sqyyrrGnrLyvtLewtKeymqGtr66uq6qenJOkopOThZaAd3t8gICAgH2Jf35+foKAeX97eXR0c3x6en94cnZ4enR0gHd3f3x8eHNxfnx0eH98d3x/gneVjIuAfX5+e4h6k4J7hYOEi42mmpilnamnmJetnISQjZSdhpablaK1ub2kucOrs6+dsq620KmnqqrErZG+faWxn3mhm6G2qK+5u+a/sKcAAMDOzNS+28G+tdC6vrattbKumJuNiYJ9gH92dXl9g315enh7fX5+f317o32CfHt5eX9/gH1/d315fYSCg3p4i4uLkJGPlpShoJqTkp6qoaycp5yQjI2KlIuPko+PlpKSjqaYmJyZlaasp6anqKmho62roqGcrKmkpaCRmJidlpSPmp+Ii5WYn6KhoIR0f4V4bG6DhYiGgYKOjYyYkImDfG90bWluZXNobIGEhn2Hh4eFjpKYnqCZoKmimZmmppWWmp2vqZWPnZyYm6SpvLC4wLuzvKqiqqO2v5+qvLi6srasqryzubSztrS5p66zr6anpqqipp+en5uein6EiHx8gX+BfoGEgoF9gn18e3x5d3Z1cXR9fn54dHFxbnZ2e3d/fnd2d3OOgXqDjnd9coiAfYGEhIaAiYR6f4B9hn6Dh4GGho2kn5uWk7aoo5yxm4uLi499iIR/e5mtuaiqsLSvqrisv7WjoLHKtriyl66eepqfoYaylqW6u7evxt7Ir6MAALfD2tG9sMHBsNGpuLCxtKumnZuLjICMfH50dX95eoB4eXp6fH1+f36BlYF+en16fXqBhXx6dHt+gId8dnShfIuLgZKNlY2frp2bkKWwpaWlkJqQhoiLmpCLkZGNmJuSjpqUoaCYmKOsnZ+noqCnqra4qaSgqKOho5eKmJeal5WLlKKWmJiLkKSek4V5dXx7dJCCin6AgH+OkZSalY+CgWtyampubHlvhnaJhYSHiY2JlY+SmZ2YobGrlaWlpZ+ZoKGxrJSSnKGcmKS3v7nJwr+4t66qt6uttKanvLbBsrK1pMrDt7S0tbC2sLOyqKanpqynnaielZOblIWQi3x8fXuEeYGAgX9/hnt5fHl4d3d2cHV6fYF8dnJxdXZ2fnx4d314d3GJhnt4fX14eIx/jYF6iYWEiIJ9gX2FhXuBgoGDg42dnZCOmJ6opZ6ql5WNi5KFhoR+e3qmtKqssbOksL3Ao6uqtruVtLW6rKSfeZWrooWym6XBtrSuucW6qKEAAMGxybq0tMC2xbqyzsOzrLWmpJmUiICBgX5xc3N4dnZ4eHt7enp6fn6IfXiEgXx6eoR9h4CAeHqCgX15enNuiKGVjJGXhISTmJmNkbPOsLmonoiJiYyDjIqViYyWmZSTj5CYn5KfmZynoaGloJ6orKzCraOloK2hpJ+dnJiYn56Lmp6VmZ2MiJSPnYyBfX97i32MfZODiIeJi5uOhYiIhHVxZmZqdox0hIOBg4iTiYeJk4uOlZ6pmKOjrqSknJ2gm6mvraalpaeoqay9v77Gvru4trm2raq0t7+2rbe6xLq7ycS8y7+0tK6lqK2vpaeppaejn6eZnZ6ysY+PjIOGfpGRh3xzfHuCh312fnV5eHh4cnV/fn1/enp0b4V2e4F8eXp4e3iTfYaAhn10mY+CeW96hHyJf36Bhn+HhXuCgYmAh46TlpqcoJ6ws7Wkl42KgoqKhISDeXWZo6ylsKeuo6WvvKafsLqQzKShzp2rgoC1lJ2FuMLCqLmyu8G0rq4AALTMzMO+tNilwLmrzsCwv76Wm5uVlYF1eIN0dXB3c3V1ent6d3h2fn1+fnZ7eHd7goO0gXh/f3h2foB4enh4mn+OjI2ZlpSChYyRi5yzs6GQlYiPjYGDkJWLjpCKncSIj5KSkY2Sl5mWlZ6bmZ6bp529npeSo72hn5SYnpyVk42PoZiPmJaWj4mGhoeHiXOEfoeMhnyBgYCJjI+TiYN+gXuCa3N3enR9dX+KhY+AlJOOiYmRkZmXlaKbpLOrtK2hoq+xsq6nn6Gjo7O3x7W2tbarqauorZy0rcy8s8W7yLXLvMbCzKyptL+xqq+9ubisoZ6YmaWZmJajko6OiYODf4CVenx/fn9+fIJ2gHp7enl5dXV6fIKEe31yeXR4gnqDd4p+fnt6jIh/d397g5F2oH56iIKFgYeFfoSRjIiEhX6FjpGSk6OOlJSfmJ2ZjZOJhYuHhX6EgX5+i6myn7O6sLq9xqa8npaQtae7l6uwln2Zo5yKx7ywxLqhrbLAqsIAuLfazMGVw7/HurO2usS/vq6nsZmJioqIcHpubXJ6d3V3dIV4f3d5eX58f3x5fnt9gpuHhYBzfXh4e3l7eH54eX6Om5ieio14i42FjpWroaCMkJCCiYmIkJKQkZOYoY6NjomEjpKSko6Pm5CVlJ6eqqaxnJyXoKyppKWur6CPmo2RoaCMlJqTkYaHgIFyiIeEjoqJi4eKiZiPkY2JlI2Be4SBdXJ9eXl5doWAho2Xf4GHioeGk6Wel6KclJmnnaGmmaas1NWopaCnpK2/xsmxtK2qsKahpqmjsbK4xLS6xsPOxb/Awba4qbO+zLqivKWho9bPj5yVoJuPjYqGiYGFhHl+fXV3f4B7fXx5e3t5e355enh5eYKFfHx7dnV+c3V1dYR/f4F9fH91fH6BiYWVoHaAgo54gXx0f4OEgq2IhoWNko2Oj5GZhoyPkpKXkoqDgoiFgoJ5fn56lJuolZ2uuqmup6qtr7Gfu6a2qbqYpI6BmqCqwbDCtM6ytam/r8W6vbrHw7iovM60tbG8t8O+srK1nZePiYeObXpubHWAeXV2cod5gXd2eX50gnx5fHl4g5KKhXpxgnV9ent6eXx8gH6AlZCbjIx4ioaJkoqjpKaMg5N/gYqKipSOipWcoZKKiImIjoqOj4mVmIqVlJqcqZ+sjpycnKSppaamrqGcno2LmaOQk5abj4OGg311kI6SlJCQk5CXkZ6Nk42PmJSLgYB/eG6GgHl5eXKIfYCRe3yCioaEkJ6XmJWMkZmdkqCYlKWkvLypr7GqqaW5ura6qbGvraqmpKCosLS0u7m8xcvF2bq+z8PAsrnQxamgp6qin726mpiTpqeIjo2NhYl6hX1+eHZyeX56e3p3eHp5fXx8fHt9d4GEfoB9d3R6dHp1epaAfIB6eH57fnaBhYqQkHuFgoh8f3tzeYCFf6+Ck4mMkJmLpZOYgoqFk5OOj4SXg4uFgYB6fXyAg42ilZqou7Kyq8KfsKe1rJGjjKigm6d/paK3zLKsosm+rrHDnKiDu7O6w7yxt8Gvtq6+wMW5vLWwiJiQjX+Iinlxc3R3dnh2e3d2e3l2eH55eXd7fIGDiod9enp8dXt8eH1+e3p5d3uQm5mNpJB9g4GUj4ybn6eMh4KNgYaDjZOklZeZiouJipKNhYmMiI6ai46YlJmlo6CqjZaepqWXqq+lpKmpnpWSmJ2dmKGflpJ2gIR+i4SPipuTkJSTkJOgh4uNjJSQkYyHjIp0e4B7eIp5kZF3ent3i42FiY2Vn5OGm4udkp+hnKiwsKKipKivpKmxsLK2t6qqqcK7rKqys7C5v7O6v8jHxczTv8W8ubi7uKmooJyjpauhl5memqaZhpCPlZuWgYV/e4SBd31+fHR0cnl1fnh6eHp4doCDfn96dHl6e3h3fHJ7hnt9d358eHyJgYeKh4aGg4KId3Z+gYOFgol/hIyNiJuOnIyUiIqGmJyJj4iEhYF+gHp9gnuBeX2NkaC0rbalraKnp6asrr7DxK+eg76xqZqxlqXDrrqu0ZPIxqqExLC5tYq6wMjAuri1wsLCua3FiIqRlIh+oXpxc3Ryd3R3cXp1fnl1eXx/h4aBf3l9f3t/eXdzdHh8fXp4d3t6enaUn6CHm4uHgomKj4udspiagIGEg4mJlpinkJCNkJuVkZSMhISEjY2Lk46Om6aapJuVnZuUnaGfp6agrKOrmZ2XlZCZmKKalYyOgY19iIqSio+OiYGOlZWVhYOIiJGLgYyKho58enuBgYOCgYqHfHx7fYV+jZKSk5CEkZ2cmqOSpaGWl5menKWtpqyqsrC5r62ytqmsva+jqbO8vcDCwcbHzs7Cxb/EyLzDtq6rsrasoqOdp6WVmLDTy46HiY6hg3h6enR2cnqAfXZ7d351e4F9fIB9dnqDe3p6en52fH5/d4WKgJl/hZeGgIF/iIV3iYiCf4l8f3t1dHaFhYGJiYuNlZmTn56ZhYaOkJSDhYSAhYJ/fXt4fn57enaFg5OtnLCWqqSdsLGfj5OpuKCnm5uusKC9ia+3laG2vpq+pqqRvLi6xZ27wMrZusC+uLXAua+6loGDkYt/lX90dHR2cnd3dHR4d3d1enp6f3h7dnx9eH+AfHh1dnh9f3t1eXl7enGPnqGDm4eMhIyKjZO5pJmEjIWAg4mGj6ilh42KkZuSjZOQg4KPiZCKmZGRmZugoaGYoaGPlJubqqehrKall6CXko+VnZ6hmY2JhY2Ag32Nk5GLhIKKj5WGiYGChoyElIeRf396fIaHhImJhYqKfYGFdX9+kIyUmpGGlpeln5CNk5qTkJqVp6qkra+mqq29r6utv6ysurejqbC9w8e8y8nSzMjIyMjJxcHBybu2ubKrnpuhpZ2WlbTw25+HgpCSjYZ+gHR6cHiAfXR6dn1yeoV/gIKEdXeDeXp9eHtygHuGiIiLjaCCjZSKiYOGiHp5jHqChIV3fXRzeHl5iIaHh4eHopSik5WdhYeUj42CgIB/hX5+fHx1en15dnl7eHmkoaGWo5qup7OnkaKztJygvIuikK62l7nWl6OyuJyssKi3ure3usDExLy9tL2+vb/ItLi4mJKCjIqAhYJ3cnt3d3d4dnR1dnV1eIGAgHx+fXqBen1+eXp2enZ6end2dXp5dniZlYqDjJCPfIKHl6eys5GHiYGDg4OLjY6Kl5aYlIiLkomLiYiHkIybiYqnoKKdlqWhk5qRkJSXrq6trKusnaCPko6UjZSZoY+QgYyRfHqDiY6QiImPjIWNjYiAfImEh4aDjX5+e4SLfoaZgHyEgYiGe4h9epSOoY6NhZmVkI+NnZqRkZeen6GsrLStq6yxr7GusqutuLa1t7e2w8e9xsrFyMjIx87Dxb6/x7CzrrGpp6qfoJehmbrU2JiYkpeWj4Z9fHl7d3SAe3h0dX56eYSEgoCCfHh9eXN9fnZ6gouPkIiGeniFf4KMkIN9e36Fenx4gIN4hX+AfHuCi4iIlJ6Sl5avp6OEio6UkYyAf4F9f4yAfXt5d317dYB4eoOEmaKFgqeToaWkn5We2aOcl5CpnaavirenjZWurqqupoWps7atrqq/xce4vrrEx8K6u6a5rJGMfICKgXl8eXJxcHR1dHd4dHZ0dnuBf4R/fXt9e318f3p5end5eXp8e3d2d3KMhIORl5WThoCFma2xg42HhYSHjI2YkIWPjZOTmoyNj5mLiYeMkZWQoJuTmpihq66flJuXk5aVrrenpKCloaKWkJ6Vkp+SlJqLhYGDinl8hI2SjISHhJ2RtZGKeKCAfH+Th354fIqcnYmMkIeFf4GEgHx4l4qmloeSj42SkJGQl5acmJ6aoaSrqbSxr7C5sa6su7O5sba7tbGutr3Kycnbwcjeyc3Jx8XAsbWxsKmrnbyapKOumamuqaeVkJmVmZyFfn53enSBfnp7e318gIqJioWDenx9dXd8eH90f4WSj5OAh3p7inSuhYeFe4d+eH6Ag35+e3h8fHp/iH19ipePkK63np2OfI6MkY2ChIZ/fnp6fX18c3R7eYOPf3t6f4J2gIV9o5i9o4af4ZWEjpaahauwq5+HqZOruafhspWMsbmox7DHzMS6wLu7vr7Ew6m9qJKOfYeHgIJ7d3Fzc3d1dXl6c3V2eXZ+f4V9gHp7fX57fXd6e3h5eHx+fXZ1eXmJiIiVmZSRlICKhpeOhH6Ah4WJjZOQj4uUhomOkpGKk4aEi4iMkJeMqpOTmpugoaeZkpqblp2VrrGnqaSloaGVlayYmpeak6aOiYSChXh7hX6GioaFi6iavpeLgaGEfIuDiYB/g4CYoYeUiYF+jYmDgY+KjZqehIeMlI2QjI+Tl5eblZKZmZ6qq7Wxr7K6sLOwqbrBs7m4srCzt8fOyM3vvbfdw9LMwr/Avb+1v7W2nrahpJ+xnqWfp6OgjJOYlI2Pj4eAenaDfXt8f35+goiJhYN+dXZ+d3p8gHd+hXyQj46Cf396iZGsnoSFeoaIgIR9g3x+dXR6fH2EhoSCgJaNoqitpJSMgIOKkIqGhomCfYF4fIF7c3R8eXN3fnp5i4R/fXyDo4OimaCh0piDi6GyhMCztKOfmZqluKrzpI+Awbm3sLu90MjDv7y7sLjCuqO3noyKgYl8gn9ycnl4fnh4eXl4dHh1eXZ+g36AfXp7gnp6dXd/fnp4eXp7fnVzd4GDhIuRhI6KkayQhYyHepuikIOKiIuAjI6IhYOEl5KNip6djZGYkI+Wjo6djZeUm5qZlJykoK2fq6mwmZyhnai0uKayqpSdloyalYl/ipOFgn2Bhol/fYeZh4+HgoOFg4OBjYh/hZGXhYaLpJ6aiYh/hI6TlZOSioyJkYyQi4uSlpaUl5GUnaKjq7i2sbOzs8HNr7S0t+zDwrHCw7vDv7/Hz8LYv7q7yr+9srzBr668v6mqrKSon6WirbqhjZqamJCQlpOGfnt9fXh4gnx/h4GJgIZ8f318e3t4eIB2d4GBin+Eh4KDerycv56amJ2mhYyCfnl9eHt7f4V8lH2Fg6OEj5CXhpeBf4CMj4qHhoeIgYR9gIB8d35+dHhzhHdxgIl4ioSEg4ihl4iltI9/gZSag7SvzK2pgpKgn6yuu4R+v7u8wLK68MS2s7CwzLrDtLOaopB/fYOCeH13cXlxd3Z6inZ2d3d0eXuAf3qBfXh8fnt8dHd5eX18fn94f3d1cn16gY6QfXWGgZSOpYuWhoWXk5KKho+GgYmDioWHl5WVmJ2jkJOYmpGcj4iXjY2Vnp6Qko2Zn56hqq+lkZKapq+yu7C5oaCaoZWilo59j4mFgYd+i4SShYmMiomGjH+Ag36FhIeUh4WEhoGQn5WXjYuCfJibmI2ZhH6Gi4eOjo6PmraRmKKYnqidqq2ytbW9tqystbKwxcnCvLy6vrjKtrjE2c/Gy9HVwMnFw7i9r7zAtZ+jqKepqqOgtqqrnp2Um5CLkpaJhHp4e3d7f3l7gICUiIZ+g355gn2Cf4GEhHp+fIB2gICAkaOwuLOxo7OdkImEfH2GgYaNhX93tH96p7KDjY6OjYZzeHuOh4+CiIaBgH96hH57f358eXJ3gHl3eIF6g4V8h6SckpCdrISOg47IkLG1pcmemZSgn7Knp5qKv7q2srHF+cezvK3Ct7fDtr2floV7gIWBhH16enR0dHh6fH50eHh4eIN+gXt8fHh7fHx8dnx6e4F4fYGDgXR3fHeEfpiDiH1+gHuPfoePhYaGkYqChZiOiIeIgoKEjJaZmpGmn4mBoZGZjJaJgpCTnp2Qlpmfm6SYr6SmkZSUl62lrfOom52fop6aj4mfipWHiYmDgYKPmIiKh4KRjIKAgI59k4uEj4mPhI6fjZqmj52aip2fnpSNh4mNiYmNi4yQlqmNm5iUl5yinaSusri3trG1srC9wsC+wby9yrzAw8rGxcTNxsjGxcqvuLS0vLmwrsKytq2gpKGir6qhl9SMko2XnYaDgH56eIB9e395fYSQiHuDfn+BfYGCeniCfnt9f3SHhoiGha6yrqunqKbdjomAgIKgiXyee3iPqZiLlZqNio+pjIB9c4OJhYuFg4N+fnyBf4aCg4Z/eXp6e3xyeHl6i5CLjZmOhpOmlI5+hoSGhLWkuqqqrqGtqrWiuJWWvby1ur6/18e9trG4urTCt7SXioV8foJ8g3t2eHR6dHl3eIJ7enh4dn99gH9/fHp7eH19eYB6en50doaCgHl5e3SDfpp8e4J8gXyFe36QnH6LjoqFiYuOkYqDh5GJiZOQjI+im5Kfm5OTlJiLh4yQnpeSjZmfmJudqaKklZWWnJ+npdS2nJmYnJ6akoOYjJKHkoqHfoeBm42LhoGJioyDhJKKmIN/hJeUi46gnZmknaKOgZ6gmpiPe4mMgoaJiY2UkaKZnpqPlZ2fpJi1q7O1t7nBu7nExb+/wsK8xL3BvMPR08nLxMvHusqwuLmxvrS3p76yurOjpqKtnJ+imrmEkYiakYuGfYB8d4eDfX96fIOKiXyCfn6EfoCBfHyDgHt+kXKChIeJiaezsLCqsbmfiZF7nZWggYeIhHqJi4mViYqOjnuXgYB8eIKBhYuJgoN+fnmGh4qGnYaDeXx6e4B3eXh9hoqRj5KXgIebho2AhoqDsbWmtbGvrqWjpcGlv46UudOouKy8wL23sLm5xrW+u66bhaSIhIN9f3V4eIJxd3l7ent9gX93ent6goN7en92gXh9f4J+hXx/c4B3eoR6eXN4eqSHhnmFf4SJjIOKh5CIg4mJh4iPiIV8hJCiiomKiYuShJKQlJOVlJOPiIyMmIyYjZuZn5erm6GcmZaWlJ2ns6enqZ6VmZuZkYZ5iICFiomQkn+Gf4aKiIiLjI6JhoF9l4eFioueoZ2Yl5qQoJqYkJekm5qTg4mHjIqKiImPkZOQmpKnsq6lrrKNua+9uLm9wsG6uLq4wcnAu7O6v8TRyMXPxr6+wrW6ub6zuri6vre8trauqaSmoq6tj5OIh4qPi4J/fYJ9fo2Lg3x9fH9/jIZ7f3yBf36Bfn2Efnx6iXx6fJOLmamvr6nGz6+4kZuZlKyJgZKziHuAfH+mhZ2yf4F+hn5/e3uHho2KhIR+gIKKdoKJjYGDeXh4enl7cXZ7f4GMj5Gek4aOg4mMhYCsp76onK2yrqyliLuurY+VtrbLsK+2w7+1sra5ua+ytrOwhJ2DiH99f4GEfXZ8fHiBe3l4e3Z2dIJ3f3qEfXp8enp3f3t4inx6d3Z9fX92dnJ+fIF6d3l9e4KEfYODg4iFjZCLhoKThoN8gInMkIGEiYmDhpGWkqGiqZijjoKYko2Pi5mOkpehp5mXmY6NjZWbnK6ooqGgnpqdl6yKiYuIjIyBiJOSi4SNjIaGjZGKjoiBjpqflpOan5mipJqRnpucopuclp6gh5KMi4mKh4mOkpKVk5iksrGpvLa1ybi9rq+txrW2sru6y7m3u8S9u77Iw8LKwby3t7C5qau0sdK6t7i6wr66sbGtpcGmpn+Kg6CTiYaEgIB9hoyFfoR6e4N6iYR8f32DdoGEenaRfY94eIp+h5Sgr8C+stKhrbufoqylq6edk5WwmJ6Sh4CjsZeegXqJgYR/lYB+jYuEg4J7foB6i3+Ir4F4dXZ2d3l9dnx7gYaFjo+clYyvmIiViIrEgZyykK2jtKmciLepnY5/vq63s6i7w7m0t7jBrLC7wayjjJCRgIV9h31+dnV7fX1/gXZ4eHh4cnR6enx/hHV6ent/e3l/enl6dnR+e313eXN1f397f3p3gIqIfoB9hYaHj4WGiYGJin+GfZGTjX6Fj3+BiYKPjpWplIqnjJWcjo+Nh5yKm6aXoKSjkZKMiZyXlqenmp2WsJmkl56giZGOiIyHiIuZjoeHlIiJkZuOkIaOkZ6JmaGppqWsnZeioqCemZ+dn5CPl4qOi5ONioSGi5SPlKGtqbegqa6xtrrFqa+zvLy8rMCzwrm0v726vL7HwMW9w8G3uq+urq6yvrjBt7e6tcSurq+vrcatopGInpmMl5aIkYiDhY2KfYWAe35/hXl9gnt9fXx8fn+TfIaEeoN+j4iUsdPHt8KeqruorqubwKSkpKGvrKaLkHukpp+ohX2Fg4CAjoV7jIiDioF9foGAhoaBk4B2d3pxd3p8eXl9g32Flp+ihJaymoyYiYS2f6W0l6Ons4qul66voo6Cxr+upbSywLXAs7vT07y7s6CNiIiJpn5+fn2AeXmAjHh6fXd1dnh2eH55fId2gnV4end7eXp4ent2e3Z4hXN2dHR4eX+Ee315d3qDfYKDf3+Df4OFhYCDkIWLfIOAeomJhIeHhYqSk4+lk5eYloyLgYSTl5WPoZeIrZyho5COlY2dnaign6OfoJuQmJWQj5eLko6EgoqMkIONlpiTk46FjoqIlJqLi52ms7imwrW3pKqkpaCalo2NkIaIh4WIgo2Gjp6lo5+mq66kz8W6rrW1tKyqvL20rriyu7/Dtr26t7jGxtHGwsG8v7avrrKvs7Gpsre6uba2s66msrmwo6qTpbKgu6aoqqCFioWHg4d7tXt6eIZ0gX+Ad3p6e4eTf3p5hYSHiYKdrfvzx7m6wbKxv7Oho6mks6axyaWNs4e0pJiZhoF8hIGFiIN5hoiLi4J9fX1+foGDgHp6enlzfodyfXqAjIODjJaUk5ySlo2WkY6ihrCogdivsJehuJyXn4l+yKmuqratwMq1uMXGurTKvaOKkoGI24J+hXyDen2Hgnl5eHNydXd3eXN9fIJ+eoF3fHt7d3d4e3h2dnN2fHl1dHB2e4aCe359f4GDfH6Bf4KCgoWBiX+LgImFe319ioWBh4yAg4WOlpGSkpSdiZqJiYKalpeclZCLoI+VrouQiIyelKOkoaafnJ6enZ+Yk4mJhouKiYeJiZaHiomIkY6Oi46Nk4yfoJqrqq2iuZy9n6Kcma2tp5iOjJCThYeHi5WWl6Odm6mqqKOrs7azub61t7KxubWrv7XCwbjIu729urWut7vDvLS9wLS3tri5t7m3t8DW6ruwrbOop6O6s7Wpp6m6r8WyrKiciImPmo+Bm4KAjoKAfJd3c4J9e4eEf316f4iSop2x3LzLxrTIqbK4w66up6ikn6imnqiLp62uqaKHg4SEj4OIhX5+gIOFipB3fX1/fIKCgXh8dnd4fX97en59iZKIjLWGi6Wrloy2kI6FiqKrn6astayxnqmxoX6Mxb+ypLy2uL+zuczKz7jRqah3iIqHsIWQg3+Ce359gHl5d3JydXd3eG96fYN+dH57fX97dnd5e3d4d3N3cXZ0c3B0fYWAfXt8fYKDfHt+gIKChYWBjYeKgoSBe36Bh4GCg357joeSk4aNlpyOkKCQj4eWi5ibi4uJlI+XlYeSg4uZlqKjm6Gal5WfnKCQmZaNiY6Lg4eEio+NiYaMj46IjZKRm5elrpinrrCju6asn6WlnKyppZ+ckpGRhYuSmZiVmaWem6WnpqSpsLixv8CwuK+ut7CrwrS/u7a9uMOyy8mvubvCuLS7vMC/vbC9vLTEvLXY07OvrrKstaqyu66vsq69rru/tKagjpSTrpWCfo19j4GDfqR2dYR/hIaEf3mCh4mnpqe5w6++urGxm7WrtLOxnqesopeXn6+eobG0q6SNhoGBiYaIgX+Ef36IiJF2e31/foeDgnd6dXeAgXyDfoB+hI6JiqWGjqu0lI6+mKqNoa6fpqqmqKekqayupIORtKyur7KzvLy/uM+8zriusJ2bk5OVj35zdniIgn92eHh2dXVzdXZ7dnV4dX9+eHmEfYB5d3p4enp6fXh4cG58bXdxe32IhoOAfoGAenh9fH2DgIGGlIuNjYmAfn6Ag4aHg5GZin+FhoODopSZj5iYko+FgJqTh4ONkIuRlJSKhImOjZmdmZ2dka2VlqGVjIWjnZaXrrSejJmEjoCPiJmXjJOSnZacl6edoZ+rqaSmma6goK6noaalqKeih4mTi42RraKip6Cfoqyos7OmxMjFrKu2vLG2vLa8vb60tdGys7awsK/NubO9t7vAv7m6s7rSvri5rrG3t7a0rbzDtbeuvKWwp7CrrZ6clJWhsq+ejp2xq4KFnY2AeoGBjYV/gYuGl4eYnqWks7u0sL6Jqa2vuLCvtr+bm6qUq6yXuqSjqoGGfYqCgoOFioaLgH2GjIR/gHx8f4B+gnN1eXaFeIKTfISDh4eCepqNjpaXmoGopqqkwriTopqsnqeqoaKzwoeGurGkrqutr5PAvb2/ubqztaKXlp6YhX9+e3x8fXx7eXt4c3J2dnt3eHh2dHt6fHt4eXt6dnh9eIB5eXh5iHBzbnN7fIGBfX6Bf3p7e3l+e32DhISDhIaOjYmChYKDeaafe5affYOFh4eLeo2Lk5mMlJiSgoyNgoCQh4uMkIeGgYmMjpOTqJublJqXk5uRlZGPsaiUjZaWjJCQm4+CjYiJl5SZnpy6sZaVm5ihoqCmp6Cqo6alrb21sKSikZqUkZefoKabnKKgpKeqqrCkurizvLG9sbe7urq8t7q/ubK2vbizs6+ztrqzsrm5trS4t7S/w76zvrmys6y5vLS9s7S0t62xvKmnr7yvpaaor6qioqixp4mAkoaWgnyCiIqBgn2GiI24lquvq7eusqyfqaq0qLKmpK2yxZqfo6Sbraqqm4GFf4WCg4aMg4aCf316kI2Cfn98e359fn56e4B7gIJ+gIGFiIKDiIqEj5yamYqvhrqmoqOtnKqnl6inorygqJCPzayqqqitnYetu7XDwrurprajlZ2Qg46Ognl6e357eHl+d3d3dnx4eXp6e3uAe3p+doB4dHZ1gIZ7c3lzaH90c3d7gIGDgoR9fn18fXh9f319foWDhI6LiIaQiYWHp6WShImBgomQiJODhoyWmJaVk4GLjomQioSKgo+LkYqIgYiVlZCNnpqYl6emp5CsjIuYk5GSjpCIj5+XlZOQk5aSqKuhnp+orJKdlKGWnqmtqamkoKSjpLCuzqujpqGmm5mhqaWgo6ahqbCvsrSpu6y6s7mxt7O6vr/N1765uLeuu7uwuq61sraxsri4uLu7tre7rrq5qri4usK0t7q9ysO1rMG5srW1ubK0qK2wtK2yq76llpaGjod6h4mEg4ODgoGGjY6htbmmrbW7pqmun6Wqr8ySq6G6sraWmZ+osqOljIaBfoF7jY2GjIeKiYTFsJGAfn58fH6Bfnh+hn1+gn+FhoSKi4eEkouIkoeYopuRlK+goJKSq6qqu6W6o7qlpZiQtrGmqquznnWou8HFt7mspL+tmZOWjI6UinV6eX57enh3dHZze3h5eXp+eoaBfXt3enp7cXeGin14eHZzcnR7cHl/ipSBgoN8fX17enl3gXp/fn+FhYyQjYKMiYuTrZSLhomBiYyWl5mHfIWZlZaQkH6Qi4OLhoCGhJGQkIiJg4aamI2QmJqclqerq46riYeUlZGPjJibjJ6dlZidjpqWlaimo5+Pkp2emZ+TpLKtqrKlpaShnqyuuqelqquwp6Sno52mp6Gpqq6ty8Opta62trm8tLO6wMTO3b24vLqwr7S0urO7tbexsLe9uMG4t7W4ucXCxOWssbS2tLe1tMq3tbS5urKxtrO4rKyys6uwtrqljI2IjId8hIWAiYyGfn2Ii5S4oq6guLevm6Ssnp+oramjob2sxKuokqCfrayiiIKMhIaBj5CKkpCSjYmcho+Benx7e36Bf3l+hX6Bg36FhouLi4mPmI6Hmo2fsKCSlKarl5mfraWrvaO4qK2ir6OAyLypqa2to36ysb281rCun9WxnKmWoJ7EiX9/eHt7end5iHRzeXZ8eXqBfp92gIJ9dn95entzj3J5fHFucHh8gX58ioKBe3p9fHV5eXp+e3t8foCFgoKRiISIkImPj6CQhIF6g43YpYySpYyGjpORkYqFiYiHhYGBiYqUlYuNi4iWk5OUmZubmJycrY+gjYibmZqLj4qmoJ+jnZKOlZaXp6WrqKyik5+hm5qhqrCvt7m1sqWrr6WhsKiooqaipa2dpaaopaalqKmqq6WuqbC3rce2vru4ucHHvMnFvq+4rq6xtbq5t723srS7sbq+uLCtta21zNG1sb27vLq5rrO2tMLNxbrDt8Cytq29u6Wvvaq0h4CWpoSFg4mIhoiCj3qHgJmxxqW0t8efp56zspmZopuxssO4s52XqZikpYeIkI+Bg4SFio+NioN/fn6Gl499eH19foB9gX6Eg4J/hYOBio+RlImVjn+WkZmkqrexqa2ar6azpqeso6umxqu5kqV3wciqwKynpHioxcvDrbGtodSwq6SZpayxiHqAeHV5eXZ+cnN4fHd+foV8kZmAgYV9d3hzdnd3fnZ5c293bW6Me4KAio2BiX53dXp8eXp1eXp7fH+CgISHh4OFjoSQsMCEgIiIfo+lm4aWi5CLjYKMn5mWf4iHh4OOh4ORjoeFiImTkomdmaWSoJGin56ajZiTl6eejJiSmp+eoZ+Qk6KcpKamqK2srqKyn6qqra29wLq+s7GxpqWprKKko6qmr7espqacnbCgoqWwuK+ps669qrq6sr2+wevuysGzt7OzsLaqr7Wstbe0wLqvtLexvrbBvraxurWztrm8wKm3tL67xsLt1dXBxb2+vbWxuL6wwry/jI2WooeQiH6JiomMc4OAhKyssKzRsbOepJ6yqaSpq6uisLGqp6mZsJmjrYyYoJ6NgH6DioaEhYOEhYCGiYZ9fX2Cgn9+f4p8ioiIfIOEi5CVloOVnICDjpOjoo3VyKWrqaWsrK22qqen4KqhqJ58vrilu6itq6KswsK/2Kion87Brqqio6aoiXt+dWyBd3V6dHV0eHZ4ho+Cl5p6g4F6e390cnh4eHeTdHKHc22FenmEioiDkIF0eX95enh4eXh6fYGFgYqGgYGHiYuUssOIfoGEgI6ik42alI2NioKGjYuLfYWHhn6KiIeOjoOHi4iQk4mZl6CUpJSdnZebkJCUmZCcjp6RjaCmn5udnKShp7e/xrG4sbGwrK2usbay69O8uaympqWhsKSnqKWqr66ur6ihoKasqqKtsa+wsrC8wL21rbO0w9vVwL29vbWvr7a0tbizsLK1w8S1uLa/tKmvusCtv7K1tMK/vLe5usLDysjfwtTHwsXAwMW+s7e7wbm8loyKkpaRi4GCipKVf4iKfa6noK+yxaegqK6tuKG3rayqr6y5n6KerKGlqZmZsJ6FhIeBiIqEhYKFhYGIi4R/fnyAhIaBg4GBgYV+hoWEjIqUkIyVnYmKh4eYlK29uJuxlKejoqy7q6itxa6hiKCiy723xKe3tq+ywMC8tJ2YlMC5qK6iooWcjHV3cnB2dXh0dXR2dndzhaWFm4+UdIGFeXl5fnhyb3qDdHFvdHOCeH97qn16fICAhHV3eXh7enp7fX+GhISEhYOLiYSXjpuHf4aGhIaUnpyXj5mIh4mLlICBe4OAfoCOhYeGjIuKiImFhZSen5yZm5+an5uaqp2jkoeXnYWhsp6goaOutrSzuri4t7u3tLG4q6Sxtbm708i+saynpKiprra5qKqpq6mruK2sq6WpsLixrK2ss6+0wbu1vcO/wLm8ur2tr7O0vbWus7eyvsO5sbLKxbC+trjBrri3ra26ucW/tby4yMLBxsrF3M3Nxb62tMaywMHIwbexzZyVl5OXiYKMiIOAjo2IiaOeqZugo7eturO3qKqora+tn66yoquwsbGppJidnZiIg4ODiIR/h5SEkH6FioeBfX5+g4WDg3mKfHmEhIaEhYyMk4yRkIaIhJmQu6q7prGmoZvUm52iqqeprripoZmWzbyhw7DAr7OrrrG1n5mWjMHWrLyTjZaWkHJ1dnB3eHp4e3t1c3J5hYV9e32dgXJ/eXx5enR2e3VvfHR3bHGLfniEenx8hIRxgHtzeHx6en19e31+f3+LgoKGiYeJgoiLgHuEgoyYjYmMh46Vg4SFjI2EfYeDeo2DhJGQjp6OjYiHk56Snp6dlpyZnKaipaeqko+El5iVpaGhobCktrq9urm8wLa9ubywr6aotLe/xcW3s6ymo6uutqmsr6uwsKeyqKyppquzq6qusrmurLCwvLS5yrO5urq6tru2vaustrK0v8zDsbG6wdS0s722rLHNu7i6vbmxzc+/vcDDvMfPzcrF0MvGvcfIxb/Hws29qay7tp+Tk4uQjISJhYeQipSckqelrLCxrqa0n6uRwrOesKuyoKShpZypobmemp2joqSIhH+JhYiKg4KFkYaGjYJ8hHqEjIOGgn2Ae4GDi4WHjYyTj5iXlZOKkJ2bnJ+1rbugpqimu7W3qaqpobufj5afzbuqtae4rbKxurK3maSXjcfTsbWfkqyblHR1d3R+d3h5fHxzc3Nyg32CfI2IiXyFe3d3eHZxeXl7c3RwcHSCfH2GdXt5g4h3eXh2d3t8e3t8foF+f4GKgYGHiImBiIWHhYSJhIqMiomEgYSLiYGNjpyNfoOEf4qBnKmWmpyNioeOm5uYnJ+dnaCbmqC7pp6mlYiDjp2ao5eeoLGxtrO8vrm7wLq4trGyraOpr7KzxMS9ua6mpq6vtq+xrquvsKqxpa6wrKuzr7G3sLqwrbG5ur3EwbWxube3udGwuK+utbjDveDEtqq9t9iyrrCxsrrJyLC0sMKx0MbCxr7EwsbGz87SycPHysTBv7HWxcevpKyxzKGTlY6OjIOSnJCVlZSbmKqnz5zBsrirp6OgpqShqae0mpq2qZ2tq7ylm6ykqaaaiYeGhYuHhYWHgISChYGAgnmJjYaEgX99gIN/i4eMj4yZjJKWkpGKkaKcopyruKGYpbOnt9C2rrO1taijg5qgANG3ua22tKnFubmzk46PiZu6u6Kaq527p4dvdXN9endzd3Zzc3R9e395fHiFi4qVi355d39/dXpvp51yb4R0eHl7cHx9f3h2fIF5cn16dn+Gfn+BiouEg4aBh4mJkIaGg4qBi4yCgouHgoJ/eoSHnoqXfoWMfIV7kZacuaSSmZCUoZqvpJmbpKOanaC5q6KtpY2Jk5uHiImbmaCXqLa+vtC14be2pbG6u6u3rK62tK20r7Gtq7Ktu7Kwta6mrq6vqr23ubKmvsS5qKqwr761v7+7yMTKtLe6vb+1s6+xsri+u7e4trC1sbyyq7qzxLG0yLSqpsCvvK7CuNDMyMjQ0MfBycvIwbnPzq+6z66vnp+epZSQkZeTmImOk6CIn6mlnqS0s6ayo6mlnN3mmLKwoKOqn6irsamooKqjk6eisa2iiIGEg4WIioOFjYeEh4uFh4GQhoGEfoJ9kYiFhoiRi5GNko2lmpKPk5OUmKyfoKSgnZ2zpq6dyLy1uK6joJAAALWyrayrwLGyw7ylkoSQjpGnsbCgop2smY6ZiIN/end6dXd0fHaCdniGdYCLgX+FcnZ5eXp+eYF5hJZ7foB8doyEnHt7enyAdoB0hXR8gYCBgYOBgoqLiYaHioCCjoqMhYSIkY2KhH6Dhn6Ge32EgH+TgH+EhHyCgIWImKScmp2YmqSboaWqoqOjm6Chr6Kcq6KMmp+Mj4aPj56jrLa1yMHAztbNu7m5trKlsKqotrOqsbOztLK1r7K0r7Sop664t8OorL2qtbu7qKuxq7jCv7y9srivtK+yuLC2rqe0ubissri8vLaxsa3CurSvvbm1xr24usKwx8C/wsnZ2MzVx73E0crRyL7DxLe9sbiprJmSnJSPjJCRkoyQkJKSjKq1nJy8r6egs6alt5egqqWknqClsKeooaSjtKyfnKiwn7SojrOIho+GhIN/h4eFhImGioWEf3yDg4KBhI6ChJOOlJaZj46ZiYyNmJKho6Sjo5yZq6Oenqqjud6kubC0lYIAAMbAuaywvrO1vMekg4mKhYantaKspJWsnpqKfH+CenR3fXl6dnJ/enl7dnZ+jHx0enh5d4GEfnh6eHqJgnx8fniIdXd0fHh5e5ONcXp9f3mCkIGDgo+Qh4CLiICEi4iFho6lp7SDhIN/sqqhh4GGhI+Vg3yKgY57hX6UkqObi5iQmqWboqmso5KSnKKmpp6Nl4iOl46MgYuFkZmop6mqrsLAtLmovsa/uruntLOnq62mprSzv9qstb/Burepsr+rsLaksL+wsrWuqqersbO4uLaxua+wvLfJ4dG0sbexr7S1tbCzt7SwsbOxvbqptrG/sM/HvbLBuLK/wcnT2dbcu9HU0ezMvL691r23p56km52QkJiRk42Ji42PnbGalqWSmqSrtsCrqqzNl62jnLK2p6etpaCmsKSfpJ2aoZmlu5uwjbGdjYSFhISAhoSIgop9go6AgXt6gIOCf4SJiIaLj6uOjYyNiYWLmo2epqSapJmloqCjqa2msLC8tKe2lJcAALLVwLO6rKy6zKSfh4aAhoGouKaqpZ6impaOg3+weXR2fXd7eHF7eHl5eXeUkol6dnd3d4aFfnl1eHyCfn59eXeEbnl0e3l5dYWCdIB6fHyEf4CGhY+Vin6Eh4GEiYiIjIiboL2hi4OJmZGekoiEhoiSnYCMfZB6joWUkKGfhJCOmaGgoKanopKSmJqkqpuNn5iFlIuHf4R9jJGnpaamprq6vbu0vcC4t6awsrKno6errLO4vL+rvsDDwMKxrsSqrbWrsLqtsbOopqmzrK+yv7Gvsaq3tb67z8i3sbOusLW0s7G1urWtt72+vbipurG+qLrDxcC+vLXCv83Q1dz0v8/Q1ezEvr2ww7eomo2blqCSiJSOk4qKjI6Qk6OXk7GSmqurscSktrKxkrKhqrS0qqulpqSqtKKqoKGZmqmBnYSUk6eSjYmCg36AhIKJg4Z6g4mDgn6AfH2MfoeIiIWNlquMio6DepCNmJicvLWdn6KkmZmwnbClrLq6v6y2npcAALytsLa2vbSsvbedg4N+gomVvKivpZ+Vn5iWho+Whnd6d3h8d3Z2eIF2eICLj4Z9fnuFe3unf3p5eHl5e3yJd3ZzeG97c4CKmJl4d35ze4h7hIKMi4mQkol/iHt/g4yPh6WLo5Wri4+iqZuFjqF+mIyWloGAhIuMiaKH3ZifkpOUlJqkmZ+gn5ujmZierZqQiIiNgJyPjoqHhIuLnp6gsKy0uMPDuMCxs8ykqLGtpqetur2zqLOsycG9t7iusbezraitt7GvtbmzrqqorLnExryztq+5vbe2wb+9vL26vL+2uLm9vbKwqLjEubasp7G7u6y8xb7Lv8DQw9DQ4PXhzNrH0MXHvbu5v56onqGWopKTjI6PkZmOk5OUjZGdk5ihl6evq7Sn09Oqw6Wjt6u6r7atrqmvoKSjn5OYopmViYmVipyNhoOFiH2Gf3+MhXt/gH+BfnqAfYKVg4SNh32NlYuTjIyJqoWSk5y3q6Cio52hsaSeod2eqLChtaWwjI8AALy6u7SvsLW5wbOtfn1+goua0L6+uZuomJGLiouBeXt1dnl2d3l1dnx4fHt9gZR+fXmIhYKDhX5+eIGufXOMhXh4dnVzn42CfJSDfIeBhYKKeYSLiYiVioSOgYGCi4+SjIiXkpGGiYqrkJygiICIhZCLf4GLhomEhIeRlpyLh5qSl6GjmaqfpKGem6GcmJmJioyHiJ+fkYiLi4iTlpujt6+uoLG6sLu3tq2xrrm0sbWms7O1rammyby3v7usrMa2p6zA0qGturmup6WttLa+y724wLGws7/Kw8q6wr+2wb/BubzAurW+vbW7sbOzvrqzubC5tbvCvcHJ0tTf1NXdz8/Lw8W8xLu+tqyquKeloJiXjoiPlaWVmJyYj5SOm5OYnqappqiwqaeopKWsqras2suvt7SoqKWhpKyXmp2Kj5KNrqiXh4WIjYqFhIGTg4WBg4WEeX2AfoN7e5aLjImHkJGZloaHj4uXkpykl6CgmrarpaSopaatp7KpsZ7Dl4QAALy8vLKvs7K8t7Wxe3V9fIyp09LCt6moop6Jjn9+eoB1d356eHh1dnl5eHWHhZeAgH53fnp7gYF+fHuDe3mDfHZ3eXt3int9e4CSeI2BgIKZd3+Gh4qXiISGe4J7hJSZk4+ekaGEh4+qgJmOg5CKg4uQe4KDioSDgZGSlZeHhpyTmqGdmqifpKOcnqKaqaCblJCNkJ+ei4eIjoiQnqOqq5+woq+6r72wra6mqLGvrrqnsLm7r66wwrizwrmtqcCur7G1vqCwtrSrubGjrLm5wb25vL22s7vHxM+/wMC7xcC8uru8urXDy8DEuLq4uci3uqu4u7W+uMXOzt742d3Y187Kw86+wLa9pKuvtKWrnZSWh4mOlaiUm5+ckZOMoJCYnKmuqKatoayroqSqp7W30cWrr7S7rqalm62ikpyKjZSVmI6SfIKpkn6GhIiWeoV+g5aGeXx/hoqEeo2ChomEjJGYkYuMiY2Yo52bnJSfnLylnKKkoqeqsLCrsamuk5EAALu9rbO8r7S3yL2whnZ7e4ef4PfH3K6jnpWOlJCAgIRze3t+eXRwc3d9c3aCfYeienh/eHt5fXp9fXx8entzgXZ1fnp8f3+CgX+GiX9+enV6iYCHi4OQi4KLjH6Aho2Vmp6amamnp6aimYWqjo2LgX6Cf4aDioWEkZGSnYuJiIuUlpyYnKKdm6CaoJuUlJispYeTkoyHhpGIiY6Om5ykt6evqLWutLK3rq2rr6qyr7G6vr24taqns7y4t7S0uLWzraqvrre+rLGzsqqzu76xu7S1xbu2sLnLzsXCxsPFwcC5usKzscK1wry3xcW/vb60srOyt7zBwcnN0srZ0t3d2MPVx93Jv8m/tKSupqWuppOVkJOVkZemq5SVk5mVl5OVoKeuqLassrKtsaa7s6eytrbNssO5qaSvsaKfrJmRjJCElYqGiXqAeIKBgoKTgoJ9iox8en17hYSAf4qChISHjJWUjZKOmLOmnKSgqJ6eqrGipqSdp6etqqeoq5+zd40AAL7Fsrm+ybq+xMitnXB5e3+v6NPJxamvnJuLhpWDhIN5dX18c4B9dHl8fHl4fY6weYB9fn51eXh5enuCd3h5gXp8gIZ+f4CHhH+GfHyAhIN+fIqDioOCjY2DjHaIi5OeoqebqrKkl6iqn6KNg4qBhIOGhYeDhot/iZSYmYeCiJOUmJuhmJ2gnKSbmqKep56pm6OSj4+EioiHho6Olp+hz6+Yp6mhtK6srrqlqKakv7OwrLyxsLC1w7a0v722tq2moa+qrKy3uL6tqbW9uqivuLW9vLy6u7/Cw9TPxsjdyMnEvry8ucazu7vHsb3Bubu3tbS7ubvF09PKzc3X2dfZ1tXBw8XJx7y5qqmnr6mnp6KaopWUmZWfnpygkp2QlJmZoaStt6ivpq+uo6uttra2urC3w9PWvKqgnai8qauTmpKal5KRgYKHfoZ/fX+Bg4yCi4B+gYCBhYSFjo2MioaOkJqQjYiYo7a7uKOXn6WmoLOiobOwpbatr7GouKGxfIcAAMW/tsK/wb7Xu8GrqHh3eYKp49DEwratn5uThIiIioKHeXqDfYJ6dHOHc3V5d4GBeXyAf3l1fH93fYJ6fXN5gH53f4V6g3uBg3+XgX19gHuDfnx+joGJgoqIeoWEhI+ToK2noq2ek6SsnaKKh4l/h32AfYl5g4R6dJCfkpOJhpGVnJylmJuel56dnKGjppu1o5uWkZCFiHuBhIiGmKGcqaWdpqC4qLeuq7Cnpayswri3r7KzsrG4u7KytrC2sq2zs7GqqrS1zOOzrLqorq2pwLW7vru6vsHE1c/Mwsrnzs7JvsG+vLa0uLfCra+2wrbAu7m0usHH0dXMycnI1NnT29jCx7y8wq2/q6its6inpqmdoJqWnpqbmpyQlZKajpyapKa1rLm0s7Grq7C/ssPAr8TG0MbFv6Ourq6mqbCZnIuNnoaMgYKPgI2Lf3+AhYiLhYeEhIOFg4aDkpORkIqQi5iYiqWdvLnGuq+jpqebn7imppatrq2krbSprq+bmKoAAAC7vbq+v8W6srawsHR7gYmj4uK+vK+oppaUjYuUiol9e3V0fnd7d3N2dXh4fHp9f35+fXt1dHd5f3+BeXx6e314foF/fH1/fIeghHyHfHt9fnyEiIJ/h4mTgoaFhIqVpLvdtK6orKa7uImHi4mDhIGFgIV8gIiIg5aekZeFloikoqSalpioo5enq6uxpZ+jnqabmYmDgH6CgpOHlaKlopmgoqSfqqStraemsK2xr6y1rLW7wa27trm2rq+ztLq4uLWuqLKzsr6voLKwrbi1qLKsxMG5vcLAztXm8tHV0szIwsW8xL2vwcTRtMTJv7/CwbK4uLu7xsfIzMPM0s/JycjHwL/GxL2vrKexsqqmpaCgoZuenqObn5yYkZKYoZWopJ+ioqm0rqjXs6Sro7m8ucDLx8jTtrWyrq6stbuxr5ySkIGGk5GDjIeSgoKFioqBf35+foSNgn+Kk5iZi4mPkJyWl6q8xsTDurGvtZ+mo6+ioZ6nwammqberq6SwjAAAAACyscbDvsezqbG9pqWDg6ewvc2/vbCmn5yfjpmgjZN9f3p5end4eXh0d3x5eHt6eoJ9f4B7dn12fnp6eHODenp5fn18fXx6goi5hYCAenl+gYaDg4CBfp2VmIGohpCYp7PPuLKrqaa3i4yJh4l+gX+Cg4SAg4qEgJ2doY2Vl4qSkZWaoJmfkaa8qaignqPAoouOjYmHdn2BhY6LkI2YopuinKqnp6Css6nArK+osKupr622saOrsq+trq+vqKetrau0sLi1usS0ubu/s62nuLLHvbXCuMHYzM3R39HKx7y/yMu6s7+xvbrGyMrEu7O9say3t8K0vLfGwL7HwL7M0sjPuci4tayrn6+iqqykrKGimqKioJycmpqMmJOfop2jqK62sKeotK6koa2hsM6xuMfH4uPSvL21sLC3vLe0qLifioeKmKqZh4Z/fn1+lo6DhIF+gIGAioCAipWTl46UlZ+Rl6i4vsTEwsXQr62zuListLW+oaSloaGtsbGzlgAAAACwu7u8zL+yqrSsv6qnrqirxMLNsq+2oauajJGakoKChn2BeHl+eXV6enp3eHh4e4CAfICFgnh1fn13gHKneH13eXt6e32EfYCEe354e3x+gYN/hYKEkaF9q5iOioqZn6yjpq+ij7usjoiEg39+eHl5gYKAg42IiI57fYiDkJSWoZSapY+joZ6yp6mxmqiem42JiouNe3l6iYOEiIOgioqbmaWaqaqqsqCwrKW3r6Orv7G6oqOpqKaoqq2nqa2qo6Wlpq6zzc+ztbjCrKuvt7rXuLbAusLC0N/O0szNzMDAtb28ur3FwbzCxbW2wLe9s7K3uLq/xL/JwMDFvsXHy82/yciyr661sayxraepppyYmZuinZqhnZ+WmpKknaKgpqimwrWqtbXQoqGqsLG8vL3FydrKvrS9ubW2uKGSi7KLnpGHkYeJhYuCfX6Fk4J8gHp5fX6AiIuDhI+IjZORoZyepqvCyMnJvcTEqq+0vbWoqJ+np62kv568sbSopAAAAAC3s8HGyb2xqa+zsrWrrbOqtrrOsKastLCZm52Yj32EhISJeX2KeHZ7eXd4eXl4g4KBfH+Ehnl3f317fW6Adnt3eXx9e3x8d32AfH59eX9+gIN8hH+DkqKHqYuGkIqZmaadmZmQmb6UnYeIfoN/eXp5hIh/go2Cf5CHj4mCipN+m5WanYqdpJymsqawkqaanoSBhYGCeXl5iIaKjYKYkYSYjJ6nqrGsr6emrqzCs6SwwbKqnZynqqGiqqyspq2oqKeqtrut1dKsrMDWtrSmubDHu7S9urzU2NrP0czMx8C7ury9y7fCw93ouMC/uby0rq64usC+u8HJtc3Dt8XLyM2/0sK4q6+trrS1qqapqZyYm6KipJ6fnJyZmpSfn5qmr6Omp6yns7vIpKmwqbG3zbHDyd2/ubexu7y+sKKZlJmGpYOJkYuMh4iHfoCMjIGFgHmAhH19h4yEg4uHjJGPop+crbbJx8vIys+7rLKts7GjoKKvrbC0raqvpbfanQAAAADKvcLE4ry0q6+6rK6suLHGsLu7tLCvyKShm5mXkJCDhnaChJyQd4VvcnZ6d3l8en59g4CMhXp7doB6fXN4d316e4SAfYN8gHp5fn55iIGDj4aFfYKCkI2GkIuNi5CWnpqknbCnsa2FkY2BfoJ/e4F4fI6Hf4uJhomShIl9jI+NgIuamZiWpqSovsHxqayik41+gICGe3Z8e4yIiYuKio+dhY2loba4obWer6uxs7KkvLKnn6CjpaSkpqSo5J+lqriqq7yuqauisq6qraq0s7W90sTAubvE0cbTyMjIxLS4vbW4r7XAra+krbzAsK64tLO3v7y1tbvEvrvBxMLCysjLzsPLtLi2uLmssailq6yil7OypqybmJmdlpybopypqaueq6+szK24uKmxsLiwr7bOxcO+xra8wtTOtZqgl5uZfpGTkYuaiJOEf4F+hnt+fHyEi3yIg4yPj42RkpCYnqKqq76vxeDKzc/ArKKqvaiqo62ouKyzwKWnrarPpAAAAADMvsi6vLi1s6uurMa7va+yr8mxqLHFr6uonZ6gm56Bh4CMgoKElH1/fnJ2foB8eX9/f4CCgoF+fX5+eHl7enmEe39/iISJgJ2ghHuAfo6Ke3p7e4R9gIV9h5mLkJiljpSmmY2eqcOVloiJgoCFfXx8f4qFj4iAioaGjYOFjI6Ag4aKoI+SqpeqqrPGrqWdiql4g4CJfHuHhoWHiouFg5SMkJOOn6KiqKmisrK1ubGqr6ujoaihp6Wlp6uqoKuho6aqu8yorqatrcK1sMS1ore1ubO7vLq92ce/u8bGs7i1s72ysKqtsrK5xb25rrW4tLTBwru7u8XLvbfDvb/Iu8bJ1cnOvru9ybu1sKenpaipp7CvsbCsn5ybnaOanaGqq6Sgn6O1tbrFsam+r6i5urfDvb28ubnIvt3Zm5Ghnqe0qpebnKKdhJWMgIJ/hJCIhoiBgoSChomTjJWblJuVoKqnucO4vdTDzL67qK6swLenqqqmsbS2uaqnsbi5qwAAAADXuqm+vby3xauuoriosLOtsL2ur7TQsaSspJ2elKCQhH9/gYOAioWFg3V1h3p9gXiChIB+hbN/int5enp4e3p/fn6DgoyFe5mQdH58fn56e3t4e4GChYl9iIaWio+UqJGWn4OyqbqMj4WIhIaEfnp7gIWEioaAg4OAioCIioyBhYmGkpqXraWgsZetoZ6ah6emi32GgIGIgoWNiImLi4qGk5WYoK6to7musKyyt7GurbOenaKipqWkpqetoqqhnqKlws+gtKipqMW7xbWxrLewu67CubzBv8G1ur3AsbjDtsK0tKyutbS+w7KwtbK3ssDXwLi3vMa8uLa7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qqantLCwtrOws6Szr6y/wrS3tKaor6yvr6WwpbK4rbuzs7y9y8vPwr+9sMi2w9C+sbW7wqi3nr7Fr7K0tq21sL22t720x8nGtbq0x8TAtbzJwcPAwMS9v8vA1bm8srCsqrKhnZyqwbewsK/A1bvCzL6usqauq6KmtrqtqLinpqikpqadko+tv8Cclayhq6mdnLmwscS3vb3Cw7W+t7Ckp6S3pLGps7KssKPNtbuvvK+/rrMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADHw965sru0sMm9wsLD19jIy9bFycDHyLC5u8K7t66vtKKluKWyqKeor6OxurezpaabmZWXh42Lgn+Ah4F7ent8fnl6eo9/gHN+d3eweYJ4fZebmrHEjqSjjY+fk4iOmpeMkJOOkpuYo5iZjYyNoJennZubkp6KkYiLgIuQj5N/h4eFg4WIg4F/goyVoJiEioGAgYOKj6Gem6aho5+dt7epp7favcKttre/triwr7Cxq6+tq66psq/N1a+1r62wrq7Atq6opK20ra61uLSzw7C2tqrawLSwuLDKucHEpr25xr64vrS3u7S7s8ysvbOtvbGttbWzr7OvybO+xb27wMnczsHFxc670MbSzMLJvLm0qqejqp6nrLmxudC6sruu0cSrrbKinquenKWms726ssi3rqKrnbC0taG0tJiapZ6qs6qqray0tbe1ucfIyMa7rbSnr7eytaunpaa7qbmnrq7AurGwtAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADOsunmvrzIs7bAucbU1d7F2MnSt9HGy9fJwcu21smyraCsp6CoqbWstq68oa+orLaeh4uNi4yEhYOAf31/g357gIJ5gH95fXx9fX2AiHt2gXmby6easJygjJikgYibkJ2Ul4qKlI6ZmZiWjY2NoZGbiI6SjZSPh5CIioORlIShnZOLf4+LgYKBgIF+k46Ai4GBhYyFiZCl35yZqKSrr62tr6qwucG7t7bEx7q1tbOura6psrK3trzHx6vHqLC2t66ssK29u6mxpbOqrKW7rrLDs6+wrbK1vK25rrq/vb/CxL7Tur/Btb60trq8qrrGr7atr8WzrrC9tr+yy8C+urW2yLzCv8DRytDRzMK108G+r6WjpqCzs6SuuMDCt73N5r+yrsChlo2anaC0tcGvuseznpe6sqqtqdLEtLCxs5mps6uir6yws66wyMTNyNW5uLCnpaivs7aurai4sq6uvaqwpcCiqwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAvdi3tbq/yrW1tMLB08vU1c/U09S67c7Gsq+3rrm/t7Kso6ayqaSorqytqbKxpKaorLp+jn+FhYZ8gYF+g315e3qJen19eHp2e3p7fH53epGTrpeZjImgqIiJfo6JmpOJio+IkZGSpZGdmIyPi6SZno+Ik42Tf4yHhYSEi56clquZjYWJhnyLf3+DiImFhICBgnuLjJqgz6ihlZynsaqztaWnx72ursTCz7S6t7Sos7q0tbHErcO6rberubauq7zCorGws7uqq6m1q8G7rrG5qOnjubq2vbm7q9DGur25usHWr7XEt7C+pam2trOjo8Cno8ujwqm9uMO0vrjEu765zLvCytLP29S+vbS2t661q6SqrKqsr7y7q7m4ttey1bSvtbammpWUn5/Esr2vraiirqrAvq+4r66tvMrXsKelsaawr8OzxbO/y8a4xMPAsbauuKiorbioqK20sq+1vqytssquAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAz8fascC/uMa4r77Aw93d4tTU29PR7M3es67Eu7XJubmzsbqzr6epoZ66z8qts5aZtZmViomGhIB8gYF8f3+AfnyAg4GDeXl+e3p5eX53d4WVmZCWlY2dm46OjpGCk5GSj4iIjI2QoJaXnoiOhquRj4mKlJOOf5iTgoWAjYaPjKOggXqIhoSLgoCBhYiEhn56gn2AmaiVkpiZjZilua6xr62yr7zAv8evzq+4vMart7W8rtu3sse3rq64vbSxr76+q7uwrbKvr7e4sL+1tKyvrsy8uKq5xcjYxcXDzMTIx8K7ya7ItbO0tri0rbyoqrOusLitpKa1u8SxwbfEwb24yrvF0Nzq3M7Gs7W0vLGrr6SgsLKzsL66tq+2u9+trrevurGml5mcpLmut725saepprO4sL20uLCpubbto6OppKa0vb6wvajRwr/Bxbe9saWio7asqa2gq62rqrG3r7KwsKKrAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAvczNv861u7fCtM60yc7V4uTj1tnb0NLjxcvCus3Bwb3ErLa3qayqqrzIoKqoqKafm6qZjoiJjIV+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'),disc=surface(384,384),d=disc.getContext('2d'),img=d.createImageData(384,384);
        for(let i=0;i<moon.length;i++){
          const value=moon.charCodeAt(i);if(!value)continue;
          const a=(i%384+.5)/192-1,b=((i/384|0)+.5)/192-1,z=1-a*a-b*b;
          const l=63+value*.89-19*(1-Math.sqrt(z));
          img.data[4*i]=l;img.data[4*i+1]=l+3;img.data[4*i+2]=l+6;img.data[4*i+3]=255*clamp(z*95);
        }
        d.putImageData(img,0,0);q.drawImage(disc,x-r,y-r,r*2,r*2);
        const cw=Math.min(1440,Math.max(240,w*1.22|0)),ch=Math.round(cw*.32),cloud=surface(cw,ch),cg=cloud.getContext('2d'),fog=cg.createImageData(cw,ch);
        for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){
          const a=i/cw,b=j/ch,v=fbm(a*9+5,b*6+17),f=fbm(a*21+v*2,b*11+v*2);
          const density=v*.72+f*.28,edge=clamp((density-.32)*4.5);
          const l=6+Math.pow(1-edge,2)*93+f*12;
          const p=(j*cw+i)*4;fog.data[p]=l;fog.data[p+1]=l*1.13;fog.data[p+2]=l*1.36;
          fog.data[p+3]=edge*255*Math.pow(sin(Math.PI*b),1.6);
        }
        cg.putImageData(fog,0,0);
        const rocks=surface(w,h),rg=rocks.getContext('2d');
        for(let side=0;side<2;side++){
          rg.save();if(side){rg.translate(w,0);rg.scale(-1,1);}
          for(let k=0;k<4;k++){
            const span=(side?[.265,.185,.128,.085]:[.48,.355,.245,.135])[k]*w;
            const bottom=H+D*[.002,.048,.165,.47][k],seed=side*17+k*5;
            const tones=['#39414d','#1e2632','#0c111b','#04070d'];
            for(let i=0;i<span;i++){
              const f=i/span,v=fbm(f*5,seed+2),detail=fbm(f*44,seed+7);
              const ridge=(.28+v*.68+.12*detail)*Math.pow(1-f,.72);
              const height=u*[.105,.19,.28,.41][k]*ridge;
              const base=H+(bottom-H)*Math.pow(1-f,.48)*(.48+.6*fbm(f*13,seed+3)+.25*detail)*(.83+.17*Math.cos(f*13))+u*(detail-.5)*.025*(1-f);
              const top=H-height*.74;
              rg.fillStyle=tones[k];rg.fillRect(i,top,1.05,base-top+1);
              for(let j=0;j<base-top;j+=2){
                const ridgeTex=fbm(f*23+j/u*4,j/u*11+seed+1);
                const shade=Math.max(0,ridgeTex-.47)*.22*(1-j/(base-top));
                rg.fillStyle='rgba(187,206,230,'+shade+')';
                rg.fillRect(i,top+j,1,2);
              }
            }
          }
          rg.restore();
        }
        const W=Math.min(w,768),B=Math.min(D,186),water=surface(W,B),ctx=water.getContext('2d'),pixels=ctx.createImageData(W,B);
        const field=new Float32Array(512*256);
        for(let j=0;j<256;j++)for(let i=0;i<512;i++){
          const a=i/512*tau,b=j/256*tau;
          field[j*512+i]=sin(7*a+9*b+2*sin(4*a-5*b))+sin(17*a-16*b+sin(3*a+4*b))*.55+sin(31*a+28*b+2*sin(8*a))*.4+sin(59*a-42*b)*.22+sin(121*a+49*b)*.14;
        }
        moonCache={w,h,skyLayer,cloud,rocks,W,B,water,ctx,pixels,field};
      }
      const {skyLayer,cloud,rocks,W,B,water,ctx,pixels,field}=moonCache;
      g.drawImage(skyLayer,0,0);
      for(let j=0;j<2;j++){
        g.globalAlpha=j?.97:.54;
        g.drawImage(cloud,-w*(.18+.16*sin(t*.023+j*2)),h*(j?.286:-.095),w*1.44,h*(j?.46:.39));
      }
      g.globalAlpha=1;
      const tick=Math.floor(t*24);
      if (moonCache.tick===tick) { g.drawImage(water,0,H,w,D);g.drawImage(rocks,0,0);return; }
      moonCache.tick=tick;
      const data=pixels.data;
      function sample(a,b){
        const i=Math.floor(a),j=Math.floor(b),l=a-i,m=b-j,k=(j&255)*512,n=((j+1)&255)*512,p=i&511,q=(i+1)&511;
        return (field[k+p]*(1-l)+field[k+q]*l)*(1-m)+(field[n+p]*(1-l)+field[n+q]*l)*m;
      }
      for(let j=0;j<B;j++){
        const p=(j+.5)/B,scale=1/(.13+p),row=1100-105*scale,step=scale*315/W;
        const width=u*(.093+.146*p)/w;
        for(let i=0;i<W;i++){
          const a=i*step,dy=sample(a+32+t*2.1,row+t*9)+.68*sample(4300-a*.71+t*1.4,row*1.45+120-t*6.4);
          const dx=sample(a*1.37+71+t*2.4,row*1.2+122+t*5);
          const dist=(i/W-x/w)/width+.26*dx;
          const spec=Math.max(0,1-dist*dist*.84-(dy-.26)**2*3.7);
          const glint=spec*spec*(180-68*p)*(.44+.56*clamp(p*7));
          const l=4+17*(1-p)**3+Math.max(0,dy+.35)*7+glint+37/(1+dist*dist*3+dy*dy*1.8);
          const off=(j*W+i)*4;
          data[off]=l;data[off+1]=l*1.06+1;data[off+2]=l*1.14+4;data[off+3]=255;
        }
      }
      ctx.putImageData(pixels,0,0);g.drawImage(water,0,H,w,D);g.drawImage(rocks,0,0);
    }
    const draw=[ocean,lanterns,gold,fjord,pines,harbour,silver][mode];
    return {resize(W,H){w=W;h=H;u=Math.min(W,H);},frame(t){if(!u)return;g.save();draw(mode===6 ? t*(options?.tideSpeed || 1) : t);g.restore();}};
  };
  window.WickedSkins = {
    silverTide: {name:"Silver Tide",cat:"Motion",create:motionScene(6),opts:[{k:"tideSpeed",label:"Wave speed",type:"range",min:0.25,max:2,step:0.25,def:1}]},
    motionFjord: {name:"Still Fjord",cat:"Motion",create:motionScene(3)},
    motionPines: {name:"Pine Mist",cat:"Motion",create:motionScene(4)},
    motionHarbour: {name:"After Hours",cat:"Motion",create:motionScene(5)},
    motionOcean: {name:"Manta Drift",cat:"Motion",create:motionScene(0)},
    motionLanterns: {name:"Lantern Sky",cat:"Motion",create:motionScene(1)},
    motionGold: {name:"Liquid Gold",cat:"Motion",create:motionScene(2)},
    cineOrbit: {name:"Orbital Dawn",cat:"Cinematic",create:cinematic(0)},
    cineGate: {name:"Vermilion Gate",cat:"Cinematic",create:cinematic(1)},
    cineDunes: {name:"Violet Dunes",cat:"Cinematic",create:cinematic(2)},
    studioAtlas: {name:"Blue Atlas",cat:"Studio",create:studio(0)},
    studioDawn: {name:"Copper Ridge",cat:"Studio",create:studio(1)},
    studioSilk: {name:"Jade Silk",cat:"Studio",create:studio(2)},
    aurora:    { name: "Aurora",          cat: "Wild", create: sigAurora },
    nebula:    { name: "Stardust",    cat: "Cosmos",  create: nebula },
    starfield: { name: "Deep Field", cat: "Cosmos",  create: starfield, oled: true , opts: [AMT] },
    embers:    { name: "Cinders",    cat: "Fire",   create: embers },
    matrix:    { name: "Code Rain",    cat: "Electric",   create: matrix, oled: true, opts: [{ k: "size", label: "Size", type: "range", min: 0.7, max: 1.8, step: 0.1, def: 1 }] },
    synthwave: { name: "Retro Sun", cat: "Electric",   create: synthwave },
    rain:      { name: "Night Drizzle", cat: "Urban",   create: rain , opts: [AMT] },
    graphite:  { name: "Slate",  cat: "Chill",   create: graphite },
    ocean:     { name: "Tide",     cat: "Chill",   create: ocean },
    deepsea:   { name: "Abyssal Glow",  cat: "Chill",   create: deepsea },
    bokeh:     { name: "Soft Focus",     cat: "Chill",   create: bokeh, oled: true , opts: [AMT] },
    fireflies: { name: "Glowbugs", cat: "Wild", create: fireflies , opts: [AMT] },
    sakura:    { name: "Petal Drift",    cat: "Wild", create: sakura , opts: [AMT] },
    snow:      { name: "Snowfall",  cat: "Elements", create: snow , opts: [AMT] },
    storm:     { name: "Storm",        cat: "Elements", create: sigStorm, opts: [{ k: "lightning", label: "Lightning", type: "toggle", def: true }, { k: "ground", label: "Mountains", type: "toggle", def: false }] },
    sunset:    { name: "Dusk Clouds", cat: "Elements", create: sunsetclouds },
    galaxy:    { name: "Spiral Galaxy",    cat: "Cosmos",  create: galaxy, oled: true },
    hyperspace:{ name: "Lightspeed", cat: "Cosmos", create: hyperspace, oled: true },
    lavalamp:  { name: "Lava Lamp", cat: "Fire",   create: lavalamp },
    plasma:    { name: "Plasma",    cat: "Electric",   create: plasma },
    cybergrid: { name: "Cyber Grid", cat: "Electric",  create: cybergrid },
    circuit:   { name: "Circuit",   cat: "Electric",   create: circuit, oled: true },
    neoncity:  { name: "Neon City", cat: "Urban", create: sigCity },
    tickertape:   { name: "Ticker Tape",   cat: "Markets", create: tickertape, oled: true },
    tradingfloor: { name: "Trading Floor", cat: "Markets", create: tradingFloor, wow: true,
      opts: [{ k: "board", label: "Quote board", type: "toggle", def: true }, { k: "refresh", label: "Screens refresh", type: "toggle", def: true }] },
    marketwall:   { name: "Market Wall",   cat: "Markets", create: marketWall,
      opts: [{ k: "focus", label: "Blur", type: "range", min: 0, max: 3, step: 0.25, def: 1 }, { k: "drift", label: "Charts drift", type: "toggle", def: true }] },
    midnight:     { name: "Midnight Moon", cat: "Chill",   create: midnight,
      opts: [{ k: "moon", label: "Moon", type: "toggle", def: true }, { k: "clouds", label: "Clouds", type: "toggle", def: true }, { k: "skyline", label: "Skyline", type: "toggle", def: true }] },
    twinkle:      { name: "Twinkle",       cat: "Cosmos",  create: twinkle, oled: true,
      opts: [{ ...AMT, label: "Stars" }, { k: "sparkle", label: "Sparkle", type: "toggle", def: true }] },
    // pack 2
    eclipse:     { name: "Eclipse",        cat: "Cosmos",   create: sigEclipse },
    comets:      { name: "Meteor Shower",  cat: "Cosmos",   create: comets },
    wormhole:    { name: "Wormhole",       cat: "Cosmos",   create: wormhole, oled: true },
    pulsar:      { name: "Pulsar",         cat: "Cosmos",   create: pulsar },
    wildfire:    { name: "Wildfire",       cat: "Fire",     create: wildfire },
    volcano:     { name: "Caldera",        cat: "Fire",     create: volcano },
    hexgrid:     { name: "Hive",           cat: "Electric", create: hexgrid },
    crt:         { name: "Old Terminal",   cat: "Electric", create: crt },
    laser:       { name: "Laser Show",     cat: "Electric", create: laser },
    nightdrive:  { name: "Night Drive",    cat: "Urban",    create: nightdrive },
    towers:      { name: "Midnight Towers",cat: "Urban",    create: towers },
    zenwaves:    { name: "Zen Waves",      cat: "Chill",    create: zenwaves },
    mist:        { name: "Fog Bank",       cat: "Chill",    create: mist },
    bubbles:     { name: "Reef Light",     cat: "Chill",    create: bubbles },
    silk:        { name: "Imperial",       cat: "Chill",    create: sigSilk },
    obsidian:    { name: "Obsidian",       cat: "Abstract", create: sigObsidian },
    void:        { name: "Void",           cat: "Abstract", create: sigVoid, oled: true },
    leaves:      { name: "Autumn Drift",   cat: "Wild",     create: leaves },
    mountains:   { name: "Glacier",        cat: "Wild",     create: sigRidge, opts: [{ k: "moon", label: "Moon", type: "toggle", def: true }, { k: "fog", label: "Mist", type: "range", min: 0, max: 1, step: 0.05, def: 0.6 }] },
    bloodmoon:   { name: "Blood Moon",     cat: "Cosmos",   create: sigBlood },
    jellyfish:   { name: "Jellyfish",      cat: "Wild",     create: jellyfish },
    // pack 3: the "wow" set
    blackhole:   { name: "Event Horizon",  cat: "Cosmos",   create: blackhole, wow: true },
    julia:       { name: "Fractal Bloom",  cat: "Abstract", create: julia, wow: true },
    inkflow:     { name: "Ink Flow",       cat: "Abstract", create: inkflow, wow: true },
    kaleido:     { name: "Kaleidoscope",   cat: "Abstract", create: kaleido, wow: true, oled: true },
    oilslick:    { name: "Oil Slick",      cat: "Abstract", create: oilslick, wow: true },
    tesseract:   { name: "Tesseract",      cat: "Abstract", create: tesseract, wow: true },
    helix:       { name: "Double Helix",   cat: "Wild",     create: helix, wow: true },
    synapse:     { name: "Synapse",        cat: "Electric", create: synapse, wow: true },
    nebulacore:  { name: "Nebula",         cat: "Cosmos",   create: nebulaCore, wow: true },
    // pack 4: detailed showpieces
    koi:         { name: "Koi Pond",       cat: "Chill",    create: koiPond, wow: true },
    rainglass:   { name: "Rain on Glass",  cat: "Urban",    create: rainGlass, wow: true },
    ringed:      { name: "Ringed Giant",   cat: "Cosmos",   create: ringedGiant, wow: true },
    deepblue:    { name: "Deep Blue",      cat: "Chill",    create: deepBlue, wow: true },
    cozyroom:    { name: "Cozy Room",      cat: "Chill",    create: cozyRoom, wow: true },
    tokyo:       { name: "Tokyo Rooftop",  cat: "Urban",    create: tokyoRooftop, wow: true },
    // seasonal drops (featured in their month by the panel)
    christmas:   { name: "Christmas Eve",  cat: "Seasonal", create: christmas, season: "christmas" },
    treelights:  { name: "Tree Lights",    cat: "Seasonal", create: treeLights, season: "christmas" },
    village:     { name: "Winter Village", cat: "Seasonal", create: winterVillage, season: "christmas" },
    noel:        { name: "Northern Noel",  cat: "Seasonal", create: northernNoel, season: "christmas" },
    hallows:     { name: "Hallows Night",  cat: "Seasonal", create: hallows, season: "halloween" },
  };
  // Retired because they were too busy behind a chart. Not listed any more, but anyone who had one selected (or saved
  // in a look, session or symbol) gets the calm Fog Bank instead of a broken wallpaper. Non-enumerable = hidden from lists.
  for (const old of ["equalizer", "candlefall", "depthmap", "ghostcharts"]) Object.defineProperty(window.WickedSkins, old, { value: window.WickedSkins.mist, enumerable: false });
}
priismSkins(window, document);
window.__priismSkinsSrc = "(" + priismSkins.toString() + ")";   // for the off-main-thread wallpaper worker
})();

// ---------- Live candle atmosphere, zone lights and wallpaper clarity (window.PriismAtmo) ----------
// Drawn by content.js on two canvases in each wallpaper tile: BEHIND the chart (the chart's own canvases sit on top),
// so smoke and light never cover a candle, a wick, a price label or an order. Positions come from the chart itself
// (hook.js / lw.js publish where the live candle and the zones are, after each paint). The panel uses the same code
// for its preview. Coordinates are page (CSS px) coordinates.
(function () {
  if (window.PriismAtmo) return;
  const rgbHex = (h) => (/^#[0-9a-f]{6}$/i.test(h || "") ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : null);
  const rgbAny = (v) => (Array.isArray(v) ? v : typeof v === "string" && /^\d{1,3},\d{1,3},\d{1,3}$/.test(v) ? v.split(",").map(Number) : rgbHex(v));
  const mix = (a, b, f) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * f);
  const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const WHITE = [255, 255, 255], CYAN = [94, 231, 255], VIOLET = [164, 107, 255];
  // a soft round light in one colour (made once, then just stretched and placed: no blur, no per-frame gradients)
  const SPR = new Map();
  function sprite(c) {
    const q = c.map((v) => Math.round(v / 8) * 8), key = q.join(",");
    let s = SPR.get(key); if (s) return s;
    if (SPR.size > 64) SPR.clear();
    s = document.createElement("canvas"); s.width = s.height = 64;
    const g = s.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, rgba(q, 1)); gr.addColorStop(0.35, rgba(q, 0.55)); gr.addColorStop(0.7, rgba(q, 0.14)); gr.addColorStop(1, rgba(q, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); SPR.set(key, s); return s;
  }
  // a horizontal band of light along one zone edge
  function strip(g, x, y, w, c, a, th) {
    if (a <= 0.01 || w <= 0) return;
    const gr = g.createLinearGradient(0, y - th, 0, y + th);
    gr.addColorStop(0, rgba(c, 0)); gr.addColorStop(0.5, rgba(c, a * 0.55)); gr.addColorStop(1, rgba(c, 0));
    g.fillStyle = gr; g.fillRect(x, y - th, w, 2 * th);
    g.fillStyle = rgba(mix(c, WHITE, 0.35), a * 0.85); g.fillRect(x, y - 0.5, w, 1);
  }
  function perim(x, y, w, h, d) {             // a point d px along a box's outline (clockwise from the top-left)
    const P = 2 * (w + h); d = ((d % P) + P) % P;
    if (d < w) return [x + d, y]; d -= w; if (d < h) return [x + w, y + d]; d -= h; if (d < w) return [x + w - d, y + h]; d -= w; return [x, y + h - d];
  }
  // o (settings): { fx: off|smoke|vapor|mist, trail, aura, color (hex or null = the candle's), op 0..1, len (candles),
  //   fade (ms), zfx: { near, ripple, flow, dir, fusion }, reduce (reduced motion), lite }
  function engine() {
    const S = new Map();
    const st = (p) => { const key = Math.round(p.l) + "," + Math.round(p.t); let s = S.get(key);
      if (!s) S.set(key, (s = { parts: [], ghosts: [], emit: 0, lastG: 0, zs: new Map(), aura: null, anchor: null, col: null, seen: 0 })); return s; };
    function zones(g, p, s, L, cy, o, now) {
      const D = Math.max(36, p.h * 0.1), T = now / 1000, Z = o.zfx || {}, seen = new Set();
      let fuse = null, busy = false;
      for (const z of p.zones || []) {
        const [x, y, w, h, k] = z, c = rgbAny(k); if (!c || w < 16 || h < 4) continue;
        const key = Math.round(y) + "|" + Math.round(h) + "|" + k; seen.add(key);
        const inside = cy >= y - 1 && cy <= y + h + 1;
        let zs = s.zs.get(key);
        if (!zs) { zs = { inside, from: null, rip: null, ripT: 0, y, h, t: now, pc: cy }; s.zs.set(key, zs); }
        else {
          // only a real touch counts: the zone didn't move or resize (no zoom / rescale) and we saw price a moment ago
          const stable = Math.abs(zs.y - y) <= 1.5 && Math.abs(zs.h - h) <= 1.5 && now - zs.t < 2000;
          if (!zs.inside && inside && stable) {
            zs.from = zs.pc < y ? "top" : "bottom";
            if (Z.ripple && !o.reduce && now - zs.ripT > 3000) { zs.rip = { t: now, x: clamp(L.x, x + 8, x + w - 8) }; zs.ripT = now; }
          }
          if (!inside) zs.from = null;
          Object.assign(zs, { inside, y, h, t: now, pc: cy });
        }
        const breath = o.reduce ? 1 : 0.82 + 0.18 * Math.sin(T * 2.1);
        const d = inside ? 0 : cy < y ? y - cy : cy - (y + h), near = !inside && d < D;
        if (inside) {
          if (Z.fusion && !fuse) fuse = c;
          if (Z.dir && zs.from) { strip(g, x, zs.from === "top" ? y : y + h, w, c, 0.75 * breath, 8); busy = busy || !o.reduce; }
        } else if (Z.near && near) strip(g, x, cy < y ? y : y + h, w, c, Math.pow(1 - d / D, 1.6) * 0.8, 7);
        if (Z.flow && (inside || near) && !o.reduce) {           // a soft light travelling round the outline
          const P = 2 * (w + h), head = ((T / 3.6) % 1) * P, spr = sprite(mix(c, WHITE, 0.3));
          for (let i = 0; i < 16; i++) { const [px, py] = perim(x, y, w, h, head - i * 5); g.globalAlpha = 0.7 * (1 - i / 16) * (inside ? 1 : 0.6); g.drawImage(spr, px - 5, py - 5, 10, 10); }
          g.globalAlpha = 1; busy = true;
        }
        if (zs.rip) {                                            // one ripple along the touched edge
          const u = (now - zs.rip.t) / 1100, ey = zs.from === "bottom" ? y + h : y;
          if (u >= 1) zs.rip = null;
          else { busy = true; g.lineWidth = 1.6;
            for (const uu of [u, u - 0.2]) { if (uu <= 0) continue; const rx = 6 + uu * Math.min(w * 0.45, 180);
              g.strokeStyle = rgba(mix(c, WHITE, 0.3), 0.7 * Math.pow(1 - uu, 1.5)); g.beginPath(); g.ellipse(zs.rip.x, ey, rx, rx * 0.18 + 2, 0, 0, Math.PI * 2); g.stroke(); } }
        }
      }
      for (const [key, zs] of s.zs) if (!seen.has(key) && now - zs.t > 3000) s.zs.delete(key);
      return { fuse, busy };
    }
    // draws every pane's effects; returns true while something is still moving (the caller keeps animating)
    function frame(g, panes, o, now, dt) {
      let busy = false; dt = clamp(dt || 0.016, 0, 0.1);
      const seenKeys = new Set();
      for (const p of panes) {
        const s = st(p); seenKeys.add(Math.round(p.l) + "," + Math.round(p.t)); s.seen = now;
        const L = p.live, base = L ? rgbAny(o.color) || rgbAny(L.c) || CYAN : s.col || CYAN;
        if (L) s.col = base;
        const cy = L ? (L.up ? L.y0 : L.y1) : 0, len = clamp(+o.len || 4, 1, 12), fade = clamp(+o.fade || 450, 150, 3000), op = clamp(o.op === undefined ? 0.15 : +o.op, 0, 1);
        g.save(); g.beginPath(); g.rect(p.l, p.t, p.w, p.h); g.clip();
        let fuse = null;
        if (L && o.zfx && (o.zfx.near || o.zfx.ripple || o.zfx.flow || o.zfx.dir || o.zfx.fusion)) { const r = zones(g, p, s, L, cy, o, now); fuse = r.fuse; busy = busy || r.busy; }
        if (L && o.fx === "mist") {                                 // soft cyan / violet mist round the live price
          const T = o.reduce ? 0 : now / 1000, cA = rgbAny(o.color), cols = cA ? [cA, mix(cA, WHITE, 0.3)] : [CYAN, VIOLET];
          const cx0 = L.x - len * L.sp * 0.45, R = Math.max(30, L.sp * 3.2), n = o.lite ? 3 : 6;
          for (let j = 0; j < n; j++) { const a = T * 0.22 * (j % 2 ? 1 : -1) + j * 1.05, x = cx0 + Math.cos(a) * len * L.sp * 0.55, y = cy + Math.sin(a * 1.3) * R * 0.45, r = R * (0.8 + 0.35 * Math.sin(j * 1.7));
            g.globalAlpha = op * 0.9; g.drawImage(sprite(cols[j % 2]), x - r, y - r, 2 * r, 2 * r); }
          g.globalAlpha = 1; busy = busy || !o.reduce;
        }
        if (L && o.fx === "vapor") {                                // smooth ribbons drifting back from the live candle
          const T = o.reduce ? 0 : now / 1000, ln = len * L.sp * 1.4, n = o.lite ? 2 : 3; g.lineCap = "round";
          for (let i = 0; i < n; i++) { const amp = Math.max(4, L.sp * 0.55) * (1 - i * 0.2), gr = g.createLinearGradient(L.x, 0, L.x - ln, 0);
            gr.addColorStop(0, rgba(mix(base, WHITE, 0.2), op * 1.5 * (1 - i * 0.25))); gr.addColorStop(1, rgba(base, 0));
            g.strokeStyle = gr; g.lineWidth = Math.max(2, L.bw * 0.75) * (1 - i * 0.25); g.beginPath();
            for (let k = 0; k <= 20; k++) { const f = k / 20, x = L.x - f * ln, y = cy - f * L.sp * 0.6 * (i + 0.5) + Math.sin(f * 5 + T * 1.7 + i * 2.1) * amp * f; k ? g.lineTo(x, y) : g.moveTo(x, y); }
            g.stroke(); }
          busy = busy || !o.reduce;
        }
        // Phantom Smoke: puffs leave the live candle's close and drift back (to the left) and up, then fade
        if (L && o.fx === "smoke" && !o.reduce) {
          s.emit += (o.lite ? 14 : 36) * dt;
          const cap = o.lite ? 16 : 48;
          while (s.emit >= 1 && s.parts.length < cap) { s.emit -= 1;
            s.parts.push({ dx: (Math.random() - 0.5) * L.bw * 0.7, dy: (Math.random() - 0.5) * Math.max(2, L.bw * 0.3), mx: -len * L.sp * (0.75 + 0.5 * Math.random()),
              my: -(L.sp * 0.9 + 6) * (0.3 + 0.6 * Math.random()), life: fade * (0.8 + 0.4 * Math.random()), age: 0, s0: L.bw * 0.55 + 2, s1: L.bw * 1.2 + L.sp * 0.7 + 6 }); }
          s.emit = Math.min(s.emit, 2);
        }
        if (s.parts.length) {
          if (L) s.anchor = { x: L.x, y: cy }; const A = s.anchor, spr = sprite(mix(base, WHITE, 0.25));
          for (let i = s.parts.length - 1; i >= 0; i--) { const q = s.parts[i]; q.age += dt * 1000; const u = q.age / q.life;
            if (u >= 1 || !A) { s.parts.splice(i, 1); continue; }
            const e = 1 - (1 - u) * (1 - u), r = q.s0 + (q.s1 - q.s0) * u;
            g.globalAlpha = op * (u < 0.12 ? u / 0.12 : 1) * Math.pow(1 - u, 1.4);
            g.drawImage(spr, A.x + q.dx + q.mx * e - r, A.y + q.dy + q.my * e - r, 2 * r, 2 * r); }
          g.globalAlpha = 1; busy = true;
        }
        // Afterimage: fading copies of the live body, sliding back
        if (L && o.trail && !o.reduce && now - s.lastG > (o.lite ? 120 : 70)) { s.lastG = now; s.ghosts.push({ t: now, y0: L.y0, y1: L.y1, bw: L.bw }); }
        if (s.ghosts.length) {
          for (let i = s.ghosts.length - 1; i >= 0; i--) { const q = s.ghosts[i], u = (now - q.t) / fade;
            if (u >= 1 || !L) { s.ghosts.splice(i, 1); continue; }
            const x = L.x - u * len * L.sp, a = Math.min(0.9, op * 1.6) * Math.pow(1 - u, 2), hh = Math.max(1, q.y1 - q.y0);
            g.fillStyle = rgba(base, a * 0.4); g.fillRect(x - q.bw / 2 - 2, q.y0 - 2, q.bw + 4, hh + 4);
            g.fillStyle = rgba(mix(base, WHITE, 0.15), a); g.fillRect(x - q.bw / 2, q.y0, q.bw, hh); }
          busy = true;
        }
        // Live candle aura (and Zone fusion: the glow takes the colour of the zone price is in)
        if (L && (o.aura || fuse)) {
          const target = fuse ? mix(base, fuse, 0.7) : base;
          s.aura = s.aura ? mix(s.aura, target, Math.min(1, dt * 5)) : target;
          if (Math.abs(s.aura[0] - target[0]) + Math.abs(s.aura[1] - target[1]) + Math.abs(s.aura[2] - target[2]) > 3) busy = true;
          const k = o.reduce ? 1 : 0.88 + 0.12 * Math.sin(now / 1000 * 2.2), R = Math.max(L.bw * 2.4, (L.lo - L.hi) * 0.7, 16), my = (L.y0 + L.y1) / 2;
          g.globalCompositeOperation = "lighter"; g.globalAlpha = (o.aura ? 0.32 : 0.24) * k;
          g.drawImage(sprite(s.aura), L.x - R, my - R * 0.9, 2 * R, 1.8 * R);
          g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; busy = busy || !o.reduce;
        } else s.aura = null;
        g.restore();
      }
      for (const [key, s] of S) if (!seenKeys.has(key) && now - s.seen > 4000) S.delete(key);
      return busy;
    }
    return { frame, reset() { S.clear(); } };
  }
  // ----- clarity: drawn once per change (not animated) -----
  // tile = { x, y, w, h, grid (32x18 brightness of the wallpaper, 0..1), vis (how much of it shows: opacity x (1 - dim)) }
  // rects = the charts' price areas (the canvases candles are drawn on). o = { contrast: off | soft | strong }
  // (Picture › Smart dim)
  const GW = 32, GH = 18, mapC = document.createElement("canvas"); mapC.width = GW; mapC.height = GH;
  const mapG = mapC.getContext("2d");
  function clarity(g, tile, rects, panes, o) {
    if (o.contrast && o.contrast !== "off" && tile.grid && tile.grid.length === GW * GH) {
      // Smart dim: only where the wallpaper is bright, a soft shade behind the chart (none where it's already dark)
      const img = mapG.createImageData(GW, GH), k = o.contrast === "strong" ? 0.72 : 0.5, vis = clamp(tile.vis === undefined ? 1 : tile.vis, 0, 1);
      let any = false;
      for (let i = 0; i < GW * GH; i++) { const e = clamp((tile.grid[i] * vis - 0.36) / 0.38, 0, 1), a = Math.round(255 * e * k); img.data[i * 4 + 3] = a; if (a > 4) any = true; }
      if (any) { mapG.putImageData(img, 0, 0); g.imageSmoothingEnabled = true; if (g.imageSmoothingQuality) g.imageSmoothingQuality = "high";
        for (const r of rects) { g.save(); g.beginPath(); g.rect(r.l, r.t, r.w, r.h); g.clip(); g.drawImage(mapC, tile.x, tile.y, tile.w, tile.h); g.restore(); } }
    }
  }
  window.PriismAtmo = { engine, clarity, sprite, GW, GH };
})();

// Broad, translucent highlighter. Nested strokes fade by age without
// stacking a new DOM element at every pointer sample.
window.PriismMarker = function () {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483645;overflow:hidden";
  const paths = Array.from({length:6}, () => {
    const path = document.createElementNS(ns, "path");
    for (const [k,v] of Object.entries({fill:"none",stroke:"currentColor","stroke-linecap":"round","stroke-linejoin":"round","stroke-opacity":".105"})) path.setAttribute(k,v);
    svg.append(path);
    return path;
  });
  const head = document.createElementNS(ns,"circle");
  head.setAttribute("fill","currentColor");
  head.setAttribute("fill-opacity",".58");
  svg.append(head);
  let points = [], frame = 0, idle, radius, strength, ink;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function draw(now) {
    frame = 0;
    points = points.filter(p => now - p.t < 720);
    const last = points.at(-1);
    if (last) {
      head.setAttribute("cx",last.x); head.setAttribute("cy",last.y);
    }
    for (let i=0; i<paths.length; i++) {
      const start = points.findIndex(p => now - p.t < 720 - i*110);
      paths[i].setAttribute("d", start < 0 || start === points.length-1 ? "" :
        "M" + points.slice(start).map(p => p.x + " " + p.y).join("L"));
    }
    if (points.length > 1) frame = requestAnimationFrame(draw);
  }
  function hide() {
    clearTimeout(idle); cancelAnimationFrame(frame); frame = 0;
    points = []; svg.remove();
  }
  function move(x,y,cfg,precise,color = cfg.color,pulse = false) {
    const now = performance.now(), prev = points.at(-1);
    if (ink !== color) {
      ink = color;
      svg.style.color = /^#[a-f0-9]{6}$/i.test(color) ? color : "#90adff";
    }
    const r = Math.max(8, Math.min(100, Number(cfg.pointerCircleSize)||20));
    if (radius !== r) {
      radius = r; head.setAttribute("r", r);
      for (const p of paths) p.setAttribute("stroke-width",r*1.88);
    }
    const alpha = Math.min(1, Math.max(.05,(Number(cfg.pointerLight)||55)/100)) * (precise ? .35 : 1);
    if (strength !== alpha) { strength = alpha; svg.style.opacity = String(alpha); }
    if (pulse && cfg.pointerPulse && !precise && !reduced.matches && !cfg.powerSaver)
      head.animate([{fillOpacity:.92},{fillOpacity:.58}],{duration:220});
    if (precise || !cfg.pointerTrail || cfg.powerSaver || reduced.matches ||
        (prev && (now-prev.t > 170 || Math.hypot(x-prev.x,y-prev.y) > 350))) points = [];
    if (points.length && now-prev.t < 7) points.pop();
    points.push({x,y,t:now});
    if (!svg.isConnected) document.documentElement.append(svg);
    if (!frame) frame = requestAnimationFrame(draw);
    clearTimeout(idle); idle = setTimeout(hide,1500);
  }
  return {move,hide};
};

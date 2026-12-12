(function () {
  var c = document.getElementById('net');
  if (!c) return;

  /* =====================  PARAMETRI (modifica questi numeri)  ===================== */
  var CFG = {
    INTERLUDES: true,   // false = solo il telo (con i parametri che variano), niente cambio di effetto
    DRIFT: true,        // false = i parametri del telo restano fissi
    MAIN_MIN: 30,       // secondi minimi di telo prima di un intermezzo. default 45
    MAIN_MAX: 60,       // secondi massimi. dafault 90
    INTER_MIN: 20,      // durata minima di un intermezzo (orizzonte o nodi) default 20
    INTER_MAX: 30,      // durata massima . default 30
    FADE: 3             // secondi di dissolvenza incrociata
  };
  // Telo 3D (effetto principale)
  var TELO = {
    COLS: 40, ROWS: 24, COLS_M: 24, ROWS_M: 14,   // densità maglia (desktop / schermi piccoli)
    AMP: 0.3, ROT: 1, SWEEP: 1, ALPHA: 0.15,      // valori iniziali: pieghe, rotazione, spostamento, opacità linee
    SPEED: 0.45,                                  // velocità delle onde
    DOTS: 0.4,                                    // opacità dei nodi (0 = nessun nodo)
    TOKENS: 12, LOGOS: 3, TOKEN_SIZE: 0.05, LOGO_SIZE: 0.09,
    RIPPLE: 9                                     // increspatura col mouse in px (0 = off)
  };
  // Intervalli entro cui i parametri del telo si spostano da soli (sempre a transizione lenta)
  var RANGE = { AMP: [0.18, 0.42], ROT: [0.6, 1.4], SWEEP: [0.6, 1.3], ALPHA: [0.10, 0.16] };
  // Orizzonte (maglia vista dal basso)
  var ORIZ = { COLS: 44, ROWS: 26, COLS_M: 26, ROWS_M: 15, AMP: 0.15, SPEED: 0.35, ALPHA: 0.17,
               TOKENS: 14, LOGOS: 3, TOKEN_SIZE: 14, LOGO_SIZE: 24, RIPPLE: 7 };
  // Nodi sparsi
  var NODI = { MAX: 80, MIN: 26, LINK: 150, ALPHA: 0.16 };
  /* ================================================================================ */

  var GREEN = '0,255,136';
  var ctx = c.getContext('2d');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, small = false;
  var mouse = { x: -9999, y: -9999 };
  c.style.webkitMaskImage = c.style.maskImage = 'linear-gradient(to bottom, transparent 0%, #000 14%)';

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function hex(x, y, r) {
    ctx.beginPath();
    for (var i = 0; i < 6; i++) {
      var a = Math.PI / 3 * i + Math.PI / 6, px = x + r * Math.cos(a), py = y + r * Math.sin(a);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
  function drawToken(x, y, rad, f, logo) {
    ctx.lineWidth = logo ? 1.6 : 1.2;
    ctx.strokeStyle = 'rgba(' + GREEN + ',' + (f * (logo ? 0.8 : 0.55)).toFixed(3) + ')';
    ctx.fillStyle = 'rgba(4,32,19,' + (f * 0.7).toFixed(3) + ')';
    hex(x, y, rad); ctx.fill(); ctx.stroke();
    if (logo) {
      ctx.fillStyle = 'rgba(' + GREEN + ',' + (f * 0.9).toFixed(3) + ')';
      ctx.font = '900 ' + Math.round(rad * 1.1) + 'px Consolas, monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('$', x, y + rad * 0.06);
    }
  }

  /* ============================== TELO 3D ============================== */
  var telo = (function () {
    var SX = 2.4, SY = 1.35, D = 3.4, NB = 4;
    var F = 1, cols = 0, rows = 0, pts, dep, tokens = [];
    var p = { AMP: TELO.AMP, ROT: TELO.ROT, SWEEP: TELO.SWEEP, ALPHA: TELO.ALPHA };
    var tgt = { AMP: p.AMP, ROT: p.ROT, SWEEP: p.SWEEP, ALPHA: p.ALPHA };
    var nextPick = 0, ph = 0;
    var cr, sr, cp, sp, cy, sy, tx, ty;
    var P = { x: 0, y: 0, d: 1, s: 1 };

    function init() {
      F = Math.min(W, H) * 0.9 + W * 0.1;
      cols = small ? TELO.COLS_M : TELO.COLS; rows = small ? TELO.ROWS_M : TELO.ROWS;
      pts = new Float32Array((rows + 1) * (cols + 1) * 2); dep = new Float32Array((rows + 1) * (cols + 1));
      tokens = [];
      var n = small ? Math.round(TELO.TOKENS * 0.6) : TELO.TOKENS;
      for (var i = 0; i < n; i++) tokens.push({ u: rnd(-1, 1), v: rnd(-1, 1), du: rnd(-0.02, 0.02), dv: rnd(-0.02, 0.02), logo: i < TELO.LOGOS });
    }
    function drift(t, dt) {
      if (!CFG.DRIFT || reduce) return;
      var k;
      if (t >= nextPick) { for (k in RANGE) tgt[k] = rnd(RANGE[k][0], RANGE[k][1]); nextPick = t + rnd(12, 25); }
      var f = 1 - Math.exp(-dt / 8);
      for (k in p) p[k] += (tgt[k] - p[k]) * f;
    }
    function setView(t) {
      var R = p.ROT, S = p.SWEEP;
      var roll = -0.3 + 0.35 * R * Math.sin(t * 0.05), pitch = -0.95 + 0.2 * R * Math.sin(t * 0.07 + 1), yaw = 0.15 + 0.6 * R * Math.sin(t * 0.09);
      cr = Math.cos(roll); sr = Math.sin(roll); cp = Math.cos(pitch); sp = Math.sin(pitch); cy = Math.cos(yaw); sy = Math.sin(yaw);
      tx = 1.5 * S * Math.sin(t * 0.07); ty = 0.2 * S * Math.sin(t * 0.045 + 2);
    }
    function pos(u, v, o) {
      var lx = u * SX, ly = v * SY;
      var lz = p.AMP * (Math.sin(u * 2.4 + ph) + 0.6 * Math.sin(v * 3.1 - ph * 0.8 + u) + 0.35 * Math.sin(u * 4 + v * 2 + ph * 1.5)) / 1.95;
      var x1 = lx * cr - ly * sr, y1 = lx * sr + ly * cr;
      var y2 = y1 * cp - lz * sp, z2 = y1 * sp + lz * cp;
      var x3 = x1 * cy + z2 * sy, z3 = -x1 * sy + z2 * cy;
      var d = z3 + D; if (d < 0.5) d = 0.5;
      o.d = d; o.s = F / d; o.x = W / 2 + (x3 + tx) * o.s; o.y = H / 2 + (y2 + ty) * o.s;
    }
    function bucket(d) { var b = Math.floor((d - 2.2) / 2.2 * NB); return b < 0 ? 0 : (b >= NB ? NB - 1 : b); }

    function draw(t, dt, alpha) {
      drift(t, dt); ph += dt * TELO.SPEED; setView(t);
      ctx.globalAlpha = alpha;
      var r, k, i, idx, u, v, n2, b, C1 = cols + 1, mouseOn = TELO.RIPPLE > 0 && mouse.x > -9000;
      for (r = 0; r <= rows; r++) {
        v = r / rows * 2 - 1;
        for (k = 0; k <= cols; k++) {
          u = k / cols * 2 - 1; pos(u, v, P); idx = r * C1 + k;
          if (mouseOn) {
            var dx = P.x - mouse.x, dy = P.y - mouse.y, dd = dx * dx + dy * dy;
            if (dd < 40000) P.y -= TELO.RIPPLE * Math.exp(-dd / 14000) * Math.sin(Math.sqrt(dd) * 0.05 - t * 3);
          }
          pts[idx * 2] = P.x; pts[idx * 2 + 1] = P.y; dep[idx] = P.d;
        }
      }
      ctx.lineWidth = 1;
      for (b = 0; b < NB; b++) {
        ctx.strokeStyle = 'rgba(' + GREEN + ',' + (p.ALPHA * (1 - b * 0.2)).toFixed(3) + ')';
        ctx.beginPath();
        for (r = 0; r <= rows; r++) for (k = 0; k <= cols; k++) {
          idx = r * C1 + k;
          if (k < cols && bucket((dep[idx] + dep[idx + 1]) / 2) === b) { ctx.moveTo(pts[idx * 2], pts[idx * 2 + 1]); ctx.lineTo(pts[idx * 2 + 2], pts[idx * 2 + 3]); }
          if (r < rows) { n2 = idx + C1; if (bucket((dep[idx] + dep[n2]) / 2) === b) { ctx.moveTo(pts[idx * 2], pts[idx * 2 + 1]); ctx.lineTo(pts[n2 * 2], pts[n2 * 2 + 1]); } }
        }
        ctx.stroke();
      }
      if (TELO.DOTS > 0) {
        ctx.fillStyle = 'rgba(' + GREEN + ',' + TELO.DOTS + ')'; ctx.beginPath();
        for (idx = 0; idx < (rows + 1) * C1; idx++) {
          var rr = Math.max(0.7, 2.6 / dep[idx]);
          ctx.moveTo(pts[idx * 2] + rr, pts[idx * 2 + 1]); ctx.arc(pts[idx * 2], pts[idx * 2 + 1], rr, 0, 6.2832);
        }
        ctx.fill();
      }
      var list = [];
      for (i = 0; i < tokens.length; i++) {
        var tk = tokens[i];
        tk.u += tk.du * dt; tk.v += tk.dv * dt;
        if (tk.u > 1) tk.u = -1; else if (tk.u < -1) tk.u = 1;
        if (tk.v > 1) tk.v = -1; else if (tk.v < -1) tk.v = 1;
        pos(tk.u, tk.v, P);
        list.push({ x: P.x, y: P.y, d: P.d, s: P.s, logo: tk.logo, e: Math.min(1, (1 - Math.abs(tk.u)) * 5, (1 - Math.abs(tk.v)) * 5) });
      }
      list.sort(function (a, b2) { return b2.d - a.d; });
      for (i = 0; i < list.length; i++) {
        var o = list[i], rad = (o.logo ? TELO.LOGO_SIZE : TELO.TOKEN_SIZE) * o.s;
        if (rad < 3) continue;
        var f2 = o.e * Math.min(1, 1.6 - (o.d - 2) * 0.25);
        if (f2 > 0) drawToken(o.x, o.y, rad, f2, o.logo);
      }
      ctx.globalAlpha = 1;
    }
    return { init: init, draw: draw };
  })();

  /* ============================== ORIZZONTE ============================== */
  var oriz = (function () {
    var cols = 0, rows = 0, pts, tokens = [], P = { x: 0, y: 0, d: 1 };
    function init() {
      cols = small ? ORIZ.COLS_M : ORIZ.COLS; rows = small ? ORIZ.ROWS_M : ORIZ.ROWS;
      pts = new Float32Array((rows + 1) * (cols + 1) * 2); tokens = [];
      var n = small ? Math.round(ORIZ.TOKENS * 0.6) : ORIZ.TOKENS;
      for (var i = 0; i < n; i++) tokens.push({ u: rnd(-1.6, 1.6), v: Math.random(), du: rnd(-0.02, 0.02), dv: -rnd(0.006, 0.014), logo: i < ORIZ.LOGOS });
    }
    function height(x, zw, t) {
      var s = ORIZ.SPEED;
      return ORIZ.AMP * (Math.sin(x * 1.7 + t * s + zw * 3.2) + 0.6 * Math.sin(zw * 5.1 - t * s * 0.8 + x * 0.9) + 0.35 * Math.sin(x * 3.1 + zw * 1.3 + t * s * 1.6)) / 1.95;
    }
    function proj(x, zw, y, o) { var d = 1 + zw * 4; o.d = d; o.x = W / 2 + x * W * 0.5 / d; o.y = H * 0.36 + (1.2 - y) * H * 0.55 / d; }
    function draw(t, dt, alpha) {
      ctx.globalAlpha = alpha;
      var r, k, i, idx, x, zw, mouseOn = ORIZ.RIPPLE > 0 && mouse.x > -9000, C1 = cols + 1;
      for (r = 0; r <= rows; r++) {
        zw = r / rows;
        for (k = 0; k <= cols; k++) {
          x = (k / cols * 2 - 1) * 1.6; proj(x, zw, height(x, zw, t), P);
          if (mouseOn) {
            var dx = P.x - mouse.x, dy = P.y - mouse.y, dd = dx * dx + dy * dy;
            if (dd < 40000) P.y -= ORIZ.RIPPLE * Math.exp(-dd / 14000) * Math.sin(Math.sqrt(dd) * 0.05 - t * 3) / P.d;
          }
          idx = (r * C1 + k) * 2; pts[idx] = P.x; pts[idx + 1] = P.y;
        }
      }
      ctx.lineWidth = 1;
      for (r = 0; r <= rows; r++) {
        zw = r / rows;
        ctx.strokeStyle = 'rgba(' + GREEN + ',' + (ORIZ.ALPHA * (0.3 + 0.7 * (1 - zw)) * Math.min(1, zw * 8 + 0.15)).toFixed(3) + ')';
        ctx.beginPath();
        for (k = 0; k <= cols; k++) { idx = (r * C1 + k) * 2; if (k === 0) ctx.moveTo(pts[idx], pts[idx + 1]); else ctx.lineTo(pts[idx], pts[idx + 1]); }
        if (r < rows) for (k = 0; k <= cols; k++) { idx = (r * C1 + k) * 2; var n2 = ((r + 1) * C1 + k) * 2; ctx.moveTo(pts[idx], pts[idx + 1]); ctx.lineTo(pts[n2], pts[n2 + 1]); }
        ctx.stroke();
      }
      var list = tokens.slice().sort(function (a, b) { return b.v - a.v; });
      for (i = 0; i < list.length; i++) {
        var tk = list[i];
        tk.u += tk.du * dt; tk.v += tk.dv * dt;
        if (tk.v < 0) { tk.v = 1; tk.u = rnd(-1.6, 1.6); }
        if (tk.u > 1.6) tk.u = -1.6; else if (tk.u < -1.6) tk.u = 1.6;
        proj(tk.u, tk.v, height(tk.u, tk.v, t) + 0.015, P);
        var fade = Math.min(1, tk.v * 6, (1 - tk.v) * 6 + 0.25) * (0.35 + 0.65 * (1 - tk.v));
        var rad = (tk.logo ? ORIZ.LOGO_SIZE : ORIZ.TOKEN_SIZE) / P.d * 1.15;
        if (rad >= 2.5) drawToken(P.x, P.y, rad, fade, tk.logo);
      }
      ctx.globalAlpha = 1;
    }
    return { init: init, draw: draw };
  })();

  /* ============================== NODI SPARSI ============================== */
  var nodi = (function () {
    var nodes = [], LINK = 150;
    function init() {
      LINK = small ? 110 : NODI.LINK; nodes = [];
      var n = Math.round(Math.min(NODI.MAX, Math.max(NODI.MIN, (W * H) / 20000)));
      for (var i = 0; i < n; i++) nodes.push({ x: rnd(0, W), y: rnd(0, H), vx: rnd(-0.14, 0.14), vy: rnd(-0.14, 0.14), r: rnd(1.2, 2.5), hex: Math.random() < 0.1 });
    }
    function draw(t, dt, alpha) {
      ctx.globalAlpha = alpha;
      var i, j, a, b, dx, dy, d, m = dt * 60;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i]; a.x += a.vx * m; a.y += a.vy * m;
        if (a.x < -20) a.x = W + 20; else if (a.x > W + 20) a.x = -20;
        if (a.y < -20) a.y = H + 20; else if (a.y > H + 20) a.y = -20;
      }
      ctx.lineWidth = 1;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j]; dx = a.x - b.x; dy = a.y - b.y; d = Math.sqrt(dx * dx + dy * dy);
          if (d < LINK) { ctx.strokeStyle = 'rgba(' + GREEN + ',' + ((1 - d / LINK) * NODI.ALPHA).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        dx = a.x - mouse.x; dy = a.y - mouse.y; d = Math.sqrt(dx * dx + dy * dy);
        if (d < LINK * 1.4) { ctx.strokeStyle = 'rgba(' + GREEN + ',' + ((1 - d / (LINK * 1.4)) * 0.35).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      }
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        if (a.hex) { ctx.strokeStyle = 'rgba(' + GREEN + ',0.4)'; ctx.fillStyle = 'rgba(4,32,19,0.6)'; ctx.lineWidth = 1; hex(a.x, a.y, 6); ctx.fill(); ctx.stroke(); }
        else { ctx.fillStyle = 'rgba(' + GREEN + ',0.35)'; ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.2832); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
    }
    return { init: init, draw: draw };
  })();

  /* ============================== REGIA (cambio effetti) ============================== */
  var effects = { telo: telo, orizzonte: oriz, nodi: nodi };
  var seq = [], seg = null, lastInter = null;

  function plan() {
    seq = [{ type: 'hold', a: 'telo', dur: rnd(CFG.MAIN_MIN, CFG.MAIN_MAX) }];
    if (CFG.INTERLUDES) {
      var opts = ['orizzonte', 'nodi'].filter(function (x) { return x !== lastInter; });
      var pick = opts[Math.floor(Math.random() * opts.length)];
      lastInter = pick;
      seq.push({ type: 'fade', a: 'telo', b: pick, dur: CFG.FADE });
      seq.push({ type: 'hold', a: pick, dur: rnd(CFG.INTER_MIN, CFG.INTER_MAX) });
      seq.push({ type: 'fade', a: pick, b: 'telo', dur: CFG.FADE });
    }
  }
  function advance(t) {
    while (!seg || t >= seg.end) {
      if (!seq.length) plan();
      var s = seq.shift();
      s.start = seg ? seg.end : t; s.end = s.start + s.dur; seg = s;
    }
  }
  function render(t, dt) {
    ctx.clearRect(0, 0, W, H);
    advance(t);
    if (seg.type === 'hold') { effects[seg.a].draw(t, dt, 1); return; }
    var x = Math.min(1, Math.max(0, (t - seg.start) / seg.dur)), q = x * x * (3 - 2 * x);
    effects[seg.a].draw(t, dt, 1 - q);
    effects[seg.b].draw(t, dt, q);
  }

  /* ============================== CICLO ============================== */
  var raf = null, tick = 0, t0 = performance.now(), last = t0;

  function init() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    small = W < 700;
    telo.init(); oriz.init(); nodi.init();
  }
  function staticFrame() { ctx.clearRect(0, 0, W, H); telo.draw(3, 0, 1); }

  function loop() {
    raf = requestAnimationFrame(loop);
    if (small && (tick++ & 1)) return; // 30 fps su schermi piccoli
    var now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
    render((now - t0) / 1000, dt);
  }
  function start() { if (!raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }

  init();
  if (reduce) staticFrame(); else start();

  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { init(); if (reduce) staticFrame(); }, 150);
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else { seg = null; seq = []; start(); }
  });
  if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
    window.addEventListener('mousemove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('mouseout', function () { mouse.x = mouse.y = -9999; });
  }
})();

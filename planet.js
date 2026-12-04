
(function () {
  var cv = document.getElementById('planet'); if (!cv) return;
  var ctx = cv.getContext('2d'), d = cv.dataset;
  var KIND = d.kind || 'rocky', C1 = d.c1 || '#FF9A6B', C2 = d.c2 || '#6E1F10', RING = d.ring || '190,240,230';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, field = null, LIVE = [], mx = -1, my = -1, mxs = 0, mys = 0, mxt = 0, myt = 0, cvx = 0, cvy = 0, lmt = 0, spx = 0, spy = 0, svx = 0, svy = 0, near = 0, feats = [];
  function hexA(h, a) { h = h.replace('#', ''); return 'rgba(' + parseInt(h.slice(0, 2), 16) + ',' + parseInt(h.slice(2, 4), 16) + ',' + parseInt(h.slice(4, 6), 16) + ',' + a + ')'; }
  function build() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return false;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    field = document.createElement('canvas'); field.width = cv.width; field.height = cv.height; var f = field.getContext('2d'); f.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (var k = 0; k < (W < 760 ? 260 : 700); k++) { var b = Math.random(); f.fillStyle = 'rgba(' + (b > 0.92 ? '200,215,255' : '255,255,255') + ',' + (0.08 + b * 0.5).toFixed(2) + ')'; var s = b > 0.985 ? 1.5 : b > 0.85 ? 1 : 0.6; f.fillRect(Math.random() * W, Math.random() * H, s, s); }
    LIVE = []; for (var i = 0; i < (W < 760 ? 80 : 200); i++) LIVE.push({ x: Math.random() * W, y: Math.random() * H, s: Math.random() < 0.15 ? 1.7 : 1.1, a: 0.3 + Math.random() * 0.5, ox: 0, oy: 0, tw: Math.random() * 6.28 });
    feats = []; for (var j = 0; j < 9; j++) feats.push({ lat: (Math.random() - 0.5) * 1.6, lon: Math.random() * 6.283, r: 0.06 + Math.random() * 0.14 });
    return true;
  }
  function frame(now) {
    if (!field && !build()) { requestAnimationFrame(frame); return; }
    var dt = 16; mxs += (mxt - mxs) * 0.07; mys += (myt - mys) * 0.07; cvx *= 0.86; cvy *= 0.86;
    if (!reduce) { svx += -spx * 0.045 - svx * 0.16 + cvx * 0.9; svy += -spy * 0.045 - svy * 0.16 + cvy * 0.9; spx += svx; spy += svy; }
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#020308'; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(field, -mxs * 14, -mys * 9, W, H);
    for (var i = 0; i < LIVE.length; i++) { var L = LIVE[i], bx = L.x - mxs * 30, by = L.y - mys * 20, tx = 0, ty = 0;
      if (mx >= 0) { var dx = bx - mx, dy = by - my, dd = Math.hypot(dx, dy); if (dd < 150 && dd > 0.1) { var fo = Math.pow(1 - dd / 150, 2) * 22; tx = dx / dd * fo - cvx * 6 * (1 - dd / 150); ty = dy / dd * fo - cvy * 6 * (1 - dd / 150); } }
      L.ox += (tx - L.ox) * 0.08; L.oy += (ty - L.oy) * 0.08;
      var lit = mx >= 0 ? Math.max(0, 1 - Math.hypot(bx + L.ox - mx, by + L.oy - my) / 200) : 0, a = Math.min(1, L.a * (reduce ? 1 : 0.75 + 0.25 * Math.sin(now / 700 + L.tw)) + lit * 0.5);
      ctx.fillStyle = 'rgba(' + (lit > 0.3 ? '255,240,215' : '230,236,255') + ',' + a.toFixed(3) + ')'; ctx.fillRect(bx + L.ox, by + L.oy, L.s + lit, L.s + lit); }
    var narrow = W < 900, R = narrow ? Math.min(W, H) * 0.3 : Math.min(W * 0.21, H * 0.36), cx = (narrow ? W * 0.62 : W * 0.75) + spx * 1.2 - mxs * 26, cy = (narrow ? H * 0.3 : H * 0.5) + spy * 1.2 - mys * 18;
    if (mx >= 0) { var pd = Math.hypot(mx - cx, my - cy); near += ((pd < R * 2 ? 1 - pd / (R * 2) : 0) - near) * 0.06; }
    var LX = -0.62 + mxs * 0.5, LY = -0.5 + mys * 0.4;
    ctx.globalCompositeOperation = 'lighter';
    var sg = ctx.createRadialGradient(-W * 0.05, -H * 0.1, 0, -W * 0.05, -H * 0.1, Math.max(W, H) * 0.7); sg.addColorStop(0, 'rgba(255,214,160,.16)'); sg.addColorStop(1, 'rgba(255,214,160,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
    var gl = ctx.createRadialGradient(cx, cy, R * 0.8, cx, cy, R * (1.8 + near * 0.4)); gl.addColorStop(0, hexA(C1, 0.22 + near * 0.12)); gl.addColorStop(1, hexA(C1, 0)); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cx, cy, R * 2.3, 0, 6.283); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    var tilt = 0.28 + mys * 0.1;
    if (KIND === 'ringed') { ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.35); ctx.strokeStyle = 'rgba(' + RING + ',.35)'; ctx.lineWidth = R * 0.22; ctx.beginPath(); ctx.ellipse(0, 0, R * 1.95, R * 1.95 * tilt, 0, Math.PI, 2 * Math.PI); ctx.stroke(); ctx.strokeStyle = 'rgba(' + RING + ',.18)'; ctx.lineWidth = R * 0.08; ctx.beginPath(); ctx.ellipse(0, 0, R * 2.3, R * 2.3 * tilt, 0, Math.PI, 2 * Math.PI); ctx.stroke(); ctx.restore(); }
    var g = ctx.createRadialGradient(cx + LX * R * 0.6, cy + LY * R * 0.6, R * 0.05, cx, cy, R * 1.02); g.addColorStop(0, C1); g.addColorStop(0.5, C2); g.addColorStop(1, '#010206');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.283); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.283); ctx.clip();
    var spin = reduce ? 0 : now / 26000;
    if (KIND === 'gas' || KIND === 'dusty') { for (var k = -6; k <= 6; k++) { var yy = cy + k * R * 0.16 + Math.sin(spin * 3 + k) * R * 0.02; ctx.fillStyle = k % 2 ? 'rgba(255,246,230,.07)' : 'rgba(0,0,0,.13)'; ctx.fillRect(cx - R, yy - R * 0.05, R * 2, R * 0.1 + (k % 3 === 0 ? R * 0.04 : 0)); } }
    if (KIND === 'rocky' || KIND === 'moon' || KIND === 'ice') { for (var q = 0; q < feats.length; q++) { var ft = feats[q], lon = ft.lon + spin, cl = Math.cos(lon); if (cl < -0.1) continue; var fx = cx + Math.sin(lon) * Math.cos(ft.lat) * R, fy = cy + Math.sin(ft.lat) * R; ctx.fillStyle = KIND === 'ice' ? 'rgba(255,255,255,' + (0.12 * cl).toFixed(3) + ')' : 'rgba(0,0,0,' + (0.22 * Math.max(0, cl)).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(fx, fy, ft.r * R * Math.max(0.15, cl), ft.r * R, 0, 0, 6.283); ctx.fill(); } }
    if (KIND === 'ice') { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(cx, cy - R * 0.9, R * 0.55, R * 0.18, 0, 0, 6.283); ctx.fill(); }
    var sh = ctx.createRadialGradient(cx + LX * R * 0.9, cy + LY * R * 0.9, R * 0.3, cx, cy, R * 1.15); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(0.7, 'rgba(0,0,0,.25)'); sh.addColorStop(1, 'rgba(0,0,0,.75)'); ctx.fillStyle = sh; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = hexA(C1, 0.35 + near * 0.25); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI * 1.05 + LX * 0.3, Math.PI * 1.75 + LX * 0.3); ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
    if (KIND === 'ringed') { ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.35); ctx.strokeStyle = 'rgba(' + RING + ',.6)'; ctx.lineWidth = R * 0.22; ctx.beginPath(); ctx.ellipse(0, 0, R * 1.95, R * 1.95 * tilt, 0, 0, Math.PI); ctx.stroke(); ctx.strokeStyle = 'rgba(' + RING + ',.25)'; ctx.lineWidth = R * 0.08; ctx.beginPath(); ctx.ellipse(0, 0, R * 2.3, R * 2.3 * tilt, 0, 0, Math.PI); ctx.stroke(); ctx.restore(); }
    if (KIND === 'moon') { var ma = reduce ? 1 : now / 4200, mxp = cx + Math.cos(ma) * R * 1.7, myp = cy + Math.sin(ma) * R * 0.45, mr = R * 0.16, front = Math.sin(ma) > 0; if (front || true) { var mg = ctx.createRadialGradient(mxp + LX * mr * 0.5, myp + LY * mr * 0.5, 0, mxp, myp, mr); mg.addColorStop(0, '#E6E8EE'); mg.addColorStop(0.6, '#4A4E5C'); mg.addColorStop(1, '#0A0C12'); ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mxp, myp, mr, 0, 6.283); ctx.fill(); } }
    if (!reduce || !frame.once) { frame.once = true; requestAnimationFrame(frame); }
  }
  var host = cv.parentElement;
  host.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(), nx = e.clientX - r.left, ny = e.clientY - r.top, t = performance.now(); if (mx >= 0 && lmt) { var dt = Math.max(8, t - lmt); cvx = cvx * 0.5 + Math.max(-3, Math.min(3, (nx - mx) / dt)) * 0.5; cvy = cvy * 0.5 + Math.max(-3, Math.min(3, (ny - my) / dt)) * 0.5; } lmt = t; mx = nx; my = ny; mxt = mx / r.width - 0.5; myt = my / r.height - 0.5; });
  host.addEventListener('pointerleave', function () { mx = my = -1; mxt = myt = 0; });
  if (window.ResizeObserver) new ResizeObserver(function () { field = null; }).observe(cv);
  requestAnimationFrame(frame);
})();

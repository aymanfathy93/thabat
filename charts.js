/* الرسومات */
var C = (function () {
  var G = '#0f5c4d', RED = '#d0362b', INK = '#1b2e2a', MUT = '#6a7b76';
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function f(v, d) { if (v === null || v === undefined || v === '' || !isFinite(v)) return '-'; v = +v; var a = Math.abs(v); return String(+v.toFixed(d !== undefined ? d : a >= 100 ? 1 : a >= 1 ? 2 : 4)); }
  function txt(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.s || 11) + '" fill="' + (o.c || MUT) + '" text-anchor="' + (o.a || 'middle') + '"' + (o.b ? ' font-weight="700"' : '') + '>' + esc(s) + '</text>'; }
  function svg(w, h, b, cls) { return '<svg class="' + (cls || 'ch') + '" viewBox="0 0 ' + w + ' ' + h + '" direction="ltr" role="img">' + b + '</svg>'; }
  function when(t) { return t.slice(8, 10) + '/' + t.slice(5, 7) + ' ' + t.slice(11, 16); }
  function control(p, rows, L, o) {
    o = o || {}; var w = o.w || 760, h = o.h || 280, mini = o.mini, pl = mini ? 4 : 10, pr = mini ? 4 : 92, pt = mini ? 6 : 18, pb = mini ? 6 : 24; rows = rows.slice(-(o.last || 60));
    if (!rows.length) return '<div class="nodata">لا توجد قراءات</div>';
    var pct = p.type === 'attr' ? 100 : 1, ys = []; rows.forEach(function (r) { ys.push(r.x); if (L) ys.push(r.ucl, r.lcl); });
    if (!mini && p.type !== 'attr') { var lo0 = Math.min.apply(null, ys), hi0 = Math.max.apply(null, ys), sp = (hi0 - lo0) || 1; if (SPC.num(p.usl) && p.usl - hi0 < sp * 0.6) ys.push(+p.usl); if (SPC.num(p.lsl) && lo0 - p.lsl < sp * 0.6) ys.push(+p.lsl); }
    var lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys), g = (hi - lo) * 0.07 || 1; lo -= g; hi += g;
    var X = function (i) { return pl + (rows.length < 2 ? 0.5 : i / (rows.length - 1)) * (w - pl - pr - 12) + 6; }, Y = function (v) { return pt + (hi - v) / (hi - lo) * (h - pt - pb); }, b = '';
    var x2 = w - pr;
    if (L && p.type !== 'attr') {
      var s = L.sigma; [[3, '#fbe9d8'], [2, '#eef3d9'], [1, '#d9eee4']].forEach(function (z) { b += '<rect x="' + pl + '" width="' + (x2 - pl) + '" y="' + Y(L.cl + z[0] * s) + '" height="' + (Y(L.cl - z[0] * s) - Y(L.cl + z[0] * s)) + '" fill="' + z[1] + '"/>'; });
      [[L.cl + 3 * s, 'حد التحكم الأعلى'], [L.cl, 'المتوسط'], [L.cl - 3 * s, 'حد التحكم الأدنى']].forEach(function (z, i) { b += '<line x1="' + pl + '" x2="' + x2 + '" y1="' + Y(z[0]) + '" y2="' + Y(z[0]) + '" stroke="' + (i === 1 ? G : '#c47a2c') + '" stroke-width="' + (mini ? 1 : 1.5) + '"/>'; if (!mini) b += txt(x2 + 6, Y(z[0]) - 2, z[1], { a: 'start', s: 9.5 }) + txt(x2 + 6, Y(z[0]) + 11, f(z[0]), { a: 'start', c: INK, b: 1 }); });
    } else if (L) {
      var up = '', dn = ''; rows.forEach(function (r, i) { up += (i ? 'L' : 'M') + X(i) + ' ' + Y(r.ucl); dn += (i ? 'L' : 'M') + X(i) + ' ' + Y(r.lcl); });
      b += '<path d="' + up + '" fill="none" stroke="#c47a2c"/><path d="' + dn + '" fill="none" stroke="#c47a2c"/><line x1="' + pl + '" x2="' + x2 + '" y1="' + Y(L.cl) + '" y2="' + Y(L.cl) + '" stroke="' + G + '"/>'; if (!mini) b += txt(x2 + 6, Y(L.cl) - 2, 'متوسط المعيب', { a: 'start', s: 9.5 }) + txt(x2 + 6, Y(L.cl) + 11, f(L.cl * 100, 1) + '%', { a: 'start', c: INK, b: 1 });
    }
    if (!mini && p.type !== 'attr') [['usl', 'المواصفة العليا'], ['lsl', 'المواصفة الدنيا']].forEach(function (z) { var v = p[z[0]]; if (SPC.num(v) && v > lo && v < hi) b += '<line x1="' + pl + '" x2="' + x2 + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + RED + '" stroke-dasharray="6 4"/>' + txt(pl + 4, Y(v) - 4, z[1] + ' ' + f(v), { a: 'start', s: 9.5, c: RED }); });
    rows.forEach(function (r, i) { if (r.cut && !mini) b += '<line x1="' + (X(i) - 4) + '" x2="' + (X(i) - 4) + '" y1="' + pt + '" y2="' + (h - pb) + '" stroke="' + INK + '" stroke-dasharray="2 3"/>' + txt(X(i) - 4, pt - 6, 'إجراء', { s: 10, c: INK }); });
    b += '<polyline fill="none" stroke="' + INK + '" stroke-width="' + (mini ? 1.4 : 1.3) + '" points="' + rows.map(function (r, i) { return X(i) + ',' + Y(r.x); }).join(' ') + '"/>';
    rows.forEach(function (r, i) {
      var bad = r.spec || r.fails.length; if (mini && !bad && i < rows.length - 1) return;
      b += (r.spec ? '<rect x="' + (X(i) - 4.5) + '" y="' + (Y(r.x) - 4.5) + '" width="9" height="9" fill="' + RED + '"/>' : '<circle cx="' + X(i) + '" cy="' + Y(r.x) + '" r="' + (mini ? 2.6 : bad ? 4 : 3) + '" fill="' + (bad ? RED : G) + '"/>');
      if (!mini && bad) { var m = r.fails.filter(function (k) { return k !== 'R'; })[0]; if (m && (i === rows.length - 1 || String(rows[i + 1].fails) !== String(r.fails) || rows.length < 35)) b += txt(X(i), Y(r.x) - 8, m, { s: 10, c: RED, b: 1 }); }
      if (!mini) b += '<rect class="hit" data-i="' + i + '" x="' + (X(i) - 8) + '" y="0" width="16" height="' + h + '" fill="transparent"><title>' + esc(when(r.time) + '  ' + f(r.x * pct)) + '</title></rect>';
    });
    if (!mini) { var st = Math.max(1, Math.ceil(rows.length / 6)); rows.forEach(function (r, i) { if (i % st === 0 && i < rows.length - st / 2) b += txt(X(i), h - 6, when(r.time), { s: 9.5, a: i ? 'middle' : 'start' }); }); }
    return svg(w, h, b, mini ? 'mini' : 'ch');
  }
  function spread(p, rows, L, o) {
    o = o || {}; if (p.type === 'attr') return ''; rows = rows.slice(-(o.last || 60)); var w = 760, h = 150, pr = 92, v = rows.map(function (r) { return r.mr; }), hi = Math.max.apply(null, v.filter(function (x) { return x !== null; }).concat(L ? [L.rucl] : [0])) * 1.12 || 1;
    var X = function (i) { return 16 + (rows.length < 2 ? 0.5 : i / (rows.length - 1)) * (w - 22 - pr); }, Y = function (a) { return 12 + (hi - a) / hi * (h - 24); }, b = '';
    if (L) { b += '<rect x="10" width="' + (w - pr - 10) + '" y="' + Y(L.rucl) + '" height="' + (Y(0) - Y(L.rucl)) + '" fill="#eef3ee"/>'; [[L.rucl, 'الحد الأعلى', '#c47a2c'], [L.rbar, 'المتوسط', G]].forEach(function (z) { b += '<line x1="10" x2="' + (w - pr) + '" y1="' + Y(z[0]) + '" y2="' + Y(z[0]) + '" stroke="' + z[2] + '"/>' + txt(w - pr + 6, Y(z[0]) + 4, z[1] + ' ' + f(z[0]), { a: 'start', s: 10 }); }); }
    b += '<polyline fill="none" stroke="' + INK + '" points="' + rows.map(function (r, i) { return r.mr === null ? '' : X(i) + ',' + Y(r.mr); }).join(' ') + '"/>';
    rows.forEach(function (r, i) { if (r.mr !== null) b += '<circle cx="' + X(i) + '" cy="' + Y(r.mr) + '" r="2.8" fill="' + (r.fails.indexOf('R') >= 0 ? RED : G) + '"/>'; });
    return svg(w, h, b);
  }
  function hist(a, r, lsl, usl) {
    var w = 760, h = 250, k = Math.max(6, Math.ceil(Math.sqrt(a.length))), lo = r.min, hi = r.max, st = (hi - lo) / k || 1, u = Math.min.apply(null, a.map(function (v) { return Math.round(v * 1e6) / 1e6; }).sort(function (x, y) { return x - y; }).map(function (v, i, q) { return i && v - q[i - 1] > 1e-6 ? v - q[i - 1] : Infinity; })); if (isFinite(u)) { st = Math.max(u, Math.ceil(st / u - 1e-9) * u); lo -= u / 2; } var bins = []; for (var x = lo; x <= hi + 1e-9; x += st) bins.push({ x: x, n: 0 }); a.forEach(function (v) { bins[Math.min(bins.length - 1, Math.floor((v - lo) / st + 1e-9))].n++; });
    var x0 = Math.min(lo, r.mean - 3.6 * r.sdOverall, SPC.num(lsl) ? +lsl : Infinity), x1 = Math.max(hi + st, r.mean + 3.6 * r.sdOverall, SPC.num(usl) ? +usl : -Infinity), pd = (x1 - x0) * 0.04; x0 -= pd; x1 += pd;
    var pk = a.length * st / (r.sdOverall * 2.5066), my = Math.max(pk, Math.max.apply(null, bins.map(function (q) { return q.n; }))) * 1.1, X = function (v) { return 10 + (v - x0) / (x1 - x0) * (w - 20); }, Y = function (n) { return 26 + (1 - n / my) * (h - 52); }, b = '';
    bins.forEach(function (q) { if (q.n) b += '<rect x="' + (X(q.x) + 1) + '" y="' + Y(q.n) + '" width="' + Math.max(1, X(q.x + st) - X(q.x) - 2) + '" height="' + (Y(0) - Y(q.n)) + '" fill="#9ccbb9"/>'; });
    var d = ''; for (var i = 0; i <= 80; i++) { var v = x0 + (x1 - x0) * i / 80; d += (i ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(pk * Math.exp(-Math.pow((v - r.mean) / r.sdOverall, 2) / 2)).toFixed(1); } b += '<path d="' + d + '" fill="none" stroke="' + G + '" stroke-width="2"/><line x1="10" x2="' + (w - 10) + '" y1="' + Y(0) + '" y2="' + Y(0) + '" stroke="' + MUT + '"/>';
    [[lsl, 'المواصفة الدنيا', RED], [usl, 'المواصفة العليا', RED], [r.mean, 'المتوسط', G]].forEach(function (z) { if (!SPC.num(z[0])) return; var q = X(+z[0]); b += '<line x1="' + q + '" x2="' + q + '" y1="22" y2="' + Y(0) + '" stroke="' + z[2] + '" stroke-dasharray="5 4"/>' + txt(Math.max(45, Math.min(w - 45, q)), 14, z[1], { c: z[2], s: 10.5 }) + txt(Math.max(30, Math.min(w - 30, q)), h - 8, f(z[0]), { c: INK, b: 1 }); });
    return svg(w, h, b);
  }
  function rrBars(r) {
    var w = 760, h = 44 * r.table.length + 10, b = ''; r.table.forEach(function (t, i) { var y = 8 + i * 44, L = 540 * Math.min(100, t.sv) / 100; b += '<rect x="20" y="' + y + '" width="540" height="22" rx="4" fill="#e8eeea"/><rect x="' + (560 - L) + '" y="' + y + '" width="' + L + '" height="22" rx="4" fill="' + (i === 3 ? '#9ccbb9' : i ? '#c47a2c' : G) + '"/>' + txt(748, y + 16, t.name, { a: 'end', c: INK, s: 13 }) + txt(26, y + 16, t.sv.toFixed(1) + '%', { a: 'start', c: INK, b: 1, s: 13 }); }); return svg(w, h, b);
  }
  function rrOps(r) {
    var w = 760, h = 230, P = r.parts, all = [], cols = [G, '#c47a2c', '#4466a8', '#8b4a8c', '#6a7b76']; P.forEach(function (p) { r.ops.forEach(function (o) { all.push(SPC.mean(r.cells[p + '|' + o])); }); }); var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), g = (hi - lo) * 0.1 || 1; lo -= g; hi += g;
    var X = function (i) { return 50 + i / Math.max(1, P.length - 1) * (w - 80); }, Y = function (v) { return 34 + (hi - v) / (hi - lo) * (h - 64); }, b = ''; [lo + g, hi - g].forEach(function (v) { b += '<line x1="44" x2="' + (w - 20) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#dde5e0"/>' + txt(40, Y(v) + 4, f(v), { a: 'end' }); });
    r.ops.forEach(function (o, j) { var c = cols[j % 5], dash = j ? ' stroke-dasharray="' + (j * 4 + 2) + ' 3"' : ''; b += '<polyline fill="none" stroke="' + c + '" stroke-width="2"' + dash + ' points="' + P.map(function (p, i) { return X(i) + ',' + Y(SPC.mean(r.cells[p + '|' + o])); }).join(' ') + '"/><rect x="' + (60 + j * 130) + '" y="6" width="14" height="10" fill="' + c + '"/>' + txt(80 + j * 130, 15, o, { a: 'start', c: INK, s: 12 }); });
    P.forEach(function (p, i) { b += txt(X(i), h - 8, 'قطعة ' + p, { s: 10 }); }); return svg(w, h, b);
  }
  function field(pts) { // خط الثبات: كل النقاط بالنسبة لحدود التحكم
    var w = 760, h = 170, Y = function (z) { return h / 2 - Math.max(-4, Math.min(4, z)) * 19; }, b = '<rect width="760" height="170" fill="#fff"/>'; [[3, '#fbe9d8'], [2, '#eef3d9'], [1, '#d9eee4']].forEach(function (z) { b += '<rect x="0" width="760" y="' + Y(z[0]) + '" height="' + (Y(-z[0]) - Y(z[0])) + '" fill="' + z[1] + '"/>'; }); b += '<line x1="0" x2="760" y1="85" y2="85" stroke="' + G + '" stroke-width="1.5"/>';
    pts.forEach(function (q, i) { var x = 760 - (i + 0.5) * 760 / pts.length, y = Y(q.z); b += '<a href="#/point/' + esc(q.id) + '"><line x1="' + x + '" x2="' + x + '" y1="85" y2="' + y + '" stroke="' + (q.bad ? RED : G) + '" stroke-width="2"/>' + (q.bad ? '<rect x="' + (x - 8) + '" y="' + (y - 8) + '" width="16" height="16" fill="' + RED + '"/>' : '<circle cx="' + x + '" cy="' + y + '" r="8" fill="' + G + '"/>') + '<rect x="' + (x - 380 / pts.length) + '" y="0" width="' + (760 / pts.length) + '" height="170" fill="transparent"><title>' + esc(q.name) + '</title></rect></a>'; });
    return svg(w, h, b, 'field');
  }
  return { esc: esc, f: f, when: when, control: control, spread: spread, hist: hist, rrBars: rrBars, rrOps: rrOps, field: field };
})();

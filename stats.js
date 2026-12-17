/* محرك الحسابات الإحصائية - نفس الملف يعمل في التطبيق وفي Apps Script */
var SPC = (function () {
  var D2 = [0, 0, 1.128, 1.693, 2.059, 2.326, 2.534, 2.704, 2.847, 2.970, 3.078];
  var D3 = [0, 0, 0, 0, 0, 0, 0, 0.076, 0.136, 0.184, 0.223];
  var D4 = [0, 0, 3.267, 2.574, 2.282, 2.114, 2.004, 1.924, 1.864, 1.816, 1.777];
  var TESTS = {
    '1': { t: 'نقطة واحدة خارج حدود التحكم', cause: 'سبب خاص مفاجئ: عدة أو أداة، خامة مختلفة، خطأ ضبط أو خطأ قياس', act: 'أوقف العملية وأعد قياس نفس القطعة، ثم راجع ضبط العدة وآخر تغيير حصل، واعزل القطع من آخر قراءة سليمة' },
    '2': { t: '9 نقاط متتالية على نفس الجانب من المتوسط', cause: 'متوسط العملية اتحرك: ضبط جديد، خامة أو مورد جديد، أو تغيير عامل', act: 'قارن الإعدادات الحالية بالقياسية وأعد ضبط المتوسط على الهدف' },
    '3': { t: '6 نقاط متتالية في صعود أو هبوط مستمر', cause: 'تآكل عدة أو ارتخاء تدريجي أو ارتفاع حرارة', act: 'افحص تآكل العدة ومواعيد الصيانة والمعايرة، واستبدل الجزء المتآكل قبل الخروج عن المواصفة' },
    '4': { t: '14 نقطة متتالية تتبادل بين صعود وهبوط', cause: 'تبديل منتظم بين عاملين أو ماكينتين أو خامتين، أو ضبط زائد', act: 'افصل القراءات حسب العامل والماكينة، وأوقف إعادة الضبط بعد كل قراءة' },
    '5': { t: 'نقطتان من 3 بعيدتان عن المتوسط بأكثر من انحرافين', cause: 'بداية تحرك في المتوسط أو زيادة في التشتت', act: 'أعد القياس فورًا وراجع ضبط العدة والخامة قبل ما تخرج عن الحدود' },
    '6': { t: '4 نقاط من 5 بعيدة عن المتوسط بأكثر من انحراف واحد', cause: 'تحرك بسيط ومستمر في المتوسط', act: 'راجع الإعدادات والضغط والحرارة وأعد ضبط المتوسط' },
    '7': { t: '15 نقطة متتالية قريبة جدًا من المتوسط', cause: 'حدود تحكم قديمة، أو قراءات مقربة أو غير حقيقية، أو تحسن فعلي', act: 'راجع دقة جهاز القياس وطريقة التسجيل، ولو التحسن حقيقي أعد حساب حدود التحكم' },
    '8': { t: '8 نقاط متتالية بعيدة عن المتوسط على الجانبين', cause: 'خلط بين مصدرين: ماكينتين أو عاملين أو خامتين', act: 'افصل المصدرين وارسم كل مصدر لوحده ثم وحّد الإعدادات' },
    'R': { t: 'التشتت خارج حدود التحكم', cause: 'تغير مفاجئ بين القطع: ارتخاء في التثبيت أو العدة أو خطأ قياس', act: 'أعد القياس وافحص تثبيت القطعة والعدة' },
    'S': { t: 'قراءة خارج المواصفة', cause: 'العملية أنتجت قطعة غير مطابقة', act: 'أوقف العملية واعزل الإنتاج من آخر قراءة سليمة وافحصه 100%، ولا تبدأ إلا بعد إعادة الضبط والتأكيد' }
  };
  function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; }
  function mean(a) { return a.length ? sum(a) / a.length : 0; }
  function sd(a) { if (a.length < 2) return 0; var m = mean(a), s = 0; a.forEach(function (v) { s += (v - m) * (v - m); }); return Math.sqrt(s / (a.length - 1)); }
  function range(a) { return Math.max.apply(null, a) - Math.min.apply(null, a); }
  function sg(v) { return (v > 0) - (v < 0); }
  function num(v) { return v !== '' && v !== null && v !== undefined && isFinite(v); }

  function phi(z) { // التوزيع الطبيعي التراكمي
    var t = 1 / (1 + 0.5 * Math.abs(z) / Math.SQRT2), x = Math.abs(z) / Math.SQRT2;
    var e = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return z >= 0 ? 1 - e / 2 : e / 2;
  }
  function gln(x) { var c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -0.000005395239384953], y = x, t = x + 5.5, s = 1.000000000190015; t -= (x + 0.5) * Math.log(t); for (var j = 0; j < 6; j++) s += c[j] / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
  function ibeta(a, b, x) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    var bt = Math.exp(gln(a + b) - gln(a) - gln(b) + a * Math.log(x) + b * Math.log(1 - x));
    function cf(a, b, x) { var T = 1e-30, c = 1, d = 1 - (a + b) * x / (a + 1), h; if (Math.abs(d) < T) d = T; d = 1 / d; h = d; for (var m = 1; m <= 200; m++) { var m2 = 2 * m, aa = m * (b - m) * x / ((a - 1 + m2) * (a + m2)); d = 1 + aa * d; if (Math.abs(d) < T) d = T; c = 1 + aa / c; if (Math.abs(c) < T) c = T; d = 1 / d; h *= d * c; aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + 1 + m2)); d = 1 + aa * d; if (Math.abs(d) < T) d = T; c = 1 + aa / c; if (Math.abs(c) < T) c = T; d = 1 / d; var de = d * c; h *= de; if (Math.abs(de - 1) < 1e-10) break; } return h; }
    return x < (a + 1) / (a + b + 2) ? bt * cf(a, b, x) / a : 1 - bt * cf(b, a, 1 - x) / b;
  }
  function fP(F, d1, d2) { return ibeta(d2 / 2, d1 / 2, d2 / (d2 + d1 * F)); }

  // قراءة = {time, v:[..]} أو {time, inspected, ng}
  function stat(p, r) { return p.type === 'attr' ? (r.inspected ? r.ng / r.inspected : 0) : mean(r.v); }
  function movingR(p, rs) {
    if (p.type === 'attr') return rs.map(function () { return null; });
    return rs.map(function (r, i) { return r.v.length > 1 ? range(r.v) : (i ? Math.abs(r.v[0] - rs[i - 1].v[0]) : null); });
  }
  function limits(p, rs) {
    if (p.type === 'attr') { var N = sum(rs.map(function (r) { return r.inspected; })); return { cl: N ? sum(rs.map(function (r) { return r.ng; })) / N : 0, k: rs.length }; }
    var n = rs[0].v.length, R = movingR(p, rs).filter(function (v) { return v !== null; }), rb = mean(R), g = n > 1 ? n : 2, s = rb / D2[g];
    return { cl: mean(rs.map(function (r) { return mean(r.v); })), within: s, sigma: n > 1 ? s / Math.sqrt(n) : s, rbar: rb, rucl: D4[g] * rb, rlcl: D3[g] * rb, k: rs.length };
  }
  function runTests(z, on, attr) {
    var out = z.map(function () { return []; });
    function win(i, k) { return i >= k - 1 ? z.slice(i - k + 1, i + 1) : null; }
    function ok(t) { return (!on || on.indexOf(t) >= 0) && !(attr && +t > 4); }
    for (var i = 0; i < z.length; i++) {
      var a, d;
      if (ok('1') && Math.abs(z[i]) > 3) out[i].push('1');
      a = win(i, 9); if (ok('2') && a && Math.abs(sum(a.map(sg))) === 9) out[i].push('2');
      a = win(i, 6); if (ok('3') && a) { d = []; for (var j = 1; j < 6; j++) d.push(sg(a[j] - a[j - 1])); if (Math.abs(sum(d)) === 5) out[i].push('3'); }
      a = win(i, 14); if (ok('4') && a) { var alt = true; for (j = 2; j < 14; j++) if (sg(a[j] - a[j - 1]) * sg(a[j - 1] - a[j - 2]) !== -1) alt = false; if (alt) out[i].push('4'); }
      a = win(i, 3); if (ok('5') && a && [1, -1].some(function (s) { return s * z[i] > 2 && a.filter(function (v) { return v * s > 2; }).length >= 2; })) out[i].push('5');
      a = win(i, 5); if (ok('6') && a && [1, -1].some(function (s) { return s * z[i] > 1 && a.filter(function (v) { return v * s > 1; }).length >= 4; })) out[i].push('6');
      a = win(i, 15); if (ok('7') && a && a.every(function (v) { return Math.abs(v) < 1; })) out[i].push('7');
      a = win(i, 8); if (ok('8') && a && a.every(function (v) { return Math.abs(v) > 1; })) out[i].push('8');
    }
    return out;
  }
  function specOut(p, r) {
    if (p.type === 'attr') return num(p.usl) && r.inspected > 0 && 100 * r.ng / r.inspected > +p.usl;
    return r.v.some(function (v) { return (num(p.lsl) && v < +p.lsl) || (num(p.usl) && v > +p.usl); });
  }
  // تقييم كل القراءات؛ resets = أوقات تنفيذ إجراء، الاختبارات تبدأ من جديد بعدها
  function evaluate(p, rs, L, on, resets) {
    var mr = movingR(p, rs), rows = rs.map(function (r, i) {
      var x = stat(p, r), o = { time: r.time, x: x, mr: mr[i], fails: [], spec: specOut(p, r) };
      if (L) {
        var s = p.type === 'attr' ? Math.sqrt(L.cl * (1 - L.cl) / (r.inspected || 1)) : L.sigma;
        o.ucl = L.cl + 3 * s; o.lcl = L.cl - 3 * s; if (p.type === 'attr') o.lcl = Math.max(0, o.lcl);
        o.z = s > 1e-12 ? (x - L.cl) / s : sg(Math.round((x - L.cl) * 1e9)) * 9;
      }
      return o;
    });
    if (L && rows.length) {
      var cuts = (resets || []).slice().sort(), st = 0;
      var flush = function (a, b) { var t = runTests(rows.slice(a, b).map(function (r) { return r.z; }), on, p.type === 'attr'); t.forEach(function (f, i) { rows[a + i].fails = f; }); };
      for (var i = 1; i < rows.length; i++) if (cuts.some(function (c) { return rows[i - 1].time <= c && rows[i].time > c; })) { flush(st, i); st = i; rows[i].cut = true; }
      flush(st, rows.length);
      if (p.type !== 'attr') rows.forEach(function (r) { if (r.mr !== null && !(r.cut && rs[0].v.length === 1) && L.rucl > 0 && r.mr > L.rucl) r.fails.push('R'); });
    }
    return rows;
  }

  function anderson(a) {
    var n = a.length, m = mean(a), s = sd(a); if (n < 8 || !s) return null;
    var x = a.slice().sort(function (p, q) { return p - q; }), S = 0;
    for (var i = 0; i < n; i++) { var F = Math.min(1 - 1e-12, Math.max(1e-12, phi((x[i] - m) / s))), G = Math.min(1 - 1e-12, Math.max(1e-12, 1 - phi((x[n - 1 - i] - m) / s))); S += (2 * i + 1) * (Math.log(F) + Math.log(G)); }
    var A = (-n - S / n) * (1 + 0.75 / n + 2.25 / n / n), p;
    if (A >= 0.6) p = Math.exp(1.2937 - 5.709 * A + 0.0186 * A * A); else if (A > 0.34) p = Math.exp(0.9177 - 4.279 * A - 1.38 * A * A); else if (A > 0.2) p = 1 - Math.exp(-8.318 + 42.796 * A - 59.938 * A * A); else p = 1 - Math.exp(-13.436 + 101.14 * A - 223.73 * A * A);
    return { A: A, p: p };
  }
  function capability(groups, lsl, usl) { // groups: [[..],[..]]
    var all = [].concat.apply([], groups), m = mean(all), so = sd(all), n = groups[0].length, sw;
    if (n > 1) sw = mean(groups.map(range)) / D2[n]; else { var R = []; for (var i = 1; i < all.length; i++) R.push(Math.abs(all[i] - all[i - 1])); sw = mean(R) / D2[2]; }
    var L = num(lsl), U = num(usl); lsl = +lsl; usl = +usl;
    function ix(s) { if (!s) return { c: null, k: null }; var a = L ? (m - lsl) / (3 * s) : Infinity, b = U ? (usl - m) / (3 * s) : Infinity; return { c: L && U ? (usl - lsl) / (6 * s) : null, k: Math.min(a, b) }; }
    var w = ix(sw), o = ix(so), ad = anderson(all);
    return { n: all.length, mean: m, sdWithin: sw, sdOverall: so, min: Math.min.apply(null, all), max: Math.max.apply(null, all), cp: w.c, cpk: w.k, pp: o.c, ppk: o.k,
      ppm: so ? 1e6 * ((L ? phi((lsl - m) / so) : 0) + (U ? 1 - phi((usl - m) / so) : 0)) : 0,
      out: all.filter(function (v) { return (L && v < lsl) || (U && v > usl); }).length, adP: ad ? ad.p : null };
  }
  function uniq(a) { var o = []; a.forEach(function (v) { if (o.indexOf(v) < 0) o.push(v); }); return o; }
  function gageRR(rows, lsl, usl) { // rows: {p,o,v}
    var P = uniq(rows.map(function (r) { return String(r.p); })), O = uniq(rows.map(function (r) { return String(r.o); })), c = {};
    rows.forEach(function (r) { var k = r.p + '|' + r.o; (c[k] = c[k] || []).push(+r.v); });
    var a = P.length, b = O.length, r = (c[P[0] + '|' + O[0]] || []).length;
    if (a < 2 || b < 2 || r < 2) return { error: 'لازم على الأقل قطعتين وفنيين وتكرارين' };
    for (var i = 0; i < a; i++) for (var j = 0; j < b; j++) if ((c[P[i] + '|' + O[j]] || []).length !== r) return { error: 'القراءات ناقصة أو زيادة عند القطعة ' + P[i] + ' مع ' + O[j] + ' (المطلوب ' + r + ')' };
    var M = mean(rows.map(function (x) { return +x.v; }));
    var pm = P.map(function (p) { return mean([].concat.apply([], O.map(function (o) { return c[p + '|' + o]; }))); });
    var om = O.map(function (o) { return mean([].concat.apply([], P.map(function (p) { return c[p + '|' + o]; }))); });
    function sq(v) { return v * v; }
    var msP = b * r * sum(pm.map(function (v) { return sq(v - M); })) / (a - 1), msO = a * r * sum(om.map(function (v) { return sq(v - M); })) / (b - 1), ssI = 0, ssE = 0;
    P.forEach(function (p, i) { O.forEach(function (o, j) { var q = c[p + '|' + o], m = mean(q); ssI += r * sq(m - pm[i] - om[j] + M); q.forEach(function (v) { ssE += sq(v - m); }); }); });
    var dI = (a - 1) * (b - 1), dE = a * b * (r - 1), msI = ssI / dI, msE = ssE / dE, pI = msE > 1e-12 ? fP(msI / msE, dI, dE) : (msI > 1e-12 ? 0 : 1), vI, vO, vP, e;
    if (pI > 0.05) { e = (ssI + ssE) / (dI + dE); vI = 0; vO = Math.max(0, (msO - e) / (a * r)); vP = Math.max(0, (msP - e) / (b * r)); }
    else { e = msE; vI = Math.max(0, (msI - msE) / r); vO = Math.max(0, (msO - msI) / (a * r)); vP = Math.max(0, (msP - msI) / (b * r)); }
    var g = e + vO + vI, t = g + vP, tol = num(lsl) && num(usl) ? usl - lsl : null;
    function pc(v) { return t ? 100 * Math.sqrt(v / t) : 0; }
    function line(n, v) { return { name: n, sd: Math.sqrt(v), contrib: t ? 100 * v / t : 0, sv: pc(v), tol: tol ? 600 * Math.sqrt(v) / tol : null }; }
    return { parts: P, ops: O, trials: r, opMeans: om, partMeans: pm, cells: c, pInteraction: pI, sv: pc(g), tol: tol ? 600 * Math.sqrt(g) / tol : null, ndc: g ? Math.max(1, Math.floor(1.41 * Math.sqrt(vP / g))) : 999,
      table: [line('إجمالي خطأ القياس', g), line('التكرارية (الجهاز)', e), line('الاستنساخية (الفنيين)', vO + vI), line('الفرق بين القطع', vP)] };
  }
  function kappa(pairs) {
    var n = pairs.length, cats = uniq([].concat.apply([], pairs)), po = pairs.filter(function (p) { return p[0] === p[1]; }).length / n, pe = 0;
    cats.forEach(function (c) { pe += pairs.filter(function (p) { return p[0] === c; }).length * pairs.filter(function (p) { return p[1] === c; }).length / n / n; });
    return pe >= 1 ? 1 : (po - pe) / (1 - pe);
  }
  function attrRR(rows) { // {p,o,s,a}
    var O = uniq(rows.map(function (r) { return String(r.o); })), P = uniq(rows.map(function (r) { return String(r.p); }));
    if (O.length < 2 || P.length < 2) return { error: 'لازم على الأقل قطعتين وفنيين' };
    var mix = false; P.forEach(function (p) { if (uniq(rows.filter(function (r) { return String(r.p) === p; }).map(function (r) { return r.s; })).length > 1) mix = p; });
    if (mix) return { error: 'القطعة ' + mix + ' مسجل لها أكتر من حكم مرجعي' };
    var ops = [], miss = null;
    O.forEach(function (o) {
      var q = rows.filter(function (r) { return String(r.o) === o; }), w = 0, v = 0;
      P.forEach(function (p) { var c = q.filter(function (r) { return String(r.p) === p; }); if (!c.length) { miss = miss || o + ' لم يفحص القطعة ' + p; return; } if (c.every(function (r) { return r.a === c[0].a; })) w++; if (c.every(function (r) { return r.a === r.s; })) v++; });
      var ng = q.filter(function (r) { return r.s === 'NG'; }), k = q.filter(function (r) { return r.s === 'OK'; });
      ops.push({ name: o, within: 100 * w / P.length, vsStd: 100 * v / P.length, kappa: kappa(q.map(function (r) { return [r.a, r.s]; })), miss: ng.length ? 100 * ng.filter(function (r) { return r.a === 'OK'; }).length / ng.length : 0, alarm: k.length ? 100 * k.filter(function (r) { return r.a === 'NG'; }).length / k.length : 0 });
    });
    if (miss) return { error: miss };
    var all = P.filter(function (p) { return rows.filter(function (r) { return String(r.p) === p; }).every(function (r) { return r.a === r.s; }); }).length;
    return { parts: P, ops: ops, eff: 100 * all / P.length, kappa: kappa(rows.map(function (r) { return [r.a, r.s]; })), few: P.length < 20 };
  }
  var KIND = { cap: 'قدرة العملية', mach: 'قدرة الماكينة', rr: 'دراسة القياس بالأرقام R&R', arr: 'دراسة الفحص OK / NG' };
  // الحكم النهائي: good / warn / bad
  function study(kind, data, p, S) {
    var r, v, txt, act;
    if (kind === 'cap' || kind === 'mach') {
      if (!num(p.lsl) && !num(p.usl)) return { error: 'النقطة مالهاش مواصفة' };
      var g = data.filter(function (x) { return x.length; }), N = sum(g.map(function (x) { return x.length; })), need = kind === 'cap' ? S.capMin : S.machMin;
      if (N < need) return { error: 'محتاج ' + need + ' قراءة على الأقل، الموجود ' + N };
      r = capability(g, p.lsl, p.usl); if (!r.sdOverall) return { error: 'كل القراءات متساوية، مفيش تشتت يتحسب' };
      var ix = kind === 'cap' ? Math.min(r.cpk, r.ppk) : r.ppk, lim = kind === 'cap' ? S.cpkMin : S.cmkMin;
      r.index = ix; r.limit = lim; v = ix >= lim ? 'good' : 'bad';
      txt = (kind === 'cap' ? 'أقل مؤشر قدرة ' : 'مؤشر قدرة الماكينة ') + ix.toFixed(2) + ' والمطلوب ' + lim;
      if (kind === 'cap' && r.cpk - r.ppk > 0.33 && v === 'good') { v = 'warn'; txt += '، والعملية غير ثابتة على المدى الطويل'; }
      var off = r.cp !== null && (kind === 'cap' ? r.cp : r.pp) >= lim;
      act = off ? 'التشتت مقبول لكن المتوسط بعيد عن الهدف: أعد ضبط المتوسط' : 'قلل التشتت: راجع العدة والتثبيت والخامة وطريقة العمل، ثم كرر الدراسة';
    } else if (kind === 'rr') {
      r = gageRR(data, p.lsl, p.usl); if (r.error) return r;
      v = r.sv <= S.rrGood ? 'good' : r.sv <= S.rrMax ? 'warn' : 'bad'; txt = 'خطأ القياس ' + r.sv.toFixed(1) + '% من التباين الكلي';
      act = r.table[1].sv >= r.table[2].sv ? 'الجهاز هو السبب الأكبر: راجع المعايرة والدقة والتثبيت' : 'الفنيين هم السبب الأكبر: وحّد طريقة القياس ودرّب الفنيين';
    } else {
      r = attrRR(data); if (r.error) return r;
      v = r.eff >= S.effMin && r.kappa >= S.kappaMin ? (r.few ? 'warn' : 'good') : 'bad'; txt = 'التطابق مع المرجع ' + r.eff.toFixed(0) + '%، ومعامل كابا ' + r.kappa.toFixed(2) + (r.few ? '، وعدد القطع قليل (المطلوب 20)' : '');
      act = 'وحّد عينات الحدود المقبولة والمرفوضة ودرّب الفنيين الأقل تطابقًا ثم كرر الدراسة';
    }
    r.verdict = v; r.text = txt; r.suggest = act; return r;
  }

  // ----- مواعيد القياس -----
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); }
  function parse(s) { var m = String(s).match(/(\d+)-(\d+)-(\d+)(?:[ T](\d+):(\d+)(?::(\d+))?)?/); return m ? new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)) : new Date(NaN); }
  function slots(p, shifts, offDays, from, to) {
    var out = [], d = new Date(from.getFullYear(), from.getMonth(), from.getDate() - 1), f = Math.max(5, +p.freq || 60), own = String(p.shifts || '').split(',').filter(String);
    for (; d <= to; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
      if ((offDays || []).indexOf(d.getDay()) >= 0) continue;
      shifts.forEach(function (s) {
        if (!+s.active || (own.length && own.indexOf(s.id) < 0)) return;
        var a = s.start.split(':'), b = s.end.split(':'), st = new Date(d.getFullYear(), d.getMonth(), d.getDate(), +a[0], +a[1]), en = new Date(d.getFullYear(), d.getMonth(), d.getDate(), +b[0], +b[1]);
        if (en <= st) en = new Date(en.getFullYear(), en.getMonth(), en.getDate() + 1, +b[0], +b[1]);
        for (var t = st.getTime(); t < en.getTime(); t += f * 60000) if (t >= from.getTime() && t <= to.getTime()) out.push({ t: new Date(t), key: fmt(new Date(t)).slice(0, 16), shift: s.name, end: en });
      });
    }
    return out.sort(function (x, y) { return x.t - y.t; });
  }
  function due(p, shifts, S, now, doneKeys) {
    var l = (+S.leadMin || 0) * 60000, a = slots(p, shifts, S.offDays, new Date(now.getTime() - 864e5), new Date(now.getTime() + 2 * 864e5)), cur = null, next = null;
    a.forEach(function (s) { if (s.t.getTime() - l <= now.getTime()) { if (now < s.end) cur = s; } else if (!next) next = s; });
    var r = { cur: cur, next: next, state: 'idle' };
    if (cur) r.state = doneKeys.indexOf(cur.key) >= 0 ? 'done' : now < cur.t ? 'soon' : now.getTime() > cur.t.getTime() + (+S.graceMin || 15) * 60000 ? 'late' : 'due';
    return r;
  }
  return { TESTS: TESTS, KIND: KIND, mean: mean, sd: sd, num: num, phi: phi, stat: stat, limits: limits, runTests: runTests, evaluate: evaluate, capability: capability, gageRR: gageRR, attrRR: attrRR, study: study, slots: slots, due: due, fmt: fmt, parse: parse };
})();
if (typeof module !== 'undefined') module.exports = SPC;

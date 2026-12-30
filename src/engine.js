// 커널(synth.c)을 켜고, 악보(plan)를 소리로 바꿉니다. 브라우저의 워커와 node 양쪽에서 같은 코드로 돕니다.
(function (G) {
  const MC = G.MC = G.MC || {};
  const SR = 44100, BL = 64, NT = 16, NP = 72;
  const V0 = 24;
  const KEYS = { GAIN: 1, PAN: 2, RVA: 4, RVB: 5, DLY: 6, DUCK: 7, HP: 8, LP: 9, LPQ: 10, DRIVE: 11, DRMIX: 12, BITS: 13, SRDIV: 14, CHOR: 15, WOW: 16, TREM: 17, TREMR: 18, PKF: 19, PKG: 20, PKQ: 21, FORM: 22, BIAS: 23 };
  const seq = (s, o) => s.split(',').forEach((k, i) => { o[k] = V0 + i; });
  const KIND = { sub: 0, fm: 1, mod: 2, drum: 3, b808: 4, bell: 5, chip: 6, tex: 7 }, VK = [{}, {}, {}, {}, {}, {}, {}, {}];
  seq('SHAPE,PW,UNI,DET,SPR,SUBL,NOIS,O2S,O2L,CUT,RES,FENV,FA,FD,FS,A,D,S,R,VIB,VIBR,LFOC,LFOR,KEYT,GLIDE,VCUT,PWM,POLES', VK[0]);
  seq('FR1,FI1,FD1,FR2,FI2,FD2,FVEL,FDET,FMA,FMD,FMS,FMR', VK[1]); seq('MPRE,MBRT,MDEC,MDET,MHAM', VK[2]);
  seq('KF,KSW,KST,KDEC,KCLK,KDRV,SNT,SNN,SND,SNB,SNG,CLD,CLB,HTU,HNO,HCD,HOD,HBR,PTU,PDE,KHLD,RDE', VK[3]);
  seq('BDEC,BSW,BGL,BREL,BHARM', VK[4]); seq('CDEC,CRAT,CBP', VK[5]); seq('XDUTY,XDEC,XSUS,XVIB,XARPR,XREL,XSLD', VK[6]); seq('TXK,TXD,TXB', VK[7]);
  const DEF = { GAIN: 1, DRMIX: 1, PKQ: 1, PKF: 1000 };
  const MK = ['BEAT', 'DLL', 'DLR', 'FB', 'DLP', 'T60A', 'DAMPA', 'T60B', 'DAMPB', 'DUCKL', 'GLUE', 'SAT', 'LOW', 'HIGH', 'MLP', 'MWOW', 'WIDE', 'PRE', 'MID', 'HISS', 'RDUCK', 'PRES'];
  const MDEF = { DLL: .75, DLR: .5, FB: .35, DLP: 4200, T60A: .7, DAMPA: 6000, T60B: 2.4, DAMPB: 5000, DUCKL: .7, GLUE: .6, SAT: .2, LOW: 0, HIGH: 0, MLP: 0, MWOW: 0, WIDE: 1, PRE: 18, MID: 0, HISS: 0, RDUCK: .6, PRES: 0 };
  function b64(s) { if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(s, 'base64')); const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  let X = null, bytes = null;
  function kernel() { if (!X) { bytes = bytes || b64(G.MC_KERNEL); X = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports; } return X; }
  const view = (p, n) => new Float32Array(X.memory.buffer, p, n);
  const idx = (kind, k) => k in KEYS ? KEYS[k] : VK[kind][k];
  // plan: { bpm, tracks:[{kind, p:{}, gain, notes:[{t,d,p,v,x}], autos:[{t,k,v,d}]}], master:{}, beats, tail, seed }  시간은 모두 박
  function load(plan, gains, from, to) {
    const x = kernel(), spb = SR * 60 / plan.bpm, t0 = from || 0, t1 = to == null ? plan.beats : to; x.reset(plan.seed >>> 0 || 1);
    const P = view(x.params(), NT * NP), M = view(x.master(), 32), m = Object.assign({}, MDEF, plan.master, { BEAT: spb }); MK.forEach((k, i) => { M[i] = m[k]; });
    const ev = [], au = [];
    plan.tracks.forEach((tr, i) => { const kd = KIND[tr.kind], q = Object.assign({}, DEF, tr.p); P[i * NP] = kd; for (const k in q) { const j = idx(kd, k); if (j != null) P[i * NP + j] = q[k]; } P[i * NP + 1] = gains ? gains[i] : 1;
      for (const n of tr.notes) { if (n.t >= t1 || n.t + n.d <= t0 && n.t < t0 || (n.t < t0 && tr.kind === 'drum')) continue; const s = Math.max(n.t, t0); const lag = (n.l || 0) * SR; ev.push([Math.max(0, (s - t0) * spb + lag), Math.max(40, (n.t + n.d - s) * spb), i, n.p, n.v, n.x || 0]); }
      for (const a of tr.autos || []) { const j = idx(kd, a.k); if (j == null) continue; let v = a.v; if (a.k === 'GAIN') v *= gains ? gains[i] : 1; if (a.t < t0) { P[i * NP + j] = v; if (a.t + (a.d || 0) > t0) au.push([0, i, j, v, (a.t + a.d - t0) * spb]); } else if (a.t < t1) au.push([(a.t - t0) * spb, i, j, v, (a.d || 0) * spb]); } });
    ev.sort((a, b) => a[0] - b[0] || a[3] - b[3]); au.sort((a, b) => a[0] - b[0]); if (ev.length > 60000) ev.length = 60000; if (au.length > 8000) au.length = 8000;
    const E = view(x.events(), ev.length * 6), A = view(x.autos(), au.length * 5); ev.forEach((e, i) => E.set(e, i * 6)); au.forEach((a, i) => A.set(a, i * 5)); x.set_events(ev.length); x.set_autos(au.length); x.begin(-1);
    return Math.ceil(((t1 - t0) * spb + (to == null || to >= plan.beats ? (plan.tail || 0) * SR : 0)) / BL) * BL;
  }
  function pump(n, sink) { const x = kernel(), L = view(x.outl(), 4096), R = view(x.outr(), 4096); for (let i = 0; i < n; i += 4096) { const c = Math.min(4096, n - i); x.render(Math.ceil(c / BL)); sink(L, R, i, c); } }
  // 트랙마다 얼마나 크게 들리는지 잼 (소리 나는 동안만, LUFS)
  function stems() { const x = kernel(), n = x.meter_n(), T = view(x.meter(), NT * 1024), out = []; for (let t = 0; t < NT; t++) { const e = []; for (let i = 0; i < n; i++) e.push(T[t * 1024 + i]); const w = []; for (let i = 0; i + 4 <= n; i++) w.push((e[i] + e[i + 1] + e[i + 2] + e[i + 3]) / 4); const mx = Math.max(1e-12, ...w), a = w.filter(v => v > mx * .1); out.push(a.length ? -.691 + 10 * Math.log10(a.reduce((p, q) => p + q, 0) / a.length + 1e-12) : -120); } return out; }
  // 대역 다섯(90, 250, 900, 5000Hz 에서 나눔)의 몫을 dB 로
  function tone(L, R) { const n = L.length, F = [[0, 90], [90, 250], [250, 900], [900, 5000], [5000, 0]], co = (f, hp) => { const w = Math.tan(Math.PI * f / SR), k = 1 / (1 + 1.41421 * w + w * w), b = hp ? k : w * w * k; return [b, hp ? -2 : 2, 2 * (w * w - 1) * k, (1 - 1.41421 * w + w * w) * k]; }; const e = F.map(([lo, hi]) => { let s = 0; const h = lo ? co(lo, true) : null, l = hi ? co(hi) : null; let a1 = 0, a2 = 0, a3 = 0, a4 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0; for (let i = 0; i < n; i++) { let x = (L[i] + R[i]) * .5; if (h) { const y = h[0] * (x + h[1] * a1 + a2) - h[2] * a3 - h[3] * a4; a2 = a1; a1 = x; a4 = a3; a3 = y; x = y; } if (l) { const y = l[0] * (x + l[1] * b1 + b2) - l[2] * b3 - l[3] * b4; b2 = b1; b1 = x; b4 = b3; b3 = y; x = y; } s += x * x; } return s; }); const t = e.reduce((a, b) => a + b, 1e-12); return e.map(v => 10 * Math.log10(v / t + 1e-9)); }
  // 먼저 가장 꽉 찬 몇 마디를 들어 보고 트랙마다 정한 크기(mix, dB)에 맞춘 뒤, 전체 음색을 장르의 목표 쪽으로 조금 당김
  function balance(plan) {
    const s = plan.scout || [0, Math.min(8, plan.beats)], n = load(plan, plan.tracks.map(() => .25), s[0], s[1]); pump(n, () => {}); const st = stems();
    const gains = plan.tracks.map((t, i) => { if (st[i] < -90) return .25 * Math.pow(10, ((t.mix || -10) + 6) / 20); const g = .25 * Math.pow(10, (-18 + (t.mix || 0) - st[i]) / 20); return Math.min(g, 12); });
    if (plan.tone && !plan.toned) { plan.toned = true; const len = Math.min(plan.beats, s[0] + Math.min(8, s[1] - s[0])), m = load(plan, gains, s[0], len), A = new Float32Array(m), B = new Float32Array(m); pump(m, (a, b, i, c) => { A.set(a.subarray(0, c), i); B.set(b.subarray(0, c), i); }); const h = tone(A, B), d = h.map((v, i) => plan.tone[i] - v), av = (d[1] + d[2] + d[3]) / 3, fix = (v, k, lo, hi) => Math.max(lo, Math.min(hi, (v - av) * k)); const M = plan.master; M.LOW = (M.LOW || 0) + fix(d[0], .55, -5, 3); M.MID = (M.MID || 0) + fix(d[2], .6, -4, 3); M.PRES = fix(d[3], .9, -4, 6.5); M.HIGH = (M.HIGH || 0) + fix(d[4], .7, -4, 6); plan.heard = h; }
    return gains;
  }
  function loudness(L, R) { const x = kernel(), OL = view(x.outl(), 4096), OR = view(x.outr(), 4096), h = 4410, e = []; x.loud_reset(); for (let i = 0; i + h <= L.length; i += h) { let s = 0; for (let j = 0; j < h; j += 4096) { const c = Math.min(4096, h - j); OL.set(L.subarray(i + j, i + j + c)); OR.set(R.subarray(i + j, i + j + c)); s += x.loud(c); } e.push(s / h); }
    const w = []; for (let i = 0; i + 4 <= e.length; i++) w.push((e[i] + e[i + 1] + e[i + 2] + e[i + 3]) / 4); const mean = a => a.reduce((p, q) => p + q, 0) / Math.max(1, a.length), l = v => -.691 + 10 * Math.log10(v + 1e-12); const a = w.filter(v => l(v) > -70); if (!a.length) return -70; const r = l(mean(a)) - 10; return l(mean(a.filter(v => l(v) > r))); }
  function finish(L, R, lufs, clip) { const x = kernel(), OL = view(x.outl(), 4096), OR = view(x.outr(), 4096); let g = Math.pow(10, (lufs - loudness(L, R)) / 20), aL, aR, got = 0; const D = 219;
    for (let it = 0; it < 2; it++) { aL = new Float32Array(L.length); aR = new Float32Array(L.length); x.lim_reset(); for (let i = 0; i < L.length + D; i += 4096) { const c = Math.min(4096, L.length + D - i); OL.fill(0, 0, c); OR.fill(0, 0, c); if (i < L.length) { OL.set(L.subarray(i, Math.min(L.length, i + c))); OR.set(R.subarray(i, Math.min(L.length, i + c))); } x.limit(c, g, .84, clip); for (let j = 0; j < c; j++) { const q = i + j - D; if (q >= 0 && q < L.length) { aL[q] = OL[j]; aR[q] = OR[j]; } } } got = loudness(aL, aR); if (Math.abs(got - lufs) < .35) break; g *= Math.pow(10, Math.min(4, lufs - got) / 20); }
    return { L: aL, R: aR, lufs: got, gain: g }; }
  function render(plan, opt) { opt = opt || {}; const gains = opt.gains || balance(plan), n = load(plan, gains), L = new Float32Array(n), R = new Float32Array(n); pump(n, (a, b, i, c) => { L.set(a.subarray(0, c), i); R.set(b.subarray(0, c), i); if (opt.progress) opt.progress((i + c) / n); }); const st = stems();
    if (plan.fade) { const f = Math.min(n, Math.round(plan.fade * SR)); for (let i = 0; i < f; i++) { const g = Math.pow(1 - i / f, 1.6), j = n - f + i; L[j] *= g; R[j] *= g; } }
    const o = opt.raw ? { L, R } : finish(L, R, opt.lufs == null ? (plan.lufs || -13) : opt.lufs, plan.clip == null ? .7 : plan.clip); o.gains = gains; o.stems = st; return o; }
  // 길게 기다리지 않게: 먼저 가장 꽉 찬 곳을 들어 보고 크기를 정한 뒤, 앞에서부터 만들며 내보냄
  function stream(plan, emit, opt) { opt = opt || {}; const gains = balance(plan), clip = plan.clip == null ? .7 : plan.clip; const s0 = plan.scout || [0, Math.min(8, plan.beats)], ns = load(plan, gains, s0[0], s0[1]), A = new Float32Array(ns), B = new Float32Array(ns); pump(ns, (a, b, i, c) => { A.set(a.subarray(0, c), i); B.set(b.subarray(0, c), i); }); const gain = finish(A, B, plan.lufs || -13, clip).gain;
    const n = load(plan, gains), x = kernel(), D = 219, CH = opt.chunk || 65536; let bl = new Float32Array(CH), br = new Float32Array(CH), w = 0, out = 0, skip = D; x.lim_reset(); const take = (a, b, c) => { for (let j = 0; j < c; j++) { if (skip) { skip--; continue; } bl[w] = a[j]; br[w++] = b[j]; if (w === CH) { emit(bl, br, out, n); out += w; bl = new Float32Array(CH); br = new Float32Array(CH); w = 0; } } }; const fadeN = plan.fade ? plan.fade * SR : 0;
    pump(n, (a, b, i, c) => { if (fadeN && i + c > n - fadeN) for (let j = 0; j < c; j++) { const g = Math.max(0, Math.min(1, (n - i - j) / fadeN)); a[j] *= g; b[j] *= g; } x.limit(c, gain, .84, clip); take(a, b, c); }); const OL = view(x.outl(), 4096), OR = view(x.outr(), 4096); OL.fill(0); OR.fill(0); x.limit(D, gain, .84, clip); take(OL, OR, D); if (w) { emit(bl.slice(0, w), br.slice(0, w), out, n); out += w; } return { n: out, gains }; }
  function wav(L, R) { const n = L.length, b = new ArrayBuffer(44 + n * 4), d = new DataView(b), s = (o, t) => { for (let i = 0; i < t.length; i++) d.setUint8(o + i, t.charCodeAt(i)); }; s(0, 'RIFF'); d.setUint32(4, 36 + n * 4, true); s(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 2, true); d.setUint32(24, SR, true); d.setUint32(28, SR * 4, true); d.setUint16(32, 4, true); d.setUint16(34, 16, true); s(36, 'data'); d.setUint32(40, n * 4, true); let z = 1; const r = () => { z = (z * 16807) % 2147483647; return z / 2147483647; }; for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) { const v = Math.max(-1, Math.min(1, (c ? R : L)[i])) * 32766 + r() - r(); d.setInt16(44 + i * 4 + c * 2, Math.max(-32768, Math.min(32767, Math.round(v))), true); } return b; }
  MC.engine = { SR, render, stream, tone, balance, loudness, wav, kernel };
})(typeof globalThis !== 'undefined' ? globalThis : self);

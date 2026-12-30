// 음악의 바탕: 음계, 화음 쌓기, 손 모양(보이싱), 멜로디 짓기
(function (G) {
  const MC = G.MC = G.MC || {};
  function rng(seed) { let a = (seed >>> 0) || 1; const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    r.int = n => Math.floor(r() * n); r.pick = a => a[Math.floor(r() * a.length)]; r.chance = p => r() < p; r.range = (a, b) => a + (b - a) * r();
    r.norm = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(6.283185307 * r());
    r.weighted = o => { const k = Object.keys(o); let s = 0; for (const x of k) s += o[x]; let t = r() * s; for (const x of k) { t -= o[x]; if (t <= 0) return x; } return k[k.length - 1]; }; return r; }
  const hash = (...a) => { let h = 2166136261; for (const x of a.join('|')) { h ^= x.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const MODES = { phrygian: [0, 1, 3, 5, 7, 8, 10], aeolian: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], mixolydian: [0, 2, 4, 5, 7, 9, 10], major: [0, 2, 4, 5, 7, 9, 11], lydian: [0, 2, 4, 6, 7, 9, 11] };
  const LIGHT = { phrygian: 0, aeolian: .2, dorian: .4, mixolydian: .6, major: .8, lydian: 1 };
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  // 화음 하나: deg 1~7, color 0~1 (많이 쌓을수록 재즈 쪽)
  function chord(mode, deg, color, opt) {
    let sc = MODES[mode].slice(); opt = opt || {}; const minor = sc[2] === 3;
    if (deg === 5 && minor && opt.lead) sc[6] = 11; // 딸림화음의 이끎음
    const at = i => sc[mod(i, 7)] + 12 * Math.floor(i / 7), d = deg - 1, root = at(d), iv = k => at(d + k) - root;
    const tones = [0, iv(2), iv(4)]; const third = iv(2), fifth = iv(4), sev = iv(6), nin = iv(8), ele = iv(10), six = iv(12);
    if (opt.power) { tones.length = 0; tones.push(0, fifth); if (color > .2) tones.push(third); }
    else { if (color > .27) tones.push(sev); else if (color > .16 && nin === 14) tones.push(14); if (color > .52 && nin === 14) tones.push(14); if (color > .74) { if (third === 3 && ele === 17) tones.push(17); else if (six === 21) tones.push(21); } }
    return { deg, root, tones: tones.map(x => x), pcs: tones.map(x => mod(root + x, 12)), scale: sc, dim: fifth === 6 };
  }
  // 손 모양: 앞 화음에서 가장 조금 움직이는 자리를 고름
  function voice(pcs, prev, lo, hi, n) {
    let best = null, bs = 1e9; const uniq = [...new Set(pcs)], N = Math.min(n || 5, uniq.length);
    let use = uniq; if (uniq.length > N) use = uniq.filter((p, i) => i !== 0 || uniq.length <= N).slice(0, N);
    for (let start = lo; start < lo + 12; start++) for (let s = 0; s < use.length; s++) for (let drop = 0; drop < 2; drop++) {
      if (mod(start, 12) !== use[s]) continue; const v = [start]; let cur = start; const rest = use.filter((_, i) => i !== s).map(p => mod(p - start, 12)).sort((a, b) => a - b); for (const r of rest) { cur = start + r; v.push(cur); }
      if (drop && v.length > 3) { v[1] += 12; v.sort((a, b) => a - b); } if (v[v.length - 1] > hi) continue;
      let c = 0; for (let i = 1; i < v.length; i++) { const g = v[i] - v[i - 1]; if (g === 1) c += v[i] < 62 ? 6 : 2.2; if (g === 2 && v[i] < 55) c += 3; if (g > 9) c += 2; } if (v.length > 2 && v[v.length - 1] - v[v.length - 2] === 1) c += 4;
      const mid = v.reduce((a, b) => a + b, 0) / v.length; c += Math.abs(mid - (lo + hi) / 2) * .22; if (prev) { for (const x of v) c += Math.min(...prev.map(y => Math.abs(x - y))) * .55; c += Math.abs(v[v.length - 1] - prev[prev.length - 1]) * .35; }
      if (c < bs) { bs = c; best = v; } }
    return best || use.map(p => lo + mod(p - lo, 12)).sort((a, b) => a - b);
  }
  // ---- 멜로디 ----
  const CELLS = ['x...x...x...x...', 'x..x..x.x..x..x.', 'x..x..x.........', 'x.x.x...x.x.x...', '..x.x.x...x.x...', 'x.....x...x.....', 'x...x.x.x.......', 'x..x....x..x....', 'x.xx.xx.x.xx.x..', '....x.x.x...x...', 'x.......x.x.x...', 'x.x..x.x..x.x...', 'x..x.xx...x.x...', '..x..x..x..x..x.', 'x...........x.x.', 'x...............', 'x.......x.......', 'x..x..x..x..x.x.', 'x.x.x.x.x.......', 'x.x.xx.x..x.x...', '..x...x...x.x...', 'x...x..x..x.....', 'x.x...x.x.x...x.', 'xx.x..x.xx.x....', 'x..x.x..x..x.x..', 'x.xxx.x.x.x.x...', '....x..x..x.x...', 'x.....x.x.....x.', 'x...x...x.x.x.x.', '..xxx...x.x.....'].map(s => { const on = [...s].map((c, i) => c === 'x' ? i : -1).filter(i => i >= 0); let sy = 0; for (const i of on) sy += i % 4 === 0 ? 0 : i % 4 === 2 ? .55 : 1; return { on, d: on.length / 10, s: sy / on.length }; });
  function cell(r, dens, sync, avoid) { let best = null, bs = 1e9; for (const c of CELLS) { if (c === avoid) continue; const e = Math.abs(c.d - (.12 + dens * .85)) * 2.4 + Math.abs(c.s - sync * .85) * 1.1 + r() * .55; if (e < bs) { bs = e; best = c; } } return best; }
  // 음계 위의 자리(step) <-> 실제 음
  const stepToMidi = (step, root, sc) => root + 12 * Math.floor(step / 7) + sc[mod(step, 7)];
  function phrase(r, o) { // o: chords(박마다 화음 함수), bars, dens, sync, leap, rept, len, center, root, color
    const unit = o.unit || 2, U = unit * 16, n = Math.round(o.bars / unit), mkR = () => { const a = cell(r, o.dens, o.sync), b = r.chance(.35 + .4 * o.rept) ? a : cell(r, o.dens * .8, o.sync, a); let on = a.on.map(x => x); if (unit === 2) on = on.concat(b.on.map(x => x + 16)); if (unit === 2 && r.chance(.6)) on = on.filter(x => x < 28 || r.chance(.4)); return on; };
    const base = Math.round((o.center - o.root) / 12 * 7);
    const chordStep = (step, ch) => { const pc = mod(stepToMidi(step, 0, ch.scale), 12); return ch.pcs.slice(0, o.color > .5 ? 5 : 3).includes(pc); };
    const near = (step, ch, dir) => { for (let k = 0; k < 4; k++) { const a = dir >= 0 ? [step + k, step - k] : [step - k, step + k]; for (const s of a) if (chordStep(s, ch)) return s; } return step; };
    const shapes = [x => Math.sin(x * Math.PI) * 4, x => 3 - x * 5, x => x * 4 - 1, x => Math.sin(x * 6.28) * 2.6, x => (x < .5 ? 0 : 3), x => 2 - Math.sin(x * Math.PI) * 4, () => 0];
    const mkP = (on, shift) => { const f = r.pick(shapes), amp = .55 + o.leap * 1.0; let cur = base + shift + Math.round(f(0) * amp), out = [], last = 0; on.forEach((t, i) => { const goal = base + shift + f(t / U) * amp; let mv; if (i === 0) mv = 0; else if (Math.abs(last) > 2) mv = -Math.sign(last) * (r.chance(.8) ? 1 : 2); else { const x = r(); const pull = clamp((goal - cur) * .3, -.8, .8); const dir = r() < .5 + pull * .5 ? 1 : -1; mv = x < .14 ? 0 : x < .7 - o.leap * .3 ? dir : x < .9 - o.leap * .12 ? dir * 2 : dir * (3 + r.int(2)); } cur = clamp(cur + mv, base - 6, base + 7); last = mv; out.push(cur); }); return out; };
    const fit = (on, p, at, tight) => { let bs = -1e9, bsh = 0; for (const sh of [0, -1, 1, -2, 2]) { let c = -Math.abs(sh) * .8; on.forEach((t, i) => { const ch = o.chordAt((at + t) / 4), w = t % 8 === 0 ? 2 : t % 4 === 0 ? 1.2 : .4; if (chordStep(p[i] + sh, ch)) c += w; }); if (c > bs) { bs = c; bsh = sh; } } const q = p.map(x => x + bsh), pin = []; on.forEach((t, i) => { const ch = o.chordAt((at + t) / 4), gap = (on[i + 1] == null ? U : on[i + 1]) - t; pin[i] = gap >= 6 || t % 16 === 0 || (t % 8 === 0 && !lean[i % 7]) || (tight && t % 4 === 0); if (pin[i]) q[i] = near(q[i], ch, i ? Math.sign(q[i] - q[i - 1]) : 1); });
      // 못 박지 않은 음은 양옆을 되도록 한 걸음씩 잇게 고침 (지나가는 음, 이웃 음, 기댄 음)
      const co = d => { d = Math.abs(d); return d === 0 ? .3 : d === 1 ? 0 : d === 2 ? .38 : .15 + d * .42; }; for (let z = 0; z < 2; z++) for (let i = 0; i < q.length; i++) { if (pin[i]) continue; let b = q[i], bc = 1e9; for (let k = -2; k <= 2; k++) { const v = q[i] + k; let c = Math.abs(k) * (.22 + .35 * o.leap); if (i) c += co(v - q[i - 1]); if (i + 1 < q.length) c += co(v - q[i + 1]); const sc = o.chordAt((at + on[i]) / 4); if (!chordStep(v, sc)) c += on[i] % 8 === 0 ? .55 : on[i] % 4 === 0 ? .3 : .05; if (c < bc) { bc = c; b = v; } } q[i] = b; } return q; };
    const lean = Array.from({ length: 7 }, () => r.chance(.3)); // 센박에서 화음 밖 음에 기댔다가 풀 자리
    const make = () => { const R1 = o.rhythm ? o.rhythm.slice() : mkR(), R2 = mkR(), P1 = o.shape ? R1.map((_, i) => base + o.shape[i % o.shape.length]) : mkP(R1, 0), P2 = mkP(R2, r.chance(.6) ? 2 : -1), notes = [], form = n === 1 ? 'A' : n === 2 ? (r.chance(o.rept) ? 'Aa' : 'AB') : n === 4 ? r.pick(o.rept > .66 ? ['AaAa', 'AAAa'] : o.rept > .33 ? ['AaBa', 'AaAb'] : ['AbBa', 'ABAb', 'AaBb']) : 'AaBaAaBb'.slice(0, n);
      [...form].forEach((c, k) => { let on = (c === 'B' || c === 'b') ? R2 : R1, p = (c === 'B' || c === 'b') ? P2 : P1; on = on.slice(); p = p.slice(); if (c === 'a' || c === 'b') { const cut = U * .7; for (let i = 0; i < p.length; i++) if (on[i] >= cut) p[i] += r.pick([-1, 1, -2, 0]); if (r.chance(.4) && on.length > 3) { const j = on.length - 1; on.splice(j, 1); p.splice(j, 1); } }
        const q = fit(on, p, k * U, o.color < .3); if (k === n - 1 && n > 1) { const e = q.length - 1, ch = o.chordAt((k * U + on[e]) / 4); q[e] = near(q[e], ch, -1); }
        on.forEach((t, i) => { const nx = i + 1 < on.length ? on[i + 1] : U, ch = o.chordAt((k * U + t) / 4), gap = nx - t; let d = gap * (o.len < .5 ? .3 + o.len : .8 + (o.len - .5) * .4); d = Math.min(d, o.len > .7 ? 12 : 7); notes.push({ t: (k * U + t) / 4, d: Math.max(.12, d / 4), p: stepToMidi(q[i], o.root, ch.scale), s: q[i], v: .68 + (t % 8 === 0 ? .2 : t % 4 === 0 ? .12 : 0) + r.range(-.05, .05), k, i }); }); }); notes.R = R1; notes.P = P1.map(x => x - base); return notes; };
    // 여러 개를 지어 보고 귀에 거슬리는 것이 적은 것을 고름
    let best = null, bs = -1e9; const tries = o.tries || 14; for (let z = 0; z < tries; z++) { const m = make(), s = judge(m, o) + (o.like ? o.like(m) : 0); if (s > bs) { bs = s; best = m; } } best.score = bs; return best;
  }
  function judge(m, o) { if (m.length < 2) return -5; let s = 0, rep = 0, dirs = 0, hi = -99, lo = 99; for (let i = 0; i < m.length; i++) { const n = m[i], ch = o.chordAt(n.t), pc = mod(n.p - o.root + 0, 12), rel = mod(pc, 12); hi = Math.max(hi, n.p); lo = Math.min(lo, n.p);
      const inC = ch.pcs.includes(rel), strong = Math.abs(n.t % 1) < .01; const clash = !inC && ch.pcs.some(q => mod(rel - q, 12) === 1); const nx = m[i + 1], solved = !inC && nx && Math.abs(nx.s - n.s) === 1 && nx.t - n.t <= 1.01; if (strong) s += inC ? .8 : solved ? .7 : -.5; if (clash && n.d > .4) s -= 1.6;
      if (i) { const iv = n.p - m[i - 1].p; if (iv === 0) rep++; if (Math.abs(iv) > 12) s -= 2; if (Math.abs(iv) === 6) s -= 1; if (i > 1) { const pv = m[i - 1].p - m[i - 2].p; if (Math.abs(pv) > 5) s += (Math.sign(iv) === -Math.sign(pv) && Math.abs(iv) <= 4) ? .4 : -.7; if (Math.sign(iv) !== Math.sign(pv)) dirs++; } } }
    s /= m.length * .5; s -= Math.max(0, rep / m.length - .35) * 5; s -= Math.max(0, hi - lo - 17) * .25; if (hi - lo < 4) s -= .9; const e = m[m.length - 1]; if (o.chordAt(e.t).pcs.slice(0, 3).includes(mod(e.p - o.root, 12))) s += .3; if (MC.known && MC.known(m)) s -= 9; return s; }
  MC.theory = { rng, hash, MODES, LIGHT, mod, clamp, chord, voice, phrase, stepToMidi, CELLS };
})(typeof globalThis !== 'undefined' ? globalThis : self);

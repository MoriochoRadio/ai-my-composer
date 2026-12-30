// 곡의 유전자: 한 곡을 정하는 모든 선택. 뽑기, 섞기, 조금 바꾸기, 취향 모델이 읽을 숫자로 바꾸기
(function (G) {
  const MC = G.MC = G.MC || {}, { rng, clamp, LIGHT, hash } = MC.theory, Q = MC.genres;
  const PARTS = ['beat', 'bass', 'harm', 'lead', 'fx'], owner = {}; for (const p of PARTS) for (const k of Q.PART[p]) owner[k] = p;
  const bpmN = b => clamp((b - Q.BPM[0]) / (Q.BPM[1] - Q.BPM[0]), 0, 1);
  function pickGenre(r, w) { return w ? r.weighted(w) : r.pick(Q.GENRES); }
  // w: 장르마다의 무게, wild: 얼마나 습관에서 벗어나는지, mix: 다른 장르를 섞을 확률
  function sample(r, o) { o = o || {}; const main = o.main || pickGenre(r, o.w), from = {}; for (const p of PARTS) from[p] = main;
    if (r.chance(o.mix == null ? .35 : o.mix)) { const other = o.other || pickGenre(r, o.w), k = 1 + r.int(2), ps = PARTS.slice().sort(() => r() - .5); for (let i = 0; i < k; i++) from[ps[i]] = other; }
    return fill(r, { from, seed: {} }, PARTS, o.wild == null ? .13 : o.wild); }
  function fill(r, g, parts, wild) { g.n = g.n || {}; g.c = g.c || {}; for (const p of parts) part(r, g, p, wild); if (g.key == null) g.key = r.int(12); fix(g); return g; }
  function part(r, g, p, wild) { const s = g.from[p], D = Q.DEF[s]; for (const k of Q.PART[p]) g.n[k] = clamp(Q.T[s][Q.NUM.indexOf(k)] + r.norm() * wild, 0, 1); g.seed[p] = r.int(1e9);
    if (p === 'beat') { g.c.beat = r.weighted(D.beat); g.bpm = Math.round(r.range(D.bpm[0], D.bpm[1])); }
    if (p === 'bass') g.c.bass = r.weighted(D.bass);
    if (p === 'harm') { g.mode = r.weighted(D.mode); g.c.keys = r.weighted(D.keys); g.c.comp = r.weighted(D.comp); progs(r, g, s); }
    if (p === 'lead') g.c.lead = r.weighted(D.lead); if (p === 'fx') g.c.tex = r.weighted(D.tex); }
  function progs(r, g, s) { const fam = LIGHT[g.mode] >= .55 ? 'M' : 'm', L = Q.PROG[s][fam]; g.prog = r.pick(L).slice(); if (r.chance(.22)) { const i = 1 + r.int(3); g.prog[i] = r.pick(fam === 'M' ? [2, 3, 4, 5, 6] : g.mode === 'phrygian' ? [2, 3, 6, 7] : [3, 4, 6, 7]); } g.prog = undim(g, g.prog); let B = undim(g, r.pick(L).slice()); if (B.join() === g.prog.join()) B = g.prog.slice(2).concat(g.prog.slice(0, 2)); g.progB = B; }
  // 그 음계에서 삐걱거리는 감화음은 같은 구실을 하는 화음으로 바꿈
  const DIM = { dorian: [6, 3], aeolian: [2, 4], phrygian: [5, 7], lydian: [4, 2], mixolydian: [3, 5], major: [7, 5] };
  function undim(g, p) { const [a, b] = DIM[g.mode]; return p.map((d, i) => d === a && !(g.mode === 'aeolian' && g.n.color > .5 && p[(i + 1) % p.length] === 5) ? b : d); }
  // 섞었을 때 어색해지는 짝을 바로잡음
  function fix(g) { const c = g.c; if (c.comp === 'chiparp' && Q.INST[c.keys] && Q.INST[c.keys](g.n).kind !== 'chip') c.comp = 'pulse'; if (g.from.beat === 'ambient' && g.from.bass === 'techno' && c.bass === 'rumble') c.bass = 'drone'; const half = g.bpm < 100 && (g.from.bass === 'techno'); if (half && c.bass === 'rumble') c.bass = 'sub'; if (c.keys === 'felt' && c.comp === 'swell') c.comp = 'hold'; if (g.from.harm === 'phonk') g.n.color = Math.min(g.n.color, .3); return g; }
  function mutate(r, g0, o) { o = o || {}; const g = clone(g0), lock = o.lock || {}, amt = o.amt == null ? .14 : o.amt, free = PARTS.filter(p => !lock[p]); if (!free.length) return g; const hit = free.filter(() => r.chance(o.rate == null ? .5 : o.rate)); if (!hit.length) hit.push(r.pick(free));
    for (const p of hit) { if (r.chance(o.jump == null ? .22 : o.jump)) { g.from[p] = pickGenre(r, o.w); const b = g.bpm; part(r, g, p, .13); if (p === 'beat' && lock.tempo) g.bpm = b; continue; }
      for (const k of Q.PART[p]) if (r.chance(.6)) g.n[k] = clamp(g.n[k] + r.norm() * amt, 0, 1); const D = Q.DEF[g.from[p]]; if (r.chance(.55)) g.seed[p] = r.int(1e9);
      if (p === 'beat') { if (r.chance(.3)) g.c.beat = r.weighted(D.beat); if (!lock.tempo && r.chance(.5)) g.bpm = Math.round(clamp(g.bpm * (1 + r.norm() * .06), 60, 170)); } if (p === 'bass' && r.chance(.3)) g.c.bass = r.weighted(D.bass);
      if (p === 'harm') { if (r.chance(.3)) g.c.keys = r.weighted(D.keys); if (r.chance(.3)) g.c.comp = r.weighted(D.comp); if (r.chance(.4)) { if (r.chance(.4)) g.mode = r.weighted(D.mode); progs(r, g, g.from.harm); } } if (p === 'lead' && r.chance(.35)) g.c.lead = r.weighted(D.lead); if (p === 'fx' && r.chance(.3)) g.c.tex = r.weighted(D.tex); }
    if (!lock.harm && r.chance(.3)) g.key = r.int(12); delete g.name; return fix(g); }
  function cross(r, a, b) { const g = clone(a); for (const p of PARTS) if (r.chance(.5)) take(g, b, p); return fix(g); }
  function take(g, b, p) { g.from[p] = b.from[p]; g.seed[p] = b.seed[p]; for (const k of Q.PART[p]) g.n[k] = b.n[k]; if (p === 'beat') { g.c.beat = b.c.beat; g.bpm = b.bpm; } if (p === 'bass') g.c.bass = b.c.bass; if (p === 'harm') { g.mode = b.mode; g.c.keys = b.c.keys; g.c.comp = b.c.comp; g.prog = b.prog.slice(); g.progB = b.progB.slice(); g.key = b.key; } if (p === 'lead') { g.c.lead = b.c.lead; g.motif = b.motif; } if (p === 'fx') g.c.tex = b.c.tex; return g; }
  const clone = g => JSON.parse(JSON.stringify(g));
  // 겉으로 부르는 장르 이름의 무게
  const PW = { beat: .28, bass: .14, harm: .2, lead: .2, fx: .18 };
  function blend(g) { const w = {}; for (const p of PARTS) w[g.from[p]] = (w[g.from[p]] || 0) + PW[p]; return Object.entries(w).sort((a, b) => b[1] - a[1]); }
  function label(g) { const b = blend(g); return b.length === 1 || b[1][1] < .13 ? Q.NAME[b[0][0]] : Q.NAME[b[1][0]] + ' ' + Q.NAME[b[0][0]]; }
  MC.genome = { PARTS, owner, sample, mutate, cross, take, fill, part, fix, clone, blend, label, bpmN, PW, hash: g => hash(JSON.stringify([g.from, g.n, g.c, g.seed, g.bpm, g.key, g.mode, g.prog, g.motif])) };
})(typeof globalThis !== 'undefined' ? globalThis : self);

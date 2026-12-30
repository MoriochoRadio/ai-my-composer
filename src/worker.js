// 뒤에서 일하는 일꾼. 소리 만들기와 취향 배우기를 화면과 따로 돌림
importScripts.apply(self, ['kernel', 'theory', 'known', 'genres', 'genome', 'composer', 'engine', 'taste', 'mind'].map(f => f + '.js' + (self.location ? self.location.search : '')));
(function () {
  const MC = self.MC; let mind = null, stop = 0;
  // 화면에 그릴 구멍: 언제, 어느 줄, 얼마나 세게
  function holes(p) { const out = []; for (const t of p.tracks) { if (!t.notes.length || t.kind === 'tex' || t.name === 'fx') continue; for (const n of t.notes) { let row, pt = 'lead'; if (t.name === 'kick') { row = 0; pt = 'beat'; } else if (t.name === 'snare') { row = 1; pt = 'beat'; } else if (t.name === 'hat' || t.name === 'perc') { row = 2; pt = 'beat'; } else if (t.name === 'bass') { row = 3 + (n.p - 30) / 20; pt = 'bass'; } else if (t.name === 'keys' || t.name === 'pad' || t.name === 'arp') { row = 4.7 + (n.p - 48) / 9.6; pt = 'harm'; if (t.name === 'pad') continue; } else { if (t.name === 'dbl') continue; row = 8.9 + (n.p - 56) / 13; } out.push([+n.t.toFixed(3), +Math.min(11.7, Math.max(row, 0)).toFixed(2), +n.v.toFixed(2), +Math.min(n.d, 16).toFixed(2), pt]); } } return out; }
  const info = (p, g) => ({ holes: holes(p), beats: p.beats, bpm: p.bpm, sec: p.beats * 60 / p.bpm + (p.tail || 0), sections: p.sections, motif: p.motif || null, lufs: p.lufs });
  const about = () => ({ n: mind.n, stage: mind.stage, weights: mind.weights(.8), notes: mind.explain().slice(0, 14), hits: mind.hits(20), motifs: mind.motifs().slice(0, 4).map(m => ({ m: m.x, w: m.w })) });
  const J = {
    pair(m, o) { const p = MC.composer.plan(m.g, 'pair', { tries: m.tries }), r = MC.engine.render(p); return [{ info: info(p, m.g), L: r.L, R: r.R, lufs: r.lufs }, [r.L.buffer, r.R.buffer]]; },
    plan(m) { const p = MC.composer.plan(m.g, m.form || 'full', { tries: m.tries }); return [{ info: info(p, m.g) }]; },
    song(m, id) { const p = MC.composer.plan(m.g, m.form || 'full', { tries: m.tries }); postMessage({ id, part: 'info', info: info(p, m.g), n: 0 }); const r = MC.engine.stream(p, (L, R, at, n) => postMessage({ id, part: 'audio', L, R, at, n }, [L.buffer, R.buffer]), { chunk: 44100 }); return [{ n: r.n }]; },
    motif(m) { const sc = MC.theory.MODES.aeolian, notes = m.m.R.map((t, i) => ({ t: t / 4, d: .5, p: 69 + 12 * Math.floor(m.m.P[i] / 7) + sc[MC.theory.mod(m.m.P[i], 7)], v: .85, x: 0 })), nn = {}; MC.genres.NUM.forEach(k => { nn[k] = .5; }); const I = MC.genres.INST.kalimba(nn), p = { bpm: 96, beats: m.m.unit * 4, tail: 1, seed: 3, master: {}, tracks: [{ kind: I.kind, p: Object.assign({ RVB: .12 }, I.p), notes }], lufs: -16 }, r = MC.engine.render(p, { gains: [.6] }); return [{ L: r.L, R: r.R, lufs: r.lufs }, [r.L.buffer, r.R.buffer]]; },
    mind(m) { mind = new MC.mind.Mind(m.st); return [about()]; },
    next(m) { mind.st.locks = m.locks || {}; const c = mind.nextPair(m.showing); return [{ a: c.a, b: c.b, p: c.p, wild: c.wild, tries: mind.tries }]; },
    guess(m) { return [{ p: mind.n ? mind.T.prob(m.a, m.b).p : .5 }]; },
    learn(m) { mind.learn(m.pick); return [about()]; },
    star(m) { mind.st.stars.push(m.star); mind.T.add(m.star.g, null, .7); mind.T.fit(true); return [about()]; },
    album(m) { mind.st.album = m.album; return [{}]; },
    genres(m) { mind.st.genres = m.genres; return [{}]; },
    compose(m) { mind.st.locks = {}; const c = mind.compose(m.o); return [{ g: c.g, drafts: c.drafts, rank: c.rank, tries: mind.tries }]; },
    mp3(m) { importScripts('../vendor/lamejs.iife.js'); const E = new self.lamejs.Mp3Encoder(2, 44100, 192), out = [], to = f => { const i = new Int16Array(f.length); for (let k = 0; k < f.length; k++) i[k] = Math.max(-32768, Math.min(32767, Math.round(f[k] * 32766))); return i; }, L = to(m.L), R = to(m.R); for (let i = 0; i < L.length; i += 1152) { const b = E.encodeBuffer(L.subarray(i, i + 1152), R.subarray(i, i + 1152)); if (b.length) out.push(new Uint8Array(b)); } const e = E.flush(); if (e.length) out.push(new Uint8Array(e)); let n = 0; for (const b of out) n += b.length; const u = new Uint8Array(n); n = 0; for (const b of out) { u.set(b, n); n += b.length; } return [{ bytes: u }, [u.buffer]]; }
  };
  self.onmessage = e => { const m = e.data; try { const [r, t] = J[m.job](m, m.id); postMessage(Object.assign({ id: m.id, done: true }, r), t || []); } catch (x) { postMessage({ id: m.id, error: String(x && x.stack || x) }); } };
})();

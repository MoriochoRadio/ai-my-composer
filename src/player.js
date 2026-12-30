// 소리 내기: 만들어지는 대로 이어 붙여 틀고, 어디쯤인지와 소리의 모양을 알려 줌
(function (G) {
  const MC = G.MC = G.MC || {}, SR = 44100;
  let ctx = null, out = null, an = null, vol = 1; const bins = new Uint8Array(256);
  function audio() { if (!ctx) { const C = G.AudioContext || G.webkitAudioContext; if (!C) return null; try { ctx = new C({ latencyHint: 'playback', sampleRate: SR }); } catch (e) { ctx = new C(); } // 44.1kHz 로 맞춰야 조각 사이가 매끈함
      setInterval(tick, 1000); out = ctx.createGain(); out.gain.value = vol; an = ctx.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = .72; out.connect(an); an.connect(ctx.destination); } if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  // 조각조각 들어오는 소리 한 벌
  class Clip { constructor(gain) { this.L = []; this.R = []; this.n = 0; this.total = 0; this.gain = gain == null ? 1 : gain; this.full = false; }
    push(L, R) { this.L.push(L); this.R.push(R); this.n += L.length; if (cur && cur.clip === this) feed(); return this; }
    finish() { this.full = true; this.total = this.n; }
    flat() { const f = A => { const o = new Float32Array(this.n); let i = 0; for (const a of A) { o.set(a, i); i += a.length; } return o; }; return [f(this.L), f(this.R)]; }
    get sec() { return (this.total || this.n) / SR; } }
  let cur = null;
  function feed() { const c = cur; if (!c) return; const far = (time() + 30) * SR; let at = 0; for (let i = 0; i < c.clip.L.length; i++) { const L = c.clip.L[i], n = L.length; if (i >= c.i) { if (at > far) break; const s0 = Math.max(0, c.from - at); if (s0 < n) { const b = ctx.createBuffer(2, n - s0, SR); b.getChannelData(0).set(L.subarray(s0)); b.getChannelData(1).set(c.clip.R[i].subarray(s0)); const s = ctx.createBufferSource(); s.buffer = b; s.connect(c.g); let when = c.t0 + (at + s0 - c.from) / SR; if (when < ctx.currentTime + .005) { const late = ctx.currentTime + .03 - when; c.t0 += late; when += late; } s.start(when); c.src.push(s); } c.i = i + 1; } at += n; } }
  function play(clip, from, onend) { if (!audio()) return; stop(); const g = ctx.createGain(); g.gain.value = clip.gain; g.connect(out); cur = { clip, from: Math.floor((from || 0) * SR), t0: ctx.currentTime + .06, i: 0, src: [], g, onend }; feed(); }
  function stop() { if (!cur) return; const c = cur; cur = null; try { c.g.gain.setTargetAtTime(0, ctx.currentTime, .012); } catch (e) { /* 이미 멈춤 */ } setTimeout(() => { for (const s of c.src) try { s.stop(); } catch (e) { /* 이미 멈춤 */ } c.g.disconnect(); }, 90); }
  const time = () => cur ? Math.max(0, cur.from / SR + ctx.currentTime - cur.t0) : 0;
  function tick() { if (cur && cur.i < cur.clip.L.length) feed(); if (cur && cur.clip.full && time() > cur.clip.sec + .05) { const f = cur.onend; stop(); if (f) f(); } }
  function bands() { if (!an || !cur) return null; an.getByteFrequencyData(bins); return bins; }
  MC.player = { audio, Clip, play, stop, time, tick, bands, get clip() { return cur && cur.clip; }, set volume(v) { vol = v; if (out) out.gain.value = v; }, get volume() { return vol; } };
})(typeof globalThis !== 'undefined' ? globalThis : self);

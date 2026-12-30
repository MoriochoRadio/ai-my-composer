// 가짜 청취자: 취향이 서로 다른 사람들을 흉내 냄. u(유전자) 가 클수록 좋아함. 고를 때 가끔 흔들림
const MC = require('./load.cjs'), { rng, LIGHT, clamp } = MC.theory, Q = MC.genres, GN = MC.genome; const bn = g => GN.bpmN(g.bpm), has = (g, k) => { let s = 0; for (const [a, v] of GN.blend(g)) if (a === k) s += v; return s; }; const near = (x, c, w) => Math.exp(-((x - c) ** 2) / (2 * w * w));
const L = {
  '로파이 한 우물': g => 3 * has(g, 'lofi') + 1 * has(g, 'ambient') + .8 * g.n.dirt - 1 * g.n.punch,
  '느리면 어둡게, 빠르면 밝게': g => { const d = bn(g) - .45, l = LIGHT[g.mode] - .4; return 9 * d * l + .6 * g.n.space; },
  '시끄러운 게 좋음': g => 2.2 * g.n.punch + 1.6 * g.n.grit + 1.2 * bn(g) + 1.2 * has(g, 'phonk') + has(g, 'techno') - 1.2 * g.n.space,
  '멜로디파': g => 2.2 * near(g.n.dens, .55, .16) + 1.4 * g.n.len + (g.c.lead === 'none' ? -2 : 0) + ({ felt: 1, sawlead: .8, chop: .9, vibes: .8, cowbell: -1, blip: -1.2 }[g.c.lead] || 0) + .8 * g.n.reg,
  '몽환파': g => 2 * g.n.space + 1.2 * g.n.echo + 1.3 * g.n.wide + 1.2 * near(bn(g), .3, .2) - 1.3 * g.n.drum + (g.c.keys === 'evolve' || g.c.keys === 'juno' ? .9 : 0),
  '섞은 걸 좋아함': g => { const b = GN.blend(g); return (b.length > 1 ? 1.6 : 0) + (g.from.beat === 'phonk' ? 1.3 : 0) + (g.from.harm === 'lofi' || g.from.harm === 'ambient' ? 1.3 : 0) + (g.from.beat === 'phonk' && g.from.harm !== 'phonk' ? 1.3 : 0); }
};
function randomListener(seed) { const r = rng(seed), w = Q.NUM.map(() => r.norm() * (r.chance(.35) ? 1.6 : .15)), gw = Q.GENRES.map(() => r.norm() * .9), t = [r.norm(), r.norm(), r()], cat = {}; const c = v => cat[v] == null ? (cat[v] = r.norm() * .5) : cat[v]; for (const s in Q.DEF) for (const k of ['beat', 'keys', 'lead', 'bass']) for (const v in Q.DEF[s][k]) c(k + v); const pa = r.int(Q.NUM.length), pb = r.int(Q.NUM.length), pw = r.norm() * 5; return g => { let s = 0; Q.NUM.forEach((k, i) => { s += w[i] * (g.n[k] - .45); }); for (const [k, v] of GN.blend(g)) s += gw[Q.GENRES.indexOf(k)] * v * 1.5; s += t[0] * 1.6 * (bn(g) - .5) + t[1] * near(bn(g), t[2], .15) + cat['beat' + g.c.beat] + cat['keys' + g.c.keys] + (cat['lead' + g.c.lead] || 0) + cat['bass' + g.c.bass]; s += pw * (g.n[Q.NUM[pa]] - .45) * (g.n[Q.NUM[pb]] - .45); return s; }; }
for (let i = 1; i <= 6; i++) L['무작위 ' + i] = randomListener(100 + i);
module.exports = L;

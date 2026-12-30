// 장르마다의 습관: 빠르기, 화음, 드럼 무늬, 악기, 섞는 크기. 작곡가는 여기서 재료를 꺼내 고르고 섞습니다.
(function (G) {
  const MC = G.MC = G.MC || {};
  const GENRES = ['lofi', 'chip', 'synthpop', 'house', 'techno', 'ambient', 'phonk', 'electro'];
  const NAME = { lofi: '로파이', chip: '8비트', synthpop: '신스팝', house: '하우스', techno: '테크노', ambient: '앰비언트', phonk: '퐁크', electro: '일렉트로닉' };
  // 숫자 재료 (0~1)
  const NUM = ['color', 'rate', 'dens', 'leap', 'sync', 'rept', 'reg', 'len', 'drum', 'punch', 'move', 'grit', 'bright', 'space', 'echo', 'dirt', 'pump', 'wide', 'arp', 'full', 'motion', 'swing'];
  const PART = { harm: ['color', 'rate', 'motion'], lead: ['dens', 'leap', 'sync', 'rept', 'reg', 'len', 'echo'], beat: ['drum', 'punch', 'swing'], bass: ['move', 'grit'], fx: ['bright', 'space', 'dirt', 'pump', 'wide', 'arp', 'full'] };
  //          color rate dens leap sync rept reg  len  drum punch move grit bright space echo dirt pump wide arp  full motion swing
  const T = {
    lofi: [.72, .45, .38, .38, .5, .5, .45, .55, .45, .35, .45, .3, .3, .4, .3, .8, .35, .45, .15, .5, .3, .62],
    chip: [.12, .45, .72, .5, .45, .6, .6, .45, .6, .5, .65, .3, .7, .1, .3, .3, .05, .4, .8, .6, .2, .08],
    synthpop: [.2, .45, .45, .4, .4, .6, .55, .62, .5, .7, .45, .25, .68, .55, .4, .1, .35, .65, .5, .65, .35, .04],
    house: [.55, .35, .35, .35, .62, .65, .5, .4, .6, .65, .55, .3, .6, .4, .45, .15, .65, .6, .3, .6, .45, .28],
    techno: [.3, .1, .25, .25, .6, .85, .45, .25, .6, .85, .6, .5, .45, .55, .6, .25, .7, .5, .45, .5, .8, .12],
    ambient: [.6, .12, .16, .4, .3, .35, .55, .85, .08, .1, .12, .08, .35, .92, .6, .25, .1, .8, .3, .55, .7, .05],
    phonk: [.08, .3, .55, .3, .62, .85, .55, .3, .55, .95, .35, .92, .62, .35, .25, .45, .6, .35, .1, .55, .3, .08],
    electro: [.42, .4, .45, .45, .55, .5, .58, .5, .55, .7, .45, .4, .66, .55, .5, .15, .7, .75, .5, .7, .6, .14]
  };
  const DEF = {
    lofi: { bpm: [70, 88], mode: { dorian: 3, aeolian: 3, major: 3, lydian: .6 }, beat: { boom: 3, dusty: 3, lazy: 2 }, bass: { warm: 3, upright: 2 }, keys: { rhodes: 4, felt: 3, nylon: 1.2 }, comp: { lofi: 3, roll: 1.5, hold: 1 }, lead: { vibes: 2, felt: 2, kalimba: 1.4, flute: 1.4, nylon: 1.2, none: .5 }, tex: { vinyl: 4, rain: 2 }, lufs: -14.5 },
    chip: { bpm: [118, 168], mode: { major: 4, aeolian: 3, mixolydian: 1.2, dorian: 1 }, beat: { nes: 3, nesfast: 2 }, bass: { tri: 4 }, keys: { pulsearp: 4 }, comp: { chiparp: 3, chipecho: 1.5 }, lead: { pulse25: 3, pulse12: 1.5, pulse50: 2 }, tex: { none: 4 }, lufs: -14 },
    synthpop: { bpm: [98, 126], mode: { aeolian: 3, major: 2.6, dorian: 1.2, mixolydian: .8 }, beat: { gated: 3, four80: 2 }, bass: { eighth: 3, octave: 2.4 }, keys: { juno: 3, brass: 1.4, glassfm: 1 }, comp: { hold: 2, pulse: 1.6, arp: 1.4 }, lead: { sawlead: 2.4, squarelead: 1.6, bellfm: 1.4 }, tex: { none: 3 }, lufs: -12.5 },
    house: { bpm: [118, 127], mode: { aeolian: 3, dorian: 3.4, major: .8, mixolydian: .8 }, beat: { fourhouse: 3, swinghouse: 2 }, bass: { offbeat: 2, synco: 3 }, keys: { stab: 2, organ: 1.6, m1: 1.8, rhodes: 1.2 }, comp: { stab: 3, offstab: 1.4 }, lead: { pluck: 2, m1: 1.2, flute: .8, chop: 1.6, none: .5 }, tex: { none: 2, sweep: 1.4 }, lufs: -12 },
    techno: { bpm: [126, 138], mode: { aeolian: 3, phrygian: 2.6, dorian: 1 }, beat: { straight: 3, broken: 1 }, bass: { rumble: 3, roll: 2, acid: 1.8 }, keys: { dub: 3, stab: 1, hoover: .7 }, comp: { dubhit: 3, offstab: 1 }, lead: { blip: 2, acidlead: 1.4, bellfm: 1, none: 1.2 }, tex: { sweep: 2.4, none: 1 }, lufs: -12 },
    ambient: { bpm: [62, 84], mode: { lydian: 3, major: 2.2, aeolian: 2, dorian: 1.2 }, beat: { none: 4, pulse: 1 }, bass: { drone: 4 }, keys: { evolve: 3, choir: 1.6, juno: 1.2 }, comp: { swell: 4 }, lead: { felt: 2.4, bellfm: 1.8, glass: 1.8, flute: 1 }, tex: { wind: 2.4, rain: 1.4, vinyl: .5 }, lufs: -16.5 },
    phonk: { bpm: [128, 156], mode: { phrygian: 3, aeolian: 3 }, beat: { drift: 3, fourphonk: 2.6 }, bass: { eight: 4 }, keys: { choir: 2, strings: 1.2, hoover: .8 }, comp: { hold: 3 }, lead: { cowbell: 6 }, tex: { vinyl: 1.4, none: 1 }, lufs: -10.5 },
    electro: { bpm: [92, 142], mode: { aeolian: 3, major: 1.6, dorian: 1.4, lydian: 1 }, beat: { future: 2.4, breaks: 2, garage: 1.8, fourhouse: 1 }, bass: { sub: 2, reese: 1.8, synco: 1.2 }, keys: { supersaw: 2.6, juno: 1, glassfm: 1 }, comp: { chopsaw: 2, pulse: 1, hold: 1, arp: 1 }, lead: { chop: 2, pluck: 1.8, bellfm: 1.4, sawlead: 1 }, tex: { sweep: 1.6, none: 1.5 }, lufs: -12 }
  };
  // 화음 진행(음계의 몇째 화음인지). 널리 쓰이는 일반적인 이어짐만 담음
  const PROG = {
    lofi: { m: [[1, 4, 7, 3], [1, 6, 2, 5], [6, 5, 1, 1], [4, 5, 1, 1], [1, 4, 1, 4], [6, 7, 1, 1]], M: [[2, 5, 1, 6], [4, 3, 2, 1], [1, 6, 2, 5], [4, 3, 6, 6], [4, 5, 3, 6], [1, 3, 4, 4]] },
    chip: { m: [[1, 7, 6, 5], [1, 6, 7, 1], [1, 4, 7, 3], [6, 7, 1, 1], [1, 6, 4, 5]], M: [[1, 5, 6, 4], [4, 5, 3, 6], [1, 4, 5, 1], [6, 4, 5, 1], [1, 6, 4, 5]] },
    synthpop: { m: [[1, 6, 3, 7], [6, 7, 1, 1], [1, 7, 6, 7], [1, 4, 6, 5], [1, 3, 7, 6], [6, 3, 7, 1]], M: [[1, 5, 6, 4], [6, 4, 1, 5], [4, 5, 6, 1], [1, 4, 6, 5], [4, 1, 5, 6]] },
    house: { m: [[1, 1, 4, 4], [1, 7, 6, 7], [6, 7, 1, 1], [1, 3, 7, 4], [1, 4, 1, 7], [4, 4, 1, 1]], M: [[4, 5, 6, 6], [1, 6, 4, 5], [2, 2, 1, 1], [4, 3, 6, 1]] },
    techno: { m: [[1, 1, 1, 1], [1, 1, 1, 2], [1, 1, 1, 7], [1, 1, 6, 6]], M: [[1, 1, 1, 1], [1, 1, 2, 2]] },
    ambient: { m: [[1, 6, 3, 4], [6, 1, 7, 1], [1, 4, 6, 4], [1, 3, 6, 6]], M: [[1, 2, 1, 2], [1, 4, 1, 5], [4, 1, 6, 5], [1, 5, 4, 4], [1, 3, 4, 2]] },
    phonk: { m: [[1, 1, 2, 1], [1, 6, 1, 5], [1, 1, 6, 7], [1, 2, 1, 7], [1, 1, 1, 1], [6, 6, 1, 1]], M: [[1, 1, 4, 5]] },
    electro: { m: [[6, 7, 1, 3], [1, 6, 3, 7], [4, 6, 1, 7], [6, 7, 1, 1], [1, 5, 6, 4]], M: [[4, 6, 5, 1], [4, 5, 6, 3], [1, 5, 2, 4], [6, 5, 4, 1]] }
  };
  // 드럼 무늬. X 세게, x 보통, o 여리게, 숫자 n 은 드럼 빽빽함이 n/10 을 넘을 때만
  const BEAT = {
    boom: { k: ['X......x..X.....', 'X......x..X..5..'], s: ['....X.......X...', '....X.......X..4'], h: ['x.o.x.o.x.o.x.o.', 'x.o.x.o.x.oox.o.'], p: ['................', '...7......7.....'], pk: 'rim' },
    dusty: { k: ['X..x......x.....', 'X..x......x..6..'], s: ['....X.......X...', '....X..5.4..X...'], h: ['x.x.x.x.x.x.x.x.', 'x.x.x.x5x.x.x.x.'], p: ['..o...o...o...o.', '..o...o...o...o.'], pk: 'shaker' },
    lazy: { k: ['X.....x...x.....', 'X.....x...x....6'], s: ['....X.......X...', '....X.....3.X...'], h: ['x...o...x...o...', 'x.4.o.4.x.4.o.4.'], p: ['................', '......5.......5.'], pk: 'snap' },
    nes: { k: ['X.....X...X.....', 'X.....X...X...5.'], s: ['....X.......X...', '....X.......X.55'], h: ['x.x.x.x.x.x.x.x.', 'x.xox.xox.xox.xo'], p: ['................', '................'], pk: 'none' },
    nesfast: { k: ['X...X...X...X...', 'X...X...X...X.5.'], s: ['....X.......X...', '....X..5....X..5'], h: ['..x...x...x...x.', '..xo..xo..xo..xo'], p: ['................', '................'], pk: 'none' },
    gated: { k: ['X.......X.......', 'X.......X.5.....'], s: ['....X.......X...', '....X.......X...'], h: ['x.o.x.o.x.o.x.o.', 'x.o.x.o.x.o.x.oo'], p: ['................', '..............7.'], pk: 'tom' },
    four80: { k: ['X...X...X...X...', 'X...X...X...X...'], s: ['....X.......X...', '....X.......X...'], h: ['o.x.o.x.o.x.o.x.', 'oox.oox.oox.oox.'], p: ['................', '.......6..6.....'], pk: 'tom' },
    fourhouse: { k: ['X...X...X...X...', 'X...X...X...X...'], c: ['....X.......X...', '....X.......X..6'], o: ['..X...X...X...X.', '..X...X...X...X.'], h: ['4.4.4.4.4.4.4.4.', '6.xo6.xo6.xo6.xo'], p: ['...5..5....5..5.', '...4..4.6..4..4.'], pk: 'conga' },
    swinghouse: { k: ['X...X...X...X...', 'X...X...X...X..7'], c: ['....X.......X...', '....X.......X...'], o: ['..X...X...X...X.', '..X...X...X..6X.'], h: ['.o.o.o.o.o.o.o.o', 'oo.ooo.ooo.ooo.o'], p: ['..5....5..5.....', 'x..5...x..5.5...'], pk: 'rim' },
    straight: { k: ['X...X...X...X...', 'X...X...X...X...'], c: ['................', '....8.......8...'], o: ['..x...x...x...x.', '..x...x...x...x.'], h: ['oooooooooooooooo', '4o4x4o4x4o4x4o4x'], p: ['...5.....5....5.', '..6..6..6..6..6.'], pk: 'tom', ride: 1 },
    broken: { k: ['X..x..X...X..x..', 'X..x..X...X..x..'], c: ['....x.......x...', '....x.......x...'], o: ['..x...x...x...x.', '..x...x.....x...'], h: ['oooooooooooooooo', 'o.oxo.oxo.oxo.ox'], p: ['.....5....5.....', '..6..6..6..6..6.'], pk: 'rim' },
    none: { k: ['................'], s: ['................'], h: ['................'], p: ['................'], pk: 'none' },
    pulse: { k: ['o...............', 'o.......5.......'], s: ['................'], h: ['................', '....5.......5...'], p: ['................'], pk: 'none' },
    drift: { k: ['X.....X...X.....', 'X..5..X...X..5..'], c: ['....X.......X...', '....X.......X...'], s: ['....x.......x...', '....x.......x..5'], h: ['x.x.x.x.x.x.x.x.', 'x.xxx.x.x.xxx.x.'], p: ['................', '................'], pk: 'rim' },
    fourphonk: { k: ['X...X...X...X...', 'X...X...X...X.6.'], c: ['....X.......X...', '....X.......X...'], s: ['....x.......x...', '....x.......x...'], h: ['..x...x...x...x.', '.ox..ox..ox..ox.'], o: ['................', '..5...5...5...5.'], p: ['................', '................'], pk: 'rim' },
    future: { k: ['X.....x...X.....', 'X.....x...X..5..'], c: ['........X.......', '........X.......'], s: ['........X.......', '........X.....4.'], h: ['x.x.x.x.x.x.x.x.', 'x.x.x.xxx.x.xxx.'], p: ['....5.......5...', '...5..5......5..'], pk: 'snap' },
    breaks: { k: ['X..x......X.....', 'X..x..5...X.....'], s: ['....X..o.o..X...', '....X..o.o..X..5'], h: ['x.x.x.x.x.x.x.x.', 'x.x.x.x.x.xox.x.'], p: ['..o...o...o...o.', '..o...o...o...o.'], pk: 'shaker' },
    garage: { k: ['X.........X.....', 'X......5..X.....'], c: ['....X.......X...', '....X.......X...'], h: ['..x..ox...x..ox.', '.ox.oox..ox.oox.'], p: ['...5...5.....5..', '.5.....5.5...5..'], pk: 'rim', o: ['..x...x...x...x.', '..x...x...x...x.'] }
  };
  // 드럼 소리통
  const KIT = {
    lofi: n => ({ KF: 56, KSW: 2.0, KST: .055, KDEC: .32, KCLK: .25, KDRV: .35, SNT: 172, SNN: .62, SND: .2, SNB: 2300, CLD: .2, CLB: 1000, HTU: .9, HNO: .55, HCD: .055, HOD: .22, HBR: 7200, PTU: .9, PDE: .22, KHLD: .03, RDE: .7 }),
    chip: n => ({ KF: 60, KSW: 3.2, KST: .05, KDEC: .16, KCLK: .1, KDRV: .9, HTU: 1.2, HNO: 1, HCD: .04, HOD: .12, HBR: 11000, SNT: 200, SNN: .9, SND: .12, SNB: 3500, PTU: 1, PDE: .15, KHLD: .02, RDE: .4, CLD: .15, CLB: 1500 }),
    synthpop: n => ({ KF: 57, KSW: 3.0, KST: .05, KDEC: .34, KCLK: .6, KDRV: .45, SNT: 188, SNN: .8, SND: .2, SNB: 1700, SNG: .55, CLD: .26, CLB: 1150, HTU: 1.05, HNO: .5, HCD: .06, HOD: .35, HBR: 11500, PTU: 1.05, PDE: .38, KHLD: .05, RDE: .8 }),
    house: n => ({ KF: 55, KSW: 3.4, KST: .05, KDEC: .4, KCLK: .55, KDRV: .5, SNT: 200, SNN: .8, SND: .15, SNB: 3000, CLD: .28, CLB: 1200, HTU: 1.1, HNO: .55, HCD: .05, HOD: .3, HBR: 12500, PTU: 1.1, PDE: .2, KHLD: .06, RDE: .8 }),
    techno: n => ({ KF: 54, KSW: 3.8, KST: .055, KDEC: .36, KCLK: .55, KDRV: .85, SNT: 190, SNN: .8, SND: .13, SNB: 2600, CLD: .34, CLB: 1000, HTU: 1.0, HNO: .4, HCD: .045, HOD: .26, HBR: 10500, PTU: .8, PDE: .26, KHLD: .07, RDE: .9 }),
    ambient: n => ({ KF: 46, KSW: 1.2, KST: .07, KDEC: .5, KCLK: .02, KDRV: .1, SNT: 160, SNN: .5, SND: .3, SNB: 1500, HTU: .9, HNO: .8, HCD: .09, HOD: .4, HBR: 6000, PTU: .8, PDE: .5, KHLD: .04, RDE: 1.5, CLD: .3, CLB: 900 }),
    phonk: n => ({ KF: 53, KSW: 4.2, KST: .06, KDEC: .32, KCLK: .7, KDRV: 1.0, SNT: 195, SNN: .85, SND: .17, SNB: 2500, CLD: .22, CLB: 1150, HTU: 1.15, HNO: .35, HCD: .045, HOD: .2, HBR: 12000, PTU: .9, PDE: .2, KHLD: .05, RDE: .6 }),
    electro: n => ({ KF: 54, KSW: 3.8, KST: .05, KDEC: .36, KCLK: .6, KDRV: .6, SNT: 192, SNN: .85, SND: .2, SNB: 2800, SNG: .2, CLD: .3, CLB: 1250, HTU: 1.1, HNO: .5, HCD: .045, HOD: .28, HBR: 13000, PTU: 1.15, PDE: .2, KHLD: .05, RDE: .8 })
  };
  const L = (a, b, x) => a + (b - a) * x, X = (a, b, x) => a * Math.pow(b / a, x);
  // 악기: n 은 숫자 재료. mix 는 다른 악기와의 크기 차이(dB)
  const INST = {
    // 건반과 바탕 화음
    rhodes: n => ({ kind: 'fm', p: { FR1: 1, FI1: L(.5, 1.5, n.bright), FD1: 1.6, FR2: 14, FI2: L(.12, .5, n.bright), FD2: .22, FVEL: .75, FDET: 5, FMA: .003, FMD: 2.4, FMS: .25, FMR: .35, TREM: .28, TREMR: 4.2, HP: 110, LP: X(1800, 7000, n.bright), CHOR: .25 + .3 * n.wide, DRIVE: 3, DRMIX: .35 }, mix: 0, c: 70, soft: 1 }),
    felt: n => ({ kind: 'mod', p: { MPRE: 0, MBRT: L(.25, .85, n.bright), MDEC: 1.7, MDET: 1.2, MHAM: .1, HP: 90, LP: X(2200, 9000, n.bright), PKF: 380, PKG: -2, PKQ: .8 }, mix: 0, c: 70, soft: 1 }),
    nylon: n => ({ kind: 'mod', p: { MPRE: 1, MBRT: L(.2, .8, n.bright), MDEC: 1.4, MDET: .8, MHAM: .14, HP: 120, LP: X(2500, 9000, n.bright) }, mix: 0, c: 67, soft: 1 }),
    juno: n => ({ kind: 'sub', p: { SHAPE: 0, UNI: 3, DET: 9, SPR: .7, SUBL: .18, CUT: X(500, 3200, n.bright), RES: .12, FENV: .8, FA: .4, FD: 1.4, FS: .4, A: .12, D: 1.2, S: .8, R: .6, LFOC: .25 * n.motion, LFOR: .13, KEYT: .3, POLES: 4, CHOR: .7, HP: 160 }, mix: 0 }),
    brass: n => ({ kind: 'sub', p: { SHAPE: 0, UNI: 4, DET: 12, SPR: .8, CUT: X(500, 2200, n.bright), RES: .15, FENV: 1.7, FA: .05, FD: .5, FS: .35, A: .02, D: .6, S: .75, R: .25, KEYT: .3, POLES: 4, CHOR: .5, HP: 150 }, mix: 0 }),
    glassfm: n => ({ kind: 'fm', p: { FR1: 2, FI1: L(.4, 1.3, n.bright), FD1: 1.2, FR2: 7, FI2: L(.1, .5, n.bright), FD2: .35, FVEL: .6, FDET: 7, FMA: .005, FMD: 2, FMS: .3, FMR: .7, HP: 180, LP: X(3000, 12000, n.bright), CHOR: .6 }, mix: 0 }),
    stab: n => ({ kind: 'sub', p: { SHAPE: 0, UNI: 3, DET: 11, SPR: .7, CUT: X(380, 1800, n.bright), RES: .22, FENV: 2.2, FA: .001, FD: .16, FS: .08, A: .002, D: .3, S: .15, R: .16, KEYT: .35, VCUT: .4, POLES: 4, HP: 190, CHOR: .4, DRIVE: 3, DRMIX: .4 }, mix: 1 }),
    organ: n => ({ kind: 'fm', p: { FR1: 2, FI1: .9, FD1: .5, FR2: 3, FI2: .5, FD2: .12, FVEL: .4, FDET: 4, FMA: .003, FMD: .5, FMS: .55, FMR: .09, HP: 170, LP: X(2500, 9000, n.bright), DRIVE: 6, DRMIX: .4, CHOR: .3 }, mix: 0 }),
    m1: n => ({ kind: 'mod', p: { MPRE: 1, MBRT: L(.7, 1.15, n.bright), MDEC: .55, MDET: 2, MHAM: .2, HP: 210, LP: 12000, PKF: 2200, PKG: 4, PKQ: .7, DRIVE: 5, DRMIX: .4, CHOR: .25 }, mix: 1 }),
    dub: n => ({ kind: 'sub', p: { SHAPE: 0, UNI: 2, DET: 8, SPR: .5, CUT: X(260, 900, n.bright), RES: .35, FENV: 1.6, FA: .002, FD: .22, FS: .1, A: .002, D: .4, S: .1, R: .25, NOIS: .04, KEYT: .2, POLES: 4, HP: 170, DRIVE: 4, DRMIX: .4 }, mix: -1, echo: .5, space: .4 }),
    hoover: n => ({ kind: 'sub', p: { SHAPE: 1, UNI: 5, DET: 22, SPR: .8, PW: .3, PWM: .25, SUBL: .2, CUT: X(500, 2600, n.bright), RES: .15, FENV: .9, FA: .06, FD: .5, FS: .5, A: .03, D: .8, S: .7, R: .3, LFOR: 1.7, POLES: 4, HP: 180, DRIVE: 6, DRMIX: .4 }, mix: -1 }),
    evolve: n => ({ kind: 'sub', p: { SHAPE: 0, UNI: 5, DET: 10, SPR: .95, SUBL: .1, CUT: X(500, 3400, n.bright), RES: .15, FENV: 1.3, FA: 2.2, FD: 4, FS: .5, A: 1.6, D: 3, S: .85, R: 2.6, LFOC: .3 + .5 * n.motion, LFOR: .07, KEYT: .4, POLES: 4, CHOR: .6, HP: 170 }, mix: 1, space: .35 }),
    choir: n => ({ kind: 'sub', p: { SHAPE: 0, UNI: 5, DET: 14, SPR: .8, CUT: X(1500, 4500, n.bright), RES: .02, FENV: 0, A: .25, D: 1, S: .9, R: .7, VIB: 14, VIBR: 5.1, NOIS: .03, POLES: 2, FORM: 1.35, HP: 170, CHOR: .5 }, mix: 0, space: .3 }),
    strings: n => ({ kind: 'sub', p: { SHAPE: 0, UNI: 6, DET: 13, SPR: .85, CUT: X(900, 3800, n.bright), RES: .05, FENV: .4, FA: .2, FD: 1, FS: .6, A: .16, D: 1, S: .85, R: .45, VIB: 9, VIBR: 5.4, POLES: 2, HP: 170, CHOR: .4 }, mix: 0, space: .2 }),
    supersaw: n => ({ kind: 'sub', p: { SHAPE: 0, UNI: 7, DET: 19, SPR: .95, SUBL: .1, CUT: X(1400, 9000, n.bright), RES: .05, FENV: .7, FA: .003, FD: .4, FS: .5, A: .006, D: .6, S: .8, R: .16, KEYT: .3, POLES: 2, HP: 170, DRIVE: 3, DRMIX: .3 }, mix: 1 }),
    pulsearp: n => ({ kind: 'chip', p: { XDUTY: 1, XDEC: .3, XSUS: .4, XARPR: 2, XREL: .03 }, mix: -2, dry: 1 }),
    // 멜로디 악기
    vibes: n => ({ kind: 'mod', p: { MPRE: 3, MBRT: L(.3, .8, n.bright), MDEC: 3.4, MHAM: .05, TREM: .3, TREMR: 5, HP: 180, LP: 8000 }, mix: 0, c: 74, soft: 1 }),
    kalimba: n => ({ kind: 'mod', p: { MPRE: 2, MBRT: L(.2, .7, n.bright), MDEC: .9, MHAM: .16, HP: 200, LP: 7000 }, mix: 0, c: 76, soft: 1 }),
    glass: n => ({ kind: 'mod', p: { MPRE: 4, MBRT: L(.2, .7, n.bright), MDEC: 1.2, MHAM: .03, HP: 250, LP: 9000 }, mix: -1, c: 79, soft: 1, space: .3 }),
    flute: n => ({ kind: 'sub', p: { SHAPE: 2, UNI: 1, NOIS: .035, CUT: X(1200, 3600, n.bright), RES: .05, FENV: .5, FA: .05, FD: .3, FS: .5, A: .05, D: .4, S: .85, R: .16, VIB: 16, VIBR: 5.2, GLIDE: .03, POLES: 2, HP: 250 }, mix: 0, c: 74 }),
    sawlead: n => ({ kind: 'sub', p: { SHAPE: 0, UNI: 3, DET: 9, SPR: .45, CUT: X(1100, 5500, n.bright), RES: .15, FENV: 1, FA: .005, FD: .3, FS: .45, A: .006, D: .5, S: .8, R: .16, VIB: 13, VIBR: 5.5, KEYT: .3, POLES: 4, HP: 240, CHOR: .3 }, mix: 1, c: 74 }),
    squarelead: n => ({ kind: 'sub', p: { SHAPE: 1, UNI: 1, PW: .42, PWM: .1, LFOR: .5, CUT: X(1200, 5200, n.bright), RES: .15, FENV: .9, FA: .004, FD: .25, FS: .4, A: .005, D: .5, S: .75, R: .12, VIB: 15, VIBR: 5.6, GLIDE: .035, POLES: 4, HP: 240 }, mix: 0, c: 74 }),
    bellfm: n => ({ kind: 'fm', p: { FR1: 3.5, FI1: L(.7, 2, n.bright), FD1: .9, FR2: 1, FI2: .5, FD2: .5, FVEL: .5, FDET: 6, FMA: .002, FMD: 1.3, FMS: 0, FMR: .9, HP: 280, LP: X(4000, 13000, n.bright) }, mix: -1, c: 78 }),
    pluck: n => ({ kind: 'sub', p: { SHAPE: 0, UNI: 3, DET: 10, SPR: .6, CUT: X(500, 1900, n.bright), RES: .25, FENV: 2.4, FA: .001, FD: .14, FS: .03, A: .001, D: .24, S: .05, R: .2, KEYT: .4, POLES: 4, HP: 240 }, mix: 1, c: 74 }),
    chop: n => ({ kind: 'sub', p: { SHAPE: 0, UNI: 3, DET: 11, SPR: .4, CUT: X(2500, 6000, n.bright), RES: .02, A: .012, D: .3, S: .7, R: .09, VIB: 10, VIBR: 5.6, NOIS: .05, POLES: 2, FORM: 1.1, HP: 260, CHOR: .25 }, mix: 1, c: 72, vowel: 1 }),
    blip: n => ({ kind: 'fm', p: { FR1: 1.41, FI1: L(.6, 2.6, n.bright), FD1: .12, FR2: 2.7, FI2: .6, FD2: .06, FVEL: .7, FDET: 0, FMA: .001, FMD: .16, FMS: 0, FMR: .1, HP: 300, LP: X(2500, 9000, n.bright), DRIVE: 5, DRMIX: .4 }, mix: -2, c: 69, echo: .35 }),
    acidlead: n => ({ kind: 'sub', p: { SHAPE: 0, UNI: 1, CUT: X(260, 900, n.bright), RES: .82, FENV: 2.6, FA: .001, FD: .16, FS: .02, A: .001, D: .3, S: .5, R: .04, GLIDE: .045, VCUT: .5, KEYT: .25, POLES: 4, DRIVE: 10, DRMIX: .8, HP: 170 }, mix: -1, c: 57 }),
    cowbell: n => ({ kind: 'bell', p: { CDEC: L(.35, .8, n.len), CRAT: 1.4983, CBP: 2.4, DRIVE: L(8, 20, n.grit), DRMIX: .85, HP: 330, LP: X(5500, 12000, n.bright), PKF: 1700, PKG: 2, PKQ: .8 }, mix: 1, c: 73 }),
    pulse25: n => ({ kind: 'chip', p: { XDUTY: 1, XDEC: .8, XSUS: .55, XVIB: 18, XREL: .05 }, mix: 1, c: 76, dry: 1 }),
    pulse12: n => ({ kind: 'chip', p: { XDUTY: 0, XDEC: .8, XSUS: .55, XVIB: 18, XREL: .05 }, mix: 1, c: 76, dry: 1 }),
    pulse50: n => ({ kind: 'chip', p: { XDUTY: 2, XDEC: .7, XSUS: .5, XVIB: 18, XREL: .05 }, mix: 0, c: 74, dry: 1 }),
    // 베이스
    warm: n => ({ kind: 'sub', p: { SHAPE: 2, UNI: 1, SUBL: 0, CUT: X(300, 900, n.grit), RES: .05, FENV: .8, FA: .003, FD: .25, FS: .3, A: .006, D: .8, S: .7, R: .08, GLIDE: .015, POLES: 4, DRIVE: 4 + 6 * n.grit, DRMIX: .5, HP: 32 } }),
    upright: n => ({ kind: 'mod', p: { MPRE: 1, MBRT: L(.1, .5, n.grit), MDEC: .6, MDET: .3, MHAM: .16, HP: 36, LP: 1600, DRIVE: 5, DRMIX: .4 } }),
    tri: n => ({ kind: 'chip', p: { XDUTY: 4, XDEC: 9, XSUS: 1, XREL: .02 }, dry: 1 }),
    eighth: n => ({ kind: 'sub', p: { SHAPE: 0, UNI: 2, DET: 6, SPR: .15, SUBL: .55, CUT: X(250, 900, .3 + .5 * n.grit), RES: .2, FENV: 1.9, FA: .001, FD: .16, FS: .15, A: .002, D: .3, S: .55, R: .05, POLES: 4, HP: 34, DRIVE: 5, DRMIX: .4 } }),
    synco: n => ({ kind: 'sub', p: { SHAPE: 0, UNI: 1, SUBL: .8, CUT: X(180, 700, n.grit), RES: .22, FENV: 1.8, FA: .001, FD: .14, FS: .12, A: .002, D: .3, S: .6, R: .05, POLES: 4, HP: 34, DRIVE: 6, DRMIX: .5 } }),
    rumble: n => ({ kind: 'sub', p: { SHAPE: 3, UNI: 1, NOIS: .05, CUT: X(110, 240, n.grit), RES: .2, A: .012, D: .3, S: .7, R: .09, POLES: 4, HP: 30, DRIVE: 10, DRMIX: .6, LP: 400 } }),
    roll: n => ({ kind: 'sub', p: { SHAPE: 0, UNI: 1, SUBL: .7, CUT: X(140, 500, n.grit), RES: .3, FENV: 1.3, FA: .001, FD: .09, FS: .1, A: .002, D: .16, S: .3, R: .04, POLES: 4, HP: 32, DRIVE: 8, DRMIX: .5 } }),
    acid: n => ({ kind: 'sub', p: { SHAPE: 0, UNI: 1, CUT: X(200, 600, n.grit), RES: .84, FENV: 2.7, FA: .001, FD: .17, FS: .02, A: .001, D: .3, S: .55, R: .03, GLIDE: .04, VCUT: .55, POLES: 4, DRIVE: 9 + 9 * n.grit, DRMIX: .75, HP: 45 } }),
    drone: n => ({ kind: 'sub', p: { SHAPE: 3, UNI: 1, O2S: 12, O2L: .05, CUT: 260, RES: .05, A: 1.2, D: 2, S: .9, R: 2.2, POLES: 4, HP: 30 } }),
    eight: n => ({ kind: 'b808', p: { BDEC: L(1.1, 2.2, n.move), BSW: 2.2, BGL: .05, BREL: .06, BHARM: .15, DRIVE: L(10, 24, n.grit), DRMIX: .8, BIAS: .12, LP: X(900, 4200, n.bright), HP: 30 } }),
    sub: n => ({ kind: 'sub', p: { SHAPE: 2, UNI: 1, SUBL: 0, CUT: X(220, 700, n.grit), RES: .1, FENV: .7, FA: .002, FD: .3, FS: .4, A: .005, D: .5, S: .85, R: .07, GLIDE: .03, POLES: 4, DRIVE: 9, DRMIX: .55, HP: 30 } }),
    reese: n => ({ kind: 'sub', p: { SHAPE: 0, UNI: 3, DET: 17, SPR: .35, SUBL: .7, CUT: X(300, 1100, n.grit), RES: .12, FENV: .5, FA: .02, FD: .5, FS: .6, A: .006, D: .5, S: .9, R: .08, LFOC: .7, LFOR: .35, POLES: 4, HP: 32, DRIVE: 8, DRMIX: .5 } })
  };
  INST.octave = INST.eighth; INST.offbeat = INST.synco;
  const INAME = { rhodes: '전기 피아노', felt: '펠트 피아노', nylon: '나일론 기타', juno: '따뜻한 패드', brass: '신스 브라스', glassfm: '유리 같은 건반', stab: '신스 스탭', organ: '오르간', m1: '하우스 피아노', dub: '더브 코드', hoover: '후버 신스', evolve: '자라나는 패드', choir: '합창 소리', strings: '신스 현악', supersaw: '슈퍼소', pulsearp: '펄스 아르페지오', vibes: '비브라폰', kalimba: '칼림바', glass: '유리종', flute: '플루트 신스', sawlead: '톱니 리드', squarelead: '네모 리드', bellfm: 'FM 종', pluck: '플럭', chop: '목소리 조각 신스', blip: '블립', acidlead: '애시드 리드', cowbell: '카우벨', pulse25: '펄스 리드', pulse12: '얇은 펄스 리드', pulse50: '둥근 펄스 리드', none: '없음', warm: '둥근 베이스', upright: '콘트라베이스풍', tri: '삼각파 베이스', eighth: '8분 베이스', octave: '옥타브 베이스', offbeat: '엇박 베이스', synco: '싱코페이션 베이스', rumble: '럼블', roll: '구르는 베이스', acid: '애시드 베이스', drone: '드론', eight: '찌그러진 808', sub: '서브 베이스', reese: '리스 베이스' };
  const TNAME = { vinyl: '레코드 잡음', rain: '빗소리', wind: '바람', sweep: '휩쓰는 잡음', none: '없음' };
  // 장르별 섞는 크기(dB): 킥 스네어 햇 퍼커션 베이스 화음 멜로디 아르페지오 질감
  const MIX = { lofi: [-5, -4.5, -12, -13, -6, -3.5, -4, -11, -21], chip: [-7, -6, -11, -18, -4.5, -8, -3, -8, -30], synthpop: [-3, -2, -9, -10, -6, -5, -4.5, -9, -26], house: [-3, -4.5, -8, -11, -6, -3.5, -4.5, -11, -23], techno: [-3, -6, -7, -8, -9, -4, -4.5, -6.5, -18], ambient: [-14, -14, -22, -20, -9, -1, -2, -8, -12], phonk: [-2.5, -3.5, -8, -13, -4, -8, -3, -12, -24], electro: [-3, -3, -10, -12, -5.5, -2, -3, -9, -23] };
  const MASTER = {
    lofi: n => ({ T60A: .5, DAMPA: 4200, T60B: 1.8, DAMPB: 3000, SAT: .45, GLUE: .7, MLP: X(6500, 14000, n.bright), MWOW: .12 + .5 * n.dirt * n.dirt, HISS: .8 * n.dirt, DUCKL: .8, LOW: 1.5, HIGH: -1.5, DLL: .75, DLR: .5, DLP: 2500 }),
    chip: n => ({ T60A: .35, T60B: 1.1, SAT: .1, GLUE: .3, DLL: .75, DLR: .5, FB: .25, DLP: 9000, WIDE: 1 }),
    synthpop: n => ({ T60A: 1.1, DAMPA: 8000, T60B: 2.6, DAMPB: 6500, SAT: .25, GLUE: .7, DLL: .75, DLR: .5, FB: .35, HIGH: 1 }),
    house: n => ({ T60A: .7, T60B: 1.9, DAMPB: 6000, SAT: .3, GLUE: .8, DUCKL: .75, DLL: .75, DLR: .5, FB: .4, LOW: 0 }),
    techno: n => ({ T60A: .9, DAMPA: 4500, T60B: 3.2, DAMPB: 3800, SAT: .4, GLUE: .8, DUCKL: .85, DLL: .75, DLR: 1.25, FB: .55, DLP: 3000, LOW: -2 }),
    ambient: n => ({ T60A: 2, T60B: 7.5, DAMPB: 4200, PRE: 40, SAT: .1, GLUE: .25, DLL: 1.5, DLR: 1, FB: .55, DLP: 2600, WIDE: 1.1, HIGH: 4, MID: -2.5 }),
    phonk: n => ({ T60A: .5, T60B: 1.7, DAMPB: 4500, SAT: .8, GLUE: 1, DUCKL: .55, DLL: .5, DLR: .75, FB: .25, LOW: .5 }),
    electro: n => ({ T60A: .8, T60B: 2.4, DAMPB: 7000, SAT: .3, GLUE: .8, DUCKL: .85, DLL: .75, DLR: .5, FB: .4, WIDE: 1.1, HIGH: 1 })
  };
  // 다 섞은 소리의 대역별 몫(dB): 90Hz 아래, ~250, ~900, ~5000, 그 위. 장르의 일반적인 모양을 어림한 값
  const TONE = { lofi: [-5.5, -5.5, -4.5, -11, -20], chip: [-7.5, -6.5, -5.5, -6, -12.5], synthpop: [-5, -6.5, -5.5, -8.5, -14], house: [-4, -7, -6, -9, -14.5], techno: [-3.5, -7, -6, -10.5, -15], ambient: [-10, -7, -3.5, -8.5, -19], phonk: [-3.8, -7.5, -6, -8, -14], electro: [-4.5, -7, -5.5, -8.5, -14] };
  // 곡의 짜임: [이름, 마디수, 켜는 악기]  k킥 s스네어 h햇 p퍼커션 b베이스 c화음 m멜로디 a아르페지오 x질감, 대문자 R 라이저 D 떨어짐(드롭) F 필터 열기 B 둘째 주제 V 킥 빼고 밑소리도 거름
  const FORM = {
    lofi: [['인트로', 4, 'cx'], ['벌스', 8, 'kshbcx'], ['훅', 8, 'kshpbcmx'], ['브리지', 8, 'hbcaxB'], ['벌스', 8, 'kshpbcmx'], ['훅', 8, 'kshpbcmax'], ['아웃트로', 4, 'cmx']],
    chip: [['인트로', 4, 'ca'], ['A', 8, 'kshbcm'], ['A2', 8, 'kshbcma'], ['B', 8, 'kshbcmB'], ['쉼', 4, 'bcaR'], ['A3', 8, 'kshbcma'], ['B2', 8, 'kshbcmaB'], ['끝', 8, 'kshbcma']],
    synthpop: [['인트로', 4, 'caR'], ['벌스', 8, 'kshb'], ['벌스2', 8, 'kshbca'], ['프리', 4, 'shbcaRB'], ['후렴', 8, 'kshpbcmaD'], ['벌스3', 8, 'kshbcaB'], ['후렴2', 8, 'kshpbcmaD'], ['후렴3', 8, 'kshpbcma'], ['아웃트로', 4, 'cam']],
    house: [['인트로', 8, 'khp'], ['쌓기', 8, 'kshpb'], ['그루브', 8, 'kshpbcF'], ['브레이크', 8, 'cmaRFB'], ['드롭', 16, 'kshpbcmaD'], ['비우기', 4, 'cmR'], ['드롭2', 8, 'kshpbcmaD'], ['아웃트로', 4, 'khpb']],
    techno: [['인트로', 8, 'khx'], ['쌓기', 8, 'khpbx'], ['굴리기', 16, 'kshpbcaxF'], ['브레이크', 8, 'caxRFm'], ['드롭', 16, 'kshpbcmaxD'], ['굴리기2', 8, 'kshpbax'], ['아웃트로', 8, 'khpx']],
    ambient: [['열림', 6, 'cx'], ['떠오름', 8, 'bcxm'], ['흐름', 10, 'kbcxma'], ['깊은 곳', 8, 'bcxaB'], ['돌아옴', 8, 'kbcxma'], ['사라짐', 6, 'cxm']],
    phonk: [['인트로', 4, 'cmxV'], ['예고', 4, 'cmhsxR'], ['드롭', 16, 'kshpbcmD'], ['스위치', 8, 'shcmaxRB'], ['드롭2', 16, 'kshpbcmaD'], ['반전', 8, 'kshpbcmB'], ['드롭3', 8, 'kshpbcmaD'], ['끝', 4, 'cmx']],
    electro: [['인트로', 4, 'caF'], ['벌스', 8, 'kshbcm'], ['쌓기', 8, 'shcmaRF'], ['드롭', 8, 'kshpbcmaD'], ['드롭 변주', 8, 'kshpbcma'], ['브레이크', 8, 'cmaRB'], ['드롭2', 8, 'kshpbcmaD'], ['끝드롭', 8, 'kshpbcmaB'], ['아웃트로', 4, 'cax']]
  };
  MC.genres = { GENRES, NAME, NUM, PART, T, DEF, PROG, BEAT, KIT, INST, INAME, TNAME, MIX, MASTER, TONE, FORM, BPM: [60, 170] };
})(typeof globalThis !== 'undefined' ? globalThis : self);

# 귀 대신 재는 도구: 대역별 크기, 좌우 폭, 순간 피크, 박자 어긋남, 조성. (numpy, scipy, soundfile 필요)
import sys, glob, os, json
import numpy as np, soundfile as sf
from scipy.signal import stft, resample_poly

BANDS = [(25, 60), (60, 120), (120, 250), (250, 500), (500, 1000), (1000, 2000), (2000, 4000), (4000, 8000), (8000, 16000)]
MAJ = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
MIN = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
NAMES = 'C C# D D# E F F# G G# A A# B'.split()


def measure(path):
    y, sr = sf.read(path)
    m, s = y.mean(1), (y[:, 0] - y[:, 1]) / 2
    f, _, Z = stft(m, sr, nperseg=8192, noverlap=4096)
    P = np.abs(Z) ** 2
    p = P.mean(1)
    e = np.array([p[(f >= a) & (f < b)].sum() for a, b in BANDS])
    band = 10 * np.log10(e / e.sum() + 1e-12)
    tp = 20 * np.log10(max(np.abs(resample_poly(y[:, c], 4, 1)).max() for c in (0, 1)) + 1e-9)
    crest = 20 * np.log10(np.abs(m).max() / np.sqrt((m ** 2).mean()))
    side = np.sqrt((s ** 2).mean() / (m ** 2).mean())
    ok = (f > 100) & (f < 2000)
    pc = np.round(12 * np.log2(f[ok] / 440) + 69).astype(int) % 12
    ch = np.array([np.sqrt(P[ok][pc == k]).sum() for k in range(12)])
    best = max(((np.corrcoef(np.roll(t, k), ch)[0, 1], NAMES[k] + q) for k in range(12) for t, q in ((MAJ, ''), (MIN, 'm'))))
    clip = int((np.abs(y) > 0.985).sum())
    return dict(bands=band, side=side, crest=crest, truepeak=tp, key=best[1], keyfit=best[0], clip=clip, sec=len(y) / sr)


if __name__ == '__main__':
    print(' ' * 20, 'band', ' '.join('%5d' % a for a, _ in BANDS))
    for pat in sys.argv[1:]:
        for path in sorted(glob.glob(pat)):
            r = measure(path)
            j = path[:-4] + '.json'
            real = ''
            if os.path.exists(j):
                g = json.load(open(j))['g']
                real = NAMES[g['key'] % 12] + ' ' + g['mode']
            print(os.path.basename(path)[:20].ljust(20), 'band', ' '.join('%5.1f' % v for v in r['bands']), 'side %.2f crest %.1f peak %.2f clip %d key %s(%.2f) real %s' % (r['side'], r['crest'], r['truepeak'], r['clip'], r['key'], r['keyfit'], real))

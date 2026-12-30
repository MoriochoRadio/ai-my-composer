# 화면에 쓰는 글자만 추려 글꼴을 줄임: python3 tools/fonts.py <제목 글꼴 ttf> <본문 글꼴 ttf>. (fonttools, brotli 필요)
import sys, re, glob
from fontTools import subset
from fontTools.ttLib import TTFont

text = ''.join(open(f, encoding='utf-8').read() for f in ['index.html'] + glob.glob('src/*.js') if 'kernel' not in f)
chars = set(re.findall(r'[\u0020-\u007e\u2018-\u201f\u2026\uac00-\ud7a3]', text))
more = set(''.join(open('tools/common-hangul.txt', encoding='utf-8').read().split())) if len(sys.argv) > 3 else set()
for src, dst, name, extra in ((sys.argv[1], 'fonts/display.woff2', 'Punch Display', more), (sys.argv[2], 'fonts/text.woff2', 'Punch Text', more)):
    f = TTFont(src)
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'tnum', 'liga', 'calt']; o.name_IDs = ['*']
    s = subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in chars | extra]); s.subset(f)
    for r in f['name'].names:
        if r.nameID in (1, 3, 4, 6, 16, 25):
            r.string = name.replace(' ', '') if r.nameID in (6, 25) else name
    f.flavor = 'woff2'; f.save(dst); print(dst, len(chars | extra))

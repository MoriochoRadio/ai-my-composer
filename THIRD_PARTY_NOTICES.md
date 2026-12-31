# 가져온 것과 라이선스 / Third-party notices

이 저장소의 코드는 MIT([LICENSE](LICENSE))이고, 아래 것들은 각자의 조건을 따릅니다.
The code in this repository is MIT ([LICENSE](LICENSE)); the items below keep their own terms.

## 저장소에 든 것 / Included in this repository

| 무엇 / What | 어디에 / Where | 라이선스 / License | 출처 / Source | 라이선스 전문 / Full text |
|---|---|---|---|---|
| lamejs (`@breezystack/lamejs`), LAME을 자바스크립트로 옮긴 MP3 인코더 / MP3 encoder, a JavaScript port of LAME | [`vendor/lamejs.iife.js`](vendor/lamejs.iife.js) | LGPL-3.0 | [npm](https://www.npmjs.com/package/@breezystack/lamejs) · [소스 / source](https://github.com/shijinyu/lamejs) · [원래 lamejs / original lamejs](https://github.com/zhuker/lamejs) · [LAME](https://lame.sourceforge.net) | [LGPL-3](vendor/LGPL-3.txt) · [GPL-3](vendor/GPL-3.txt) · [원본에 딸린 안내 / upstream note](vendor/lamejs-LICENSE.txt) |
| Gasoek One (가석 One), Copyright 2022 The Gasoek Project Authors | [`fonts/display.woff2`](fonts/display.woff2) (이름 / renamed: Punch Display) | SIL OFL 1.1 | [JAMO-TYPEFACE/Gasoek](https://github.com/JAMO-TYPEFACE/Gasoek) | [GasoekOne-OFL.txt](fonts/GasoekOne-OFL.txt) |
| SUIT, Copyright (c) 2022, SUNN, with Reserved Font Name SUIT | [`fonts/text.woff2`](fonts/text.woff2) (이름 / renamed: Punch Text) | SIL OFL 1.1 | [sun.fo/suit](https://sun.fo/suit) | [SUIT-OFL.txt](fonts/SUIT-OFL.txt) |

## MP3 인코더에 대해 / About the MP3 encoder

- 고치지 않은 파일입니다. npm의 `@breezystack/lamejs` 1.2.1부터 1.2.7까지에 든 `dist/lamejs.iife.js`와 한 바이트도 다르지 않습니다(2026-12-31 확인, SHA-256 `0be202ec162aa3042d5c5c4e6288ad326cff8cec7312c2894a0a91ad2f9aeda1`).
  The file is unmodified: byte-identical to `dist/lamejs.iife.js` in npm `@breezystack/lamejs` 1.2.1 through 1.2.7 (checked 2026-12-31, SHA-256 above).
- 줄여 묶은 파일이라 읽을 수 있는 소스는 [shijinyu/lamejs의 `1fb0ef5` 커밋](https://github.com/shijinyu/lamejs/tree/1fb0ef5fa177413107e2e107d054a9b994e3f79c)에 있고, 거기서 `vite build`로 묶습니다.
  It is a minified bundle; the readable source is at [commit `1fb0ef5` of shijinyu/lamejs](https://github.com/shijinyu/lamejs/tree/1fb0ef5fa177413107e2e107d054a9b994e3f79c), built there with `vite build`.
- 묶는 과정에서 저작권 머리말이 빠져 있습니다. 소스에는 Mark Taylor, Takehiro Tominaga, Robert Hegemann, Gabriel Bouvigne, Alexander Leidinger, Naoki Shibata(LAME), David Robinson과 Glen Sawyer(ReplayGain) 등이 적혀 있습니다.
  The bundle has no copyright headers. The source names Mark Taylor, Takehiro Tominaga, Robert Hegemann, Gabriel Bouvigne, Alexander Leidinger, Naoki Shibata (LAME), David Robinson and Glen Sawyer (ReplayGain), among others.
- 게임 코드와 따로 있는 파일을 MP3로 저장할 때만 읽어 옵니다(`src/worker.js`). 같은 함수(`lamejs.Mp3Encoder`)를 가진 다른 판으로 파일만 바꿔도 됩니다.
  It stays a separate file, loaded only when saving an MP3 (`src/worker.js`), so it can be swapped for another build with the same interface (`lamejs.Mp3Encoder`).

## 글꼴에 대해 / About the fonts

화면에 쓰는 글자만 추리고 이름을 바꿔 담았습니다([`tools/fonts.py`](tools/fonts.py)). 바꾼 글꼴도 SIL OFL 1.1을 따릅니다.
Both fonts are subset to the characters on screen and renamed ([`tools/fonts.py`](tools/fonts.py)). The modified fonts remain under SIL OFL 1.1.

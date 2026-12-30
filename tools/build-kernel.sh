#!/bin/sh
# synth.c -> src/kernel.js (base64로 담은 WebAssembly). clang 18, lld 필요
set -e
cd "$(dirname "$0")/.."
OUT=$(mktemp)
clang --target=wasm32 -O3 -ffast-math -msimd128 -nostdlib -ffreestanding -fno-builtin-memset -fno-builtin-memcpy -Wno-logical-op-parentheses -Wl,--no-entry -Wl,--strip-all -Wl,-z,stack-size=65536 -o "$OUT" src/synth.c
printf '// tools/build-kernel.sh 가 synth.c 에서 만든 파일입니다. 직접 고치지 마세요.\n(typeof globalThis !== "undefined" ? globalThis : self).MC_KERNEL = "%s";\n' "$(base64 -w0 "$OUT")" > src/kernel.js
wc -c "$OUT" src/kernel.js; rm "$OUT"

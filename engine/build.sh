#!/bin/sh
set -eu
cd "$(dirname "$0")"
OUT=../web/src/wasm

docker run --rm \
  -v unraster-cargo:/usr/local/cargo/registry \
  -v unraster-cargo-bin:/opt/cbin \
  -v unraster-target:/w/target \
  -v "$PWD":/w -w /w \
  rust:1-bookworm sh -eu -c '
    rustup target add wasm32-unknown-unknown >/dev/null
    [ -x /opt/cbin/bin/wasm-bindgen ] || cargo install -q --root /opt/cbin wasm-bindgen-cli --version 0.2.100
    cargo build -q --release --locked -p unraster-wasm --target wasm32-unknown-unknown
    rm -rf out && /opt/cbin/bin/wasm-bindgen --target web --remove-name-section --out-name engine --out-dir out target/wasm32-unknown-unknown/release/unraster_wasm.wasm
  '
rm -rf "$OUT" && mkdir -p "$OUT"
cp out/engine.js out/engine.d.ts out/engine_bg.wasm "$OUT"/
cp ../THIRD-PARTY-NOTICES.md ../web/public/third-party-notices.txt

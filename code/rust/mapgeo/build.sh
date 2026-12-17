#!/bin/sh
# the geometry core built for the page: wasm/ -> code/js/map/mapgeo.wasm (the wasm32 target: dnf install rust-std-static-wasm32-unknown-unknown)
set -e
cd "$(dirname "$0")"
cargo build --release --target wasm32-unknown-unknown
cp target/wasm32-unknown-unknown/release/mapgeo.wasm ../../js/map/mapgeo.wasm
command -v wasm-opt >/dev/null && wasm-opt -O3 ../../js/map/mapgeo.wasm -o ../../js/map/mapgeo.wasm || true
ls -l ../../js/map/mapgeo.wasm

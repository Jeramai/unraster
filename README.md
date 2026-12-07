# Unraster

Unraster ([unraster.app](https://unraster.app)) is a free image vectorizer that runs in the browser. Upload a raster image, get SVG, PDF, EPS, DXF and PNG back. The image never leaves the device. Not related to unraster.ai.

![A label converted to a vector, compared with a slider](docs/demo.gif)

- `engine/core` is the vector engine.
- `engine/wasm` exposes it to JavaScript. `engine/build.sh` compiles both to WebAssembly in Docker and writes the module to `web/src/wasm/`.
- `web/` is a static Next.js export. `src/workers/vectorize.worker.ts` runs the engine off the main thread. The PNG is drawn from the SVG with a canvas.

## Develop

```sh
cd web
bun install
bun dev
```

## Build the static site

```sh
cd web
bun run build   # writes out/, which any static host can serve
```

The build hashes the inline scripts into a Content-Security-Policy meta tag (`scripts/csp.mjs`), because static hosts such as GitHub Pages send no custom headers. To serve the site under a sub-path, set the public origin and the path at build time:

```sh
NEXT_PUBLIC_SITE_ORIGIN=https://example.github.io NEXT_PUBLIC_BASE_PATH=/unraster bun run build
```

## Rebuild the engine

Needs Docker. The generated files in `web/src/wasm/` are committed, so this is only for engine changes.

```sh
cd web
bun run wasm
```

## Test

```sh
cd web
bun run test
```

The browser gate builds nothing itself: it serves `out/`, so run it after `bun run build`. It checks every page and the main views with axe (WCAG 2.2 AA), fails when an element sticks out of a 320px screen, and converts a sample offline through the service worker.
CI runs it on every pull request; a push to `main` deploys after the build without it.

```sh
cd web
bunx playwright install chromium   # once
bun run e2e
```

The engine unit tests run natively:

```sh
docker run --rm -v "$PWD/engine":/w -w /w rust:1-bookworm cargo test -p unraster-core
```

## Licence

MIT. Third-party notices are in `THIRD-PARTY-NOTICES.md`.

# Todo

## Pro (subscription, freemium)

Pricing: Free, Pro (monthly or yearly) and a 24-hour day pass. Free is one image at a time up to 1.5 MP, full quality, SVG, PNG and PDF. EPS and DXF are Pro.
Everyone can try every Pro feature; only the download of a Pro result needs Pro. The lock is client-side on purpose.

- [x] Polar products and checkout links: Pro monthly $7, Pro yearly $59, day pass $3 (key expires after 1 day). IDs live in `web/src/lib/pro.ts`.
- [x] Polar account: identity, payouts, support@unraster.app and domain verified; approved 2026-11-26.
- [x] Pro lock: EPS, DXF and images above 1.5 MP convert for everyone; the download opens the upgrade dialog. Keys are checked in the browser against Polar and rechecked once a day.
- [x] Pro entry point in the header: plans with prices, enter or remove a license key, and auto-unlock after checkout through the Polar customer session token.
- [x] Bulk upload and convert: drop, paste or pick many images or a folder (up to 100), convert them in a queue, download one zip (Pro).
- [x] Parallel bulk: a worker pool sized by CPU cores and device memory, up to 8 workers.
- [ ] Background removal: drop the paper color and export with a transparent background.
- [x] Installable PWA that works offline.
- [ ] Centerline tracing for line art: single strokes instead of filled outlines, for plotters, laser and Cricut.
- [ ] Palette control: set the color count, merge or drop colors before export.

## Pro ideas (not decided)

- [ ] Output presets: Cricut, laser, plotter, screen print.
- [ ] Save bulk results straight to a folder (Chromium only).
- [ ] Detail slider: fewer smooth curves or more exact detail.
- [ ] Recent history kept in the browser.
- [ ] Lifetime deal at launch.

## Output

- [ ] Resize and fit: output size in px, mm or inch, padding, fit to an artboard.
- [ ] Copy SVG to the clipboard.

## Speed

- [ ] Faster energy kernel in smoothing, output must stay byte-identical.
- [ ] Better progress: an even percentage and a time estimate for large images.

## Quality

- [ ] Signature images: remove the specks around strokes.
- [ ] pencil-large: remove the chalk highlight.

## Site

- [x] Use-case pages for search traffic: PNG to SVG, JPG to SVG, sketch to vector, logo to vector.
- [x] Privacy and terms pages, linked from a footer on every page and from the Pro dialog.
- [x] Mobile and accessibility pass on the converter, kept by the Playwright gate (axe, 320px fit, offline).
- [ ] Recheck competitor prices on /best-image-vectorizers/ every quarter and move CHECKED.
- [ ] Bump the GitHub Actions that still target Node 20 when new majors ship.

## CI

- [ ] Run the engine tests (`cargo test`) in the Pages workflow.
- [ ] Rebuild the wasm in CI and fail when it differs from the committed file.

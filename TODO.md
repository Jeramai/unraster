# Todo

## Pro (subscription, freemium)

Pricing: Free, Pro (monthly or yearly) and a 24-hour day pass. Free is one image at a time up to 1.5 MP, full quality, SVG, PNG and PDF. EPS and DXF are Pro.
Everyone can try every Pro feature; only the download of a Pro result needs Pro. The lock is client-side on purpose.

- [ ] Payments: Pro subscription and day pass. Pick a provider (Lemon Squeezy, Paddle or Stripe); validate license keys in a Cloudflare Worker.
- [ ] Pro preview: Pro features run for everyone, the download buttons on a Pro result show the upgrade.
- [ ] Pro formats: EPS and DXF buttons stay visible and show the upgrade for free users.
- [ ] Bulk upload and convert: drop many images or a folder, convert them in a queue, download one zip.
- [ ] Parallel bulk: one worker per CPU core.
- [ ] Large images (above about 1.5 MP).
- [ ] Background removal: drop the paper color and export with a transparent background.
- [ ] Installable PWA that works offline.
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

## Design

- [ ] Redesign: light mode only, a more premium look.

## Speed

- [ ] Faster energy kernel in smoothing, output must stay byte-identical.
- [ ] Better progress: an even percentage and a time estimate for large images.

## Quality

- [ ] Signature images: remove the specks around strokes.
- [ ] pencil-large: remove the chalk highlight.

## Site

- [ ] Use-case pages for search traffic: PNG to SVG, JPG to SVG, sketch to vector, logo to vector.
- [ ] Privacy and terms pages (required before payments).
- [ ] No-mail DNS records (SPF, DMARC) so nobody can send mail as @unraster.app.
- [ ] Mobile and accessibility pass on the converter.
- [ ] Bump the GitHub Actions that still target Node 20 when new majors ship.

## CI

- [ ] Run the engine tests (`cargo test`) in the Pages workflow.
- [ ] Rebuild the wasm in CI and fail when it differs from the committed file.

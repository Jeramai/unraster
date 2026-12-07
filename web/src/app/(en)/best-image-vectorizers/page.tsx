import Link from 'next/link';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { BENCHMARK, best } from '@/lib/benchmark';
import { pageMetadata } from '@/lib/i18n/metadata';
import { DAY_PASS, FREE_MAX_PIXELS, PLANS } from '@/lib/pro';

const CHECKED = '2026-12-07';
const YEAR = CHECKED.slice(0, 4);
const checkedOn = new Date(`${CHECKED}T00:00:00Z`).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });

export const metadata = pageMetadata({
  language: 'en',
  path: '/best-image-vectorizers/',
  title: `Best free image vectorizers in ${YEAR}: 7 tools compared`,
  description: '7 image vectorizers compared on price, free downloads, privacy and file formats, with our own test results.',
});

function monthlyPlan() {
  const plan = PLANS.find((candidate) => candidate.per === 'perMonth');
  if (!plan) throw new Error('No monthly plan');
  return plan;
}

const monthly = monthlyPlan();

type Row = { name: string; price: string; free: string; runs: string; output: string; bestFor: string };

const ROWS: Row[] = [
  {
    name: 'Unraster',
    price: `Free; Pro ${DAY_PASS.price} a day or ${monthly.price} a month`,
    free: `SVG, PDF and PNG up to ${FREE_MAX_PIXELS / 1_000_000} MP`,
    runs: 'In your browser, no upload',
    output: 'SVG, PDF, EPS, DXF, PNG',
    bestFor: 'Logos and flat art, private files, cut files',
  },
  {
    name: 'Vectorizer.AI',
    price: '$9.99 a month',
    free: 'Preview only',
    runs: 'Their servers (upload)',
    output: 'SVG, PDF, EPS, DXF, PNG',
    bestFor: 'Clean logos when you vectorize often',
  },
  {
    name: 'Vector Magic',
    price: '$9.99 a month online, or $295 once for the desktop app',
    free: 'Preview only',
    runs: 'Their servers, or desktop',
    output: 'SVG, EPS, PDF; DXF in the desktop app on PC',
    bestFor: 'A one-time desktop purchase',
  },
  {
    name: 'Inkscape',
    price: 'Free, open source',
    free: 'Everything',
    runs: 'Desktop app',
    output: 'SVG, PDF, EPS, DXF, PNG',
    bestFor: 'Tracing and then editing by hand',
  },
  {
    name: 'VTracer',
    price: 'Free, open source',
    free: 'Everything',
    runs: 'Desktop app, command line or web demo',
    output: 'SVG',
    bestFor: 'The most detail from scans and photos',
  },
  {
    name: 'SVGcode',
    price: 'Free, open source',
    free: 'Everything',
    runs: 'In your browser, no upload',
    output: 'SVG',
    bestFor: 'Quick SVGs of simple art',
  },
  {
    name: 'Illustrator Image Trace',
    price: 'Paid Adobe subscription',
    free: 'Trial only',
    runs: 'Desktop app',
    output: 'AI, SVG, PDF, EPS, DXF and more',
    bestFor: 'Designers who already pay for Adobe',
  },
];

const { images, date } = BENCHMARK;
const tracers = images.map(({ results }) => ({ ...results, ernie: null }));
const vtracerMost = tracers.filter((results) => best(results, 'ssim') === 'vtracer').length;
const unrasterSmallest = tracers.filter((results) => best(results, 'bytes') === 'unraster').length;
const sizeRatios = images.map(({ results }) => results.vtracer.bytes / results.unraster.bytes);

export default function BestImageVectorizers() {
  return (
    <div className="legal-page">
      <SiteHeader />
      <main id="main" className="gutter">
        <article className="copy benchmark">
          <h1 className="display-title">Best free image vectorizers in {YEAR}</h1>
          <p>
            For a free download in your browser, use Unraster or SVGcode. For the most detail for free, use VTracer or
            Inkscape. Vectorizer.AI and Vector Magic show a free preview, but a download needs a $9.99 monthly plan.
          </p>
          <p>
            We make Unraster, so we list it here with its limits. Prices were checked on each tool&apos;s own site on{' '}
            {checkedOn}.
          </p>

          <div className="table-scroll" role="region" aria-label="Vectorizers compared" tabIndex={0}>
            <table className="text-table">
              <thead>
                <tr>
                  <th scope="col">Tool</th>
                  <th scope="col">Price</th>
                  <th scope="col">Free download</th>
                  <th scope="col">Runs</th>
                  <th scope="col">Output</th>
                  <th scope="col">Best for</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map(({ name, price, free, runs, output, bestFor }) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td>{price}</td>
                    <td>{free}</td>
                    <td>{runs}</td>
                    <td>{output}</td>
                    <td>{bestFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>What our test shows</h2>
          <p>
            We ran five images, from a flat logo to a photo, through Unraster, Inkscape and VTracer with default
            settings, on {date}.
          </p>
          <ul>
            <li>
              VTracer scored the highest similarity (SSIM on brightness) on {vtracerMost} of {images.length} images. Its files were{' '}
              {Math.min(...sizeRatios).toFixed(1)} to {Math.max(...sizeRatios).toFixed(1)} times the size of
              Unraster&apos;s.
            </li>
            <li>
              Unraster made the smallest file on {unrasterSmallest} of {images.length} images. Smaller files with fewer
              shapes are easier to edit, cut or engrave.
            </li>
            <li>Inkscape reduces every image to 8 colors by default, so colors shift and small lettering breaks up.</li>
          </ul>
          <p>
            All results, with zoomed crops, are in the <Link href="/vectorizer-comparison/">vectorizer comparison</Link>.
            We did not test Vectorizer.AI, Vector Magic or Illustrator, because a download needs a paid plan.
          </p>

          <h2>Unraster</h2>
          <p>
            Unraster traces the image in your browser, so the file never leaves your device. SVG, PDF and PNG files of
            images up to {FREE_MAX_PIXELS / 1_000_000} megapixels are free. EPS, DXF, larger images and ZIP downloads
            need Pro: {DAY_PASS.price} for a day or {monthly.price} a month. The <a href="https://github.com/Jeramai/unraster">source code</a> is
            open.
          </p>
          <p>
            It falls short on photos and fine pen sketches, where VTracer keeps more detail. It has no tools to edit the
            result by hand.
          </p>

          <h2>Vectorizer.AI</h2>
          <p>
            Vectorizer.AI says it fits shapes, curves and corners to the pixels, rather than tracing blocks of pixels. You
            can upload and preview for free. A download needs the $9.99 monthly web plan. Images go to its servers and are
            kept for 24 hours. The limit is 3 megapixels and 30 MB per image.
          </p>
          <p>Pick it if you vectorize logos every month and want the least cleanup.</p>

          <h2>Vector Magic</h2>
          <p>
            Vector Magic has a free preview and lets you edit how the image is split into shapes. The online edition
            costs $9.99 a month. The desktop edition costs $295 once and works offline. DXF output is only in the
            desktop edition on Windows.
          </p>
          <p>Pick it if you want to buy once and keep the software.</p>

          <h2>Inkscape</h2>
          <p>
            Inkscape is a free, open-source design app for Windows, macOS and Linux. Its Trace Bitmap tool turns an
            image into paths you can then edit by hand, and it saves SVG, PDF, EPS, DXF and PNG.
          </p>
          <p>It takes longer: you install it, pick trace settings and often clean up the result.</p>

          <h2>VTracer</h2>
          <p>
            VTracer is a free, open-source color tracer with desktop apps for Windows, macOS and Linux, a command-line
            tool and a web demo. In our test it kept the most detail, with the largest files. It writes SVG only.
          </p>

          <h2>SVGcode</h2>
          <p>
            SVGcode is a free, open-source web app built on Potrace. It runs in your browser and makes color SVGs. It
            writes SVG only, with no PDF, EPS or DXF.
          </p>

          <h2>Illustrator Image Trace</h2>
          <p>
            Image Trace in Adobe Illustrator gives the most control, with presets and sliders for colors, paths and
            corners. It needs a paid Adobe subscription, and the price depends on your country.
          </p>

          <p>
            <Link href="/" className="btn btn-primary">
              Try Unraster on your image
            </Link>
          </p>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}

import Image from 'next/image';
import Link from 'next/link';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { BENCHMARK, best, formatBytes, IMAGE_NAMES, TOOL_NAMES, type Tool } from '@/lib/benchmark';
import { pageMetadata } from '@/lib/i18n/metadata';
import { BASE_PATH } from '@/lib/site';

export const metadata = pageMetadata({
  language: 'en',
  path: '/vectorizer-comparison/',
  title: 'Vectorizer comparison: Unraster vs Inkscape, VTracer and ERNIE',
  description:
    'Five images, four vectorizers including the ERNIE Unlimited SVG AI model, default settings. SVG size, shapes and similarity, with zoomed crops.',
});

const TOOLS = Object.keys(TOOL_NAMES) as Tool[];
const { images, versions, date } = BENCHMARK;
const count = (test: (image: (typeof images)[number]) => boolean) => images.filter(test).length;
const ratios = images.map(({ results }) => results.vtracer.bytes / results.unraster.bytes);
const logo = images.find(({ id }) => id === 'logo');
const ernieRatios = images.flatMap(({ results }) => (results.ernie ? [results.unraster.bytes / results.ernie.bytes] : []));
const ernieLowest = count(({ results }) => {
  const ernie = results.ernie;
  return !!ernie && TOOLS.every((tool) => (results[tool]?.ssim ?? 1) >= ernie.ssim);
});

export default function VectorizerComparison() {
  return (
    <div className="legal-page">
      <SiteHeader />
      <main id="main" className="gutter">
        <article className="copy benchmark">
          <h1 className="display-title">Vectorizer comparison</h1>
          <p>
            We ran five images through Unraster, Inkscape Trace Bitmap, VTracer and ERNIE Unlimited SVG, Baidu&apos;s
            open-source AI model, with each tool&apos;s default settings.
            Then we measured the SVG size, the number of shapes and nodes, and how close each result looks to the original.
          </p>

          <h2>Results in short</h2>
          <ul>
            <li>
              Of the three tracers, Unraster made the smallest SVG for{' '}
              {count(({ results }) => best({ ...results, ernie: null }, 'bytes') === 'unraster')} of {images.length}{' '}
              images.
            </li>
            <li>
              ERNIE Unlimited SVG made files {Math.round(Math.min(...ernieRatios))} to{' '}
              {Math.round(Math.max(...ernieRatios))} times smaller than Unraster&apos;s, but it finished only{' '}
              {ernieRatios.length} of {images.length} images and scored the lowest similarity on {ernieLowest} of them. It
              does not trace the pixels. It writes new SVG code from what it sees, so on the label it dropped the Red Ball
              badge, and on the sketch it drew a different face.
            </li>
            <li>
              VTracer scored the highest similarity on {count(({ results }) => best(results, 'ssim') === 'vtracer')} of{' '}
              {images.length} images, with files {Math.min(...ratios).toFixed(1)} to {Math.max(...ratios).toFixed(1)} times
              the size of Unraster&apos;s. Much of that detail is noise and paper grain.
            </li>
            {logo && (
              <li>
                On the flat logo, {TOOL_NAMES[best(logo.results, 'ssim')]} scored the highest similarity, with{' '}
                {logo.results[best(logo.results, 'ssim')]?.shapes} shapes.
              </li>
            )}
            <li>Inkscape reduces every image to 8 colors by default, so colors shift and small lettering breaks up.</li>
          </ul>

          {images.map(({ id, results }) => (
            <section key={id} className="contents" aria-labelledby={`image-${id}`}>
              <h2 id={`image-${id}`}>{IMAGE_NAMES[id].title}</h2>
              <p>{IMAGE_NAMES[id].about}</p>
              <div className="benchmark-crops">
                {(['original', ...TOOLS] as const).map((tool) => (
                  <figure key={tool}>
                    {tool !== 'original' && !results[tool] ? (
                      <div className="benchmark-missing">No SVG</div>
                    ) : (
                      <Image
                        src={`${BASE_PATH}/benchmark/${id}-${tool}.webp`}
                        alt={`${IMAGE_NAMES[id].title}, ${tool === 'original' ? 'original pixels' : `${TOOL_NAMES[tool]} result`}, zoomed in`}
                        width={400}
                        height={300}
                      />
                    )}
                    <figcaption>{tool === 'original' ? 'Original' : TOOL_NAMES[tool]}</figcaption>
                  </figure>
                ))}
              </div>
              <div className="table-scroll" role="region" aria-label={`${IMAGE_NAMES[id].title} results`} tabIndex={0}>
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Tool</th>
                      <th scope="col">SVG size</th>
                      <th scope="col">Gzipped</th>
                      <th scope="col">Shapes</th>
                      <th scope="col">Nodes</th>
                      <th scope="col">Similarity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TOOLS.map((tool) => {
                      const result = results[tool];
                      if (!result) {
                        return (
                          <tr key={tool}>
                            <th scope="row">{TOOL_NAMES[tool]}</th>
                            <td colSpan={5}>No SVG: output limit reached</td>
                          </tr>
                        );
                      }
                      const { bytes, gzipBytes, shapes, nodes, ssim } = result;
                      const size = formatBytes(bytes);
                      const gzipped = formatBytes(gzipBytes);
                      const score = ssim.toFixed(3);
                      return (
                        <tr key={tool}>
                          <th scope="row">{TOOL_NAMES[tool]}</th>
                          <td>{best(results, 'bytes') === tool ? <strong>{size}</strong> : size}</td>
                          <td>{best(results, 'gzipBytes') === tool ? <strong>{gzipped}</strong> : gzipped}</td>
                          <td>{shapes.toLocaleString('en-US')}</td>
                          <td>{nodes.toLocaleString('en-US')}</td>
                          <td>{best(results, 'ssim') === tool ? <strong>{score}</strong> : score}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          ))}

          <h2>What the numbers mean</h2>
          <ul>
            <li>
              SVG size is the file as the tool saves it. Gzipped is the size a web server usually sends. Bold marks the
              smallest file.
            </li>
            <li>
              Shapes count the separate outlines, and nodes count the points on them. Fewer shapes and nodes make a file
              easier to edit, cut or engrave.
            </li>
            <li>
              Similarity is SSIM on brightness, from 0 to 1, where 1 is a perfect copy. It does not measure color, so a
              shifted color does not lower the score. Bold marks the highest score.
            </li>
          </ul>

          <h2>Not tested</h2>
          <p>
            Vectorizer.AI and Vector Magic need a paid plan to download a result, and Adobe Illustrator needs a paid
            license. We left them out rather than guess their numbers. Their prices and limits are in{' '}
            <Link href="/best-image-vectorizers/">Best free image vectorizers in 2026</Link>.
          </p>

          <h2>Method</h2>
          <ul>
            <li>Unraster at commit {versions.unraster}, with default settings.</li>
            <li>
              Inkscape {versions.inkscape} Trace Bitmap with its default multiple-scan settings: 8 colors, smoothed,
              stacked, speckles 2, corners 1, optimize 0.2.
            </li>
            <li>VTracer {versions.vtracer} with its default color settings.</li>
            <li>
              ERNIE Unlimited SVG through{' '}
              <a href="https://huggingface.co/spaces/baidu/Unlimited-SVG">Baidu&apos;s hosted demo</a> with its default
              settings: greedy decoding and the image padded to 2048 × 2048. For the photo we used temperature 0.6 with a
              fixed seed, as Baidu advises for photos. The SVG is framed back onto the image area.
            </li>
            <li>
              Each SVG is drawn back to the original size and compared with the original pixels. The crops show the same
              area of each result at twice the size.
            </li>
            <li>
              The script is{' '}
              <a href="https://github.com/Jeramai/unraster/blob/main/web/scripts/benchmark.mjs">scripts/benchmark.mjs</a>,
              last run on {date}.
            </li>
          </ul>

          <p>
            <Link href="/" className="btn btn-primary">
              Try it on your image
            </Link>
          </p>
        </article>
      </main>
      <SiteFooter current="vectorizer-comparison" />
    </div>
  );
}

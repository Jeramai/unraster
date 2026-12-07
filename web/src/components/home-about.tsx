import { DAY_PASS, LIFETIME, PLANS, type Plan } from '@/lib/pro';
import { SOURCE_URL } from '@/lib/site';

const price = (name: Plan['name']) => PLANS.find((plan) => plan.name === name)?.price;

export function HomeAbout() {
  return (
    <section className="gutter" aria-labelledby="about">
      <div className="copy">
        <h2 id="about">What is Unraster?</h2>
        <p>
          Unraster (unraster.app) is a free image vectorizer that runs in your browser. It traces PNG, JPEG, WebP, GIF,
          BMP and TIFF images into SVG, PDF, EPS, DXF and PNG files. Your image never leaves your device.
        </p>
        <p>
          Use it for logos, icons, illustrations, sketches and cut files for Cricut, Silhouette and laser cutters. The
          source code is open on <a href={SOURCE_URL}>GitHub</a>.
        </p>
        <h2>What is free?</h2>
        <ul>
          <li>Free, with no account: SVG, PDF and PNG files of images up to 1.5 megapixels.</li>
          <li>
            Pro: EPS and DXF files, larger images and ZIP downloads of many images. A day pass costs {DAY_PASS.price},
            Pro costs {price('planMonthly')} a month or {price('planYearly')} a year, and lifetime access costs{' '}
            {LIFETIME.price} once.
          </li>
        </ul>
        <p>Unraster at unraster.app is not related to unraster.ai, which turns screenshots into PowerPoint slides.</p>
      </div>
    </section>
  );
}

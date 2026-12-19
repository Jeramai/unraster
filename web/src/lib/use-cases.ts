import type { Metadata } from 'next';
import type { Format } from '@/lib/formats';
import { DAY_PASS, FREE_MAX_PIXELS } from '@/lib/pro';
import { isPilotSlug } from '@/lib/i18n/content/types';
import { pageMetadata } from '@/lib/i18n/metadata';
import { languageAlternates } from '@/lib/i18n/paths';

export type Faq = { question: string; answer: string };

export type GuideSection = { heading: string; points: string[] };

export type UseCase = {
  label: string;
  title: string;
  description: string;
  heading: [string, string];
  howTo: string;
  steps: string[];
  faqs: Faq[];
  guide?: GuideSection[];
  example: string;
  format?: Format;
};

const FREE_AND_PRO: Faq = {
  question: 'Is it free?',
  answer:
    'Yes. Free downloads include SVG, PDF and PNG files of images up to 1.5 megapixels. Pro adds EPS and DXF files, larger images and ZIP downloads of many images.',
};

const PRIVATE: Faq = {
  question: 'Does my image leave my device?',
  answer: 'No. Unraster converts the image in your browser. We never receive your image or the vector file.',
};

const MANY: Faq = {
  question: 'Can I convert many images at once?',
  answer:
    'Yes. Drop up to 100 images or a folder. Open each result in the viewer and download it. A ZIP of all results needs Pro.',
};

const FAST: Faq = {
  question: 'How fast is it?',
  answer:
    'A typical image converts in a few seconds on a laptop. Drop up to 100 images at once, and Unraster converts several at the same time.',
};

const FILES: Faq = {
  question: 'Which files can I convert?',
  answer: 'PNG, JPEG, WebP, GIF, BMP and TIFF images, up to 10 MB each.',
};

const proFormat = (name: string): Faq => ({
  question: `Is the ${name} file free?`,
  answer: `No. ${name} files need Pro. A day pass costs ${DAY_PASS.price}. Select a sample image to get a free ${name} file and test it in your software before you buy. SVG, PDF and PNG files of images up to 1.5 megapixels are free.`,
});

export const USE_CASES = {
  'png-to-svg': {
    label: 'PNG to SVG',
    example: 'The title of a lemon crate label, as pixels on the left and as a vector on the right',
    title: 'PNG to SVG converter',
    description:
      'Convert PNG images to clean SVG vectors in your browser. Free, with no upload and no account. Also exports PDF, EPS and DXF.',
    heading: ['Turn a PNG', 'into a clean SVG'],
    howTo: 'How to convert PNG to SVG',
    steps: [
      'Drop a PNG on this page, paste it, or select Upload image.',
      'Unraster traces the image in your browser. Your file stays on your device.',
      'Compare the original and the vector, then download the SVG.',
    ],
    faqs: [
      FREE_AND_PRO,
      PRIVATE,
      {
        question: 'Which PNG images give the best SVG?',
        answer:
          'Logos, icons, illustrations and other images with clear shapes and flat colors give the cleanest SVG. A photo gives many small shapes.',
      },
      MANY,
    ],
  },
  'jpg-to-svg': {
    label: 'JPG to SVG',
    example: 'A deer from a 1930s poster, as JPEG pixels on the left and as a vector on the right',
    title: 'JPG and JPEG to SVG converter',
    description:
      'Convert JPG and JPEG images to clean SVG vectors in your browser. Free, with no upload and no account. Also exports PDF, EPS and DXF.',
    heading: ['Turn a JPG', 'into a clean SVG'],
    howTo: 'How to convert JPG to SVG',
    steps: [
      'Drop a JPG on this page, paste it, or select Upload image.',
      'Unraster traces the image in your browser. Your file stays on your device.',
      'Compare the original and the vector, then download the SVG.',
    ],
    faqs: [
      FREE_AND_PRO,
      PRIVATE,
      {
        question: 'How do I get the cleanest result from a JPG?',
        answer:
          'JPG compression adds noise around edges. Use the largest and sharpest copy of the image that you have.',
      },
      FILES,
    ],
  },
  'webp-to-svg': {
    label: 'WebP to SVG',
    example: 'Lemons from a crate label, as pixels on the left and as a vector on the right',
    title: 'WebP to SVG converter',
    description:
      'Convert WebP images to clean SVG vectors in your browser. Free, with no upload and no account. Also exports PDF, EPS and DXF.',
    heading: ['Turn a WebP', 'into a clean SVG'],
    howTo: 'How to convert WebP to SVG',
    steps: [
      'Drop a WebP on this page, paste it, or select Upload image.',
      'Unraster traces the image in your browser. Your file stays on your device.',
      'Compare the original and the vector, then download the SVG.',
    ],
    faqs: [
      FREE_AND_PRO,
      PRIVATE,
      {
        question: 'Can I convert an animated WebP?',
        answer: 'Yes. Unraster converts the first frame of the animation.',
      },
      MANY,
    ],
  },
  'image-to-svg': {
    label: 'Image to SVG',
    example: 'A car from a 1930s poster, as pixels on the left and as a vector on the right',
    title: 'Image to SVG converter',
    description:
      'Convert PNG, JPEG, WebP and other images to clean SVG vectors in your browser. Free, with no upload and no account.',
    heading: ['Turn an image', 'into a clean SVG'],
    howTo: 'How to convert an image to SVG',
    steps: [
      'Drop an image on this page, paste it, or select Upload image.',
      'Unraster traces the image in your browser. Your file stays on your device.',
      'Compare the original and the vector, then download the SVG.',
    ],
    faqs: [FILES, FREE_AND_PRO, PRIVATE, MANY],
  },
  'photo-to-vector': {
    label: 'Photo to vector',
    example: 'A tulip photo, as pixels on the left and as a vector on the right',
    title: 'Photo to vector converter',
    description:
      'Turn a photo into a vector illustration in your browser. Download SVG, PDF, EPS or DXF. No upload and no account.',
    heading: ['Turn a photo', 'into a vector'],
    howTo: 'How to turn a photo into a vector',
    steps: [
      'Drop a photo on this page, paste it, or select Upload image.',
      'Unraster traces the photo in your browser. Your file stays on your device.',
      'Compare the photo and the vector, then download the format that you need.',
    ],
    faqs: [
      {
        question: 'What does a photo look like as a vector?',
        answer:
          'Like an illustration with flat colors. Areas of similar color become filled shapes. Soft gradients become steps of color.',
      },
      {
        question: 'How do I get the best result?',
        answer:
          'Use a sharp photo with a clear subject and a plain background. Crop the photo to the subject before you convert it.',
      },
      PRIVATE,
      FREE_AND_PRO,
    ],
  },
  'image-to-svg-for-cricut': {
    label: 'SVG for Cricut',
    example: 'Poster lettering, as pixels on the left and as a cut-ready vector on the right',
    title: 'Image to SVG for Cricut',
    description:
      'Turn a PNG or JPG into an SVG cut file for Cricut Design Space, in your browser. Free, with no upload and no account.',
    heading: ['Turn an image', 'into a Cricut SVG'],
    howTo: 'How to convert an image to SVG for Cricut',
    steps: [
      'Drop a PNG or JPG on this page, paste it, or select Upload image.',
      'Unraster traces the image in your browser. Your file stays on your device.',
      'Download the SVG, then upload it in Cricut Design Space.',
    ],
    faqs: [
      {
        question: 'How do I open the SVG in Design Space?',
        answer:
          'Select Upload, then Upload Image, and open the SVG. Each color is a separate layer. Hide the background layer before you cut.',
      },
      {
        question: 'Which images cut best?',
        answer:
          'Logos, text, silhouettes and clip art with a few flat colors and clear edges. A photo gives many small layers that are hard to cut.',
      },
      PRIVATE,
      FREE_AND_PRO,
    ],
    guide: [
      {
        heading: 'Prepare the image',
        points: [
          'Use the largest and sharpest copy of the image that you have.',
          'Logos, text, silhouettes and clip art with a few flat colors cut best.',
          'A transparent background gives no background shape. A white background becomes a white shape on its own layer.',
        ],
      },
      {
        heading: 'Make the cut file in Design Space',
        points: [
          'Select Upload, then Upload Image, and open the SVG. Then select Add to Canvas.',
          'Each color is a separate layer. Hide or delete the white background layer before you cut.',
          'Resize the design on the canvas to the size that you need.',
          'For a cut in one color, delete the background layer, select the other layers and select Weld.',
          'For Print Then Cut, select all layers and select Flatten.',
        ],
      },
      {
        heading: 'Fix common problems',
        points: [
          'A white box behind the design: the image had a white background. Delete that layer.',
          'Too many small pieces: the image has too many colors or is a photo. Use an image with fewer flat colors.',
          'Holes, such as the center of an O, are separate outlines. Weed them out after the cut.',
        ],
      },
    ],
  },
  'sketch-to-vector': {
    label: 'Sketch to vector',
    example: 'A pen drawing of a face, as pixels on the left and as a vector on the right',
    title: 'Sketch to vector converter',
    description:
      'Turn a scanned or photographed sketch into a vector file in your browser. Download SVG, PDF, EPS or DXF. No upload and no account.',
    heading: ['Turn a sketch', 'into a vector'],
    howTo: 'How to turn a sketch into a vector',
    steps: [
      'Scan or photograph the sketch in even light.',
      'Drop the image on this page, paste it, or select Upload image.',
      'Compare the sketch and the vector, then download the file.',
    ],
    faqs: [
      {
        question: 'Do I get single lines or filled shapes?',
        answer:
          'Filled shapes. Unraster traces the outline of each stroke. Single-stroke output for plotters is not available yet.',
      },
      {
        question: 'How do I get the cleanest result?',
        answer:
          'Use dark lines on white paper, even light and no shadows. Crop the image to the sketch before you convert it.',
      },
      PRIVATE,
      FREE_AND_PRO,
    ],
  },
  'logo-to-vector': {
    label: 'Logo to vector',
    example: 'A Red Ball logo, as pixels on the left and as a vector on the right',
    title: 'Vectorize a logo: logo to vector converter',
    description:
      'Vectorize a logo image into a scalable vector in your browser. Download SVG, PDF, EPS or DXF for web, print and cutting. No upload and no account.',
    heading: ['Turn a logo', 'into a vector'],
    howTo: 'How to turn a logo into a vector',
    steps: [
      'Drop the logo on this page, paste it, or select Upload image.',
      'Unraster traces the logo in your browser. Your file stays on your device.',
      'Compare the original and the vector, then download the format that you need.',
    ],
    faqs: [
      {
        question: 'Which format do I need?',
        answer:
          'SVG for the web, PDF and EPS for print, and DXF for CAD, laser and CNC tools. PNG gives a clean bitmap of the vector.',
      },
      {
        question: 'Can I edit the vector?',
        answer:
          'Yes. Open the SVG, PDF or EPS file in Illustrator, Inkscape, Affinity Designer or Figma, then change the shapes and colors.',
      },
      PRIVATE,
      FREE_AND_PRO,
    ],
  },
  'png-to-dxf': {
    label: 'PNG to DXF',
    example: 'Deer from a 1930s poster, as pixels on the left and as DXF outlines on the right',
    title: 'PNG to DXF converter',
    description:
      'Convert PNG and JPG images to DXF files for CAD, laser cutters and CNC machines. Runs in your browser, with no upload.',
    heading: ['Turn a PNG', 'into a DXF file'],
    howTo: 'How to convert PNG to DXF',
    steps: [
      'Drop a PNG or JPG on this page, paste it, or select Upload image.',
      'Unraster traces the image in your browser. Your file stays on your device.',
      'Compare the original and the vector, then download the DXF.',
    ],
    faqs: [
      proFormat('DXF'),
      {
        question: 'What does the DXF file contain?',
        answer:
          'Closed spline outlines of each shape, in AutoCAD 2000 format. Most CAD, laser and CNC tools open it.',
      },
      {
        question: 'Which images give the best DXF?',
        answer:
          'Logos, icons, silhouettes and line art with clear edges. Use the largest and sharpest copy of the image that you have.',
      },
      PRIVATE,
    ],
    guide: [
      {
        heading: 'Prepare the PNG for a laser cutter',
        points: [
          'Use dark shapes on a light or transparent background, with a few flat colors.',
          'A transparent background gives no background shape. A white background becomes a shape on its own layer.',
        ],
      },
      {
        heading: 'Open the DXF in your laser software',
        points: [
          'Import the DXF into your laser software, for example LightBurn or RDWorks.',
          'Each color is on its own layer, named after the color. Delete the background layer if there is one.',
          'Check the size after the import, and scale the design to the final size.',
          'Set each layer to cut, score or engrave.',
        ],
      },
      {
        heading: 'Check before you cut',
        points: [
          'The centers of letters such as O, A and B fall out. Use a stencil font, or add bridges in your laser software.',
          'Details narrower than the kerf of the laser burn away. Make them larger or remove them.',
          'Each outline is a chain of spline curves. If your software needs polylines, convert the splines before you cut.',
        ],
      },
    ],
    format: 'dxf',
  },
  'jpg-to-dxf': {
    label: 'JPG to DXF',
    example: 'Poster lettering, as JPEG pixels on the left and as DXF outlines on the right',
    title: 'JPG to DXF converter',
    description:
      'Convert JPG images to DXF files for CAD, laser cutters and CNC machines. Runs in your browser, with no upload.',
    heading: ['Turn a JPG', 'into a DXF file'],
    howTo: 'How to convert JPG to DXF',
    steps: [
      'Drop a JPG on this page, paste it, or select Upload image.',
      'Unraster traces the image in your browser. Your file stays on your device.',
      'Compare the original and the vector, then download the DXF.',
    ],
    faqs: [
      proFormat('DXF'),
      {
        question: 'How do I get clean DXF outlines from a JPG?',
        answer:
          'JPG compression adds noise around edges. Use the largest and sharpest copy of the image, with dark shapes on a light background.',
      },
      {
        question: 'Which programs open the DXF?',
        answer: 'Most CAD, laser and CNC tools. The file contains closed spline outlines in AutoCAD 2000 format.',
      },
      PRIVATE,
    ],
    guide: [
      {
        heading: 'Prepare the JPG for a CNC or plasma cutter',
        points: [
          'Use a sharp image with high contrast and no shadows, for example a clean scan of the drawing.',
          'A photo with gradients gives many small shapes. Reduce it to two or three flat colors first.',
        ],
      },
      {
        heading: 'Load the DXF in your CAM software',
        points: [
          'Import the DXF into your CAM software, for example SheetCam or Fusion.',
          'Each color is on its own layer, named after the color. Delete the background layer.',
          'Check the size after the import, and scale the part to the final size.',
          'Set the kerf, lead-ins and pierce points in the CAM software.',
        ],
      },
      {
        heading: 'Check before you cut',
        points: [
          'The centers of letters such as O, A and B fall out of the sheet. Add bridges, or use a stencil font.',
          'Holes smaller than the material thickness, and details narrower than the kerf, do not cut cleanly.',
          'Each outline is a chain of spline curves. If your controller needs polylines, convert the splines in your CAD or CAM software.',
        ],
      },
    ],
    format: 'dxf',
  },
  'image-to-dxf': {
    label: 'Image to DXF',
    example: 'A Red Ball logo, as pixels on the left and as DXF outlines on the right',
    title: 'Image to DXF converter',
    description:
      'Convert PNG, JPEG, WebP and other images to DXF outlines for CAD, laser and CNC. Runs in your browser, with no upload.',
    heading: ['Turn an image', 'into a DXF file'],
    howTo: 'How to convert an image to DXF',
    steps: [
      'Drop an image on this page, paste it, or select Upload image.',
      'Unraster traces the image in your browser. Your file stays on your device.',
      'Compare the original and the vector, then download the DXF.',
    ],
    faqs: [
      proFormat('DXF'),
      {
        question: 'How are colors stored in the DXF?',
        answer:
          'Each color is on its own layer. Turn off the layers that you do not need, for example the background, before you cut.',
      },
      FILES,
      PRIVATE,
    ],
    format: 'dxf',
  },
  'png-to-eps': {
    label: 'PNG to EPS',
    example: 'A mountain from a crate label, as pixels on the left and as a vector on the right',
    title: 'PNG to EPS converter',
    description:
      'Convert PNG and JPG images to EPS vector files for print and design tools. Runs in your browser, with no upload.',
    heading: ['Turn a PNG', 'into an EPS file'],
    howTo: 'How to convert PNG to EPS',
    steps: [
      'Drop a PNG or JPG on this page, paste it, or select Upload image.',
      'Unraster traces the image in your browser. Your file stays on your device.',
      'Compare the original and the vector, then download the EPS.',
    ],
    faqs: [
      proFormat('EPS'),
      {
        question: 'Is the EPS a real vector?',
        answer:
          'Yes. The EPS contains filled vector shapes, not an embedded bitmap. It scales to any size for print.',
      },
      {
        question: 'Can I edit the EPS?',
        answer: 'Yes. Open it in Illustrator, Affinity Designer, CorelDRAW or Inkscape, then change the shapes and colors.',
      },
      PRIVATE,
    ],
    format: 'eps',
  },
  'image-trace': {
    label: 'Image trace',
    example: 'A fawn from a 1930s poster, as pixels on the left and as traced vector shapes on the right',
    title: 'Image trace online: picture to vector',
    description:
      'Trace a PNG, JPG or other image into vector shapes in your browser. Download SVG, PDF, EPS or DXF. Free, with no upload and no account.',
    heading: ['Trace an image', 'into a vector'],
    howTo: 'How to trace an image online',
    steps: [
      'Drop an image on this page, paste it, or select Upload image.',
      'Unraster traces each area of color in your browser. Your file stays on your device.',
      'Compare the original and the trace, then download the format that you need.',
    ],
    faqs: [
      {
        question: 'What is image tracing?',
        answer:
          'Tracing turns the pixels of an image into vector shapes. A vector scales to any size without blur, and you can edit each shape.',
      },
      {
        question: 'Do I set a threshold or a color count?',
        answer: 'No. Unraster selects the colors and the detail for each image. There are no settings to tune.',
      },
      FILES,
      PRIVATE,
      FREE_AND_PRO,
    ],
  },
  'illustrator-image-trace-alternative': {
    label: 'Image Trace alternative',
    example: 'A comet from a crate label, as pixels on the left and as a vector on the right',
    title: 'Illustrator Image Trace alternative',
    description:
      'Trace images into vectors like Image Trace in Adobe Illustrator, without Illustrator. Runs in your browser. Download SVG, PDF, EPS or DXF.',
    heading: ['Image Trace', 'without Illustrator'],
    howTo: 'How to trace an image without Illustrator',
    steps: [
      'Drop an image on this page, paste it, or select Upload image.',
      'Unraster traces the image in your browser. Your file stays on your device.',
      'Download the SVG, PDF or EPS. Open it in Illustrator to edit the paths.',
    ],
    faqs: [
      {
        question: 'How is this different from Image Trace in Illustrator?',
        answer:
          'Unraster runs in your browser and needs no subscription. It selects the colors and the detail for you, so there are no presets or sliders.',
      },
      {
        question: 'Can I open the result in Illustrator?',
        answer: 'Yes. Open the SVG, PDF or EPS file. Each shape is an editable path.',
      },
      {
        question: 'Is Unraster made by Adobe?',
        answer: 'No. Unraster is not affiliated with Adobe. Adobe and Illustrator are trademarks of Adobe.',
      },
      PRIVATE,
      FREE_AND_PRO,
    ],
  },
  'inkscape-trace-bitmap-alternative': {
    label: 'Trace Bitmap alternative',
    example: 'The hat from a pen drawing, as pixels on the left and as a vector on the right',
    title: 'Inkscape Trace Bitmap alternative',
    description:
      'Trace a bitmap into vector paths like Trace Bitmap in Inkscape, with nothing to install. Runs in your browser. Download SVG, PDF, EPS or DXF.',
    heading: ['Trace a bitmap', 'without Inkscape'],
    howTo: 'How to trace a bitmap without Inkscape',
    steps: [
      'Drop an image on this page, paste it, or select Upload image.',
      'Unraster traces the image in your browser. Your file stays on your device.',
      'Download the SVG. Open it in Inkscape to edit the paths.',
    ],
    faqs: [
      {
        question: 'How is this different from Trace Bitmap in Inkscape?',
        answer:
          'There is nothing to install and there are no modes or thresholds to tune. Unraster traces all the colors of an image in one step.',
      },
      {
        question: 'Can I edit the result in Inkscape?',
        answer: 'Yes. Open the SVG. Each area of color is a separate path.',
      },
      MANY,
      PRIVATE,
      FREE_AND_PRO,
    ],
  },
  'logo-to-svg': {
    label: 'Logo to SVG',
    example: 'A Red Ball logo, as pixels on the left and as an SVG on the right',
    title: 'Logo to SVG converter',
    description:
      'Convert a PNG or JPG logo to a clean SVG in your browser. Free, with no upload and no account. Also exports PDF, EPS and DXF.',
    heading: ['Turn a logo', 'into an SVG'],
    howTo: 'How to convert a logo to SVG',
    steps: [
      'Drop the logo on this page, paste it, or select Upload image.',
      'Unraster traces the logo in your browser. Your file stays on your device.',
      'Compare the original and the SVG, then download the SVG.',
    ],
    faqs: [
      {
        question: 'How do I get the cleanest SVG of my logo?',
        answer:
          'Use the largest and sharpest copy of the logo that you have. A logo with flat colors and clear edges gives the fewest shapes.',
      },
      {
        question: 'Can I use the SVG on a website?',
        answer: 'Yes. Add the SVG as an image or paste its code in the page. It stays sharp at all sizes and on all screens.',
      },
      PRIVATE,
      FREE_AND_PRO,
    ],
  },
  'vectorize-image': {
    label: 'Vectorize image',
    example: 'A deer in car headlights from a 1930s poster, as pixels on the left and as a vector on the right',
    title: 'Vectorize an image online: free vectorizer',
    description:
      'Vectorize PNG, JPG and other images into scalable vectors in your browser. Download SVG, PDF, EPS or DXF. Free, with no upload and no account.',
    heading: ['Vectorize', 'any image'],
    howTo: 'How to vectorize an image',
    steps: [
      'Drop an image on this page, paste it, or select Upload image.',
      'Unraster vectorizes the image in your browser. Your file stays on your device.',
      'Compare the original and the vector, then download the format that you need.',
    ],
    faqs: [
      {
        question: 'What does vectorize mean?',
        answer:
          'To vectorize an image is to change its pixels into vector shapes. A vector scales to any size without blur, and you can edit each shape.',
      },
      {
        question: 'Which images vectorize best?',
        answer:
          'Logos, icons, illustrations and lettering with clear shapes and flat colors. A photo becomes an illustration with flat areas of color.',
      },
      FILES,
      PRIVATE,
      FREE_AND_PRO,
    ],
  },
  'vector-magic-alternative': {
    label: 'Vector Magic alternative',
    example: 'Lemon leaves from a crate label, as pixels on the left and as a vector on the right',
    title: 'Vector Magic alternative: free vectorizer in your browser',
    description:
      'Vectorize up to 100 images at once in your browser, with no upload and no account. Install it as an app and use it offline. Download SVG, PDF, EPS or DXF.',
    heading: ['A Vector Magic', 'alternative'],
    howTo: 'How to vectorize an image without Vector Magic',
    steps: [
      'Drop an image on this page, paste it, or select Upload image.',
      'Unraster traces the image in your browser. Your file stays on your device.',
      'Compare the original and the vector, then download the format that you need.',
    ],
    faqs: [
      {
        question: 'How is this different from Vector Magic?',
        answer:
          'Unraster runs in your browser and works offline after the first visit. SVG, PDF and PNG files of images up to 1.5 megapixels are free.',
      },
      {
        question: 'Can I install it as an app?',
        answer:
          'Yes. Select Install in the address bar of your browser, or Add to Home Screen on a phone. The app converts images without a connection.',
      },
      {
        question: 'Is Unraster made by Vector Magic?',
        answer: 'No. Unraster is not affiliated with Vector Magic. Vector Magic is a trademark of its owner.',
      },
      FAST,
      PRIVATE,
      FREE_AND_PRO,
    ],
  },
  'vectorizer-ai-alternative': {
    label: 'Vectorizer.AI alternative',
    example: 'Lemons from a crate label, as pixels on the left and as a vector on the right',
    title: 'Vectorizer.AI alternative with no upload',
    description:
      'Vectorize images on your own device, up to 100 at once. Your images never go to a server. Free SVG, PDF and PNG downloads, with no account.',
    heading: ['Vectorize images', 'with no upload'],
    howTo: 'How to vectorize an image with no upload',
    steps: [
      'Drop an image on this page, paste it, or select Upload image.',
      'Unraster traces the image in your browser. Your file stays on your device.',
      'Compare the original and the vector, then download the format that you need.',
    ],
    faqs: [
      {
        question: 'How is this different from Vectorizer.AI?',
        answer:
          'Vectorizer.AI converts images on its servers. Unraster converts them in your browser, so your image stays on your device.',
      },
      {
        question: 'Do I need an account or a subscription?',
        answer: `No. Free downloads need no account. For Pro files, a day pass costs ${DAY_PASS.price}.`,
      },
      {
        question: 'Is Unraster made by Vectorizer.AI?',
        answer: 'No. Unraster is not affiliated with Vectorizer.AI. Vectorizer.AI is a trademark of its owner.',
      },
      FAST,
      PRIVATE,
      FREE_AND_PRO,
    ],
  },
  'svg-converter-app': {
    label: 'SVG converter app',
    example: 'Lettering from a 1930s poster, as pixels on the left and as a vector on the right',
    title: 'SVG converter app for Mac, Windows and phones',
    description:
      'Install Unraster as an app on Mac, Windows, Android or iPhone. Convert PNG and JPG to SVG offline, with no upload and no account.',
    heading: ['An SVG converter', 'that works offline'],
    howTo: 'How to install the SVG converter app',
    steps: [
      'Open this page in Chrome, Edge or Safari.',
      'Select Install in the address bar, or Add to Home Screen on a phone.',
      'Open the app and drop an image. It converts images without a connection.',
    ],
    faqs: [
      {
        question: 'Does the app work offline?',
        answer: 'Yes. After the first visit, the converter works without a connection. Your images never leave your device.',
      },
      {
        question: 'Do I need an app store?',
        answer: 'No. Your browser installs the app from this page. It takes no space for a separate download.',
      },
      FAST,
      FILES,
      FREE_AND_PRO,
    ],
  },
  'vectorize-without-subscription': {
    label: 'No subscription',
    example: 'Lemons on a crate label, as pixels on the left and as a vector on the right',
    title: 'Vectorize an image without a subscription',
    description: `Convert one image to SVG, PDF, EPS or DXF without a subscription. SVG, PDF and PNG are free, and a ${DAY_PASS.price} day pass covers every format for 24 hours.`,
    heading: ['Vectorize one image', 'without a subscription'],
    howTo: 'How to vectorize one image without a subscription',
    steps: [
      'Drop the image on this page, paste it, or select Upload image.',
      'Compare the original and the vector. Every format converts for free, so you see the result before you pay.',
      `Download the SVG, PDF or PNG for free. For EPS, DXF or an image above ${FREE_MAX_PIXELS / 1_000_000} megapixels, buy a ${DAY_PASS.price} day pass.`,
    ],
    faqs: [
      {
        question: 'What does one image cost?',
        answer: `Nothing for an SVG, PDF or PNG of an image up to ${FREE_MAX_PIXELS / 1_000_000} megapixels. EPS, DXF and larger images need Pro, and the cheapest way is a ${DAY_PASS.price} day pass.`,
      },
      {
        question: 'Does the day pass renew?',
        answer: 'No. The day pass is one payment that gives Pro for 24 hours from the purchase. There is nothing to cancel.',
      },
      {
        question: 'Can I see the result before I pay?',
        answer: 'Yes. Unraster converts every format in your browser before you buy. Only the download of an EPS, DXF or large image needs Pro.',
      },
      {
        question: 'Is there a one-time option for longer use?',
        answer: 'Yes. Lifetime Pro is one payment with no end date. The monthly and yearly plans renew until you cancel.',
      },
      PRIVATE,
    ],
  },
} satisfies Record<string, UseCase>;

export type UseCaseSlug = keyof typeof USE_CASES;

export function metadataForUseCase(slug: UseCaseSlug): Metadata {
  const { title, description } = USE_CASES[slug];
  const languages = isPilotSlug(slug) ? languageAlternates(slug) : undefined;
  return pageMetadata({ language: 'en', path: `/${slug}/`, title, description, languages });
}

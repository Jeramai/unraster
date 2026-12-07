import type { LocaleContent } from '@/lib/i18n/content/types';
import type { Faq } from '@/lib/use-cases';

const FREE_AND_PRO: Faq = {
  question: '¿Es gratis?',
  answer:
    'Sí. Las descargas gratuitas incluyen archivos SVG, PDF y PNG de imágenes de hasta 1,5 megapíxeles. Pro añade archivos EPS y DXF, imágenes más grandes y descargas ZIP de muchas imágenes.',
};

const PRIVATE: Faq = {
  question: '¿Mi imagen sale de mi dispositivo?',
  answer: 'No. Unraster convierte la imagen en tu navegador. Nunca recibimos tu imagen ni el archivo vectorial.',
};

const MANY: Faq = {
  question: '¿Puedo convertir muchas imágenes a la vez?',
  answer:
    'Sí. Suelta hasta 100 imágenes o una carpeta. Abre cada resultado en el visor y descárgalo. Un ZIP con todos los resultados necesita Pro.',
};

const FILES: Faq = {
  question: '¿Qué archivos puedo convertir?',
  answer: 'Imágenes PNG, JPEG, WebP, GIF, BMP y TIFF de hasta 10 MB cada una.',
};

const STEP_PRIVATE = 'Unraster traza la imagen en tu navegador. Tu archivo se queda en tu dispositivo.';
const STEP_SVG = 'Compara el original con el vector y descarga el SVG.';
const STEP_FORMAT = 'Compara el original con el vector y descarga el formato que necesites.';

export const es: LocaleContent = {
  title: 'Unraster: vectorizar imágenes online, conversor a SVG gratis',
  description:
    'Unraster (unraster.app) es un vectorizador de imágenes gratis que funciona en tu navegador. Convierte PNG, JPEG, WebP, GIF, BMP y TIFF a SVG, PDF, EPS, DXF y PNG.',
  pages: {
    'vectorize-image': {
      path: 'vectorizar-imagen',
      label: 'Vectorizar imagen',
      example: 'Un ciervo ante los faros de un coche en un cartel de los años 30, en píxeles a la izquierda y como vector a la derecha',
      title: 'Vectorizar imagen online: vectorizador gratis',
      description:
        'Vectoriza imágenes PNG, JPG y otras en vectores escalables desde tu navegador. Descarga SVG, PDF, EPS o DXF. Gratis, sin subir archivos y sin cuenta.',
      heading: ['Vectoriza', 'cualquier imagen'],
      howTo: 'Cómo vectorizar una imagen',
      steps: [
        'Suelta una imagen en esta página, pégala o selecciona Subir imagen.',
        'Unraster vectoriza la imagen en tu navegador. Tu archivo se queda en tu dispositivo.',
        STEP_FORMAT,
      ],
      faqs: [
        {
          question: '¿Qué significa vectorizar?',
          answer:
            'Vectorizar una imagen es convertir sus píxeles en formas vectoriales. Un vector se escala a cualquier tamaño sin perder nitidez, y puedes editar cada forma.',
        },
        {
          question: '¿Qué imágenes se vectorizan mejor?',
          answer:
            'Logotipos, iconos, ilustraciones y rótulos con formas claras y colores planos. Una foto se convierte en una ilustración con zonas de color plano.',
        },
        FILES,
        PRIVATE,
        FREE_AND_PRO,
      ],
    },
    'png-to-svg': {
      path: 'png-a-svg',
      label: 'PNG a SVG',
      example: 'El título de una etiqueta de caja de limones, en píxeles a la izquierda y como vector a la derecha',
      title: 'Convertir PNG a SVG online gratis',
      description:
        'Convierte imágenes PNG en vectores SVG limpios desde tu navegador. Gratis, sin subir archivos y sin cuenta. También exporta PDF, EPS y DXF.',
      heading: ['Convierte un PNG', 'en un SVG limpio'],
      howTo: 'Cómo convertir PNG a SVG',
      steps: ['Suelta un PNG en esta página, pégalo o selecciona Subir imagen.', STEP_PRIVATE, STEP_SVG],
      faqs: [
        FREE_AND_PRO,
        PRIVATE,
        {
          question: '¿Qué imágenes PNG dan el mejor SVG?',
          answer:
            'Los logotipos, iconos, ilustraciones y otras imágenes con formas claras y colores planos dan el SVG más limpio. Una foto da muchas formas pequeñas.',
        },
        MANY,
      ],
    },
    'jpg-to-svg': {
      path: 'jpg-a-svg',
      label: 'JPG a SVG',
      example: 'Un ciervo de un cartel de los años 30, en píxeles JPEG a la izquierda y como vector a la derecha',
      title: 'Convertir JPG y JPEG a SVG online gratis',
      description:
        'Convierte imágenes JPG y JPEG en vectores SVG limpios desde tu navegador. Gratis, sin subir archivos y sin cuenta. También exporta PDF, EPS y DXF.',
      heading: ['Convierte un JPG', 'en un SVG limpio'],
      howTo: 'Cómo convertir JPG a SVG',
      steps: ['Suelta un JPG en esta página, pégalo o selecciona Subir imagen.', STEP_PRIVATE, STEP_SVG],
      faqs: [
        FREE_AND_PRO,
        PRIVATE,
        {
          question: '¿Cómo consigo el resultado más limpio con un JPG?',
          answer:
            'La compresión JPG añade ruido alrededor de los bordes. Usa la copia más grande y nítida de la imagen que tengas.',
        },
        FILES,
      ],
    },
    'image-to-svg': {
      path: 'imagen-a-svg',
      label: 'Imagen a SVG',
      example: 'Un coche de un cartel de los años 30, en píxeles a la izquierda y como vector a la derecha',
      title: 'Convertir imagen a SVG online gratis',
      description:
        'Convierte imágenes PNG, JPEG, WebP y otras en vectores SVG limpios desde tu navegador. Gratis, sin subir archivos y sin cuenta.',
      heading: ['Convierte una imagen', 'en un SVG limpio'],
      howTo: 'Cómo convertir una imagen a SVG',
      steps: ['Suelta una imagen en esta página, pégala o selecciona Subir imagen.', STEP_PRIVATE, STEP_SVG],
      faqs: [FILES, FREE_AND_PRO, PRIVATE, MANY],
    },
    'logo-to-vector': {
      path: 'logo-a-vector',
      label: 'Logo a vector',
      example: 'Un logotipo de Red Ball, en píxeles a la izquierda y como vector a la derecha',
      title: 'Vectorizar un logo: conversor de logo a vector',
      description:
        'Vectoriza la imagen de un logotipo en un vector escalable desde tu navegador. Descarga SVG, PDF, EPS o DXF para web, impresión y corte. Sin subir archivos y sin cuenta.',
      heading: ['Convierte un logo', 'en un vector'],
      howTo: 'Cómo convertir un logo en vector',
      steps: [
        'Suelta el logo en esta página, pégalo o selecciona Subir imagen.',
        'Unraster traza el logo en tu navegador. Tu archivo se queda en tu dispositivo.',
        STEP_FORMAT,
      ],
      faqs: [
        {
          question: '¿Qué formato necesito?',
          answer:
            'SVG para la web, PDF y EPS para imprenta, y DXF para CAD, láser y CNC. PNG da un mapa de bits limpio del vector.',
        },
        {
          question: '¿Puedo editar el vector?',
          answer:
            'Sí. Abre el archivo SVG, PDF o EPS en Illustrator, Inkscape, Affinity Designer o Figma y cambia las formas y los colores.',
        },
        PRIVATE,
        FREE_AND_PRO,
      ],
    },
    'png-to-dxf': {
      path: 'png-a-dxf',
      label: 'PNG a DXF',
      example: 'Un ciervo de un cartel de los años 30, en píxeles a la izquierda y como contornos DXF a la derecha',
      title: 'Convertir PNG a DXF online',
      description:
        'Convierte imágenes PNG y JPG en archivos DXF para CAD, corte láser y CNC. Desde tu navegador, sin subir archivos.',
      heading: ['Convierte un PNG', 'en un archivo DXF'],
      howTo: 'Cómo convertir PNG a DXF',
      steps: [
        'Suelta un PNG o un JPG en esta página, pégalo o selecciona Subir imagen.',
        STEP_PRIVATE,
        'Compara el original con el vector y descarga el DXF.',
      ],
      faqs: [
        {
          question: '¿El archivo DXF es gratis?',
          answer: 'No. Los archivos DXF necesitan Pro o un pase de un día. Compara el vector con tu imagen antes de comprar. Los archivos SVG, PDF y PNG de imágenes de hasta 1,5 megapíxeles son gratis.',
        },
        {
          question: '¿Qué contiene el archivo DXF?',
          answer:
            'Los contornos cerrados de cada forma, como splines, en formato AutoCAD 2000. La mayoría de los programas de CAD, corte láser y CNC lo abren.',
        },
        {
          question: '¿Qué imágenes dan el mejor DXF?',
          answer:
            'Logotipos, iconos, siluetas y dibujos de línea con bordes nítidos. Usa la copia más grande y nítida de la imagen que tengas.',
        },
        PRIVATE,
      ],
    },
  },
};

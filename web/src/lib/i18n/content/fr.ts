import type { LocaleContent } from '@/lib/i18n/content/types';
import type { Faq } from '@/lib/use-cases';

const FREE_AND_PRO: Faq = {
  question: 'Est-ce gratuit\u00a0?',
  answer:
    "Oui. Les téléchargements gratuits comprennent les fichiers SVG, PDF et PNG des images jusqu'à 1,5 mégapixel. Pro ajoute les fichiers EPS et DXF, les images plus grandes et les téléchargements ZIP de nombreuses images.",
};

const PRIVATE: Faq = {
  question: 'Mon image quitte-t-elle mon appareil\u00a0?',
  answer: "Non. Unraster convertit l'image dans votre navigateur. Nous ne recevons jamais votre image ni le fichier vectoriel.",
};

const MANY: Faq = {
  question: 'Puis-je convertir plusieurs images à la fois\u00a0?',
  answer:
    "Oui. Déposez jusqu'à 100 images ou un dossier. Ouvrez chaque résultat dans la visionneuse et téléchargez-le. Un ZIP de tous les résultats nécessite Pro.",
};

const FILES: Faq = {
  question: 'Quels fichiers puis-je convertir\u00a0?',
  answer: "Les images PNG, JPEG, WebP, GIF, BMP et TIFF, jusqu'à 10 Mo chacune.",
};

const STEP_PRIVATE = "Unraster trace l'image dans votre navigateur. Votre fichier reste sur votre appareil.";
const STEP_SVG = "Comparez l'original et le vecteur, puis téléchargez le SVG.";
const STEP_FORMAT = "Comparez l'original et le vecteur, puis téléchargez le format dont vous avez besoin.";

export const fr: LocaleContent = {
  title: 'Unraster\u00a0: vectoriser une image en ligne, convertisseur SVG gratuit',
  description:
    "Unraster (unraster.app) est un vectoriseur d'images gratuit qui fonctionne dans votre navigateur. Convertissez des PNG, JPEG, WebP, GIF, BMP et TIFF en SVG, PDF, EPS, DXF et PNG.",
  pages: {
    'vectorize-image': {
      path: 'vectoriser-une-image',
      label: 'Vectoriser une image',
      example: "Un cerf dans les phares d'une voiture sur une affiche des années 1930, en pixels à gauche et en vecteur à droite",
      title: 'Vectoriser une image en ligne\u00a0: vectoriseur gratuit',
      description:
        'Vectorisez des images PNG, JPG et autres en vecteurs redimensionnables dans votre navigateur. Téléchargez en SVG, PDF, EPS ou DXF. Gratuit, sans envoi de fichier et sans compte.',
      heading: ['Vectorisez', "n'importe quelle image"],
      howTo: 'Comment vectoriser une image',
      steps: [
        'Déposez une image sur cette page, collez-la ou sélectionnez Importer une image.',
        "Unraster vectorise l'image dans votre navigateur. Votre fichier reste sur votre appareil.",
        STEP_FORMAT,
      ],
      faqs: [
        {
          question: 'Que veut dire vectoriser\u00a0?',
          answer:
            "Vectoriser une image, c'est transformer ses pixels en formes vectorielles. Un vecteur s'agrandit à toutes les tailles sans flou, et vous pouvez modifier chaque forme.",
        },
        {
          question: 'Quelles images se vectorisent le mieux\u00a0?',
          answer:
            "Les logos, icônes, illustrations et lettrages aux formes nettes et aux couleurs unies. Une photo devient une illustration en aplats de couleur.",
        },
        FILES,
        PRIVATE,
        FREE_AND_PRO,
      ],
    },
    'png-to-svg': {
      path: 'png-en-svg',
      label: 'PNG en SVG',
      example: "Le titre d'une étiquette de caisse de citrons, en pixels à gauche et en vecteur à droite",
      title: 'Convertir PNG en SVG en ligne gratuitement',
      description:
        'Convertissez des images PNG en vecteurs SVG nets dans votre navigateur. Gratuit, sans envoi de fichier et sans compte. Exporte aussi en PDF, EPS et DXF.',
      heading: ['Transformez un PNG', 'en SVG net'],
      howTo: 'Comment convertir un PNG en SVG',
      steps: ['Déposez un PNG sur cette page, collez-le ou sélectionnez Importer une image.', STEP_PRIVATE, STEP_SVG],
      faqs: [
        FREE_AND_PRO,
        PRIVATE,
        {
          question: 'Quelles images PNG donnent le meilleur SVG\u00a0?',
          answer:
            'Les logos, icônes, illustrations et autres images aux formes nettes et aux couleurs unies donnent le SVG le plus propre. Une photo donne beaucoup de petites formes.',
        },
        MANY,
      ],
    },
    'jpg-to-svg': {
      path: 'jpg-en-svg',
      label: 'JPG en SVG',
      example: 'Un cerf sur une affiche des années 1930, en pixels JPEG à gauche et en vecteur à droite',
      title: 'Convertir JPG et JPEG en SVG en ligne gratuitement',
      description:
        'Convertissez des images JPG et JPEG en vecteurs SVG nets dans votre navigateur. Gratuit, sans envoi de fichier et sans compte. Exporte aussi en PDF, EPS et DXF.',
      heading: ['Transformez un JPG', 'en SVG net'],
      howTo: 'Comment convertir un JPG en SVG',
      steps: ['Déposez un JPG sur cette page, collez-le ou sélectionnez Importer une image.', STEP_PRIVATE, STEP_SVG],
      faqs: [
        FREE_AND_PRO,
        PRIVATE,
        {
          question: 'Comment obtenir le résultat le plus net avec un JPG\u00a0?',
          answer:
            "La compression JPG ajoute du bruit autour des contours. Utilisez la copie de l'image la plus grande et la plus nette dont vous disposez.",
        },
        FILES,
      ],
    },
    'image-to-svg': {
      path: 'image-en-svg',
      label: 'Image en SVG',
      example: 'Une voiture sur une affiche des années 1930, en pixels à gauche et en vecteur à droite',
      title: 'Convertir une image en SVG en ligne gratuitement',
      description:
        'Convertissez des images PNG, JPEG, WebP et autres en vecteurs SVG nets dans votre navigateur. Gratuit, sans envoi de fichier et sans compte.',
      heading: ['Transformez une image', 'en SVG net'],
      howTo: 'Comment convertir une image en SVG',
      steps: [
        'Déposez une image sur cette page, collez-la ou sélectionnez Importer une image.',
        STEP_PRIVATE,
        STEP_SVG,
      ],
      faqs: [FILES, FREE_AND_PRO, PRIVATE, MANY],
    },
    'logo-to-vector': {
      path: 'logo-en-vectoriel',
      label: 'Logo en vectoriel',
      example: 'Un logo Red Ball, en pixels à gauche et en vecteur à droite',
      title: 'Vectoriser un logo\u00a0: convertisseur de logo en vectoriel',
      description:
        "Vectorisez l'image d'un logo en vecteur redimensionnable dans votre navigateur. Téléchargez en SVG, PDF, EPS ou DXF pour le web, l'impression et la découpe. Sans envoi de fichier et sans compte.",
      heading: ['Transformez un logo', 'en vectoriel'],
      howTo: 'Comment vectoriser un logo',
      steps: [
        'Déposez le logo sur cette page, collez-le ou sélectionnez Importer une image.',
        'Unraster trace le logo dans votre navigateur. Votre fichier reste sur votre appareil.',
        STEP_FORMAT,
      ],
      faqs: [
        {
          question: 'De quel format ai-je besoin\u00a0?',
          answer:
            "SVG pour le web, PDF et EPS pour l'impression, et DXF pour la CAO, le laser et la CNC. PNG donne une image matricielle nette du vecteur.",
        },
        {
          question: 'Puis-je modifier le vecteur\u00a0?',
          answer:
            'Oui. Ouvrez le fichier SVG, PDF ou EPS dans Illustrator, Inkscape, Affinity Designer ou Figma, puis modifiez les formes et les couleurs.',
        },
        PRIVATE,
        FREE_AND_PRO,
      ],
    },
    'png-to-dxf': {
      path: 'png-en-dxf',
      label: 'PNG en DXF',
      example: 'Un cerf sur une affiche des années 1930, en pixels à gauche et en contours DXF à droite',
      title: 'Convertir PNG en DXF en ligne',
      description:
        'Convertissez des images PNG et JPG en fichiers DXF pour la CAO, la découpe laser et la CNC. Dans votre navigateur, sans envoi de fichier.',
      heading: ['Transformez un PNG', 'en fichier DXF'],
      howTo: 'Comment convertir un PNG en DXF',
      steps: [
        'Déposez un PNG ou un JPG sur cette page, collez-le ou sélectionnez Importer une image.',
        STEP_PRIVATE,
        "Comparez l'original et le vecteur, puis téléchargez le DXF.",
      ],
      faqs: [
        {
          question: 'Le fichier DXF est-il gratuit\u00a0?',
          answer: "Non. Les fichiers DXF nécessitent Pro ou un pass d'un jour. Comparez le vecteur avec votre image avant d'acheter. Les fichiers SVG, PDF et PNG des images jusqu'à 1,5 mégapixel sont gratuits.",
        },
        {
          question: 'Que contient le fichier DXF\u00a0?',
          answer:
            "Les contours fermés de chaque forme, en splines, au format AutoCAD 2000. La plupart des logiciels de CAO, de découpe laser et de CNC l'ouvrent.",
        },
        {
          question: 'Quelles images donnent le meilleur DXF\u00a0?',
          answer:
            "Les logos, icônes, silhouettes et dessins au trait aux contours nets. Utilisez la copie de l'image la plus grande et la plus nette dont vous disposez.",
        },
        PRIVATE,
      ],
    },
  },
};

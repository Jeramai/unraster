import type { LocaleContent } from '@/lib/i18n/content/types';
import type { Faq } from '@/lib/use-cases';

const FREE_AND_PRO: Faq = {
  question: 'É grátis?',
  answer:
    'Sim. Os downloads grátis incluem arquivos SVG, PDF e PNG de imagens de até 1,5 megapixel. O Pro adiciona arquivos EPS e DXF, imagens maiores e downloads em ZIP de muitas imagens.',
};

const PRIVATE: Faq = {
  question: 'Minha imagem sai do meu dispositivo?',
  answer: 'Não. O Unraster converte a imagem no seu navegador. Nunca recebemos sua imagem nem o arquivo vetorial.',
};

const MANY: Faq = {
  question: 'Posso converter muitas imagens de uma vez?',
  answer:
    'Sim. Solte até 100 imagens ou uma pasta. Abra cada resultado no visualizador e baixe. Um ZIP com todos os resultados precisa do Pro.',
};

const FILES: Faq = {
  question: 'Quais arquivos posso converter?',
  answer: 'Imagens PNG, JPEG, WebP, GIF, BMP e TIFF de até 10 MB cada.',
};

const STEP_PRIVATE = 'O Unraster traça a imagem no seu navegador. Seu arquivo fica no seu dispositivo.';
const STEP_SVG = 'Compare o original com o vetor e baixe o SVG.';
const STEP_FORMAT = 'Compare o original com o vetor e baixe o formato de que você precisa.';

export const pt: LocaleContent = {
  title: 'Unraster: vetorizar imagens online, conversor SVG grátis',
  description:
    'Unraster (unraster.app) é um vetorizador de imagens grátis que funciona no seu navegador. Converta PNG, JPEG, WebP, GIF, BMP e TIFF em SVG, PDF, EPS, DXF e PNG.',
  pages: {
    'vectorize-image': {
      path: 'vetorizar-imagem',
      label: 'Vetorizar imagem',
      example: 'Um cervo diante dos faróis de um carro em um cartaz dos anos 1930, em pixels à esquerda e como vetor à direita',
      title: 'Vetorizar imagem online: vetorizador grátis',
      description:
        'Vetorize imagens PNG, JPG e outras em vetores escaláveis no seu navegador. Baixe SVG, PDF, EPS ou DXF. Grátis, sem enviar arquivos e sem conta.',
      heading: ['Vetorize', 'qualquer imagem'],
      howTo: 'Como vetorizar uma imagem',
      steps: [
        'Solte uma imagem nesta página, cole ou selecione Enviar imagem.',
        'O Unraster vetoriza a imagem no seu navegador. Seu arquivo fica no seu dispositivo.',
        STEP_FORMAT,
      ],
      faqs: [
        {
          question: 'O que significa vetorizar?',
          answer:
            'Vetorizar uma imagem é transformar seus pixels em formas vetoriais. Um vetor pode ser ampliado para qualquer tamanho sem perder nitidez, e você pode editar cada forma.',
        },
        {
          question: 'Quais imagens vetorizam melhor?',
          answer:
            'Logotipos, ícones, ilustrações e letreiros com formas claras e cores chapadas. Uma foto vira uma ilustração com áreas de cor chapada.',
        },
        FILES,
        PRIVATE,
        FREE_AND_PRO,
      ],
    },
    'png-to-svg': {
      path: 'png-para-svg',
      label: 'PNG para SVG',
      example: 'O título de um rótulo de caixa de limões, em pixels à esquerda e como vetor à direita',
      title: 'Converter PNG para SVG online grátis',
      description:
        'Converta imagens PNG em vetores SVG limpos no seu navegador. Grátis, sem enviar arquivos e sem conta. Também exporta PDF, EPS e DXF.',
      heading: ['Transforme um PNG', 'em um SVG limpo'],
      howTo: 'Como converter PNG para SVG',
      steps: ['Solte um PNG nesta página, cole ou selecione Enviar imagem.', STEP_PRIVATE, STEP_SVG],
      faqs: [
        FREE_AND_PRO,
        PRIVATE,
        {
          question: 'Quais imagens PNG geram o melhor SVG?',
          answer:
            'Logotipos, ícones, ilustrações e outras imagens com formas claras e cores chapadas geram o SVG mais limpo. Uma foto gera muitas formas pequenas.',
        },
        MANY,
      ],
    },
    'jpg-to-svg': {
      path: 'jpg-para-svg',
      label: 'JPG para SVG',
      example: 'Um cervo de um cartaz dos anos 1930, em pixels JPEG à esquerda e como vetor à direita',
      title: 'Converter JPG e JPEG para SVG online grátis',
      description:
        'Converta imagens JPG e JPEG em vetores SVG limpos no seu navegador. Grátis, sem enviar arquivos e sem conta. Também exporta PDF, EPS e DXF.',
      heading: ['Transforme um JPG', 'em um SVG limpo'],
      howTo: 'Como converter JPG para SVG',
      steps: ['Solte um JPG nesta página, cole ou selecione Enviar imagem.', STEP_PRIVATE, STEP_SVG],
      faqs: [
        FREE_AND_PRO,
        PRIVATE,
        {
          question: 'Como consigo o resultado mais limpo com um JPG?',
          answer:
            'A compressão JPG adiciona ruído em volta das bordas. Use a cópia maior e mais nítida da imagem que você tiver.',
        },
        FILES,
      ],
    },
    'image-to-svg': {
      path: 'imagem-para-svg',
      label: 'Imagem para SVG',
      example: 'Um carro de um cartaz dos anos 1930, em pixels à esquerda e como vetor à direita',
      title: 'Converter imagem para SVG online grátis',
      description:
        'Converta imagens PNG, JPEG, WebP e outras em vetores SVG limpos no seu navegador. Grátis, sem enviar arquivos e sem conta.',
      heading: ['Transforme uma imagem', 'em um SVG limpo'],
      howTo: 'Como converter uma imagem para SVG',
      steps: ['Solte uma imagem nesta página, cole ou selecione Enviar imagem.', STEP_PRIVATE, STEP_SVG],
      faqs: [FILES, FREE_AND_PRO, PRIVATE, MANY],
    },
    'logo-to-vector': {
      path: 'logo-para-vetor',
      label: 'Logo para vetor',
      example: 'Um logotipo da Red Ball, em pixels à esquerda e como vetor à direita',
      title: 'Vetorizar logo: conversor de logo para vetor',
      description:
        'Vetorize a imagem de um logotipo em um vetor escalável no seu navegador. Baixe SVG, PDF, EPS ou DXF para web, impressão e corte. Sem enviar arquivos e sem conta.',
      heading: ['Transforme um logo', 'em vetor'],
      howTo: 'Como transformar um logo em vetor',
      steps: [
        'Solte o logo nesta página, cole ou selecione Enviar imagem.',
        'O Unraster traça o logo no seu navegador. Seu arquivo fica no seu dispositivo.',
        STEP_FORMAT,
      ],
      faqs: [
        {
          question: 'De qual formato eu preciso?',
          answer:
            'SVG para a web, PDF e EPS para impressão, e DXF para CAD, laser e CNC. O PNG gera um bitmap limpo do vetor.',
        },
        {
          question: 'Posso editar o vetor?',
          answer:
            'Sim. Abra o arquivo SVG, PDF ou EPS no Illustrator, Inkscape, Affinity Designer ou Figma e altere as formas e as cores.',
        },
        PRIVATE,
        FREE_AND_PRO,
      ],
    },
    'png-to-dxf': {
      path: 'png-para-dxf',
      label: 'PNG para DXF',
      example: 'Um cervo de um cartaz dos anos 1930, em pixels à esquerda e como contornos DXF à direita',
      title: 'Converter PNG para DXF online',
      description:
        'Converta imagens PNG e JPG em arquivos DXF para CAD, corte a laser e CNC. No seu navegador, sem enviar arquivos.',
      heading: ['Transforme um PNG', 'em um arquivo DXF'],
      howTo: 'Como converter PNG para DXF',
      steps: [
        'Solte um PNG ou um JPG nesta página, cole ou selecione Enviar imagem.',
        STEP_PRIVATE,
        'Compare o original com o vetor e baixe o DXF.',
      ],
      faqs: [
        {
          question: 'O arquivo DXF é grátis?',
          answer: 'Não. Os arquivos DXF precisam do Pro ou de um passe de um dia. Compare o vetor com sua imagem antes de comprar. Os arquivos SVG, PDF e PNG de imagens de até 1,5 megapixel são grátis.',
        },
        {
          question: 'O que o arquivo DXF contém?',
          answer:
            'Os contornos fechados de cada forma, como splines, no formato AutoCAD 2000. A maioria dos programas de CAD, corte a laser e CNC abre o arquivo.',
        },
        {
          question: 'Quais imagens geram o melhor DXF?',
          answer:
            'Logotipos, ícones, silhuetas e desenhos de traço com bordas nítidas. Use a cópia maior e mais nítida da imagem que você tiver.',
        },
        PRIVATE,
      ],
    },
  },
};

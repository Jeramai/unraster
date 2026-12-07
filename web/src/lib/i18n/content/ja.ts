import type { LocaleContent } from '@/lib/i18n/content/types';
import type { Faq } from '@/lib/use-cases';

const FREE_AND_PRO: Faq = {
  question: '無料で使えますか？',
  answer:
    'はい。1.5 メガピクセルまでの画像なら、SVG、PDF、PNG のファイルを無料でダウンロードできます。Pro では EPS と DXF のファイル、より大きい画像、複数画像の ZIP ダウンロードが使えます。',
};

const PRIVATE: Faq = {
  question: '画像はデバイスの外に送られますか？',
  answer: 'いいえ。Unraster はブラウザの中で画像を変換します。画像やベクターファイルがこちらに届くことはありません。',
};

const MANY: Faq = {
  question: '複数の画像をまとめて変換できますか？',
  answer:
    'はい。最大 100 枚の画像またはフォルダをドロップしてください。結果はそれぞれビューアで開いてダウンロードできます。すべての結果をまとめた ZIP には Pro が必要です。',
};

const FILES: Faq = {
  question: 'どのファイルを変換できますか？',
  answer: 'PNG、JPEG、WebP、GIF、BMP、TIFF の画像です。1 ファイル 10 MB まで対応します。',
};

const STEP_PRIVATE = 'Unraster がブラウザ内で画像をトレースします。ファイルはデバイスから出ません。';
const STEP_SVG = '元画像とベクターを比べて、SVG をダウンロードします。';
const STEP_FORMAT = '元画像とベクターを比べて、必要な形式でダウンロードします。';

export const ja: LocaleContent = {
  title: 'Unraster：画像をベクター化、無料の SVG 変換ツール',
  description:
    'Unraster（unraster.app）は、ブラウザで動く無料の画像ベクター化ツールです。PNG、JPEG、WebP、GIF、BMP、TIFF を SVG、PDF、EPS、DXF、PNG に変換します。',
  pages: {
    'vectorize-image': {
      path: 'vectorize-image',
      label: '画像のベクター化',
      example: '1930 年代のポスターに描かれた、車のライトに照らされたシカ。左がピクセル、右がベクター',
      title: '画像をベクター化：無料のオンラインツール',
      description:
        'PNG や JPG などの画像を、ブラウザで拡大しても劣化しないベクターに変換。SVG、PDF、EPS、DXF でダウンロードできます。無料、アップロード不要、アカウント不要。',
      heading: ['どんな画像も', 'ベクター化'],
      howTo: '画像をベクター化する方法',
      steps: [
        '画像をこのページにドロップするか、貼り付けるか、「画像をアップロード」を選びます。',
        'Unraster がブラウザ内で画像をベクター化します。ファイルはデバイスから出ません。',
        STEP_FORMAT,
      ],
      faqs: [
        {
          question: 'ベクター化とは何ですか？',
          answer:
            '画像のピクセルをベクターの図形に変えることです。ベクターはどのサイズに拡大してもぼやけず、図形ごとに編集できます。',
        },
        {
          question: 'ベクター化に向いている画像は？',
          answer:
            '形がはっきりしていて色がフラットなロゴ、アイコン、イラスト、文字です。写真はフラットな色面のイラストになります。',
        },
        FILES,
        PRIVATE,
        FREE_AND_PRO,
      ],
    },
    'png-to-svg': {
      path: 'png-to-svg',
      label: 'PNG を SVG に変換',
      example: 'レモン箱ラベルのタイトル文字。左がピクセル、右がベクター',
      title: 'PNG を SVG に変換：無料のオンラインツール',
      description:
        'PNG 画像を、ブラウザできれいな SVG ベクターに変換。無料、アップロード不要、アカウント不要。PDF、EPS、DXF にも書き出せます。',
      heading: ['PNG を', 'きれいな SVG に'],
      howTo: 'PNG を SVG に変換する方法',
      steps: ['PNG をこのページにドロップするか、貼り付けるか、「画像をアップロード」を選びます。', STEP_PRIVATE, STEP_SVG],
      faqs: [
        FREE_AND_PRO,
        PRIVATE,
        {
          question: 'きれいな SVG になる PNG は？',
          answer:
            '形がはっきりしていて色がフラットなロゴ、アイコン、イラストなどが最もきれいな SVG になります。写真は細かい図形がたくさんできます。',
        },
        MANY,
      ],
    },
    'jpg-to-svg': {
      path: 'jpg-to-svg',
      label: 'JPG を SVG に変換',
      example: '1930 年代のポスターに描かれたシカ。左が JPEG のピクセル、右がベクター',
      title: 'JPG・JPEG を SVG に変換：無料のオンラインツール',
      description:
        'JPG・JPEG 画像を、ブラウザできれいな SVG ベクターに変換。無料、アップロード不要、アカウント不要。PDF、EPS、DXF にも書き出せます。',
      heading: ['JPG を', 'きれいな SVG に'],
      howTo: 'JPG を SVG に変換する方法',
      steps: ['JPG をこのページにドロップするか、貼り付けるか、「画像をアップロード」を選びます。', STEP_PRIVATE, STEP_SVG],
      faqs: [
        FREE_AND_PRO,
        PRIVATE,
        {
          question: 'JPG をきれいに変換するコツは？',
          answer: 'JPG の圧縮は輪郭のまわりにノイズを加えます。手元にある最も大きく鮮明な画像を使ってください。',
        },
        FILES,
      ],
    },
    'image-to-svg': {
      path: 'image-to-svg',
      label: '画像を SVG に変換',
      example: '1930 年代のポスターに描かれた車。左がピクセル、右がベクター',
      title: '画像を SVG に変換：無料のオンラインツール',
      description:
        'PNG、JPEG、WebP などの画像を、ブラウザできれいな SVG ベクターに変換。無料、アップロード不要、アカウント不要。',
      heading: ['画像を', 'きれいな SVG に'],
      howTo: '画像を SVG に変換する方法',
      steps: ['画像をこのページにドロップするか、貼り付けるか、「画像をアップロード」を選びます。', STEP_PRIVATE, STEP_SVG],
      faqs: [FILES, FREE_AND_PRO, PRIVATE, MANY],
    },
    'logo-to-vector': {
      path: 'logo-to-vector',
      label: 'ロゴをベクター化',
      example: 'Red Ball のロゴ。左がピクセル、右がベクター',
      title: 'ロゴをベクター化：ロゴのベクター変換ツール',
      description:
        'ロゴ画像を、ブラウザで拡大しても劣化しないベクターに変換。Web、印刷、カッティング用に SVG、PDF、EPS、DXF でダウンロードできます。アップロード不要、アカウント不要。',
      heading: ['ロゴを', 'ベクターに'],
      howTo: 'ロゴをベクター化する方法',
      steps: [
        'ロゴをこのページにドロップするか、貼り付けるか、「画像をアップロード」を選びます。',
        'Unraster がブラウザ内でロゴをトレースします。ファイルはデバイスから出ません。',
        STEP_FORMAT,
      ],
      faqs: [
        {
          question: 'どの形式を選べばよいですか？',
          answer:
            'Web には SVG、印刷には PDF と EPS、CAD・レーザー・CNC には DXF を使います。PNG はベクターをきれいなビットマップにします。',
        },
        {
          question: 'ベクターは編集できますか？',
          answer:
            'はい。SVG、PDF、EPS のファイルを Illustrator、Inkscape、Affinity Designer、Figma で開いて、図形や色を変更できます。',
        },
        PRIVATE,
        FREE_AND_PRO,
      ],
    },
    'png-to-dxf': {
      path: 'png-to-dxf',
      label: 'PNG を DXF に変換',
      example: '1930 年代のポスターの鹿。左がピクセル、右が DXF の輪郭',
      title: 'PNG を DXF に変換：オンラインツール',
      description:
        'PNG と JPG の画像を、CAD、レーザー加工、CNC 用の DXF ファイルに変換。ブラウザで動作し、アップロード不要。',
      heading: ['PNG を', 'DXF ファイルに'],
      howTo: 'PNG を DXF に変換する方法',
      steps: [
        'PNG または JPG をこのページにドロップするか、貼り付けるか、「画像をアップロード」を選びます。',
        STEP_PRIVATE,
        '元画像とベクターを比べて、DXF をダウンロードします。',
      ],
      faqs: [
        {
          question: 'DXF ファイルは無料ですか？',
          answer: 'いいえ。DXF ファイルには Pro または 1 日パスが必要です。購入する前に、ベクターと元画像を比べられます。1.5 メガピクセルまでの画像の SVG、PDF、PNG ファイルは無料です。',
        },
        {
          question: 'DXF ファイルには何が入っていますか？',
          answer:
            '各図形の閉じた輪郭が、AutoCAD 2000 形式のスプラインで入っています。ほとんどの CAD、レーザー加工、CNC のソフトで開けます。',
        },
        {
          question: 'きれいな DXF になる画像は？',
          answer:
            '輪郭がはっきりしたロゴ、アイコン、シルエット、線画です。手元にあるいちばん大きく鮮明な画像を使ってください。',
        },
        PRIVATE,
      ],
    },
  },
};

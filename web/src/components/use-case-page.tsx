import { JsonLd } from '@/components/json-ld';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { Vectorizer } from '@/components/vectorizer';
import type { Format } from '@/lib/formats';
import type { Language } from '@/lib/i18n/locales';
import { UI } from '@/lib/i18n/ui';
import { BASE_PATH } from '@/lib/site';
import { USE_CASES, type Faq, type GuideSection, type UseCaseSlug } from '@/lib/use-cases';

type Props = {
  slug: string;
  language?: Language;
  heading: [string, string];
  howTo: string;
  steps: string[];
  faqs: Faq[];
  guide?: GuideSection[];
  example: string;
  format?: Format;
};

export function UseCaseView({ slug, language = 'en', heading, howTo, steps, faqs, guide = [], example, format }: Props) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
  return (
    <>
      <div className="app">
        <SiteHeader language={language} />
        <Vectorizer title={heading} format={format} example={{ src: `${BASE_PATH}/examples/${slug}`, alt: example }} />
      </div>
      <section className="gutter" aria-labelledby="how-to">
        <div className="copy">
          <h2 id="how-to">{howTo}</h2>
          <ol>
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {guide.map(({ heading: title, points }) => (
            <div key={title} className="contents">
              <h2>{title}</h2>
              <ul>
                {points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          ))}
          <h2>{UI[language].questions}</h2>
          {faqs.map(({ question, answer }) => (
            <div key={question} className="contents">
              <h3>{question}</h3>
              <p>{answer}</p>
            </div>
          ))}
        </div>
      </section>
      <SiteFooter newTab current={slug} language={language} />
      <JsonLd data={schema} />
    </>
  );
}

export function UseCasePage({ slug }: { slug: UseCaseSlug }) {
  return <UseCaseView slug={slug} {...USE_CASES[slug]} />;
}

import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { Vectorizer } from '@/components/vectorizer';
import { BASE_PATH } from '@/lib/site';
import { USE_CASES, type UseCase, type UseCaseSlug } from '@/lib/use-cases';

export function UseCasePage({ slug }: { slug: UseCaseSlug }) {
  const useCase: UseCase = USE_CASES[slug];
  const { heading, howTo, steps, faqs, format, example } = useCase;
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
        <SiteHeader />
        <Vectorizer title={heading} format={format} example={{ src: `${BASE_PATH}/examples/${slug}.webp`, alt: example }} />
      </div>
      <section className="gutter" aria-labelledby="how-to">
        <div className="copy">
          <h2 id="how-to">{howTo}</h2>
          <ol>
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <h2>Questions</h2>
          {faqs.map(({ question, answer }) => (
            <div key={question} className="contents">
              <h3>{question}</h3>
              <p>{answer}</p>
            </div>
          ))}
        </div>
      </section>
      <SiteFooter newTab current={slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </>
  );
}

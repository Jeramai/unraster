import { UseCasePage } from '@/components/use-case-page';
import { metadataForUseCase } from '@/lib/use-cases';

export const metadata = metadataForUseCase('vectorizer-ai-alternative');

export default function Page() {
  return <UseCasePage slug="vectorizer-ai-alternative" />;
}

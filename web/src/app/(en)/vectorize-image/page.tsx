import { UseCasePage } from '@/components/use-case-page';
import { metadataForUseCase } from '@/lib/use-cases';

export const metadata = metadataForUseCase('vectorize-image');

export default function Page() {
  return <UseCasePage slug="vectorize-image" />;
}

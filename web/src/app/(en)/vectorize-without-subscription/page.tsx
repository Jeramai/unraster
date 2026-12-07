import { UseCasePage } from '@/components/use-case-page';
import { metadataForUseCase } from '@/lib/use-cases';

export const metadata = metadataForUseCase('vectorize-without-subscription');

export default function Page() {
  return <UseCasePage slug="vectorize-without-subscription" />;
}

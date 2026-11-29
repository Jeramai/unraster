import { UseCasePage } from '@/components/use-case-page';
import { metadataForUseCase } from '@/lib/use-cases';

export const metadata = metadataForUseCase('jpg-to-svg');

export default function Page() {
  return <UseCasePage slug="jpg-to-svg" />;
}

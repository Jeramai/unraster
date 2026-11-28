import { UseCasePage } from '@/components/use-case-page';
import { metadataForUseCase } from '@/lib/use-cases';

export const metadata = metadataForUseCase('illustrator-image-trace-alternative');

export default function Page() {
  return <UseCasePage slug="illustrator-image-trace-alternative" />;
}

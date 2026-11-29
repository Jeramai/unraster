import { UseCasePage } from '@/components/use-case-page';
import { metadataForUseCase } from '@/lib/use-cases';

export const metadata = metadataForUseCase('inkscape-trace-bitmap-alternative');

export default function Page() {
  return <UseCasePage slug="inkscape-trace-bitmap-alternative" />;
}

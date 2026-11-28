import { UseCasePage } from '@/components/use-case-page';
import { metadataForUseCase } from '@/lib/use-cases';

export const metadata = metadataForUseCase('svg-converter-app');

export default function Page() {
  return <UseCasePage slug="svg-converter-app" />;
}

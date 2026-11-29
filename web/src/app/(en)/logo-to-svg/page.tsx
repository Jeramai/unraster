import { UseCasePage } from '@/components/use-case-page';
import { metadataForUseCase } from '@/lib/use-cases';

export const metadata = metadataForUseCase('logo-to-svg');

export default function Page() {
  return <UseCasePage slug="logo-to-svg" />;
}

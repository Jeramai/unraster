import { UseCasePage } from '@/components/use-case-page';
import { metadataForUseCase } from '@/lib/use-cases';

export const metadata = metadataForUseCase('sketch-to-vector');

export default function Page() {
  return <UseCasePage slug="sketch-to-vector" />;
}
